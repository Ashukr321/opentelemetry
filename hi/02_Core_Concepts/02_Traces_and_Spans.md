# Traces और Spans

**Trace** एक request की पूरी कहानी है। **Span** उस कहानी का एक कदम है, जिसमें शुरू होने का समय, ख़त्म होने का समय और कुछ जानकारी होती है।

## Parcel delivery का उदाहरण

आपने एक parcel मँगवाया। Tracking page दिखाता है: pack हुआ (10 मिनट), छँटाई हुई (2 घंटे), van में है (3 घंटे), पहुँच गया।

- पूरा tracking page **trace** है।
- उसकी हर line एक **span** है।
- Tracking number **trace ID** है। वह हर line पर एक ही रहता है।

## Trace कैसा दिखता है

```text
GET /order                         4062 ms   ERROR
└─ place order                     4060 ms   ERROR
   └─ POST (call to payment)       4049 ms   ERROR
      └─ POST /charge              4009 ms   ERROR   ← payment-service
```

ये [lab](../04_Hands_On/README.md) के असली समय हैं, बस framework वाले spans हटा दिए गए हैं। इसे ऊपर से नीचे पढ़ें: हर कदम के अंदर उसके नीचे वाले कदम आते हैं। सबसे अंदर का धीमा span ही आमतौर पर असली दोषी होता है।

## Span के अंदर क्या होता है

| Field | उदाहरण | मतलब |
| --- | --- | --- |
| Name | `POST /charge` | इस कदम ने क्या किया |
| Trace ID | `7f129bde...` | Request के हर span में एक ही |
| Span ID | `931c...` | सिर्फ़ इसी span की |
| Parent span ID | `89b3...` | किस span ने इसे शुरू किया। Root में खाली |
| Start और end | | इनसे कुल समय निकलता है |
| Kind | `SERVER` | इसकी भूमिका: नीचे देखें |
| Attributes | `http.response.status_code = 500` | खोजने लायक जानकारी |
| Events | 12:01:03 पर एक exception | Span के दौरान हुई कोई घटना |
| Status | `Unset`, `Ok` या `Error` | Fail हुआ या नहीं |

## Span के प्रकार (kinds)

- **SERVER**: आने वाली request सँभालना
- **CLIENT**: बाहर call करना
- **PRODUCER** और **CONSUMER**: queue में भेजना, और queue से पढ़ना
- **INTERNAL**: app के अंदर का काम (default)

## खुद एक span बनाना

```js
const { trace, SpanStatusCode } = require("@opentelemetry/api");
const tracer = trace.getTracer("order-service");

await tracer.startActiveSpan("apply discount", async (span) => {
  try {
    span.setAttribute("app.coupon.code", "DIWALI20");
    await applyDiscount();
  } catch (err) {
    span.recordException(err);
    span.setStatus({ code: SpanStatusCode.ERROR });
    throw err;
  } finally {
    span.end(); // forget this and the span is never exported
  }
});
```

`span.end()` भूल गए तो span कभी भेजा ही नहीं जाता।

## असली उदाहरण: धीमा है, पर कोई error नहीं

एक travel site का search page 5 सेकंड लेता है। कुछ fail नहीं होता, इसलिए logs साफ़ दिखते हैं। Trace में आठ airline calls दिखती हैं, एक के बाद एक, हर एक क़रीब 600 ms की। उन्हें एक साथ (parallel) चलाने पर page लगभग सबसे धीमी call जितने समय में खुल जाता है।

**Trace की शक्ल खुद एक सुराग है।** सीढ़ी जैसी शक्ल का मतलब है कि कदम एक-दूसरे का इंतज़ार कर रहे हैं। बहुत सारे एक जैसे छोटे spans N+1 database query की निशानी हैं।

## इंटरव्यू के सवाल

<details>
<summary>Trace और span में क्या फ़र्क़ है?</summary>

Span एक काम है, जिसका समय नापा गया है। Trace उन spans का पेड़ है जिनकी trace ID एक है, और जो मिलकर एक request को शुरू से अंत तक दिखाते हैं।

</details>

<details>
<summary>Spans जुड़कर पेड़ कैसे बनते हैं?</summary>

हर span में अपनी trace ID और अपने parent की span ID होती है। जिसका parent नहीं, वह root है। Backend इन्हीं IDs से पेड़ बनाता है, इसलिए spans किसी भी क्रम में पहुँच सकते हैं।

</details>

<details>
<summary>Span के attribute और event में क्या फ़र्क़ है?</summary>

Attribute पूरे span के बारे में बताता है, जैसे HTTP method। Event उस दौरान किसी एक पल में हुई बात है, जैसे exception, और उसका अपना समय होता है।

</details>

<details>
<summary>Parent की जगह span link कब इस्तेमाल करेंगे?</summary>

जब एक span का संबंध कई spans से हो और उनमें से कोई एक उसका parent न हो। आम उदाहरण: एक batch job जो queue के 50 messages process करती है। उसका span उन 50 traces से link होता है।

</details>

<details>
<summary>क्या हर function के लिए span बनाना चाहिए?</summary>

नहीं। इसमें CPU, memory और पैसा लगता है, और ज़रूरी कदम छिप जाते हैं। Network calls, database queries और मतलब वाले business कामों के लिए spans बनाएँ।

</details>
