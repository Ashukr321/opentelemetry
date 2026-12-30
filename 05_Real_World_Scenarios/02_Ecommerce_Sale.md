# Checkout Slows Down During a Sale

A shop starts its festival sale at midnight. Traffic is eight times normal, and checkout becomes painfully slow. This scenario uses all three signals together.

## Step 1: a metric raises the alarm

```text
http.server.request.duration   route=/checkout
p50: 0.3 s → 0.4 s
p95: 0.9 s → 7.8 s
```

The median barely moved, but the slowest 5% are suffering badly. An average would have hidden much of this.

## Step 2: narrow it down

The team splits p95 by attribute:

| Split by | Result |
| --- | --- |
| Region | The same everywhere |
| Service version | The same version everywhere |
| Coupon used? | **With coupon 7.9 s, without 0.5 s** |

They can do this because somebody added `app.coupon.used` as an attribute. It is a yes/no value, so it is safe on a metric.

## Step 3: a trace shows where

```text
POST /checkout                 7900 ms
├─ reserve stock                 60 ms
├─ validate coupon             7500 ms
│  ├─ SELECT coupon_rules        35 ms
│  ├─ SELECT coupon_rules        36 ms
│  └─ ... 200 more, one after another
└─ create payment               280 ms
```

This is an **N+1 query**: one database query per rule instead of one for all. Nobody noticed with 5 rules. The sale team had added 200.

## Step 4: the fix

- **Now:** cache the coupon rules for one minute.
- **This week:** load all the rules in a single query.
- **For next time:** load-test with realistic sale data, not just more traffic.

p95 returns to under a second.

## What made this quick

1. Latency was stored as a histogram, so p95 was available.
2. A business attribute separated the affected users from the rest.
3. Database calls were instrumented automatically.

Take away any one and it becomes a long night.

## Interview questions

<details>
<summary>What is an N+1 query, and how does it look in a trace?</summary>

Code runs one query for a list and then another for every item in it. In a trace, you see many short, almost identical database spans in a row under one parent. The fix is a join or a single batched query.

</details>

<details>
<summary>p50 is fine but p99 is terrible. What does that suggest?</summary>

A subset of requests hits a different path: a particular feature, customer, shard, cold cache or lock. Split the data by attributes to find what the slow requests have in common.

</details>

<details>
<summary>How would you prepare observability for a big sale?</summary>

Agree on targets for the key journeys, build a dashboard for them, and set alerts on error rate and p95. Check that sampling still keeps errors, load-test the Collector as well as the app, and rehearse finding a deliberately injected fault.

</details>
