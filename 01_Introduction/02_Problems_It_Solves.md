# What Problem Does It Solve?

OpenTelemetry solves two problems: **you cannot see what is happening inside modern software**, and **the tools that help you see used to lock you in**.

## Problem 1: one click, many services

In a single application, an error comes with a stack trace that points at the line. In a microservices system, one click may touch ten services, three databases and a queue. Each writes its own logs, on its own machine, in its own format.

So the hard question is no longer "what is the error?" but "**where** is the error?"

**How OTel helps:** it gives every request a unique **trace ID** and passes it from service to service, so all the pieces can be joined back into one story.

## Problem 2: vendor lock-in

Suppose you put Vendor A's library in 60 services. Two years later the bill triples. To leave, you must change the code in all 60 services, so you stay and pay.

**How OTel helps:** the code only knows OpenTelemetry. Changing vendor becomes a configuration change.

## Problem 3: every team measures differently

One team logs `status`, another `http_code`, a third `responseStatus`. Nobody can write one query across all of them.

**How OTel helps:** **semantic conventions** give common things agreed names. The HTTP status is always `http.response.status_code`.

## Problem 4: the signals do not connect

A metric tells you errors went up at 14:02. Then you search the logs by hand around 14:02 and hope.

**How OTel helps:** logs can carry the trace ID, and metrics can link to example traces, so you can move from "errors are up" to the exact failing request.

## Real scenario: the 3 a.m. incident

An alert fires: checkout is slow.

| Minute | Without OpenTelemetry | With OpenTelemetry |
| --- | --- | --- |
| 0 | Alert: checkout p95 is 6 s | Same alert |
| 5 | Search logs in the checkout service. Nothing wrong. | Open a slow trace. The time is all in `inventory-service`. |
| 20 | Wake the payments team. Not them. | The span shows one SQL query repeated 200 times. |
| 90 | Someone thinks to check inventory. | Already rolled back. |

The bug was the same. The difference is how quickly it was **located**. (The timings are illustrative.)

## When you may not need it yet

- A single small app with good logs and few users. Start with logs.
- A static website with no backend.

It earns its keep once a request crosses a network boundary, or once you care about changing tools later.

## Interview questions

<details>
<summary>What is the main problem OpenTelemetry solves?</summary>

Fragmented, proprietary instrumentation. Before it, each vendor had its own agents and formats, so data could not be joined across services and changing tools meant changing code. OTel standardises how telemetry is created, named and transported.

</details>

<details>
<summary>Why are logs alone not enough for microservices?</summary>

Logs are local to each service. Without a shared ID you cannot tell which lines belong to the same request, and they do not show parent-child relationships or where the time went. Traces provide the request's structure and timing, and logs then supply the detail.

</details>

<details>
<summary>What is the difference between monitoring and observability?</summary>

**Monitoring** checks for problems you predicted ("alert me if CPU is above 80%"). **Observability** is being able to answer questions you did not predict, using the data the system already emits ("why are only Android users in Pune seeing slow checkouts?").

</details>

<details>
<summary>Does OpenTelemetry remove vendor lock-in completely?</summary>

It removes it from **instrumentation and transport**, which is the expensive part to redo. Dashboards, alert rules and query languages still belong to the backend and need migrating.

</details>
