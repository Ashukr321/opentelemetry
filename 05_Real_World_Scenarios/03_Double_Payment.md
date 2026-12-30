# A Payment Charged Twice

A customer paid once but was charged twice. Every service reports success, and there are no errors in the logs. A trace that crosses a queue explains why.

## The system

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../diagrams/svg/payment-queue-dark.svg">
  <img alt="Checkout, queue, payment worker and bank, in order" src="../diagrams/svg/payment-queue-light.svg">
</picture>

<details>
<summary>Text version</summary>

```text
Checkout → [queue] → Payment worker → Bank
```

</details>

The worker takes a message, charges the card, then confirms the message as done.

## What the trace shows

```text
checkout: publish payment.requested
├─ worker: process message (attempt 1)
│  └─ POST bank/charge      200 OK     31 s
└─ worker: process message (attempt 2)
   └─ POST bank/charge      200 OK      1 s
```

There are **two** processing spans for one message, and both succeeded.

## The cause

1. The bank was slow and took 31 seconds.
2. The queue assumes a worker has died after 30 seconds, and gives the message to another worker.
3. The second worker charged the card again.

No part failed. The **timing between the parts** was wrong, which is why no error was ever logged.

## The fix

- **Idempotency key:** send the same unique key with each attempt, so the bank ignores the repeat. This is the real fix.
- **Longer visibility timeout:** set it above the slowest realistic bank reply.
- **An alert** when a message is processed more than once.

## What made it visible

- Trace context was carried in the **message headers**, so both attempts joined the original trace.
- The worker added the attempt number as a span attribute.

Without the first, these would be two unrelated traces that each look perfect.

## Interview questions

<details>
<summary>How do you trace a request through a message queue?</summary>

The producer injects the trace context into message headers. The consumer extracts it and creates a CONSUMER span, using the context as its parent or as a span link. Links suit batches, where one consumer span relates to many producers.

</details>

<details>
<summary>What is idempotency and why does it matter with retries?</summary>

An idempotent operation has the same effect whether it runs once or several times. Queues and networks cause repeats, so payment requests need an idempotency key that lets the receiver recognise and ignore duplicates.

</details>

<details>
<summary>How can telemetry find a bug that produces no errors?</summary>

Traces show structure and timing, not only failures. Unexpected repeated spans, wrong order, long gaps and missing steps are all visible. Business metrics, such as charges per order, catch them too.

</details>
