# Metrics

A **metric** is a number measured over time, such as requests per second or memory in use. Metrics are cheap to store and ideal for dashboards and alerts.

## Car dashboard analogy

- The **odometer** only goes up. That is a **counter**.
- The **fuel gauge** goes up and down. That is a **gauge**.
- A list of every trip, grouped as "under 10 minutes", "10 to 30" and "over 30", is a **histogram**.

## The instruments

| Instrument | Behaviour | Example |
| --- | --- | --- |
| Counter | Only increases | Orders placed |
| UpDownCounter | Goes up and down by an amount you add | Items in a queue |
| Gauge | Records the current value | CPU temperature |
| Histogram | Groups values into ranges | Request duration |

Counter, UpDownCounter and Gauge also have **observable** versions, which are read by a callback each time metrics are collected.

## Example

```js
const { metrics } = require("@opentelemetry/api");
const meter = metrics.getMeter("shop");

const orders = meter.createCounter("shop.orders", {
  description: "Orders placed",
});
const duration = meter.createHistogram("shop.checkout.duration", {
  unit: "s",
});

orders.add(1, { "payment.type": "upi" });
duration.record(0.42, { "payment.type": "upi" });
```

## Why averages mislead

Ten checkouts: nine take 0.1 s and one takes 10 s. The average is about 1.1 s, which describes nobody.

- **p50** (median) is 0.1 s: a typical user is fine.
- The slowest user waited 10 s: somebody is suffering.

This is why latency is recorded as a **histogram**, so you can ask for p95 or p99.

## Real scenario: the exploding bill

A developer adds `user.id` as a metric attribute. With 2 million users, one metric can become 2 million separate time series. Storage grows, queries crawl and the bill jumps.

This is called **high cardinality**: an attribute with too many different values.

| Good metric attribute | Bad metric attribute |
| --- | --- |
| `http.request.method` (a handful of values) | `user.id` (millions) |
| `payment.type` | `order.id` |
| `cloud.region` | Full URL with query string |

Put the user ID on the **span** instead. Traces are designed for individual detail.

## Interview questions

<details>
<summary>When do you use a counter, and when a gauge?</summary>

A counter for things that accumulate, such as total requests. You then look at its rate. A gauge for a current value that can fall, such as temperature or memory used.

</details>

<details>
<summary>What is cardinality, and why does it matter?</summary>

It is the number of unique attribute combinations for a metric. Each combination is a separate time series, so attributes such as user ID can multiply storage and cost. Keep metric attributes to small, fixed sets of values.

</details>

<details>
<summary>Why use a histogram for latency?</summary>

It keeps the distribution, so you can calculate percentiles such as p95 and p99. An average hides slow outliers. Histograms from several servers can also be merged, whereas you cannot correctly average their p99 values.

</details>

<details>
<summary>What is an exemplar?</summary>

A sample measurement attached to a metric, together with the trace ID it came from. It lets you click a spike on a chart and open a real trace from that moment.

</details>
