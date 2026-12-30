# Logs

A **log** is a timestamped record of something that happened. OpenTelemetry does not ask you to replace your logging library. It connects the logs you already write to your traces.

## The missing piece: the trace ID

Here is a normal log line:

```text
12:01:03 ERROR payment failed
```

Which customer? Which request? There is no way to know. Now the same event with OpenTelemetry context:

```json
{
  "timestamp": "2026-12-30T12:01:03Z",
  "severity": "ERROR",
  "body": "payment failed",
  "trace_id": "7f129bde4c1a4f0e9a5b2c3d4e5f6a7b",
  "span_id": "931c0a1b2c3d4e5f",
  "attributes": { "payment.provider": "acme-bank" }
}
```

Paste that trace ID into your backend and you get the whole request.

## How it fits your current logger

You keep using Winston, Pino, Log4j or Python's `logging`. A small connector called a **log bridge** (or appender) passes each record to OpenTelemetry, which adds the trace ID and span ID and exports it.

If you cannot change the app at all, the Collector can read existing log files from disk.

> Support differs by language. Logs are stable in Java, .NET, Go and PHP, for example, but were still in development for JavaScript and Python when this was written. See the [status table](https://opentelemetry.io/docs/languages/).

## Structured beats plain text

```js
// Hard to search
logger.error("payment failed for order 991 after 4000ms");

// Easy to search: order_id = 991
logger.error({ order_id: 991, duration_ms: 4000 }, "payment failed");
```

## Real scenario: the needle in the haystack

A bank writes millions of log lines an hour. A customer reports a failed transfer at about 3 p.m. Searching "error" near 3 p.m. returns 40,000 lines.

With trace IDs, support looks up that customer's transfer, gets its trace ID, and filters to the 14 lines that belong to it.

## What never to log

- Passwords, tokens and API keys
- Full card numbers
- Personal data you have no reason to keep

Remove it at the source. Collector redaction is a useful second layer, not the plan.

## Interview questions

<details>
<summary>Do you need to replace your logging library to use OTel logs?</summary>

No. OpenTelemetry provides bridges for existing loggers. You keep your logging calls, and the bridge converts records to OTel's log format and adds trace context.

</details>

<details>
<summary>What is log correlation?</summary>

Adding the active trace ID and span ID to each log record, so you can go from a trace to its logs and back again.

</details>

<details>
<summary>What is structured logging and why does it help?</summary>

Writing logs as key-value data, usually JSON, instead of free text. Fields can then be filtered and grouped reliably without fragile text parsing.

</details>

<details>
<summary>How do you keep sensitive data out of telemetry?</summary>

First, do not record it. Then add a safety net in the Collector, which can delete or hash attributes before export, and restrict who can access the backend.

</details>
