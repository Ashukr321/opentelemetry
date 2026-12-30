# Lab 2: Building a Collector Pipeline

In this lab you put a Collector between your app and Jaeger, drop noisy data, and hide a sensitive field, all without touching the application.

## What you will build

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../diagrams/svg/lab-pipeline-dark.svg">
  <img alt="The order and payment services send to the Collector, which sends to Jaeger" src="../diagrams/svg/lab-pipeline-light.svg">
</picture>

<details>
<summary>Text version</summary>

```text
order + payment  →  Collector (drop health checks, hash emails)  →  Jaeger
```

</details>

## Step 1: write the configuration

Create `collector.yaml` in the lab folder from [Lab 1](README.md):

```yaml
receivers:
  otlp:
    protocols:
      http:
        endpoint: 0.0.0.0:4318

processors:
  memory_limiter:
    check_interval: 1s
    limit_percentage: 80
    spike_limit_percentage: 15

  # Health checks are noise: drop them
  filter/health:
    trace_conditions:
      - span.attributes["url.path"] == "/health"

  # Never send a raw email address to the backend
  attributes/privacy:
    actions:
      - key: user.email
        action: hash

exporters:
  otlp_http:
    endpoint: http://jaeger:4318
    sending_queue:
      batch: {}
  debug: {}

service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [memory_limiter, filter/health, attributes/privacy]
      exporters: [otlp_http, debug]
```

`filter/health` means "a `filter` processor that I have named `health`". Naming lets you have several of the same type.

## Step 2: run Jaeger and the Collector together

Create `compose.yaml`:

```yaml
services:
  jaeger:
    image: cr.jaegertracing.io/jaegertracing/jaeger:2.23.0
    ports:
      - "16686:16686"

  collector:
    image: otel/opentelemetry-collector-contrib:0.167.0
    command: ["--config=/etc/collector.yaml"]
    volumes:
      - ./collector.yaml:/etc/collector.yaml:ro
    ports:
      - "127.0.0.1:4318:4318"
    depends_on: [jaeger]
```

Stop the Jaeger container from Lab 1, then run:

```bash
docker compose up
```

## Step 3: use it

Restart the two services exactly as before and open <http://localhost:4000/order>. The app still sends to port 4318. It has no idea a Collector is now there.

## Step 4: send data to a second place

Add another exporter and list it in the pipeline:

```yaml
exporters:
  otlp_http/vendor:
    endpoint: https://otlp.example.com
    headers:
      api-key: ${env:VENDOR_API_KEY}

service:
  pipelines:
    traces:
      exporters: [otlp_http, otlp_http/vendor]
```

Merge this into your file rather than replacing it. The key comes from an environment variable, so it never ends up in Git.

## Order matters

Processors run in the order listed **in the pipeline**, not the order they are defined.

1. `memory_limiter` first, to protect the Collector
2. Filtering next, so later steps handle less data
3. Redaction before anything leaves

## Real scenario: the compliance request

A hospital's booking system records patient emails in span attributes. The privacy team needs that stopped this week, but the fix must go into 30 services.

They add a `delete` action to the gateway Collector on the same day, which protects everything passing through it. The code fix follows at a normal pace.

> Hashing is not full anonymisation. Someone can hash a list of known emails and compare. If you do not need the value, use `delete`.

## Interview questions

<details>
<summary>You defined a processor but it has no effect. Why?</summary>

It is probably missing from the `processors` list of the pipeline under `service`. Definitions do nothing until a pipeline uses them.

</details>

<details>
<summary>How do you send the same data to two backends?</summary>

Define two exporters and list both in the pipeline. The Collector sends each a copy.

</details>

<details>
<summary>How do you keep API keys out of the Collector config?</summary>

Use environment variable substitution, `${env:NAME}`, and supply the value from a secret store such as Kubernetes Secrets.

</details>

<details>
<summary>What happens if a filter drops a parent span but keeps its children?</summary>

The children become orphans, and the trace looks broken in the backend. Filter only spans that stand alone, such as health checks, or decide on whole traces with tail sampling.

</details>
