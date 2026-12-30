# Resources और Semantic Conventions

**Semantic conventions** आम चीज़ों के तय किए हुए नाम हैं। **Resources** बताते हैं कि data कौन भेज रहा है। दोनों मिलकर अलग-अलग teams और भाषाओं की telemetry को तुलना लायक बनाते हैं।

## नाम क्यों मायने रखते हैं

तीन teams एक ही बात तीन तरह से लिखती हैं:

```text
status=500     http_code=500     responseStatus=500
```

अब "सारी fail हुई requests" के लिए कोई एक query नहीं लिख सकता। Conventions हों तो सब यही लिखते हैं:

```text
http.response.status_code=500
```

यह पते जैसा है। सब लोग pin code एक ही जगह लिखें, तो कोई भी डाकघर उसे पढ़ लेता है।

## याद रखने लायक नाम

| Attribute | उदाहरण |
| --- | --- |
| `service.name` | `payment-service` |
| `service.version` | `2.4.1` |
| `deployment.environment.name` | `production` |
| `http.request.method` | `POST` |
| `http.response.status_code` | `500` |
| `http.route` | `/orders/{id}` |
| `db.system.name` | `postgresql` |
| `error.type` | `timeout` |

`http.method` और `http.status_code` जैसे पुराने नाम अब भी दिख सकते हैं। HTTP conventions stable होने पर ये बदल गए, इसलिए देख लें कि आपके dashboards कौन-सा version इस्तेमाल करते हैं।

## Resource या attribute?

- **Resource** भेजने वाले के बारे में बताता है और process के चलने तक वही रहता है: service का नाम, version, region, host।
- **Span attribute** एक काम के बारे में बताता है: इस request का route या status।

Code छुए बिना resources set करें:

```bash
OTEL_SERVICE_NAME=payment-service
OTEL_RESOURCE_ATTRIBUTES=service.version=2.4.1,deployment.environment.name=production
```

## अपने attributes के नाम रखना

- पहले देखें कि कोई convention पहले से है या नहीं।
- छोटे अक्षर और dots इस्तेमाल करें: `shop.coupon.code`।
- अपने prefix से शुरू करें, ताकि किसी official नाम से टकराव न हो।

## असली उदाहरण: क्या गड़बड़ deployment से हुई?

16:10 पर errors बढ़ीं। Team ने errors को `service.version` से बाँटा:

- `2.4.0`: 0.1% errors
- `2.4.1`: 9% errors

गलती नए version की है, और वे पुराना version वापस लगा देते हैं। एक resource attribute ने जवाब दे दिया। वह न होता तो अभी तक बहस चल रही होती कि कहीं network तो ख़राब नहीं।

## इंटरव्यू के सवाल

<details>
<summary>Semantic conventions क्या हैं और क्यों ज़रूरी हैं?</summary>

Telemetry के attributes, metrics और spans के standard नाम और मतलब। इनसे backends बने-बनाए dashboards दे पाते हैं, और आप अलग-अलग services और भाषाओं पर एक ही query चला सकते हैं।

</details>

<details>
<summary>OpenTelemetry में resource क्या है?</summary>

Attributes का समूह जो telemetry भेजने वाले के बारे में बताता है, जैसे service का नाम, version, host या Kubernetes pod। यह उस process की भेजी हर चीज़ के साथ जुड़ा होता है।

</details>

<details>
<summary>Span के नाम में पूरे URL की जगह http.route क्यों?</summary>

`/orders/{id}` सारे orders को एक ही operation में रखता है। पूरा URL हर order के लिए नया नाम बना देता है, यानी high cardinality। तब जोड़कर देखना संभव नहीं रहता और storage बढ़ता है।

</details>

<details>
<summary>कौन-सा resource attribute कभी नहीं छोड़ेंगे?</summary>

`service.name`। इसके बिना telemetry पर `unknown_service` लिखा आता है और पता नहीं चलता कि वह किस service की है। इसके बाद `service.version` और environment सबसे काम के हैं।

</details>
