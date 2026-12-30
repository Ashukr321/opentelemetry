# शुरुआती जानकारी

OpenTelemetry (OTel) एक मुफ़्त और open standard है। यह आपके software से **traces, metrics और logs** इकट्ठा करता है और उन्हें आपकी पसंद के किसी भी monitoring tool तक भेजता है। ये notes आपको "यह है क्या?" से लेकर एक असली खराब request को trace करने तक ले जाते हैं। हर पेज पर इंटरव्यू के सवाल भी हैं।

## ये notes किसके लिए हैं

- **बिल्कुल नए लोग।** आप थोड़ा-बहुत code पढ़ लेते हैं, पर monitoring कभी set up नहीं की।
- **Developers और DevOps engineers** जो कोई monitoring tool इस्तेमाल करते हैं और समझना चाहते हैं कि उसके पीछे क्या चलता है।
- **इंटरव्यू की तैयारी करने वाले।** हर विषय के अंत में सवाल हैं, जिन्हें खोलकर आप खुद को परख सकते हैं।

## एक मिनट में पूरी बात

मान लीजिए आप एक food delivery app चलाते हैं। एक ग्राहक कहता है, "order करते समय app बंद हो गया"। वह order चार services से होकर गुज़रा था। गड़बड़ किसमें हुई?

- Telemetry के बिना आप चार जगह के logs खोलकर अंदाज़ा लगाते हैं।
- OpenTelemetry के साथ आप एक trace खोलते हैं और देख लेते हैं कि payment service ने 4 सेकंड लिए और फिर fail हो गई।

पूरी बात यही है: **आपका software खुद बताता है कि क्या हुआ, और ऐसे format में जिसे हर tool समझता है।**

## क्या पढ़ें, किस क्रम में

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../diagrams/svg/hi/mind-map-dark.svg">
  <img alt="OpenTelemetry को इन notes के सातों भागों से जोड़ने वाला माइंड मैप" src="../diagrams/svg/hi/mind-map-light.svg">
</picture>

| क्रम | भाग | इसके बाद आप यह कर पाएँगे |
| ---- | ------- | ------------------- |
| 1 | [परिचय](01_Introduction/README.md) | समझा पाएँगे कि OTel क्या है और कौन-सी समस्या हल करता है |
| 2 | [मूल बातें](02_Core_Concepts/README.md) | Traces, metrics और logs में फ़र्क़ बता पाएँगे, और कब क्या इस्तेमाल करना है |
| 3 | [मुख्य हिस्से](03_Key_Components/README.md) | API, SDK, auto-instrumentation, Collector और OTLP समझा पाएँगे |
| 4 | [खुद करके सीखें](04_Hands_On/README.md) | अपने computer पर दो असली services को trace कर पाएँगे |
| 5 | [असली उदाहरण](05_Real_World_Scenarios/README.md) | Telemetry से वैसे debug कर पाएँगे जैसे teams काम पर करती हैं |
| 6 | [AI और OpenTelemetry](06_AI_and_OpenTelemetry/README.md) | बता पाएँगे कि AI telemetry का इस्तेमाल कैसे करता है, और AI app को कैसे trace करें |
| 7 | [संदर्भ](07_Reference/README.md) | कोई शब्द ढूँढ पाएँगे या इंटरव्यू से पहले दोहरा पाएँगे |

सब कुछ नया लग रहा है? [शुरुआती लोगों के roadmap](01_Introduction/04_Beginner_Roadmap.md) से शुरू करें।

## आभार

Flow diagrams और mind map [Archify](https://github.com/tt-a1i/archify) (Apache-2.0) से बने हैं। किसी diagram को बदलने के लिए `diagrams/` में उसकी text file बदलें और `diagrams/build.mjs` के ऊपर लिखी script चलाएँ।

## इंटरव्यू के सवाल

<details>
<summary>OpenTelemetry को एक वाक्य में समझाइए।</summary>

यह एक open-source और vendor-neutral standard है, जिसके APIs, SDKs और tools से traces, metrics और logs बनाए, इकट्ठा किए और भेजे जाते हैं।

</details>

<details>
<summary>क्या OpenTelemetry, Datadog या Grafana जैसा monitoring tool है?</summary>

नहीं। OpenTelemetry data **बनाता और पहुँचाता** है। वह data को store नहीं करता, dashboard नहीं बनाता और alert नहीं भेजता। यह काम Datadog, Grafana, Jaeger या New Relic जैसा backend करता है।

</details>
