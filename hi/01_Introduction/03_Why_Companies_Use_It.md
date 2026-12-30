# कंपनियाँ इसे इतना क्यों अपनाती हैं?

कंपनियाँ OpenTelemetry इसलिए चुनती हैं क्योंकि code में इसे एक बार जोड़ना होता है, data पर नियंत्रण अपना रहता है, और monitoring tool बदलने के लिए code दोबारा नहीं लिखना पड़ता।

## Teams ये कारण बताती हैं

**1. बदलने की आज़ादी।** Instrumentation सबसे महँगा हिस्सा है। वह vendor-neutral हो तो आप vendor से मोलभाव कर सकते हैं, दो tools साथ चला सकते हैं, या अपना खुद का stack लगा सकते हैं।

**2. सब इसे support करते हैं।** बड़े observability vendors और cloud providers OTel data लेते हैं, इसलिए इसे चुनने से शायद ही कोई रास्ता बंद होता है।

**3. हर भाषा में एक ही तरीका।** Java, Go, Python, JavaScript, .NET, PHP, Ruby और दूसरी भाषाओं में concepts एक जैसे हैं। Team बदलने पर developer को शुरू से नहीं सीखना पड़ता।

**4. Code बदले बिना नतीजे।** Auto-instrumentation से लोकप्रिय frameworks के काम के traces पहले ही दिन मिल सकते हैं।

**5. ख़र्च पर नियंत्रण।** Monitoring का bill आमतौर पर data के साथ बढ़ता है। Collector बेकार data, जैसे health checks, store होने से *पहले* हटा सकता है।

**6. Privacy पर नियंत्रण।** Collector data के आपके network से बाहर जाने से पहले email या card number हटा सकता है।

**7. भरोसेमंद चुनाव।** यह CNCF का graduated project है और इसे कोई एक कंपनी नहीं, पूरी community चलाती है।

जिन संगठनों ने खुलकर बताया है कि वे इसे इस्तेमाल करते हैं, उनकी सूची official [adopters page](https://opentelemetry.io/ecosystem/adopters/) पर है।

## यह कहाँ-कहाँ मिलेगा

| क्षेत्र | आम इस्तेमाल |
| --- | --- |
| E-commerce | Sale के समय checkout को कौन-सी service धीमा कर रही है, यह ढूँढना |
| Banking और fintech | एक payment को कई अंदरूनी systems में follow करना |
| Streaming और media | दर्शकों की शिकायत से पहले धीमा region पकड़ना |
| SaaS platforms | पता करना कि असर एक ग्राहक पर है या सब पर |
| AI products | हर model call के tokens, ख़र्च और latency देखना |

## दूसरे विकल्पों से तुलना

| विकल्प | किसमें अच्छा है | क्या कमी है |
| --- | --- | --- |
| **OpenTelemetry** | Traces, metrics और logs की ऐसी instrumentation जो कहीं भी चले | Backend फिर भी चाहिए, और सीखने को ज़्यादा हिस्से हैं |
| **Vendor agent** (जैसे Datadog का) | जल्दी setup, आपस में जुड़े features | Instrumentation उसी vendor से बँध जाती है |
| **Prometheus** | Metrics इकट्ठा करना, store करना और alert भेजना | सिर्फ़ metrics। अक्सर OTel के *साथ* इस्तेमाल होता है |
| **Jaeger** | Traces store करना और दिखाना | यह backend है, instrumentation library नहीं |

## असली उदाहरण: bill कम करना

एक कंपनी देखती है कि उसके store किए गए spans का बड़ा हिस्सा health-check requests का है। हर service से हर कुछ सेकंड में बस यही पूछा जाता है, "ज़िंदा हो?"

वे Collector में एक filter जोड़ देते हैं। न कोई service दोबारा deploy हुई, न किसी developer का काम रुका, और बेकार data vendor तक पहुँचना बंद हो गया। यह filter आप [Collector pipeline बनाना](../04_Hands_On/02_Collector_Pipeline.md) में देख सकते हैं।

## इसकी सच्ची कमियाँ

- **सीखने में समय लगता है।** API, SDK, Collector, OTLP और exporters, एक साथ बहुत-से नए शब्द हैं।
- **हर भाषा में तैयारी एक जैसी नहीं है।** Traces ज़्यादातर भाषाओं में stable हैं, जबकि logs कुछ भाषाओं में, जैसे JavaScript में, अभी बन रहे हैं। [Status table](https://opentelemetry.io/docs/languages/) देख लें।
- **Collector को किसी को चलाना पड़ता है।** यह एक और service है, जिसकी निगरानी और upgrade करना होता है।

## इंटरव्यू के सवाल

<details>
<summary>Manager पूछें कि vendor के अपने agent की जगह OTel क्यों, तो क्या कहेंगे?</summary>

Vendor का agent शुरू करने में तेज़ है, पर instrumentation को उससे बाँध देता है। OTel में instrumentation हमारी रहती है, data एक से ज़्यादा backends को जा सकता है, और ख़र्च घटाने के लिए उसे filter कर सकते हैं। अगर हमारे पास दो-चार services ही हैं और vendor से खुश हैं, तो उनका agent भी ठीक चुनाव है। वैसे भी कई vendors अब OTel data लेते हैं।

</details>

<details>
<summary>क्या OpenTelemetry, Prometheus की जगह लेता है?</summary>

नहीं। Prometheus metrics store करता है, उन पर query चलाता है और alerts भेजता है। OTel में storage है ही नहीं। दोनों साथ काम करते हैं: Collector, Prometheus endpoints से data ले सकता है और Prometheus को metrics भेज भी सकता है।

</details>

<details>
<summary>OpenTelemetry से monitoring का ख़र्च कैसे घटता है?</summary>

Bill बनने से पहले data कम करके: traces की sampling, health checks और debug logs को filter करना, और high-cardinality attributes हटाना। यह सब Collector में हो तो application नहीं बदलना पड़ता।

</details>

<details>
<summary>OpenTelemetry अपनाने की कमियाँ क्या हैं?</summary>

एक vendor agent के मुकाबले सीखने में ज़्यादा समय लगता है, अलग-अलग भाषाओं और signals की तैयारी एक जैसी नहीं है, और Collector नाम का एक और हिस्सा चलाना पड़ता है। Backend भी चुनना होता है और उसके पैसे देने या उसे खुद host करना पड़ता है।

</details>
