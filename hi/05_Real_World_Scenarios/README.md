# ख़राब Food Delivery App को trace करना

एक ग्राहक order करता है और app बीच में fail हो जाता है। इसमें चार services शामिल थीं। Distributed trace कुछ ही सेकंड में दिखा देता है कि कौन-सी ख़राब हुई।

![हाथ से बना चित्र: order user, menu, payment और notification services से गुज़रता है, और trace दिखाता है कि payment service 4000 ms बाद fail हुई](../../resources/2.png)

## क्या हुआ

एक ग्राहक फ़ोन करता है: "order करते समय मेरा app बंद हो गया!" Manager को जवाब चाहिए।

Order इन जगहों से गुज़रता है:

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../diagrams/svg/hi/food-order-dark.svg">
  <img alt="Order mobile app से चार services होते हुए push gateway तक जाता है" src="../../diagrams/svg/hi/food-order-light.svg">
</picture>

<details>
<summary>शब्दों में</summary>

```text
Mobile app → User service → Menu service → Payment service → Notification service → Push gateway
```

</details>

हर service का अपना database और अपने logs हैं। कुछ तो टूटा है, पर **कहाँ**?

## Trace क्या दिखाता है

| Service | समय | नतीजा |
| --- | --- | --- |
| User service | 50 ms | ठीक |
| Menu service | 80 ms | ठीक |
| **Payment service** | **4000 ms** | **Error** |
| Notification service | (50 ms लगते) | चली ही नहीं, क्योंकि payment fail हुआ |

50 + 80 + 4000 = 4130 ms, यानी वही 4.13 सेकंड जो ग्राहक ने error दिखने से पहले इंतज़ार किया।

> **चित्र की एक बात।** उसमें notification service की 50 ms की पट्टी है, जिस पर "not sent" लिखा है। असली trace में जो कदम चला ही नहीं, उसका **span होता ही नहीं**। गायब span अपने आप में एक सुराग है।

नीचे के interactive version में ख़राब और सही order की तुलना करें।

## Team आगे क्या करती है

1. Payment का span खोलती है। उसके attributes में है: `server.address = bank-gateway` और `error.type = timeout`।
2. Trace ID से logs तक जाती है: `connection pool exhausted, waited 4000 ms`।
3. कारण: हाल के एक बदलाव ने connection pool 50 से घटाकर 5 कर दिया था।
4. पुरानी setting वापस लगाते ही errors बंद हो जाती हैं।

## App को और मज़बूत बनाना

Tracing गड़बड़ ढूँढती है। अच्छा design उसका असर कम करता है:

- **छोटा timeout।** 4 सेकंड की जगह 1 सेकंड में हार मान लें।
- **साफ़ message।** "Payment नहीं हुआ। आपके पैसे नहीं कटे हैं।" यह तभी लिखें जब सच हो, इसलिए पहले bank से पक्का करें।
- **Alert** payment की error rate पर, ताकि ग्राहक के फ़ोन से पहले team को पता चले।

## खुद बनाकर देखें

[Lab 1](../04_Hands_On/README.md) इसी गड़बड़ का छोटा रूप है।

## एक तरीका जो बार-बार काम आएगा

1. **पहचानें।** कोई metric या alert बताता है कि कुछ गड़बड़ है।
2. **दायरा घटाएँ।** कौन-सा route, region, version या ग्राहकों का समूह?
3. **Trace देखें।** एक ख़राब और एक सही trace खोलकर मिलाएँ।
4. **कारण जानें।** ख़राब trace की ID वाले logs पढ़ें।
5. **पक्का करें।** ठीक करें, फिर देखें कि वही metric सुधरा या नहीं।

**सही** trace से मिलाना वह कदम है जिसे लोग छोड़ देते हैं। इसी से फ़र्क़ जल्दी दिखता है।

## और उदाहरण

- [Sale में checkout धीमा पड़ना](02_Ecommerce_Sale.md): metrics, traces और logs का साथ में इस्तेमाल
- [एक payment दो बार कटना](03_Double_Payment.md): retry और queue के पार request का पीछा करना

इन पेजों की कंपनियाँ और संख्याएँ सिखाने के लिए बनाई गई हैं। गड़बड़ियाँ वही हैं जो असल में आम हैं।

## इंटरव्यू के सवाल

<details>
<summary>Distributed tracing क्या है?</summary>

एक request को कई services से गुज़रते हुए शुरू से अंत तक देखना। हर कदम पर समय वाला एक span दर्ज होता है, और एक साझा trace ID उन सबको जोड़ती है।

</details>

<details>
<summary>Payment span ने 4 सेकंड लिए। क्या इससे साबित होता है कि गलती payment service की है?</summary>

अकेले इससे नहीं। हो सकता है वह bank या database का इंतज़ार कर रही हो। उसके child spans देखें। ज़्यादातर समय किसी child में गया हो, तो समस्या और आगे है। कोई child न हो, तो समय उसी service में गया है या किसी ऐसी call में जो instrument नहीं है।

</details>

<details>
<summary>गायब span से क्या पता चलता है?</summary>

या तो वह कदम चला ही नहीं, अक्सर इसलिए कि पहले वाला fail हुआ; या वह service instrument नहीं है; या उस तक context नहीं पहुँचा; या उसका data खो गया। सही trace से मिलाकर देखने पर पता चलता है कि कौन-सी बात है।

</details>

<details>
<summary>इस समस्या से प्रभावित सभी ग्राहकों को कैसे ढूँढेंगे?</summary>

उस समय के ऐसे traces खोजें जिनमें payment span में error है, और उन्हें ग्राहक या order वाले attribute से बाँटें। यह तभी होगा जब ऐसा attribute जोड़ा गया हो और sampling में traces छूटे न हों।

</details>

<details>
<summary>एक धीमे endpoint को कैसे debug करेंगे, कदम-दर-कदम बताइए।</summary>

पहले latency के percentiles देखकर पक्का करूँगा कि समस्या है और कब शुरू हुई। फिर version, region और route से दायरा घटाऊँगा। धीमे traces खोलकर सबसे ज़्यादा समय लेने वाला span ढूँढूँगा और तेज़ trace से मिलाऊँगा। उसके बाद उस span के logs पढ़ूँगा, कारण ठीक करूँगा और देखूँगा कि p95 सुधरा या नहीं।

</details>

<details>
<summary>"कोई ऐसा मौका बताइए जब observability से समस्या सुलझाई हो।" इसका जवाब कैसे दें?</summary>

असली उदाहरण दें, चाहे अपने project का हो। बताएँ: क्या दिखा, दायरा कैसे घटाया, किस सबूत से कारण साबित हुआ, क्या ठीक किया और कैसे पक्का किया। नौकरी का अनुभव न हो, तो [lab](../04_Hands_On/README.md) से आपको एक सच्चा उदाहरण मिल जाता है।

</details>
