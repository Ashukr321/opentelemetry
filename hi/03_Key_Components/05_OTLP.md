# OTLP

OTLP, यानी **OpenTelemetry Protocol**, telemetry को एक जगह से दूसरी जगह भेजने का standard format है। यह SDKs, Collectors और backends की साझा भाषा है।

## Email का उदाहरण

आप Gmail से Outlook को email भेज सकते हैं, क्योंकि दोनों एक ही standard समझते हैं। किसी को दूसरे के लिए अलग code नहीं लिखना पड़ता। Telemetry के लिए यही काम OTLP करता है: जो भी OTLP बोलता है, वह OTLP बोलने वाले हर दूसरे से बात कर सकता है।

## ये ports याद कर लें

| Transport | Default port | ख़ास बात |
| --- | --- | --- |
| **gRPC** | **4317** | तेज़ और किफ़ायती, HTTP/2 पर चलता है |
| **HTTP** | **4318** | ज़्यादातर proxies और firewalls से निकल जाता है, browser से भी चलता है |

HTTP में हर signal का अपना path है:

```text
http://localhost:4318/v1/traces
http://localhost:4318/v1/metrics
http://localhost:4318/v1/logs
```

Data आमतौर पर Protobuf में होता है, जो एक छोटा binary format है। HTTP में JSON भी चलता है, जो debugging के समय पढ़ने में आसान है।

## बिना code के set करें

```bash
OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318
OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
```

`OTEL_EXPORTER_OTLP_ENDPOINT` एक **base** URL है, और `/v1/traces` SDK खुद जोड़ता है। सिर्फ़ traces वाला `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT` जैसा लिखा है वैसा ही इस्तेमाल होता है, इसलिए वहाँ path आपको खुद लिखना है।

## असली उदाहरण: "connection refused", जबकि सब चल रहा है

Developer को export की errors दिखती हैं, पर Collector चालू है। तीन आम कारण:

1. **Protocol के हिसाब से port गलत।** HTTP को 4317 पर, या gRPC को 4318 पर भेजना।
2. **Container के अंदर `localhost`।** वहाँ इसका मतलब वही container है। Service का नाम लिखें, जैसे `http://collector:4318`।
3. **Collector सिर्फ़ `localhost` पर सुन रहा है।** दूसरे containers उस तक नहीं पहुँच सकते। Endpoint को `0.0.0.0:4318` करें, और ध्यान रखें कि यह port internet पर खुला न हो।

## इंटरव्यू के सवाल

<details>
<summary>OTLP क्या है?</summary>

OpenTelemetry Protocol: traces, metrics और logs को gRPC या HTTP पर भेजने और उनका format तय करने वाली vendor-neutral specification।

</details>

<details>
<summary>Ports 4317 और 4318 क्या हैं?</summary>

4317 gRPC वाले OTLP का default port है, और 4318 HTTP वाले OTLP का।

</details>

<details>
<summary>gRPC की जगह HTTP कब चुनेंगे?</summary>

जब बीच में ऐसे proxies या firewalls हों जो HTTP/2 ठीक से न सँभालें, जब browser से भेजना हो, या जब dependencies कम रखनी हों। अंदरूनी services के बीच भारी traffic के लिए gRPC अच्छा है।

</details>

<details>
<summary>Standard protocol होने से क्या फ़र्क़ पड़ता है?</summary>

इसके बिना हर SDK को हर backend के लिए अलग exporter चाहिए होता। OTLP में हर SDK एक ही format भेजता है और हर backend वही लेता है, इसलिए अलग adapter नहीं बनाने पड़ते।

</details>
