# API and SDK

The **API** is what your code calls. The **SDK** is what does the work. They are separate on purpose, and "why?" is a favourite interview question.

## Recipe card and chef

The API is a recipe card: it says *what* to do. On its own it cooks nothing. The SDK is the chef who follows it. You can change the chef without rewriting the card.

## Why keep them apart?

Imagine you publish an npm library that talks to a database. You add OpenTelemetry API calls to it.

- If the user's app **has** an SDK, they get your spans.
- If the user's app has **no** SDK, the API calls do nothing (they are "no-op") and cost almost nothing.

Your library never forces a monitoring setup on anybody.

**The rule: libraries depend on the API. Applications install the SDK.**

## What is inside the SDK

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../diagrams/svg/sdk-pipeline-dark.svg">
  <img alt="Flow of a span through the SDK, from start to export" src="../diagrams/svg/sdk-pipeline-light.svg">
</picture>

<details>
<summary>Text version</summary>

```text
Span starts → Sampler (keep or drop) → Span ends → Span processor (batches spans) → Exporter (sends over OTLP)
```

</details>

| Part | Job |
| --- | --- |
| **Provider** | Creates tracers and meters, and holds the configuration |
| **Sampler** | Decides whether to record a trace |
| **Processor** | Handles finished spans, usually by batching them |
| **Exporter** | Sends the data, usually over OTLP |
| **Resource** | Says who is sending the data |

## Set up the SDK

Create `instrumentation.mjs`:

```js
import { NodeSDK } from "@opentelemetry/sdk-node";
import { getNodeAutoInstrumentations } from "@opentelemetry/auto-instrumentations-node";

const sdk = new NodeSDK({
  instrumentations: [getNodeAutoInstrumentations()],
});
sdk.start();

// Send whatever is still waiting before the process exits
process.on("SIGTERM", () => sdk.shutdown().finally(() => process.exit(0)));
```

Load it **before** your app, so it can hook into libraries as they load:

```bash
node --import ./instrumentation.mjs app.js
```

## Use the API

```js
const { trace } = require("@opentelemetry/api");

// Add business detail to the span that is already running
trace.getActiveSpan()?.setAttribute("app.cart.items", 3);
```

That single line is often the most useful manual instrumentation you can add. You keep the automatic spans and add the facts only you know.

## Real scenario: the last spans go missing

A team runs a short nightly job. It works, but its traces never appear.

The SDK batches spans and sends them every few seconds. The job finishes first and exits with the batch unsent. The fix is one call before exiting: `await sdk.shutdown()`, which flushes the batch.

## Interview questions

<details>
<summary>Why are the API and SDK separate?</summary>

So libraries can include instrumentation without forcing a telemetry implementation on their users. They depend on the lightweight, stable API. The application owner decides whether to install an SDK and how to configure it. With no SDK, API calls are no-ops.

</details>

<details>
<summary>What is the difference between SimpleSpanProcessor and BatchSpanProcessor?</summary>

Simple exports each span as soon as it ends, which is useful for debugging but slow. Batch groups spans and exports them in the background, which is what you want in production. With batching, call shutdown or flush on exit so nothing is lost.

</details>

<details>
<summary>Why must the SDK start before the rest of the application?</summary>

Auto-instrumentation works by wrapping libraries such as `http` and `express` when they load. If they are loaded first, there is nothing left to wrap and no spans appear.

</details>

<details>
<summary>Does OpenTelemetry slow my application down?</summary>

There is some overhead, usually small, because work is batched and sent in the background. It grows with the number of spans and attributes. Reduce it with sampling and by avoiding spans in tight loops, and measure it under your own load.

</details>
