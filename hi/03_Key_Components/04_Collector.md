# Collector

Collector एक अलग service है, जो आपके applications और backends के बीच बैठती है। वह telemetry लेती है, उसे process करती है और आगे भेजती है।

## डाकघर का उदाहरण

आप letter box में चिट्ठी डाल देते हैं। आपको जानने की ज़रूरत नहीं कि वह किस गाड़ी या विमान से जाएगी। छँटाई केंद्र उसे लेता है, मुहर लगाता है और सही रास्ते भेजता है। Airline बदल भी जाए, तो आप वही letter box इस्तेमाल करते हैं।

## Pipeline के तीन हिस्से

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../diagrams/svg/hi/collector-pipeline-dark.svg">
  <img alt="Collector pipeline: पहले receivers, फिर processors, फिर exporters" src="../../diagrams/svg/hi/collector-pipeline-light.svg">
</picture>

<details>
<summary>शब्दों में</summary>

```text
Receivers  →  Processors  →  Exporters
(data लेते हैं)  (उसे बदलते हैं)  (आगे भेजते हैं)
```

</details>

| हिस्सा | उदाहरण |
| --- | --- |
| **Receivers** | `otlp`, `prometheus`, `file_log` |
| **Processors** | `memory_limiter`, `filter`, `attributes`, `tail_sampling` |
| **Exporters** | `otlp_http`, `debug`, vendors के exporters |

इनके अलावा **extensions** (health checks, authentication) और **connectors** भी हैं। Connectors दो pipelines को जोड़ते हैं, जैसे spans से metrics बनाने के लिए।

## सबसे छोटी configuration

```yaml
receivers:
  otlp:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317
      http:
        endpoint: 0.0.0.0:4318

processors:
  memory_limiter:
    check_interval: 1s
    limit_percentage: 80
    spike_limit_percentage: 15

exporters:
  otlp_http:
    endpoint: http://jaeger:4318
    sending_queue:
      batch: {}

service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [memory_limiter]
      exporters: [otlp_http]
```

किसी हिस्से को सिर्फ़ लिख देना काफ़ी नहीं है। **वह तभी चलता है जब `service.pipelines` में उसका नाम हो।** यह गलती लगभग सबसे एक बार होती है।

> **कोई पुराना tutorial देख रहे हैं?** हाल में दो चीज़ें बदली हैं।
> - `batch` processor नवंबर 2026 में deprecated हो गया। अब batch exporter के `sending_queue` में करें, जैसा ऊपर है ([migration guide](https://opentelemetry.io/blog/2026/collector-batching-migration/))।
> - `otlphttp` exporter का नाम अब `otlp_http` है। पुराना नाम फ़िलहाल चलता है।

## इसे लगाने के दो तरीके

| | Agent | Gateway |
| --- | --- | --- |
| कहाँ | हर app के पास, या हर server पर | Collectors का एक केंद्रीय समूह |
| किसके लिए अच्छा | Data जल्दी सौंपना, host के metrics | Tail sampling, निजी data हटाना, API keys रखना |
| किसका ध्यान रखें | कई machines पर configuration | इसे scale करना और हमेशा चालू रखना |

बड़े systems अक्सर दोनों रखते हैं: apps agent को भेजते हैं, और agents gateway को।

## Core या contrib?

- **`otelcol`** (core) में गिने-चुने ज़रूरी हिस्से हैं।
- **`otelcol-contrib`** में community के बहुत-से हिस्से हैं, जैसे tail sampling। सीखने के लिए यह सुविधाजनक है।
- Production के लिए आप अपना Collector बना सकते हैं, जिसमें सिर्फ़ वही हो जो आप इस्तेमाल करते हैं।

## असली उदाहरण: बिना जोखिम vendor बदलना

एक कंपनी Vendor A से Vendor B पर जाना चाहती है, और उसकी 80 services चल रही हैं।

1. Vendor B को दूसरे exporter के रूप में जोड़ें। अब दोनों को एक ही data मिलता है।
2. B में dashboards दोबारा बनाएँ और कुछ हफ़्ते A से मिलाकर देखें।
3. सूची से Vendor A हटा दें।

एक भी application दोबारा deploy नहीं हुआ।

## इंटरव्यू के सवाल

<details>
<summary>App से सीधे भेजने की जगह Collector क्यों?</summary>

इससे retry, batching, filtering, निजी data हटाना और vendor की keys, सब app से बाहर आ जाते हैं। Backend एक ही जगह से बदले या जोड़े जा सकते हैं, और app अपना data पास की service को जल्दी सौंप देता है। छोटे project में सीधे भेजना भी ठीक है।

</details>

<details>
<summary>Receivers, processors और exporters क्या हैं?</summary>

Receivers data अंदर लाते हैं, processors उसे बदलते या हटाते हैं, और exporters बाहर भेजते हैं। इन्हें `service.pipelines` में जोड़कर pipelines बनती हैं, हर signal के लिए एक या ज़्यादा।

</details>

<details>
<summary>Agent और gateway में क्या फ़र्क़ है?</summary>

Agent app के पास या हर host पर चलता है और data जल्दी ले लेता है। Gateway एक केंद्रीय समूह है जो tail sampling जैसे भारी, साझा काम करता है। अक्सर दोनों साथ इस्तेमाल होते हैं।

</details>

<details>
<summary>Backend बंद हो जाए तो क्या होगा?</summary>

Exporter दोबारा कोशिश करता है और data को sending queue में रखता है। Default में यह queue memory में होती है, इसलिए भर सकती है या restart पर खो सकती है। Disk पर रखी queue ज़्यादा सुरक्षित है। सीमा पार होने पर data छूट जाता है।

</details>

<details>
<summary>Pipeline में memory_limiter सबसे पहले क्यों आता है?</summary>

ताकि Collector data पर और memory ख़र्च करने से पहले ही उसे मना कर सके। Traffic अचानक बढ़ने पर यही उसे memory ख़त्म होने से बचाता है।

</details>
