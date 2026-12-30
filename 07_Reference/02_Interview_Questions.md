# Interview Questions Bank

These questions mix several topics, the way real interviews do. Try answering out loud before you open one. Each topic page also has its own set.

## Beginner

<details>
<summary>Explain OpenTelemetry to someone who is not technical.</summary>

It is like parcel tracking for software. When you tap "Pay", your request visits many systems. OpenTelemetry records each stop and how long it took, so when something goes wrong, engineers can see where.

</details>

<details>
<summary>What are the three pillars of observability?</summary>

Metrics (is something wrong?), traces (where?) and logs (why?). They are most useful when connected through a shared trace ID.

</details>

<details>
<summary>Is OpenTelemetry free?</summary>

The project is free and open source. You still pay for a backend, whether as a vendor's fee or as servers and time if you host it yourself.

</details>

<details>
<summary>Name some backends that work with OpenTelemetry.</summary>

Jaeger and Grafana Tempo for traces, Prometheus for metrics, and platforms such as Datadog, New Relic, Dynatrace, Honeycomb and Grafana Cloud for several signals.

</details>

## Intermediate

<details>
<summary>What happens from the moment a span ends until you see it on screen?</summary>

The span processor adds it to a batch. The exporter sends the batch over OTLP to the Collector, which applies its processors and exports it. The backend stores it, groups it with other spans by trace ID and displays the trace.

</details>

<details>
<summary>A trace stops halfway through the system. How do you investigate?</summary>

Find the last service with a span and look at the next hop. Check that the next service is instrumented, that `traceparent` is being sent and received, and that no proxy removes it. Check that both sides use the same propagation format, and that context is carried through queues. Sampling mismatches cause gaps too.

</details>

<details>
<summary>How do you handle high cardinality?</summary>

Remove unbounded attributes such as user IDs and raw URLs from metrics, use route templates, and drop attributes with SDK views or in the Collector. Keep the per-user detail on spans or logs.

</details>

<details>
<summary>What is the difference between OpenTelemetry, Jaeger and Prometheus?</summary>

OpenTelemetry creates and moves telemetry. Jaeger stores and displays traces. Prometheus collects, stores and queries metrics. They complement each other.

</details>

## Advanced

<details>
<summary>Design an observability pipeline for 200 microservices on Kubernetes.</summary>

- Auto-instrumentation injected by the OpenTelemetry Operator, plus manual spans for key business steps.
- A Collector agent on each node, receiving OTLP and adding Kubernetes metadata.
- A gateway tier for redaction, tail sampling and routing, with load balancing by trace ID in front of it.
- Request metrics generated **before** sampling, so they stay accurate.
- Queues, retries and autoscaling on the gateway, and monitoring of the Collectors themselves.
- Shared naming rules, with `service.name`, version and environment required.

I would then discuss data volume, retention, cost and who owns what.

</details>

<details>
<summary>Who monitors the Collector?</summary>

It emits its own telemetry. Watch for refused, dropped and failed data, queue size and memory. Alert from a separate path, so a Collector failure does not also hide the alert about it.

</details>

<details>
<summary>How would you migrate 80 services from a vendor agent to OpenTelemetry?</summary>

Gradually. Deploy the Collector, pilot one team, and send data to the old and new backends at once to compare. Watch for traces breaking between migrated and unmigrated services, because header formats may differ; run several propagators during the transition. Recreate dashboards and alerts, move service by service, and then remove the old agent.

</details>

<details>
<summary>Your tracing bill has doubled. What do you do?</summary>

Find what grew, by service and span name. Look for health checks, a new noisy instrumentation or large attributes. Filter the noise, apply tail sampling that keeps errors and slow requests, and shorten retention. Then set a budget and an alert on volume so it does not surprise you again.

</details>

<details>
<summary>What would you do if telemetry itself caused an outage?</summary>

Disable it first: the SDK can be switched off with `OTEL_SDK_DISABLED=true` in languages that support it, or lower the sampling rate. Then find the cause, such as a blocking exporter, an unlimited queue or spans created in a tight loop. Telemetry should drop data rather than block the application.

</details>

## Quick-fire round

| Question | Answer |
| --- | --- |
| OTLP gRPC port? | 4317 |
| OTLP HTTP port? | 4318 |
| Default propagation format? | W3C Trace Context |
| Header name? | `traceparent` |
| Length of a trace ID? | 16 bytes, 32 hex characters |
| Length of a span ID? | 8 bytes, 16 hex characters |
| Most important resource attribute? | `service.name` |
| Which two projects merged to form OTel? | OpenTracing and OpenCensus |
| Library authors depend on...? | The API only |

## Before the interview

- Draw the flow from memory: app, SDK, OTLP, Collector, backend.
- Prepare one debugging story with a symptom, evidence, cause and fix.
- Know one drawback of OpenTelemetry. Balanced answers sound experienced.
