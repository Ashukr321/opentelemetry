# The Three Signals

A **signal** is a type of telemetry. OpenTelemetry's three main signals are traces, metrics and logs, and each answers a different question.

| Signal | Answers | Hospital comparison |
| --- | --- | --- |
| **Metrics** | *Is* something wrong? | The heart-rate monitor: a number over time |
| **Traces** | *Where* is it wrong? | The patient's route through each department |
| **Logs** | *Why* is it wrong? | The doctor's written notes |

## How they work together

An online shop's checkout breaks. Here is a typical investigation:

1. A **metric** raises the alarm: the error rate went from 0.1% to 12%.
2. A **trace** of a failed order shows the error is in `payment-service`.
3. A **log** from that span says: `card provider certificate expired`.

Remove any one and the job gets harder. Metrics alone do not say where. Logs alone do not say which service to look at first.

## Which one should I use?

| I want to... | Use |
| --- | --- |
| Get an alert when things get slow | Metric |
| Draw a chart of traffic over a month | Metric |
| Find the slow step in one request | Trace |
| See which services call each other | Trace |
| Read the exact error message | Log |
| Keep an audit record of an event | Log |

## Other things on the list

- **Baggage** is key-value data that travels with a request, such as a customer tier. It is a helper for the signals. See [context propagation](05_Context_Propagation.md).
- **Profiles** show which lines of code use the CPU and memory. This is the newest signal and is still in development.

## Interview questions

<details>
<summary>What are the three main signals in OpenTelemetry?</summary>

Traces (the path of one request), metrics (numbers aggregated over time) and logs (timestamped records of events). Baggage is also supported, for passing context along, and profiles are in development.

</details>

<details>
<summary>An alert says latency is high. Which signal do you look at next?</summary>

The alert came from a metric. Next I open a slow **trace** from the same period to find which span takes the time, then read the **logs** with that trace ID to find out why.

</details>

<details>
<summary>Why not send everything as logs?</summary>

Counting millions of log lines to draw a graph is slow and expensive, while a metric stores just the numbers. Logs also do not capture parent-child timing the way spans do. Each signal is shaped for its own question.

</details>
