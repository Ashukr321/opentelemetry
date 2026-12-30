# Context Propagation

Context propagation is how the trace ID travels from one service to the next. Without it, you get several disconnected traces instead of one.

## Relay race analogy

Each runner hands the baton to the next. The baton is the **context**: the trace ID and the current span ID. Drop it, and the next runner starts a brand-new race.

## How it works over HTTP

The calling service adds a header called `traceparent`, defined by the **W3C Trace Context** standard:

```text
traceparent: 00-7f129bde4c1a4f0e9a5b2c3d4e5f6a7b-89b3c0a1b2d3e4f5-01
             │  │                                │                └ flags (01 = sampled)
             │  │                                └ ID of the calling span
             │  └ trace ID
             └ version
```

1. Service A **injects** the header into its outgoing request.
2. Service B **extracts** it from the incoming request.
3. Service B creates its span with the same trace ID and A's span as the parent.

Auto-instrumentation does all of this for common HTTP libraries.

## Baggage: carrying your own values

**Baggage** travels the same way, in a `baggage` header, but holds values you choose:

```text
baggage: customer.tier=gold,app.version=4.2
```

A service five hops away can read `customer.tier` without anyone changing the APIs in between.

> Baggage is **sent in plain text to every downstream service**, including outside companies you call. Never put secrets or personal data in it. It is also not added to spans automatically.

## Real scenario: the trace that stopped halfway

A team sees traces end at their message queue. Orders go in, and separate, unrelated traces come out the other side.

The cause: the context was never put into the message. HTTP headers do not cross a queue by themselves. They inject the context into the **message headers** when publishing and extract it when consuming, and the two halves join up.

## Where propagation breaks

| Symptom | Likely cause |
| --- | --- |
| Trace stops at one service | That service is not instrumented |
| Trace stops at a proxy | The proxy strips unknown headers |
| Trace stops at a queue | Context not added to the message |
| New trace in every service | Services use different header formats, such as B3 and W3C |

## Interview questions

<details>
<summary>What is context propagation?</summary>

Passing the trace ID, parent span ID and sampling flag across process boundaries so that spans from different services join the same trace. OTel uses W3C Trace Context headers by default.

</details>

<details>
<summary>What is inside the traceparent header?</summary>

Four parts separated by hyphens: version, 32-character trace ID, 16-character parent span ID, and flags, where `01` means sampled.

</details>

<details>
<summary>How do you propagate context through Kafka or RabbitMQ?</summary>

Inject the context into the message headers when producing, and extract it when consuming. Many messaging libraries have auto-instrumentation for this. For batches, use span links back to each message's trace.

</details>

<details>
<summary>What is baggage and what is the risk?</summary>

Key-value pairs that travel with the request to all downstream services. The risk is leaking data, because it is sent in plain headers, possibly to third parties. It also adds size to every request.

</details>
