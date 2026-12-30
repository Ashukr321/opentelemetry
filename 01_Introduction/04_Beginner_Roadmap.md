# Beginner Roadmap: Start From Zero

You can learn the useful core of OpenTelemetry in about four weeks of short daily sessions. You do not need Kubernetes, a cloud account or a paid tool.

## Before you start

You need only:

- Basic programming in one language (the examples here use JavaScript)
- A rough idea of what an HTTP request is
- Comfort with running commands in a terminal

If "HTTP request" is new, spend a day on that first. Everything here builds on it.

## Week 1: understand the words

- [ ] Read [What is OpenTelemetry?](README.md) and [What problem does it solve?](02_Problems_It_Solves.md)
- [ ] Learn the [three signals](../02_Core_Concepts/README.md)
- [ ] Learn [traces and spans](../02_Core_Concepts/02_Traces_and_Spans.md) properly. This matters most.

**Check yourself:** explain a trace to a friend using a parcel delivery as the example.

## Week 2: see it work

- [ ] Do the [first trace lab](../04_Hands_On/README.md) with auto-instrumentation
- [ ] Find the slow span in the Jaeger screen
- [ ] Add one span of your own with [manual instrumentation](../03_Key_Components/02_API_and_SDK.md)

**Check yourself:** break your app on purpose, then find the fault using only the trace.

## Week 3: add the Collector

- [ ] Read about the [Collector](../03_Key_Components/04_Collector.md) and [OTLP](../03_Key_Components/05_OTLP.md)
- [ ] Put a [Collector pipeline](../04_Hands_On/02_Collector_Pipeline.md) between your app and Jaeger
- [ ] Filter out health checks

**Check yourself:** send the same data to two places without touching the app.

## Week 4: think like a team

- [ ] Work through the [real-world scenarios](../05_Real_World_Scenarios/README.md)
- [ ] Learn [sampling](../04_Hands_On/03_Sampling.md)
- [ ] Answer the [interview questions](../07_Reference/02_Interview_Questions.md) out loud

**Check yourself:** instrument a small project of your own and put it in your portfolio.

## Mistakes beginners make

| Mistake | Do this instead |
| --- | --- |
| Starting with Kubernetes and the Collector together | Start with one app that prints spans to the console |
| Creating a span for every function | Trace the boundaries: requests, database calls, external APIs |
| Loading OTel after the app's other imports | Load it first, or nothing gets instrumented |
| Reading the whole specification | Build something, then look up what confused you |
| Forgetting `service.name` | Always set it, or your service shows up as `unknown_service` |

## A portfolio project idea

Build a tiny shop with an order service and a payment service. Make payment fail some of the time. Then write a short README with screenshots: "here is the failure, and here is how the trace showed me the cause". It demonstrates debugging skill better than a list of tools on a CV.

## Interview questions

<details>
<summary>How would you introduce OpenTelemetry into an existing system?</summary>

In small steps. Pick one important request path, add auto-instrumentation to the services on it, and send the data to one backend. Prove it helps with a real problem. Then add a Collector, agree on naming, add manual spans for business steps, and extend it to other teams.

</details>

<details>
<summary>What would you instrument first?</summary>

The edges: incoming HTTP requests, outgoing calls and database queries. That is where most latency and failures occur, and auto-instrumentation covers them. After that, the business steps that earn money, such as checkout or sign-up.

</details>

<details>
<summary>Your service appears as unknown_service. Why?</summary>

`service.name` was not set. Set the `OTEL_SERVICE_NAME` environment variable, or add `service.name` to the resource in the SDK configuration.

</details>
