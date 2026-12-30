# Why Is It So Widely Used?

Companies choose OpenTelemetry because it lets them instrument once, keep control of their data, and change monitoring tools without rewriting code.

## The reasons teams give

**1. Freedom to switch.** Instrumentation is the costly part. When it is vendor-neutral, you can negotiate with vendors, run two side by side, or move to a self-hosted stack.

**2. Everyone supports it.** The major observability vendors and cloud providers accept OTel data, so choosing it rarely closes a door.

**3. One approach for every language.** Java, Go, Python, JavaScript, .NET, PHP, Ruby and more share the same concepts. A developer who changes team does not start again.

**4. Results without code changes.** Auto-instrumentation can produce useful traces from popular frameworks on the first day.

**5. Cost control.** Monitoring bills usually grow with data volume. The Collector can drop noise, such as health checks, *before* you pay to store it.

**6. Privacy control.** The Collector can remove emails or card numbers before data leaves your network.

**7. It is a safe bet.** It is a graduated CNCF project, governed by a community rather than one company.

You can browse organisations that have publicly said they use it on the official [adopters page](https://opentelemetry.io/ecosystem/adopters/).

## Where you will meet it

| Industry | Typical use |
| --- | --- |
| E-commerce | Finding which service slows down checkout during a sale |
| Banking and fintech | Following a payment across many internal systems |
| Streaming and media | Spotting a slow region before viewers complain |
| SaaS platforms | Showing whether one customer or everyone is affected |
| AI products | Tracking tokens, cost and latency for each model call |

## How it compares

| Option | Good at | The trade-off |
| --- | --- | --- |
| **OpenTelemetry** | Portable instrumentation for traces, metrics and logs | You still need a backend, and there are more parts to learn |
| **Vendor agent** (for example Datadog's) | Quick setup, tightly integrated features | Ties your instrumentation to that vendor |
| **Prometheus** | Metrics collection, storage and alerting | Metrics only. Often used *together with* OTel |
| **Jaeger** | Storing and viewing traces | A backend, not an instrumentation library |

## Real scenario: cutting the bill

A company finds that health-check requests make up a large share of its stored spans. Every service is called every few seconds just to answer "I'm alive".

They add one filter to the Collector. No service is redeployed, no developer is interrupted, and the noise stops reaching the vendor. You can see this filter in [Building a Collector pipeline](../04_Hands_On/02_Collector_Pipeline.md).

## The honest downsides

- **A learning curve.** API, SDK, Collector, OTLP and exporters are a lot of new words at once.
- **Maturity varies by language.** Traces are stable in most languages, while logs are still in development in some, including JavaScript. Check the [status table](https://opentelemetry.io/docs/languages/).
- **Someone must run the Collector.** It is one more service to monitor and upgrade.

## Interview questions

<details>
<summary>Your manager asks why you should use OTel instead of the vendor's own agent. What do you say?</summary>

The vendor agent is faster to start with but ties our instrumentation to them. With OTel we own the instrumentation, can send data to more than one backend, and can filter it to control cost. If we only have a couple of services and are happy with the vendor, their agent is a reasonable choice. Many vendors now accept OTel data anyway.

</details>

<details>
<summary>Does OpenTelemetry replace Prometheus?</summary>

No. Prometheus stores metrics, queries them and triggers alerts. OTel has no storage. They work together: the Collector can scrape Prometheus endpoints, and it can export metrics to Prometheus.

</details>

<details>
<summary>How can OpenTelemetry reduce monitoring costs?</summary>

By reducing data before it is billed: sampling traces, filtering out health checks and debug logs, and removing high-cardinality attributes. Doing this in the Collector means no application changes.

</details>

<details>
<summary>What are the drawbacks of adopting OpenTelemetry?</summary>

It has a steeper learning curve than a single vendor agent, uneven maturity between languages and signals, and an extra component (the Collector) to operate. You also still have to choose and pay for, or host, a backend.

</details>
