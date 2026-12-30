# Key Components

OpenTelemetry is a set of parts that each do one job. Learn these five and the rest of the documentation starts to make sense.

![Hand-drawn diagram of the API, SDK, auto-instrumentation, Collector and OTLP, and how they connect](../resources/3.png)

## The kitchen analogy

| Part | In the kitchen | Its job |
| --- | --- | --- |
| [**API**](02_API_and_SDK.md) | The recipe card | The commands your code uses to say what to measure |
| [**SDK**](02_API_and_SDK.md) | The chef | The working code that does the measuring |
| [**Auto-instrumentation**](03_Auto_Instrumentation.md) | A smart coffee machine | Collects data with little or no code from you |
| [**Collector**](04_Collector.md) | The kitchen's dispatch desk | Receives, cleans and routes the data |
| [**OTLP**](05_OTLP.md) | A standard order slip | The format everyone uses to pass data along |

## Following one request through all five

A customer opens a product page.

1. **Auto-instrumentation** notices the incoming HTTP request and starts a span, using the **API**.
2. Your own code calls the **API** to add an attribute: `app.product.id = 42`.
3. The **SDK** receives the finished span, applies sampling, and puts it in a batch.
4. The SDK's exporter sends the batch in **OTLP** format.
5. The **Collector** receives it, removes sensitive fields, and forwards it to the backend.

## Which ones do I need?

| Situation | You need |
| --- | --- |
| Trying it on a laptop | SDK, auto-instrumentation and OTLP straight to Jaeger |
| A production system | All five |
| Writing a library for others to use | **Only the API** |

## Interview questions

<details>
<summary>Name the main components of OpenTelemetry.</summary>

The API (interfaces that code calls), the SDK (the implementation), instrumentation libraries including auto-instrumentation, the Collector (a separate service that processes and routes data) and OTLP (the wire protocol). Semantic conventions hold them together with shared names.

</details>

<details>
<summary>Which component is optional?</summary>

The Collector. An SDK can export straight to any backend that accepts OTLP. Auto-instrumentation is optional too, since you can create all spans by hand.

</details>

<details>
<summary>Where does sampling happen?</summary>

In one of two places. **Head sampling** is decided in the SDK when the trace starts. **Tail sampling** is decided in the Collector once most of the trace has arrived.

</details>
