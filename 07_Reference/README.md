# Key Terminologies

A plain-English dictionary of OpenTelemetry. Press `Ctrl` + `F` to find a word on this page.

## The basics

| Term | Plain meaning |
| --- | --- |
| **Telemetry** | Data a system sends out about itself |
| **Observability** | Being able to work out what is happening inside a system from the data it emits |
| **OpenTelemetry (OTel)** | The open standard and tools for producing and moving telemetry |
| **CNCF** | Cloud Native Computing Foundation, the home of OpenTelemetry and Kubernetes |
| **Instrumentation** | Code that produces telemetry |
| **Signal** | A type of telemetry: traces, metrics or logs |
| **Backend** | The tool that stores and displays the data, such as Jaeger or Datadog |
| **Vendor-neutral** | Not tied to one company's product |

## Traces

| Term | Plain meaning |
| --- | --- |
| **Trace** | The full journey of one request |
| **Span** | One timed step in a trace |
| **Root span** | The first span, with no parent |
| **Trace ID** | The unique ID shared by every span in a trace |
| **Attribute** | A key-value detail, such as `http.request.method = GET` |
| **Span event** | Something that happened at a moment within a span |
| **Span link** | A connection to a related span that is not the parent |
| **Distributed tracing** | Tracing a request across several services |

## Metrics

| Term | Plain meaning |
| --- | --- |
| **Counter** | A number that only goes up |
| **Gauge** | A current value that goes up and down |
| **Histogram** | Values grouped into ranges, used for percentiles |
| **p95** | 95% of requests were at least this fast; 5% were slower |
| **Cardinality** | How many unique attribute combinations exist |
| **Exemplar** | An example trace linked to a metric value |

## Moving the data

| Term | Plain meaning |
| --- | --- |
| **API** | The commands your code calls |
| **SDK** | The working implementation behind the API |
| **Exporter** | The part that sends data out |
| **OTLP** | The standard format for sending telemetry |
| **Collector** | A service that receives, processes and forwards telemetry |
| **Receiver** | How data enters the Collector |
| **Processor** | How the Collector changes or filters data |
| **Pipeline** | Receivers, processors and exporters joined together |

## Context and naming

| Term | Plain meaning |
| --- | --- |
| **Context propagation** | Passing the trace ID from service to service |
| **`traceparent`** | The standard HTTP header that carries it |
| **Baggage** | Your own key-value data that travels with a request |
| **Resource** | Details about the sender, such as `service.name` |
| **Semantic conventions** | Agreed names for common attributes |
| **Sampling** | Keeping only some traces |
| **Head sampling** | Deciding at the start |
| **Tail sampling** | Deciding at the end |

## Often confused

| Pair | The difference |
| --- | --- |
| API and SDK | What you call, and what does the work |
| Agent and gateway | A Collector beside the app, and a central one |
| Attribute and resource | About one operation, and about the whole service |
| Baggage and attribute | Travels to other services, and stays on the span |
| Monitoring and observability | Known questions, and new ones |

## Interview questions

<details>
<summary>Define trace, span and trace ID in one sentence each.</summary>

A **trace** is the full record of one request. A **span** is one timed operation within it. The **trace ID** is the shared identifier that joins the spans together.

</details>

<details>
<summary>What does p99 latency of 2 seconds mean?</summary>

99% of requests finished in 2 seconds or less, and 1% took longer. At a million requests a day, that is 10,000 slow ones.

</details>
