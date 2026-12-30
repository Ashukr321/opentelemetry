# Resources and Semantic Conventions

**Semantic conventions** are agreed names for common things. **Resources** describe who is sending the data. Together they make telemetry from different teams and languages comparable.

## Why names matter

Three teams record the same fact in three ways:

```text
status=500     http_code=500     responseStatus=500
```

Now nobody can write a single query for "all failed requests". With conventions, everyone writes:

```text
http.response.status_code=500
```

It is like addresses. If everyone writes the postcode in the same place, any sorting office can read it.

## Names worth knowing

| Attribute | Example |
| --- | --- |
| `service.name` | `payment-service` |
| `service.version` | `2.4.1` |
| `deployment.environment.name` | `production` |
| `http.request.method` | `POST` |
| `http.response.status_code` | `500` |
| `http.route` | `/orders/{id}` |
| `db.system.name` | `postgresql` |
| `error.type` | `timeout` |

You may still see older names such as `http.method` and `http.status_code`. They were replaced when the HTTP conventions became stable, so check which version your dashboards use.

## Resource or attribute?

- A **resource** describes the sender and stays the same for the life of the process: service name, version, region, host.
- A **span attribute** describes one operation: this request's route or status.

Set resources without touching code:

```bash
OTEL_SERVICE_NAME=payment-service
OTEL_RESOURCE_ATTRIBUTES=service.version=2.4.1,deployment.environment.name=production
```

## Naming your own attributes

- Check for an existing convention first.
- Use lower case with dots: `shop.coupon.code`.
- Start with your own prefix so you never clash with an official name.

## Real scenario: was it the deployment?

Errors rise at 16:10. The team groups errors by `service.version`:

- `2.4.0`: 0.1% errors
- `2.4.1`: 9% errors

The new version is at fault, and they roll back. One resource attribute answered the question. Without it, they would still be debating whether it was the network.

## Interview questions

<details>
<summary>What are semantic conventions and why do they matter?</summary>

Standard names and meanings for telemetry attributes, metrics and spans. They let backends provide ready-made dashboards and let you query across services and languages without translating names.

</details>

<details>
<summary>What is a resource in OpenTelemetry?</summary>

A set of attributes describing the entity that produces telemetry, such as service name, version, host or Kubernetes pod. It is attached to everything that the process emits.

</details>

<details>
<summary>Why use http.route instead of the full URL in a span name?</summary>

`/orders/{id}` groups every order into one operation. The full URL creates a new name for each order, which is high cardinality, so you cannot aggregate and storage grows.

</details>

<details>
<summary>Which resource attribute would you never leave out?</summary>

`service.name`. Without it, telemetry is labelled `unknown_service` and you cannot tell which service it came from. `service.version` and the environment are the next most useful.

</details>
