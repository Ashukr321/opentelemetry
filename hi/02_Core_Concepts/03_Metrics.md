# Metrics

**Metric** समय के साथ नापी गई एक संख्या है, जैसे हर सेकंड की requests या इस्तेमाल हो रही memory। Metrics को रखना सस्ता है, और dashboards और alerts के लिए ये सबसे अच्छे हैं।

## कार के dashboard का उदाहरण

- **Odometer** सिर्फ़ बढ़ता है। यह **counter** है।
- **Fuel gauge** ऊपर-नीचे होता है। यह **gauge** है।
- सारी यात्राओं को "10 मिनट से कम", "10 से 30" और "30 से ज़्यादा" में बाँट दें, तो वह **histogram** है।

## Instruments के प्रकार

| Instrument | कैसे बदलता है | उदाहरण |
| --- | --- | --- |
| Counter | सिर्फ़ बढ़ता है | कितने orders आए |
| UpDownCounter | आपके जोड़ने-घटाने से ऊपर-नीचे | Queue में कितने items हैं |
| Gauge | अभी का मान दर्ज करता है | CPU का तापमान |
| Histogram | मानों को दायरों में बाँटता है | Request में लगा समय |

Counter, UpDownCounter और Gauge के **observable** रूप भी हैं, जिन्हें हर बार metrics इकट्ठा करते समय एक callback से पढ़ा जाता है।

## उदाहरण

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

## औसत (average) धोखा क्यों देता है

दस checkouts हुए: नौ में 0.1 सेकंड लगे और एक में 10 सेकंड। औसत क़रीब 1.1 सेकंड है, जो किसी का भी सच नहीं है।

- **p50** (median) 0.1 सेकंड है: आम user ठीक है।
- सबसे धीमे user ने 10 सेकंड इंतज़ार किया: कोई तो परेशान है।

इसीलिए latency को **histogram** में दर्ज करते हैं, ताकि आप p95 या p99 पूछ सकें।

## असली उदाहरण: अचानक बढ़ा bill

एक developer metric में `user.id` attribute जोड़ देता है। 20 लाख users हों तो एक metric की 20 लाख अलग-अलग time series बन सकती हैं। Storage बढ़ता है, queries रेंगने लगती हैं और bill उछल जाता है।

इसे **high cardinality** कहते हैं: ऐसा attribute जिसके बहुत ज़्यादा अलग-अलग मान हों।

| Metric के लिए अच्छा attribute | Metric के लिए ख़राब attribute |
| --- | --- |
| `http.request.method` (गिने-चुने मान) | `user.id` (लाखों मान) |
| `payment.type` | `order.id` |
| `cloud.region` | Query string वाला पूरा URL |

User ID को **span** पर रखें। Traces एक-एक request की बारीकी के लिए ही बने हैं।

## इंटरव्यू के सवाल

<details>
<summary>Counter कब इस्तेमाल करेंगे और gauge कब?</summary>

Counter उन चीज़ों के लिए जो जुड़ती जाती हैं, जैसे कुल requests। फिर आप उसकी rate देखते हैं। Gauge अभी के ऐसे मान के लिए जो घट भी सकता है, जैसे तापमान या memory।

</details>

<details>
<summary>Cardinality क्या है और इससे फ़र्क़ क्यों पड़ता है?</summary>

यह किसी metric के attributes के अलग-अलग मेलों की गिनती है। हर मेल एक अलग time series है, इसलिए user ID जैसे attributes storage और ख़र्च कई गुना कर देते हैं। Metric के attributes ऐसे रखें जिनके मान कम और तय हों।

</details>

<details>
<summary>Latency के लिए histogram क्यों?</summary>

इसमें पूरा फैलाव बचा रहता है, इसलिए p95 और p99 निकाले जा सकते हैं। औसत धीमी requests को छिपा देता है। कई servers के histograms जोड़े भी जा सकते हैं, जबकि उनके p99 का औसत निकालना गलत होता है।

</details>

<details>
<summary>Exemplar क्या है?</summary>

Metric से जुड़ा एक नमूना माप, जिसके साथ उसकी trace ID भी होती है। इससे आप chart के उछाल पर click करके उस पल का असली trace खोल सकते हैं।

</details>
