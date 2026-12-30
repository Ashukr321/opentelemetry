# The Collector

The Collector is a standalone service that sits between your applications and your backends. It receives telemetry, processes it and sends it on.

## Post office analogy

You drop a letter in a box. You do not need to know which van or plane carries it. The sorting centre receives it, stamps it and routes it. If the airline changes, you still use the same post box.

## The three parts of a pipeline

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../diagrams/svg/collector-pipeline-dark.svg">
  <img alt="Collector pipeline: receivers, then processors, then exporters" src="../diagrams/svg/collector-pipeline-light.svg">
</picture>

<details>
<summary>Text version</summary>

```text
Receivers  →  Processors  →  Exporters
(get data)    (change it)    (send it on)
```

</details>

| Part | Examples |
| --- | --- |
| **Receivers** | `otlp`, `prometheus`, `file_log` |
| **Processors** | `memory_limiter`, `filter`, `attributes`, `tail_sampling` |
| **Exporters** | `otlp_http`, `debug`, vendor exporters |

There are also **extensions** (health checks, authentication) and **connectors**, which join two pipelines, for example to turn spans into metrics.

## A minimal configuration

```yaml
receivers:
  otlp:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317
      http:
        endpoint: 0.0.0.0:4318

processors:
  memory_limiter:
    check_interval: 1s
    limit_percentage: 80
    spike_limit_percentage: 15

exporters:
  otlp_http:
    endpoint: http://jaeger:4318
    sending_queue:
      batch: {}

service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [memory_limiter]
      exporters: [otlp_http]
```

Defining a component is not enough. **It only runs if it is listed under `service.pipelines`.** This catches nearly everyone once.

> **Following an older tutorial?** Two things changed recently.
> - The `batch` processor was deprecated in November 2026. Batch in the exporter's `sending_queue` instead, as above ([migration guide](https://opentelemetry.io/blog/2026/collector-batching-migration/)).
> - The `otlphttp` exporter is now named `otlp_http`. The old name still works as an alias, for now.

## Two ways to deploy it

| | Agent | Gateway |
| --- | --- | --- |
| Where | Next to each app, or on each server | A central group of Collectors |
| Good for | Quick local hand-off, host metrics | Tail sampling, redaction, holding API keys |
| Watch out for | Configuration on many machines | It needs scaling and high availability |

Larger systems often use both: apps send to an agent, and agents send to a gateway.

## Core or contrib?

- **`otelcol`** (core) contains a small set of essential components.
- **`otelcol-contrib`** adds many community components, such as tail sampling. It is handy for learning.
- For production, you can build a custom Collector containing only what you use.

## Real scenario: a safe vendor migration

A company wants to move from Vendor A to Vendor B, with 80 services running.

1. Add Vendor B as a second exporter. Both now receive the same data.
2. Rebuild dashboards in B and compare them with A for a few weeks.
3. Remove Vendor A from the list.

No application was redeployed.

## Interview questions

<details>
<summary>Why use a Collector instead of exporting straight from the app?</summary>

It moves retries, batching, filtering, redaction and vendor credentials out of the app. You can change or add backends centrally, and the app hands data off quickly to something close by. For a small project, direct export is fine.

</details>

<details>
<summary>What are receivers, processors and exporters?</summary>

Receivers take data in, processors modify or drop it, and exporters send it out. They are joined into pipelines, one or more per signal, under `service.pipelines`.

</details>

<details>
<summary>What is the difference between agent and gateway deployment?</summary>

An agent runs beside the app or on each host and gives a fast local hand-off. A gateway is a central pool that handles heavier shared work such as tail sampling. They are often combined.

</details>

<details>
<summary>What happens if the backend goes down?</summary>

The exporter retries and holds data in a sending queue. That queue is in memory by default, so it can fill up or be lost on a restart. A persistent queue on disk makes this safer. Data is dropped once the limits are reached.

</details>

<details>
<summary>Why does memory_limiter come first in the pipeline?</summary>

So the Collector can refuse data before spending more memory on it. That protects it from running out of memory during a traffic spike.

</details>
