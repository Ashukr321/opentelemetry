# Auto-Instrumentation

Auto-instrumentation collects telemetry from popular libraries **without changing your application code**. It is also called zero-code instrumentation, and it is the best place for a beginner to start.

## Coffee machine analogy

You press one button; the machine grinds, heats and brews at the right time. You did not need to learn the steps. But it only makes the drinks it knows, and it does not know that today is your friend's birthday.

Auto-instrumentation is the same. It knows HTTP, Express and PostgreSQL. It does not know what a "loyalty discount" is.

## What it does and does not capture

| Captured automatically | You must add yourself |
| --- | --- |
| Incoming and outgoing HTTP requests | Business steps, such as "apply coupon" |
| Database queries | Business values, such as order size |
| Calls to Redis, Kafka, gRPC and similar | Time spent in your own functions |
| Trace headers between services | Why something matters |

The hand-drawn overview says OTel records "how long functions take". For your **own** functions, that needs a manual span.

## How it works

| Language | Technique |
| --- | --- |
| Java | An agent (`-javaagent`) changes bytecode as classes load |
| Python | Wraps library functions at startup |
| Node.js | Wraps modules as they are imported |
| .NET | Uses the runtime's profiler hooks |
| Go | Compiled in advance, so options include eBPF and build-time tools |

## Try it in Node.js

```bash
npm install @opentelemetry/api @opentelemetry/auto-instrumentations-node
```

```bash
node --require @opentelemetry/auto-instrumentations-node/register app.js
```

In Java, no source change is needed at all:

```bash
java -javaagent:opentelemetry-javaagent.jar -jar shop.jar
```

## Real scenario: the legacy app nobody wants to touch

A company depends on a ten-year-old Java system. The original developers have left, and nobody wants to edit it.

They add the Java agent to the start command and restart. Traces appear, and they reveal that one report page runs hundreds of small queries. They found it without changing a line of the application.

## The best approach is both

Start with auto-instrumentation for coverage. Then add a few manual spans where the business value is, such as checkout, sign-up and search. This is the usual pattern in production.

## Interview questions

<details>
<summary>What is the difference between automatic and manual instrumentation?</summary>

Automatic hooks into known libraries and needs little or no code. Manual means calling the OTel API yourself to add spans, attributes and metrics. Automatic gives breadth; manual gives business meaning. Most teams use both.

</details>

<details>
<summary>How does Java auto-instrumentation work without code changes?</summary>

A Java agent, loaded with `-javaagent`, modifies the bytecode of supported libraries as the JVM loads them, inserting calls that create spans.

</details>

<details>
<summary>I added auto-instrumentation but see no spans. What do you check?</summary>

1. Is it loaded before the application code?
2. Is the library, and its version, supported?
3. Is the exporter endpoint correct and reachable, with the right port for the protocol?
4. Is sampling dropping everything?
5. Does the process exit before the batch is sent?

Switching to the console exporter quickly shows whether the problem is creating spans or sending them.

</details>

<details>
<summary>How would you add instrumentation to 100 services on Kubernetes?</summary>

Use the OpenTelemetry Operator. It can inject auto-instrumentation into pods based on an annotation, so teams do not have to change their images one at a time.

</details>
