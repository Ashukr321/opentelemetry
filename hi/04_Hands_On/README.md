# Lab 1: आपका पहला distributed trace

इस lab में आप दो छोटी services चलाएँगे, उनमें से एक को धीमा और ख़राब बनाएँगे, और trace से गड़बड़ ढूँढेंगे। क़रीब 20 मिनट लगेंगे।

## क्या-क्या चाहिए

- Node.js 20.6 या उससे नया
- Docker, जिस पर Jaeger चलेगा (वह screen जहाँ आप traces देखेंगे)

## कदम 1: Jaeger चालू करें

```bash
docker run --rm --name jaeger -p 16686:16686 -p 4318:4318 cr.jaegertracing.io/jaegertracing/jaeger:2.23.0
```

इसे चलने दें। Port **16686** web page का है और **4318** पर HTTP वाला OTLP data आता है।

## कदम 2: project बनाएँ

एक नए terminal में:

```bash
mkdir otel-lab
cd otel-lab
npm init -y
npm install express @opentelemetry/api @opentelemetry/sdk-node @opentelemetry/auto-instrumentations-node
```

## कदम 3: OpenTelemetry चालू करें

`instrumentation.mjs` बनाएँ:

```js
import { NodeSDK } from "@opentelemetry/sdk-node";
import { getNodeAutoInstrumentations } from "@opentelemetry/auto-instrumentations-node";

const sdk = new NodeSDK({
  instrumentations: [getNodeAutoInstrumentations()],
});
sdk.start();

process.on("SIGTERM", () => sdk.shutdown().finally(() => process.exit(0)));
```

यहाँ endpoint नहीं लिखा है, क्योंकि default `http://localhost:4318` है और Jaeger वहीं सुन रहा है।

## कदम 4: fail होने वाली payment service

`payment.js` बनाएँ। यह 4 सेकंड रुकती है और फिर fail होती है, जैसे bank धीमा हो:

```js
const express = require("express");
const app = express();

app.post("/charge", async (req, res) => {
  // Pretend the bank is slow, then fails
  await new Promise((resolve) => setTimeout(resolve, 4000));
  res.status(500).json({ error: "bank timeout" });
});

app.listen(4001, () => console.log("payment on 4001"));
```

## कदम 5: उसे call करने वाली order service

`order.js` बनाएँ। `place order` नाम का span **manual** है। बाकी सब अपने आप बनता है।

```js
const express = require("express");
const { trace, SpanStatusCode } = require("@opentelemetry/api");

const tracer = trace.getTracer("order-service");
const app = express();

app.get("/order", (req, res) =>
  tracer.startActiveSpan("place order", async (span) => {
    try {
      span.setAttribute("app.order.items", 3);
      const r = await fetch("http://localhost:4001/charge", { method: "POST" });
      if (!r.ok) throw new Error(`payment failed: ${r.status}`);
      res.send("Order placed");
    } catch (err) {
      span.recordException(err);
      span.setStatus({ code: SpanStatusCode.ERROR, message: err.message });
      res.status(502).send("Could not place order");
    } finally {
      span.end();
    }
  }),
);

app.listen(4000, () => console.log("order on 4000"));
```

## कदम 6: हर service को नाम दें

`payment.env` बनाएँ:

```ini
OTEL_SERVICE_NAME=payment-service
OTEL_METRICS_EXPORTER=none
OTEL_LOGS_EXPORTER=none
```

`order.env` भी इन्हीं तीन lines से बनाएँ, बस नाम `order-service` रखें। Metrics और logs बंद हैं, क्योंकि Jaeger सिर्फ़ traces रखता है।

## कदम 7: दोनों चलाएँ

हर एक के लिए अलग terminal लें। ये commands Windows, macOS और Linux पर एक जैसी हैं।

```bash
node --env-file=payment.env --import ./instrumentation.mjs payment.js
```

```bash
node --env-file=order.env --import ./instrumentation.mjs order.js
```

<http://localhost:4000/order> खोलें। 4 सेकंड बाद "Could not place order" दिखेगा।

## कदम 8: दोषी को ढूँढें

1. <http://localhost:16686> खोलें।
2. `order-service` चुनें और **Find Traces** दबाएँ।
3. सबसे नया trace खोलें।

कुछ ऐसा दिखना चाहिए, साथ में Express framework के कुछ spans भी:

```text
order-service     GET /order       4062 ms  ERROR
order-service     place order      4060 ms  ERROR
order-service     POST             4049 ms  ERROR
payment-service   POST /charge     4009 ms  ERROR
```

दो services, एक trace। Order service तो बस इंतज़ार कर रही थी। **असली कारण payment service है।**

## ये भी आज़माएँ

- 4000 ms की देरी को 50 करें और success लौटाएँ। दोनों traces मिलाकर देखें।
- Payment service बंद कर दें। Trace में क्या बदला?
- `span.setAttribute("app.coupon", "WELCOME")` जोड़ें और Jaeger में इसे खोजें।

## काम न करे तो

| समस्या | यह करें |
| --- | --- |
| Jaeger में कोई service नहीं दिखती | एक request भेजें, 5 सेकंड रुकें, फिर refresh करें। Spans batch में जाते हैं |
| Service का नाम `unknown_service` है | `--env-file` option और file का नाम जाँचें |
| `ECONNREFUSED ...4318` | Jaeger नहीं चल रहा, या port 4318 पहले से इस्तेमाल में है |
| दो अलग-अलग traces | दोनों services को `--import ./instrumentation.mjs` के साथ चलाना ज़रूरी है |

## इंटरव्यू के सवाल

<details>
<summary>इस lab में payment का span उसी trace में कैसे जुड़ा?</summary>

Auto-instrumentation ने बाहर जाने वाली `fetch` call में `traceparent` header जोड़ा। Payment service ने उसे पढ़ा, वही trace ID इस्तेमाल की और call करने वाले span को अपना parent बनाया।

</details>

<details>
<summary>recordException और setStatus क्या करते हैं, और दोनों क्यों?</summary>

`recordException` error का प्रकार, message और stack trace जोड़ता है। `setStatus` span को fail हुआ बताता है। Exception दर्ज करने से status अपने आप **नहीं** बदलता, क्योंकि हो सकता है कि exception सँभाल ली गई हो और काम fail न हुआ हो।

</details>

<details>
<summary>कोई app एक भी trace नहीं भेज रहा। कैसे debug करेंगे?</summary>

पहले console exporter (`OTEL_TRACES_EXPORTER=console`) से देखें कि spans बन रहे हैं या नहीं। अगर दिखते हैं, तो दिक्कत भेजने में है: endpoint, port, protocol या network। अगर नहीं, तो load होने का क्रम, library support और sampling जाँचें।

</details>
