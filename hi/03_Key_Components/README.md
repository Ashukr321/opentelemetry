# मुख्य हिस्से

OpenTelemetry कई हिस्सों से बना है और हर हिस्से का एक काम है। ये पाँच सीख लें, तो बाकी documentation समझ आने लगेगी।

![हाथ से बना चित्र: API, SDK, auto-instrumentation, Collector और OTLP, और ये आपस में कैसे जुड़ते हैं](../../resources/3.png)

## रसोई का उदाहरण

| हिस्सा | रसोई में | इसका काम |
| --- | --- | --- |
| [**API**](02_API_and_SDK.md) | Recipe card | वे commands जिनसे आपका code बताता है कि क्या नापना है |
| [**SDK**](02_API_and_SDK.md) | Chef | असली code जो नापने का काम करता है |
| [**Auto-instrumentation**](03_Auto_Instrumentation.md) | Smart coffee machine | लगभग बिना code लिखे data इकट्ठा करना |
| [**Collector**](04_Collector.md) | खाना बाहर भेजने वाला counter | Data लेना, साफ़ करना और सही जगह भेजना |
| [**OTLP**](05_OTLP.md) | Order की standard पर्ची | वह format जिसमें सब data आगे देते हैं |

## एक request, पाँचों हिस्सों से होकर

एक ग्राहक product page खोलता है।

1. **Auto-instrumentation** आने वाली HTTP request को पहचानती है और **API** से span शुरू करती है।
2. आपका अपना code **API** से एक attribute जोड़ता है: `app.product.id = 42`।
3. **SDK** पूरा हुआ span लेता है, sampling लागू करता है और उसे batch में रखता है।
4. SDK का exporter batch को **OTLP** format में भेजता है।
5. **Collector** उसे लेता है, निजी fields हटाता है और backend को भेज देता है।

## मुझे कौन-से हिस्से चाहिए?

| स्थिति | आपको चाहिए |
| --- | --- |
| Laptop पर आज़माना | SDK, auto-instrumentation और सीधे Jaeger को OTLP |
| Production system | पाँचों |
| दूसरों के लिए library लिखना | **सिर्फ़ API** |

## इंटरव्यू के सवाल

<details>
<summary>OpenTelemetry के मुख्य हिस्से बताइए।</summary>

API (जिसे code call करता है), SDK (उसका असली काम करने वाला code), instrumentation libraries जिनमें auto-instrumentation शामिल है, Collector (data process करने और आगे भेजने वाली अलग service) और OTLP (data भेजने का protocol)। Semantic conventions साझा नामों से इन्हें जोड़कर रखते हैं।

</details>

<details>
<summary>इनमें से कौन-सा हिस्सा ज़रूरी नहीं है?</summary>

Collector। SDK सीधे किसी भी ऐसे backend को भेज सकता है जो OTLP लेता है। Auto-instrumentation भी ज़रूरी नहीं, क्योंकि सारे spans हाथ से भी बनाए जा सकते हैं।

</details>

<details>
<summary>Sampling कहाँ होती है?</summary>

दो में से एक जगह। **Head sampling** trace शुरू होते ही SDK में तय होती है। **Tail sampling** Collector में तय होती है, जब trace का ज़्यादातर हिस्सा आ चुका होता है।

</details>
