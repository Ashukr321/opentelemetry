# Lab 1: Your First Distributed Trace

You will run two small services, make one of them slow and broken, and find the fault using a trace. Allow about 20 minutes.

## What you need

- Node.js 20.6 or newer
- Docker, to run Jaeger (the screen where you view traces)

## Step 1: start Jaeger

```bash
docker run --rm --name jaeger -p 16686:16686 -p 4318:4318 cr.jaegertracing.io/jaegertracing/jaeger:2.23.0
```

Leave it running. Port **16686** is the web page and **4318** receives OTLP over HTTP.

## Step 2: create the project

In a new terminal:

```bash
mkdir otel-lab
cd otel-lab
npm init -y
npm install express @opentelemetry/api @opentelemetry/sdk-node @opentelemetry/auto-instrumentations-node
```

## Step 3: turn on OpenTelemetry

Create `instrumentation.mjs`:

```js
import { NodeSDK } from "@opentelemetry/sdk-node";
import { getNodeAutoInstrumentations } from "@opentelemetry/auto-instrumentations-node";

const sdk = new NodeSDK({
  instrumentations: [getNodeAutoInstrumentations()],
});
sdk.start();

process.on("SIGTERM", () => sdk.shutdown().finally(() => process.exit(0)));
```

There is no endpoint here because the default is `http://localhost:4318`, which is where Jaeger is listening.

## Step 4: a payment service that fails

Create `payment.js`:

```js
const express = require("express");
const app = express();

app.post("/charge", async (req, res) => {
  // Pretend the bank is slow, then fails
  await new Promise((resolve) => setTimeout(resolve, 4000));
  res.status(500).json({ error: "bank timeout" });
});

app.listen(4001, () => console.log("payment on 4001"));
```

## Step 5: an order service that calls it

Create `order.js`. The span called `place order` is **manual**. Everything else is automatic.

```js
const express = require("express");
const { trace, SpanStatusCode } = require("@opentelemetry/api");

const tracer = trace.getTracer("order-service");
const app = express();

app.get("/order", (req, res) =>
  tracer.startActiveSpan("place order", async (span) => {
    try {
      span.setAttribute("app.order.items", 3);
      const r = await fetch("http://localhost:4001/charge", { method: "POST" });
      if (!r.ok) throw new Error(`payment failed: ${r.status}`);
      res.send("Order placed");
    } catch (err) {
      span.recordException(err);
      span.setStatus({ code: SpanStatusCode.ERROR, message: err.message });
      res.status(502).send("Could not place order");
    } finally {
      span.end();
    }
  }),
);

app.listen(4000, () => console.log("order on 4000"));
```

## Step 6: name each service

Create `payment.env`:

```ini
OTEL_SERVICE_NAME=payment-service
OTEL_METRICS_EXPORTER=none
OTEL_LOGS_EXPORTER=none
```

Create `order.env` with the same three lines, but use `order-service` as the name. Metrics and logs are switched off because Jaeger stores traces only.

## Step 7: run both

Use one terminal for each. These commands are the same on Windows, macOS and Linux.

```bash
node --env-file=payment.env --import ./instrumentation.mjs payment.js
```

```bash
node --env-file=order.env --import ./instrumentation.mjs order.js
```

Open <http://localhost:4000/order>. After 4 seconds you will see "Could not place order".

## Step 8: find the culprit

1. Open <http://localhost:16686>.
2. Choose `order-service` and select **Find Traces**.
3. Open the newest trace.

You should see something like this, plus a few Express framework spans:

```text
order-service     GET /order       4062 ms  ERROR
order-service     place order      4060 ms  ERROR
order-service     POST             4049 ms  ERROR
payment-service   POST /charge     4009 ms  ERROR
```

Two services, one trace. The order service was only waiting. **The payment service is the cause.**

## Experiments to try

- Change the 4000 ms delay to 50 and return a success. Compare the two traces.
- Stop the payment service. How does the trace change?
- Add `span.setAttribute("app.coupon", "WELCOME")` and search for it in Jaeger.

## If it does not work

| Problem | Try |
| --- | --- |
| No services listed in Jaeger | Make a request, wait 5 seconds, then refresh. Spans are sent in batches |
| The service is `unknown_service` | Check the `--env-file` option and the file name |
| `ECONNREFUSED ...4318` | Jaeger is not running, or port 4318 is already in use |
| Two separate traces | Both services must be started with `--import ./instrumentation.mjs` |

## Interview questions

<details>
<summary>In this lab, how did the payment span join the same trace?</summary>

Auto-instrumentation added a `traceparent` header to the outgoing `fetch` call. The payment service read it, reused the trace ID, and set the calling span as its parent.

</details>

<details>
<summary>What do recordException and setStatus do, and why use both?</summary>

`recordException` attaches the error type, message and stack trace. `setStatus` marks the span as failed. Recording an exception does **not** set the status, because an exception can be handled without the operation failing.

</details>

<details>
<summary>How would you debug an app that sends no traces?</summary>

First check that spans are created, using the console exporter (`OTEL_TRACES_EXPORTER=console`). If they print, the problem is in export: endpoint, port, protocol or network. If not, check load order, library support and sampling.

</details>
