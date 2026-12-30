# ज़रूरी शब्दावली

OpenTelemetry का आसान हिन्दी शब्दकोश। इस पेज पर कोई शब्द ढूँढने के लिए `Ctrl` + `F` दबाएँ।

## शुरुआती शब्द

| शब्द | आसान मतलब |
| --- | --- |
| **Telemetry** | System अपने बारे में जो data भेजता है |
| **Observability** | System के भेजे data से यह समझ पाना कि उसके अंदर क्या हो रहा है |
| **OpenTelemetry (OTel)** | Telemetry बनाने और पहुँचाने का open standard और tools |
| **CNCF** | Cloud Native Computing Foundation, जहाँ OpenTelemetry और Kubernetes हैं |
| **Instrumentation** | वह code जो telemetry बनाता है |
| **Signal** | Telemetry का एक प्रकार: traces, metrics या logs |
| **Backend** | Data रखने और दिखाने वाला tool, जैसे Jaeger या Datadog |
| **Vendor-neutral** | किसी एक कंपनी के product से बँधा नहीं |

## Traces

| शब्द | आसान मतलब |
| --- | --- |
| **Trace** | एक request का पूरा सफ़र |
| **Span** | Trace का एक कदम, जिसका समय नापा गया है |
| **Root span** | पहला span, जिसका कोई parent नहीं |
| **Trace ID** | Trace के हर span में मौजूद एक ही पहचान |
| **Attribute** | Key-value जानकारी, जैसे `http.request.method = GET` |
| **Span event** | Span के दौरान किसी एक पल में हुई घटना |
| **Span link** | ऐसे span से जोड़ जो संबंधित है पर parent नहीं |
| **Distributed tracing** | एक request को कई services के पार देखना |

## Metrics

| शब्द | आसान मतलब |
| --- | --- |
| **Counter** | संख्या जो सिर्फ़ बढ़ती है |
| **Gauge** | अभी का मान, जो घटता-बढ़ता है |
| **Histogram** | दायरों में बँटे मान, जिनसे percentiles निकलते हैं |
| **p95** | 95% requests कम से कम इतनी तेज़ थीं; 5% इससे धीमी |
| **Cardinality** | Attributes के कितने अलग-अलग मेल हैं |
| **Exemplar** | Metric के मान से जुड़ा एक उदाहरण trace |

## Data पहुँचाना

| शब्द | आसान मतलब |
| --- | --- |
| **API** | वे commands जिन्हें आपका code call करता है |
| **SDK** | API के पीछे असली काम करने वाला code |
| **Exporter** | Data बाहर भेजने वाला हिस्सा |
| **OTLP** | Telemetry भेजने का standard format |
| **Collector** | Telemetry लेने, process करने और आगे भेजने वाली service |
| **Receiver** | Data Collector के अंदर कैसे आता है |
| **Processor** | Collector data को कैसे बदलता या छाँटता है |
| **Pipeline** | Receivers, processors और exporters, एक साथ जुड़े हुए |

## Context और नाम

| शब्द | आसान मतलब |
| --- | --- |
| **Context propagation** | Trace ID को एक service से दूसरी तक पहुँचाना |
| **`traceparent`** | वह standard HTTP header जिसमें यह जाती है |
| **Baggage** | Request के साथ चलने वाला आपका अपना key-value data |
| **Resource** | भेजने वाले की जानकारी, जैसे `service.name` |
| **Semantic conventions** | आम attributes के तय किए हुए नाम |
| **Sampling** | सिर्फ़ कुछ traces रखना |
| **Head sampling** | शुरू में ही तय करना |
| **Tail sampling** | अंत में तय करना |

## जिनमें अक्सर उलझन होती है

| जोड़ी | फ़र्क़ |
| --- | --- |
| API और SDK | जिसे आप call करते हैं, और जो काम करता है |
| Agent और gateway | App के पास वाला Collector, और केंद्रीय Collector |
| Attribute और resource | एक काम के बारे में, और पूरी service के बारे में |
| Baggage और attribute | दूसरी services तक जाता है, और span पर ही रहता है |
| Monitoring और observability | पहले से सोचे हुए सवाल, और नए सवाल |

## इंटरव्यू के सवाल

<details>
<summary>Trace, span और trace ID को एक-एक वाक्य में समझाइए।</summary>

**Trace** एक request का पूरा record है। **Span** उसके अंदर का एक काम है, जिसका समय नापा गया है। **Trace ID** वह साझा पहचान है जो spans को जोड़ती है।

</details>

<details>
<summary>p99 latency 2 सेकंड होने का क्या मतलब है?</summary>

99% requests 2 सेकंड या उससे कम में पूरी हुईं, और 1% को ज़्यादा समय लगा। दिन में दस लाख requests हों, तो 10,000 धीमी रहीं।

</details>
