# The Impact of AI on OpenTelemetry

AI and OpenTelemetry help each other. AI tools use telemetry to find problems faster, and OpenTelemetry supplies the clean, consistent data those tools need.

![Hand-drawn diagram: metrics, traces and logs flow through OpenTelemetry into an AI engine that offers anomaly detection, root cause analysis, predictive alerts and natural language queries](../resources/4.png)

> **An important detail.** The drawing places the AI/ML engine inside the "OpenTelemetry foundation" box. OpenTelemetry itself contains **no AI**. It collects, standardises, enriches and exports data. The AI lives in your backend or in a separate tool that reads that data.

## What AI adds

### 1. Anomaly detection

It learns what "normal" looks like and reports what does not fit. A fixed rule says "alert above 1000 requests a minute". A learned one knows that 1000 is normal at lunchtime and strange at 4 a.m.

### 2. Root cause analysis

It compares traces, logs and metrics from the same period and suggests the likely cause: "errors began two minutes after version 2.4.1 was deployed".

### 3. Predictive alerts

It follows a trend forward, like a weather forecast: "at this rate the disk is full in six hours".

### 4. Natural language queries

You ask, "Why was checkout slow yesterday evening?" and the tool writes the query for you.

## Why AI needs OpenTelemetry

- **Consistent names.** `service.name` means the same thing everywhere, so models do not have to guess.
- **Connected signals.** Trace IDs join logs to requests. AI cannot reliably correlate data that shares no identifiers.
- **Portable data.** You can try a different AI tool without instrumenting again.

Poor telemetry in, poor answers out.

## Use it with care

- **It suggests; it does not prove.** Two things happening together does not mean that one caused the other. Check the evidence.
- **It gives false alarms.** A sale or a holiday looks abnormal to a model.
- **It sees your data.** Remove personal data before sending telemetry to an outside AI service.
- **It costs money** to analyse large volumes.

## Real scenario: the slow leak

An app's memory grows by 1% an hour. No fixed alert fires, because memory is only at 60%. A trend model warns on Friday afternoon that it will run out early on Sunday. The team compares versions, finds a cache that never empties, and fixes it before the weekend.

You do not always need AI for this. A simple linear prediction in Prometheus can catch the same leak. Try the simple tool first.

## Interview questions

<details>
<summary>How does AI improve observability?</summary>

It learns normal behaviour to detect anomalies, correlates signals to suggest causes, forecasts trends, and turns plain-language questions into queries. It shortens investigation, while engineers still verify the conclusion.

</details>

<details>
<summary>Does OpenTelemetry include AI features?</summary>

No. It standardises generating, processing and exporting telemetry. AI features come from backends or tools that consume the data. OTel does define conventions for observing AI applications, which is a separate matter.

</details>

<details>
<summary>What is the difference between a static threshold and anomaly detection?</summary>

A static threshold is a fixed limit: simple, predictable and easy to explain, but unaware of daily patterns. Anomaly detection compares with a learned baseline: it adapts, but can raise false alarms and is harder to explain. Critical limits often still deserve a static threshold.

</details>

<details>
<summary>What are the risks of letting AI act automatically on alerts?</summary>

A wrong diagnosis can make an incident worse, for instance by restarting a healthy database. Start with suggestions, then allow only low-risk, reversible actions, with limits, an audit log and a way to switch it off.

</details>
