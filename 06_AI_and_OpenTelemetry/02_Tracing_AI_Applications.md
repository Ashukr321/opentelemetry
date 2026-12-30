# Tracing AI Applications

The previous page was about AI helping observability. This one is the reverse: using OpenTelemetry to see inside an app that calls a large language model (LLM).

## Why AI apps need tracing

An LLM feature can go wrong with no error at all:

- The answer is slow, but which step was slow?
- The bill doubled, but which feature used the tokens?
- The answer is wrong, but was the right document even found?

## What a trace looks like

A support chatbot looks up documents, then asks a model:

```text
POST /chat                           3.4 s
├─ embed question                    0.1 s
├─ search documents                  0.2 s
└─ chat <model name>                 3.0 s
     gen_ai.usage.input_tokens  = 6200
     gen_ai.usage.output_tokens = 310
```

6,200 input tokens for a short question suggests that too much document text is being sent. That is slower and more expensive than it needs to be.

## Standard attribute names

OpenTelemetry has **GenAI semantic conventions**:

| Attribute | Meaning |
| --- | --- |
| `gen_ai.operation.name` | What was done, such as `chat` |
| `gen_ai.provider.name` | Who provides the model |
| `gen_ai.request.model` | The model you asked for |
| `gen_ai.usage.input_tokens` | Tokens sent |
| `gen_ai.usage.output_tokens` | Tokens received |
| `gen_ai.response.finish_reasons` | Why the model stopped |

> These conventions are **still in development**, and names have changed before. In 2026 they moved to [their own repository](https://github.com/open-telemetry/semantic-conventions-genai). Check there before you build dashboards on them.

## Example

```js
const span = trace.getActiveSpan();
span?.setAttributes({
  "gen_ai.operation.name": "chat",
  "gen_ai.request.model": modelName,
  "gen_ai.usage.input_tokens": usage.inputTokens,
  "gen_ai.usage.output_tokens": usage.outputTokens,
  "app.feature": "support-chat", // your own: which feature to bill
});
```

`modelName` and `usage` come from your provider's response, and field names differ between providers.

## Be careful with prompts

Prompts and answers often contain personal data. Do not record the full text by default. If you need it for debugging, do it for a small sample, remove personal details, limit access and delete it soon.

## Real scenario: the costly retry

An AI assistant's bill triples while traffic stays flat. A trace for one question shows **four** model calls. The model's reply sometimes was not valid JSON, so the code quietly retried up to three times.

The team asks for structured output, limits retries to one, and adds an alert on tokens per request.

## Interview questions

<details>
<summary>What would you monitor in an LLM application?</summary>

Latency, including time to first token when streaming, input and output tokens, cost per feature, error and retry rates, finish reasons, and the quality of retrieval steps. Answer quality needs separate evaluation, as telemetry alone cannot judge it.

</details>

<details>
<summary>Why trace an AI agent rather than just log its calls?</summary>

An agent makes a chain of model and tool calls, and later steps depend on earlier ones. A trace keeps that order and nesting, so you can see loops, repeated calls and the step where it went wrong.

</details>

<details>
<summary>Should prompts be stored in traces?</summary>

Not by default. They may hold personal or confidential data and can be very large. Record metadata such as model and token counts, and capture content only when needed, with redaction, limited access and short retention.

</details>
