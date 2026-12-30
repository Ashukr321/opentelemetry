# Tracing a Broken Food Delivery App

A customer places an order and the app fails halfway. Four services were involved. A distributed trace shows which one broke in seconds.

![Hand-drawn scenario: an order passes through the user, menu, payment and notification services, and a trace shows the payment service failing after 4000 ms](../resources/2.png)

## The situation

A customer calls: "My app crashed while placing an order!" The manager wants answers.

The order passes through:

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../diagrams/svg/food-order-dark.svg">
  <img alt="An order travels from the mobile app through four services to the push gateway" src="../diagrams/svg/food-order-light.svg">
</picture>

<details>
<summary>Text version</summary>

```text
Mobile app → User service → Menu service → Payment service → Notification service → Push gateway
```

</details>

Each service has its own database and its own logs. Something broke, but **where**?

## What the trace shows

| Service | Time | Result |
| --- | --- | --- |
| User service | 50 ms | Fine |
| Menu service | 80 ms | Fine |
| **Payment service** | **4000 ms** | **Error** |
| Notification service | (would be 50 ms) | Never ran, because payment failed |

50 + 80 + 4000 = 4130 ms, the 4.13 seconds the customer waited before seeing an error.

> **One detail about the drawing.** It shows a 50 ms bar for the notification service, labelled "not sent". In a real trace a step that never ran has **no span at all**. A missing span is a clue in itself.

Use the interactive version below to compare the broken order with a healthy one.

## What the team does next

1. Open the payment span. Its attributes show `server.address = bank-gateway` and `error.type = timeout`.
2. Follow the trace ID to the logs: `connection pool exhausted, waited 4000 ms`.
3. The cause: a recent change reduced the connection pool from 50 to 5.
4. Restore the setting, and the errors stop.

## Making the app more robust

Tracing finds the fault. Good design softens it:

- **A shorter timeout.** Fail after 1 second, not 4.
- **A clear message.** "Payment did not go through. You have not been charged." That is only acceptable if it is true, so check with the bank first.
- **An alert** on the payment error rate, so the team knows before the customer calls.

## Build it yourself

[Lab 1](../04_Hands_On/README.md) is a small version of this exact failure.

## A method you can reuse

1. **Notice.** A metric or alert says something is wrong.
2. **Narrow.** Which route, region, version or customer group?
3. **Trace.** Open one bad trace and one good trace, and compare them.
4. **Explain.** Read the logs that share the bad trace's ID.
5. **Prove.** Fix it, then watch the same metric recover.

Comparing with a **good** trace is the step people skip. It quickly shows what is different.

## More scenarios

- [Checkout slows down during a sale](02_Ecommerce_Sale.md): metrics, traces and logs used together
- [A payment charged twice](03_Double_Payment.md): following a request through retries and a queue

The companies and numbers in these pages are invented for teaching. The failure patterns are common ones.

## Interview questions

<details>
<summary>What is distributed tracing?</summary>

Following a single request end to end as it moves through multiple services, by recording a timed span at each step and joining them with a shared trace ID.

</details>

<details>
<summary>The payment span took 4 seconds. Does that prove the payment service is at fault?</summary>

Not by itself. The service may be waiting for something else, such as a bank or database. Look at its child spans. If a child takes most of the time, the problem is further down. If there is no child, the time is spent in the service itself or in a call that is not instrumented.

</details>

<details>
<summary>What does a missing span tell you?</summary>

Either that step never ran, often because an earlier one failed, or the service is not instrumented, or context was not passed to it, or its data was lost. Comparing with a healthy trace helps you tell which.

</details>

<details>
<summary>How would you find all customers affected by this problem?</summary>

Search for traces where the payment span has an error in that time window, and group them by a customer or order attribute. That works only if such an attribute was added and the traces were not sampled away.

</details>

<details>
<summary>Walk me through how you would debug a slow endpoint.</summary>

I would check latency percentiles to confirm it and see when it started, then split by version, region and route to narrow it. I would open slow traces, find the span taking the most time and compare it with a fast trace. Then I would read that span's logs, fix the cause, and confirm p95 recovers.

</details>

<details>
<summary>Tell me about a time you used observability to fix a problem. How should I answer?</summary>

Use a real example, even from a personal project. Cover the symptom, how you narrowed it, the evidence that proved the cause, the fix, and how you confirmed it. If you have no work story, the [lab](../04_Hands_On/README.md) gives you a genuine one.

</details>
