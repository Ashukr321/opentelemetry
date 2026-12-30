# OTLP

OTLP, the **OpenTelemetry Protocol**, is the standard format for sending telemetry from one place to another. It is the common language between SDKs, Collectors and backends.

## Email analogy

You can send an email from Gmail to Outlook because both understand the same standard. Neither needs special code for the other. OTLP does that for telemetry: anything that speaks OTLP can talk to anything else that does.

## Ports to memorise

| Transport | Default port | Notes |
| --- | --- | --- |
| **gRPC** | **4317** | Efficient, uses HTTP/2 |
| **HTTP** | **4318** | Passes through most proxies and firewalls, and works from browsers |

Over HTTP, each signal has its own path:

```text
http://localhost:4318/v1/traces
http://localhost:4318/v1/metrics
http://localhost:4318/v1/logs
```

The data is usually in Protobuf, a compact binary format. HTTP also allows JSON, which is easier to read when debugging.

## Configure it without code

```bash
OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318
OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
```

`OTEL_EXPORTER_OTLP_ENDPOINT` is a **base** URL, and the SDK adds `/v1/traces` for you. The signal-specific `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT` is used exactly as written, so there you include the path yourself.

## Real scenario: "connection refused", but it is running

A developer sees export errors, yet the Collector is up. Three usual causes:

1. **Wrong port for the protocol.** Sending HTTP to 4317, or gRPC to 4318.
2. **`localhost` inside a container.** There it means the container itself. Use the service name, such as `http://collector:4318`.
3. **The Collector listens only on `localhost`.** Other containers cannot reach it. Set the endpoint to `0.0.0.0:4318`, and make sure that port is not exposed to the internet.

## Interview questions

<details>
<summary>What is OTLP?</summary>

The OpenTelemetry Protocol: a vendor-neutral specification for encoding and transporting traces, metrics and logs over gRPC or HTTP.

</details>

<details>
<summary>What are ports 4317 and 4318?</summary>

4317 is the default for OTLP over gRPC, and 4318 for OTLP over HTTP.

</details>

<details>
<summary>When would you choose HTTP over gRPC?</summary>

When traffic must go through proxies or firewalls that handle HTTP/2 badly, when sending from a browser, or when you want fewer dependencies. gRPC suits high-volume traffic between internal services.

</details>

<details>
<summary>Why does a standard protocol matter?</summary>

Without one, every SDK would need an exporter for every backend. With OTLP, each SDK implements one format and each backend accepts one format, so they work together without custom adapters.

</details>
