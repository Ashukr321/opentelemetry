# Overview

OpenTelemetry (OTel) is a free, open standard for collecting **traces, metrics and logs** from your software and sending them to any monitoring tool you like. These notes take you from "what is this?" to tracing a real failing request, with interview questions on every page.

## Who this is for

- **Complete beginners.** You can read basic code, but have never set up monitoring.
- **Developers and DevOps engineers** who use a monitoring tool and want to understand what sits underneath it.
- **Interview candidates.** Every topic ends with questions you can open and check yourself against.

## The idea in one minute

Imagine you run a food delivery app. A customer says "it crashed when I placed my order". The order passed through four services. Which one broke?

- Without telemetry, you open four sets of logs and guess.
- With OpenTelemetry, you open one trace and see that the payment service took 4 seconds and then failed.

That is the whole point: **your software explains what happened, in a format every tool understands.**

## What to read, in order

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="diagrams/svg/mind-map-dark.svg">
  <img alt="Mind map linking OpenTelemetry to the seven sections of these notes" src="diagrams/svg/mind-map-light.svg">
</picture>

| Step | Section | You will be able to |
| ---- | ------- | ------------------- |
| 1 | [Introduction](01_Introduction/README.md) | Explain what OTel is and which problem it solves |
| 2 | [Core concepts](02_Core_Concepts/README.md) | Tell traces, metrics and logs apart, and know when to use each |
| 3 | [Key components](03_Key_Components/README.md) | Describe the API, SDK, auto-instrumentation, Collector and OTLP |
| 4 | [Hands-on](04_Hands_On/README.md) | Trace two real services on your own machine |
| 5 | [Real-world scenarios](05_Real_World_Scenarios/README.md) | Use telemetry to debug the way teams do at work |
| 6 | [AI and OpenTelemetry](06_AI_and_OpenTelemetry/README.md) | Explain how AI uses telemetry, and how to trace an AI app |
| 7 | [Reference](07_Reference/README.md) | Look up a term or revise for an interview |

New to all of this? Start with the [beginner roadmap](01_Introduction/04_Beginner_Roadmap.md).

## Credits

The flow diagrams and mind map are drawn with [Archify](https://github.com/tt-a1i/archify) (Apache-2.0). To change one, edit its text file in `diagrams/` and run the script described at the top of `diagrams/build.mjs`.

## Interview questions

<details>
<summary>Explain OpenTelemetry in one sentence.</summary>

It is an open-source, vendor-neutral standard, with matching APIs, SDKs and tools, for generating, collecting and exporting traces, metrics and logs.

</details>

<details>
<summary>Is OpenTelemetry a monitoring tool like Datadog or Grafana?</summary>

No. OpenTelemetry **produces and moves** the data. It does not store it, draw dashboards or send alerts. A backend such as Datadog, Grafana, Jaeger or New Relic does that part.

</details>
