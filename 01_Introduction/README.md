# What is OpenTelemetry?

OpenTelemetry (OTel) is an open-source project that gives developers one standard way to collect logs, metrics and traces from their applications.

**Telemetry** just means "measurements sent from somewhere else". A car's dashboard shows engine temperature; telemetry is the wiring that carries it there. OpenTelemetry is standard wiring for software.

![Hand-drawn overview: an instrumented application sends data to the OpenTelemetry Collector, which forwards it to a backend](../resources/1.png)

## The universal adapter analogy

Every country has its own plug shape. A universal adapter lets you use one charger anywhere.

Monitoring tools used to be the same: each had its own agent, its own library and its own data format. OpenTelemetry is the adapter. You instrument your code **once**, then plug the data into any tool.

## How it works in three steps

1. **Instrument.** Add OpenTelemetry libraries to your application. They record how long requests take, which errors happened, and how many requests came in.
2. **Collect.** The app sends that data to the **OpenTelemetry Collector**. Think of a post office sorting centre: it receives everything, cleans it, and decides where each item goes.
3. **View.** The Collector forwards the data to a **backend** such as Datadog, Grafana or New Relic, where you get dashboards and alerts.

> The Collector is recommended for production but not compulsory. A small app can send data straight to a backend.

## A real example

An online shop runs a Node.js website, a Java payment service and a Python recommendation service.

| | Before OTel | With OTel |
| --- | --- | --- |
| Libraries | Three vendor agents, configured three ways | The same concepts in all three languages |
| Following one order | Not possible across services | One trace covers all three |
| Changing vendor | Re-instrument every service | Change the Collector's exporter settings |

## What "open source" gives you here

- The code is free and public.
- It is maintained by a large community, including engineers from many competing monitoring vendors.
- It belongs to the **Cloud Native Computing Foundation (CNCF)**, the home of Kubernetes. OTel joined in May 2019 and reached **Graduated**, the highest maturity level, on 11 May 2026 ([CNCF project page](https://www.cncf.io/projects/opentelemetry/)).

## What OpenTelemetry is not

- It is **not a dashboard**. It has no screen where you view charts.
- It is **not a database**. It does not keep your data.
- It is **not a replacement for Datadog or Grafana**. It feeds them.

## Interview questions

<details>
<summary>What is OpenTelemetry, and what does it not do?</summary>

It is a vendor-neutral standard and toolset for generating, collecting and exporting telemetry: traces, metrics and logs. It does not store, visualise or alert on that data. A separate backend does.

</details>

<details>
<summary>Describe the path of telemetry from an app to a dashboard.</summary>

Instrumentation in the app creates the data, and the SDK batches and exports it over OTLP. The Collector receives it, processes it (filter, enrich, sample) and exports it to one or more backends. The backend stores it and shows dashboards and alerts.

</details>

<details>
<summary>What does "vendor-neutral" mean in practice?</summary>

Your application code depends only on OpenTelemetry, not on a vendor's library. To change or add a backend you edit the exporter configuration, usually in the Collector, and leave the application alone. Dashboards, alerts and saved queries still need to be rebuilt in the new tool.

</details>

<details>
<summary>Where did OpenTelemetry come from?</summary>

It was formed in 2019 by merging two projects with overlapping goals: **OpenTracing** (a tracing API) and **OpenCensus** (Google's tracing and metrics libraries). Having two competing "standards" was slowing adoption of both.

</details>
