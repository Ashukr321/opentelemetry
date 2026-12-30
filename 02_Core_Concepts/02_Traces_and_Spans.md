# Traces and Spans

A **trace** is the full story of one request. A **span** is one step in that story, with a start time, an end time and some details.

## Parcel delivery analogy

You order a parcel. The tracking page shows: packed (10 min), sorted (2 h), on the van (3 h), delivered.

- The whole tracking page is the **trace**.
- Each line is a **span**.
- The tracking number is the **trace ID**. It is the same on every line.

## What a trace looks like

```text
GET /order                         4062 ms   ERROR
└─ place order                     4060 ms   ERROR
   └─ POST (call to payment)       4049 ms   ERROR
      └─ POST /charge              4009 ms   ERROR   ← payment-service
```

These are real timings from the [hands-on lab](../04_Hands_On/README.md), with framework spans left out. Read it from the top down: each step contains the ones beneath it, and the deepest slow span is usually your suspect.

## What is inside a span

| Field | Example | Meaning |
| --- | --- | --- |
| Name | `POST /charge` | What the step did |
| Trace ID | `7f129bde...` | Shared by every span in the request |
| Span ID | `931c...` | Unique to this span |
| Parent span ID | `89b3...` | Which span caused this one. Empty for the root |
| Start and end | | Gives the duration |
| Kind | `SERVER` | Its role: see below |
| Attributes | `http.response.status_code = 500` | Searchable details |
| Events | An exception at 12:01:03 | Something that happened during the span |
| Status | `Unset`, `Ok` or `Error` | Whether it failed |

## Span kinds

- **SERVER**: handling an incoming request
- **CLIENT**: making an outgoing call
- **PRODUCER** and **CONSUMER**: sending to, and reading from, a queue
- **INTERNAL**: work inside the app (the default)

## Creating a span yourself

```js
const { trace, SpanStatusCode } = require("@opentelemetry/api");
const tracer = trace.getTracer("order-service");

await tracer.startActiveSpan("apply discount", async (span) => {
  try {
    span.setAttribute("app.coupon.code", "DIWALI20");
    await applyDiscount();
  } catch (err) {
    span.recordException(err);
    span.setStatus({ code: SpanStatusCode.ERROR });
    throw err;
  } finally {
    span.end(); // forget this and the span is never exported
  }
});
```

## Real scenario: slow, but no errors

A travel site's search page takes 5 seconds, yet nothing fails, so the logs look clean. The trace shows eight airline calls, one after another, about 600 ms each. Running them in parallel brings the page close to the time of the slowest call.

**The shape of a trace is a clue.** A staircase means steps are waiting for each other. Many identical short spans suggest an N+1 database query.

## Interview questions

<details>
<summary>What is the difference between a trace and a span?</summary>

A span is one timed operation. A trace is the tree of spans that share a trace ID and together describe one request end to end.

</details>

<details>
<summary>How are spans linked into a tree?</summary>

Each span stores its trace ID and its parent's span ID. The span with no parent is the root. The backend rebuilds the tree from those IDs, so spans can arrive in any order.

</details>

<details>
<summary>What is the difference between an attribute and an event on a span?</summary>

An attribute describes the whole span, such as the HTTP method. An event is something that happened at one moment during it, such as an exception, and has its own timestamp.

</details>

<details>
<summary>When would you use a span link instead of a parent?</summary>

When a span is related to several others that are not its single parent. The usual case is a batch job that processes 50 queue messages: the batch span links to each of the 50 original traces.

</details>

<details>
<summary>Should you create a span for every function?</summary>

No. It costs CPU, memory and money, and hides the important steps. Create spans for network calls, database queries and meaningful business operations.

</details>
