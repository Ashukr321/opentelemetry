# एक payment दो बार कटना

एक ग्राहक ने एक बार payment किया, पर पैसे दो बार कटे। हर service कहती है कि सब सफल रहा, और logs में कोई error नहीं। Queue के पार जाने वाला trace इसका कारण बताता है।

## System कैसा है

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../diagrams/svg/hi/payment-queue-dark.svg">
  <img alt="Checkout, queue, payment worker और bank, इसी क्रम में" src="../../diagrams/svg/hi/payment-queue-light.svg">
</picture>

<details>
<summary>शब्दों में</summary>

```text
Checkout → [queue] → Payment worker → Bank
```

</details>

Worker एक message लेता है, card से पैसे काटता है, फिर बताता है कि message पूरा हुआ।

## Trace क्या दिखाता है

```text
checkout: publish payment.requested
├─ worker: process message (attempt 1)
│  └─ POST bank/charge      200 OK     31 s
└─ worker: process message (attempt 2)
   └─ POST bank/charge      200 OK      1 s
```

एक message के लिए **दो** processing spans हैं, और दोनों सफल रहे।

## कारण

1. Bank धीमा था और उसने 31 सेकंड लिए।
2. Queue 30 सेकंड बाद मान लेती है कि worker बंद हो गया, और message दूसरे worker को दे देती है।
3. दूसरे worker ने card से दोबारा पैसे काट लिए।

कोई हिस्सा fail नहीं हुआ। गड़बड़ **हिस्सों के बीच के समय** में थी, इसीलिए कोई error दर्ज नहीं हुई।

## सुधार

- **Idempotency key:** हर कोशिश के साथ वही अलग पहचान वाली key भेजें, ताकि bank दोहराव को अनदेखा करे। असली सुधार यही है।
- **लंबा visibility timeout:** इसे bank के सबसे धीमे संभावित जवाब से ज़्यादा रखें।
- **Alert**, जब कोई message एक से ज़्यादा बार process हो।

## यह दिख कैसे पाया

- Trace context **message headers** में गया था, इसलिए दोनों कोशिशें मूल trace में जुड़ीं।
- Worker ने कोशिश की संख्या span attribute में लिखी थी।

पहली बात न होती, तो ये दो अलग traces होते और दोनों बिल्कुल सही दिखते।

## इंटरव्यू के सवाल

<details>
<summary>Message queue से गुज़रने वाली request को कैसे trace करेंगे?</summary>

Producer trace context को message headers में डालता है। Consumer उसे निकालकर CONSUMER span बनाता है, और context को parent या span link की तरह इस्तेमाल करता है। Batch में links बेहतर हैं, जहाँ एक consumer span कई producers से जुड़ा होता है।

</details>

<details>
<summary>Idempotency क्या है और retry में क्यों ज़रूरी है?</summary>

ऐसा काम जिसका असर एक बार चले या कई बार, एक ही रहे। Queues और networks में दोहराव होता ही है, इसलिए payment requests में idempotency key चाहिए, जिससे लेने वाला दोहराव पहचानकर अनदेखा कर सके।

</details>

<details>
<summary>जिस bug से कोई error न आए, उसे telemetry कैसे पकड़ती है?</summary>

Traces सिर्फ़ failures नहीं, ढाँचा और समय भी दिखाते हैं। बार-बार आए spans, गलत क्रम, लंबे अंतराल और गायब कदम सब दिखते हैं। Business metrics, जैसे हर order पर कितनी बार पैसे कटे, भी इन्हें पकड़ते हैं।

</details>
