# Sampling: Keep the Useful Traces

Sampling means keeping only some traces. At high traffic, storing every one is expensive, and most are the same boring success.

## CCTV analogy

A shop does not keep every hour of video for ever. It keeps the hour with the break-in. Sampling should do the same: keep the errors and the slow requests, plus a small share of normal ones for comparison.

## Two approaches

| | Head sampling | Tail sampling |
| --- | --- | --- |
| Decided | When the trace **starts** | After the trace has **finished**, more or less |
| Where | In the SDK | In the Collector |
| Can it keep all errors? | **No.** It does not know yet | **Yes** |
| Cost | Very low | Needs memory to hold traces while waiting |
| Best for | High volume, simple needs | Keeping the interesting traces |

## Head sampling

Keep 10% of traces, with two settings and no code:

```bash
OTEL_TRACES_SAMPLER=parentbased_traceidratio
OTEL_TRACES_SAMPLER_ARG=0.1
```

**Parent-based** means "if the caller already decided, follow that decision". Without it, services decide separately and you get traces with missing pieces.

## Tail sampling

Add this processor to the Collector (it is in the contrib version):

```yaml
processors:
  tail_sampling:
    decision_wait: 10s
    num_traces: 50000
    policies:
      - name: keep-errors
        type: status_code
        status_code: { status_codes: [ERROR] }
      - name: keep-slow
        type: latency
        latency: { threshold_ms: 1000 }
      - name: keep-some-normal
        type: probabilistic
        probabilistic: { sampling_percentage: 5 }
```

A trace is kept if **any** of these policies says yes.

## Real scenario: the missing evidence

A ticket site samples 1% at the head to save money. A customer reports a failed payment, and there is a 99% chance that trace was thrown away.

They switch to tail sampling: all errors, everything over 1 second, and 5% of the rest. They store far less than 100%, and failures are there when support needs them.

## The catch with more than one Collector

Tail sampling needs **every span of a trace in the same Collector**. With several behind a normal load balancer, spans get scattered and decisions are made on partial traces.

The answer is two layers: the first routes by trace ID using the load-balancing exporter, and the second does the sampling.

## A warning about metrics

If you calculate request counts or error rates from sampled traces, they will be wrong. Create those metrics **before** sampling.

## Interview questions

<details>
<summary>What is the difference between head and tail sampling?</summary>

Head sampling decides at the start of a trace: it is cheap, but blind to the result. Tail sampling waits for the trace, then decides using status or duration: it is smarter, but needs memory and a Collector.

</details>

<details>
<summary>How would you keep 100% of errors and 5% of successful traces?</summary>

Tail sampling in the Collector, with a `status_code` policy for errors and a `probabilistic` policy at 5%. The SDKs must send everything, because the Collector cannot keep what was already dropped.

</details>

<details>
<summary>Why is parent-based sampling important?</summary>

It makes downstream services follow the first service's decision, carried in the `traceparent` flag. Otherwise each one decides alone and traces have gaps.

</details>

<details>
<summary>How do you scale tail sampling?</summary>

Use two tiers of Collectors. The first uses the load-balancing exporter to send all spans with the same trace ID to the same second-tier Collector, which then makes the sampling decision.

</details>
