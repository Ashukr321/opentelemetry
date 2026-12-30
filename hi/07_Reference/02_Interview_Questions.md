# इंटरव्यू के सवालों का संग्रह

ये सवाल कई विषयों को मिलाते हैं, जैसा असली इंटरव्यू में होता है। खोलने से पहले बोलकर जवाब दें। हर विषय के पेज पर उसके अपने सवाल भी हैं।

## शुरुआती

<details>
<summary>किसी non-technical व्यक्ति को OpenTelemetry समझाइए।</summary>

यह software के लिए parcel tracking जैसा है। आप "Pay" दबाते हैं, तो आपकी request कई systems से गुज़रती है। OpenTelemetry हर पड़ाव और उसमें लगा समय दर्ज करता है, इसलिए गड़बड़ होने पर engineers देख सकते हैं कि कहाँ हुई।

</details>

<details>
<summary>Observability के तीन स्तंभ कौन-से हैं?</summary>

Metrics (क्या गड़बड़ है?), traces (कहाँ है?) और logs (क्यों है?)। साझा trace ID से जुड़े हों, तो ये सबसे ज़्यादा काम आते हैं।

</details>

<details>
<summary>क्या OpenTelemetry मुफ़्त है?</summary>

Project मुफ़्त और open source है। Backend का ख़र्च फिर भी होता है: या तो vendor की fees, या खुद host करने पर servers और समय।

</details>

<details>
<summary>OpenTelemetry के साथ चलने वाले कुछ backends बताइए।</summary>

Traces के लिए Jaeger और Grafana Tempo, metrics के लिए Prometheus, और कई signals के लिए Datadog, New Relic, Dynatrace, Honeycomb और Grafana Cloud जैसे platforms।

</details>

## मध्यम

<details>
<summary>Span ख़त्म होने से लेकर screen पर दिखने तक क्या-क्या होता है?</summary>

Span processor उसे batch में डालता है। Exporter batch को OTLP से Collector को भेजता है, जो अपने processors लगाकर उसे आगे भेजता है। Backend उसे store करता है, trace ID से दूसरे spans के साथ जोड़ता है और trace दिखाता है।

</details>

<details>
<summary>Trace आधे रास्ते में रुक जाता है। कैसे जाँचेंगे?</summary>

आख़िरी service ढूँढें जिसका span है, और उसके अगले कदम को देखें। जाँचें कि अगली service instrument है, `traceparent` भेजा और पढ़ा जा रहा है, और कोई proxy उसे हटा नहीं रहा। देखें कि दोनों तरफ़ propagation format एक है और queue के पार context जा रहा है। Sampling में मेल न होने से भी खाली जगहें बनती हैं।

</details>

<details>
<summary>High cardinality को कैसे सँभालेंगे?</summary>

Metrics से user ID और पूरे URL जैसे असीमित attributes हटाएँ, route templates इस्तेमाल करें, और SDK views या Collector से attributes छाँटें। एक-एक user की जानकारी spans या logs में रखें।

</details>

<details>
<summary>OpenTelemetry, Jaeger और Prometheus में क्या फ़र्क़ है?</summary>

OpenTelemetry telemetry बनाता और पहुँचाता है। Jaeger traces रखता और दिखाता है। Prometheus metrics इकट्ठा करता, रखता और उन पर query चलाता है। तीनों एक-दूसरे के साथी हैं।

</details>

## कठिन

<details>
<summary>Kubernetes पर 200 microservices के लिए observability pipeline बनाइए।</summary>

- OpenTelemetry Operator से डाली गई auto-instrumentation, और ज़रूरी business कदमों के लिए manual spans।
- हर node पर एक Collector agent, जो OTLP लेता है और Kubernetes की जानकारी जोड़ता है।
- निजी data हटाने, tail sampling और routing के लिए gateway परत, जिसके आगे trace ID के हिसाब से load balancing हो।
- Request metrics sampling से **पहले** बनें, ताकि सही रहें।
- Gateway पर queues, retries और autoscaling, और Collectors की अपनी निगरानी।
- नामों के साझा नियम, जिनमें `service.name`, version और environment ज़रूरी हों।

इसके बाद मैं data की मात्रा, उसे कितने समय रखना है, ख़र्च और किसकी क्या ज़िम्मेदारी है, इस पर बात करूँगा।

</details>

<details>
<summary>Collector पर नज़र कौन रखता है?</summary>

वह अपनी telemetry खुद भेजता है। मना किए गए, छूटे और fail हुए data, queue के आकार और memory पर नज़र रखें। Alert किसी अलग रास्ते से आए, ताकि Collector बंद हो तो उसका alert भी साथ में गायब न हो।

</details>

<details>
<summary>80 services को vendor agent से OpenTelemetry पर कैसे ले जाएँगे?</summary>

धीरे-धीरे। Collector लगाएँ, एक team से शुरू करें, और तुलना के लिए data पुराने और नए दोनों backends को भेजें। बदली और न बदली services के बीच traces टूट सकते हैं, क्योंकि header format अलग हो सकते हैं; इसलिए बदलाव के दौरान कई propagators साथ चलाएँ। Dashboards और alerts दोबारा बनाएँ, एक-एक service बदलें, और अंत में पुराना agent हटाएँ।

</details>

<details>
<summary>Tracing का bill दोगुना हो गया। क्या करेंगे?</summary>

देखूँगा कि क्या बढ़ा, service और span के नाम से। Health checks, कोई नई शोर करने वाली instrumentation या बड़े attributes ढूँढूँगा। बेकार data हटाऊँगा, errors और धीमी requests बचाने वाली tail sampling लगाऊँगा और रखने का समय घटाऊँगा। फिर एक budget और मात्रा पर alert तय करूँगा, ताकि दोबारा अचानक ऐसा न हो।

</details>

<details>
<summary>अगर telemetry की वजह से ही system बंद हो जाए, तो क्या करेंगे?</summary>

पहले उसे बंद करूँगा: जिन भाषाओं में support है, वहाँ `OTEL_SDK_DISABLED=true` से SDK बंद हो जाता है, या sampling rate घटा दूँगा। फिर कारण ढूँढूँगा, जैसे app को रोकने वाला exporter, बिना सीमा की queue या तेज़ loop में बनते spans। Telemetry को data छोड़ देना चाहिए, application को रोकना नहीं।

</details>

## फटाफट सवाल

| सवाल | जवाब |
| --- | --- |
| OTLP gRPC का port? | 4317 |
| OTLP HTTP का port? | 4318 |
| Default propagation format? | W3C Trace Context |
| Header का नाम? | `traceparent` |
| Trace ID की लंबाई? | 16 bytes, 32 hex अक्षर |
| Span ID की लंबाई? | 8 bytes, 16 hex अक्षर |
| सबसे ज़रूरी resource attribute? | `service.name` |
| OTel किन दो projects से बना? | OpenTracing और OpenCensus |
| Library बनाने वाले किस पर निर्भर रहें? | सिर्फ़ API पर |

## इंटरव्यू से पहले

- याद से यह रास्ता बनाएँ: app, SDK, OTLP, Collector, backend।
- Debugging की एक कहानी तैयार रखें: क्या दिखा, सबूत, कारण और सुधार।
- OpenTelemetry की एक कमी जानें। संतुलित जवाब अनुभव दिखाते हैं।
