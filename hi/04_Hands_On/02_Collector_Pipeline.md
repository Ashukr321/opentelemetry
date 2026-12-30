# Lab 2: Collector pipeline बनाना

इस lab में आप app और Jaeger के बीच Collector लगाएँगे, बेकार data हटाएँगे और एक निजी field छिपाएँगे। Application को छूना भी नहीं पड़ेगा।

## आप क्या बनाएँगे

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../diagrams/svg/hi/lab-pipeline-dark.svg">
  <img alt="Order और payment services Collector को भेजती हैं, और Collector Jaeger को" src="../../diagrams/svg/hi/lab-pipeline-light.svg">
</picture>

<details>
<summary>शब्दों में</summary>

```text
order + payment  →  Collector (health checks हटाता है, emails को hash करता है)  →  Jaeger
```

</details>

## कदम 1: configuration लिखें

[Lab 1](README.md) वाले folder में `collector.yaml` बनाएँ। इसमें `filter/health` health checks को हटाता है, और `attributes/privacy` असली email backend तक नहीं जाने देता:

```yaml
receivers:
  otlp:
    protocols:
      http:
        endpoint: 0.0.0.0:4318

processors:
  memory_limiter:
    check_interval: 1s
    limit_percentage: 80
    spike_limit_percentage: 15

  # Health checks are noise: drop them
  filter/health:
    trace_conditions:
      - span.attributes["url.path"] == "/health"

  # Never send a raw email address to the backend
  attributes/privacy:
    actions:
      - key: user.email
        action: hash

exporters:
  otlp_http:
    endpoint: http://jaeger:4318
    sending_queue:
      batch: {}
  debug: {}

service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [memory_limiter, filter/health, attributes/privacy]
      exporters: [otlp_http, debug]
```

`filter/health` का मतलब है "`filter` प्रकार का processor, जिसका नाम मैंने `health` रखा है"। नाम देने से एक ही प्रकार के कई processors रख सकते हैं।

## कदम 2: Jaeger और Collector साथ चलाएँ

`compose.yaml` बनाएँ:

```yaml
services:
  jaeger:
    image: cr.jaegertracing.io/jaegertracing/jaeger:2.23.0
    ports:
      - "16686:16686"

  collector:
    image: otel/opentelemetry-collector-contrib:0.167.0
    command: ["--config=/etc/collector.yaml"]
    volumes:
      - ./collector.yaml:/etc/collector.yaml:ro
    ports:
      - "127.0.0.1:4318:4318"
    depends_on: [jaeger]
```

Lab 1 वाला Jaeger container बंद करें, फिर चलाएँ:

```bash
docker compose up
```

## कदम 3: इस्तेमाल करें

दोनों services पहले की तरह ही restart करें और <http://localhost:4000/order> खोलें। App अब भी port 4318 पर ही भेजता है। उसे पता भी नहीं कि वहाँ अब Collector है।

## कदम 4: data दूसरी जगह भी भेजें

एक और exporter जोड़ें और उसे pipeline में लिखें:

```yaml
exporters:
  otlp_http/vendor:
    endpoint: https://otlp.example.com
    headers:
      api-key: ${env:VENDOR_API_KEY}

service:
  pipelines:
    traces:
      exporters: [otlp_http, otlp_http/vendor]
```

इसे अपनी file में मिलाएँ, पूरी file न बदलें। Key environment variable से आती है, इसलिए वह Git में कभी नहीं जाती।

## क्रम मायने रखता है

Processors उसी क्रम में चलते हैं जिसमें वे **pipeline में** लिखे हैं, न कि जिसमें ऊपर बनाए गए हैं।

1. सबसे पहले `memory_limiter`, ताकि Collector सुरक्षित रहे
2. फिर filter, ताकि आगे के कदमों को कम data सँभालना पड़े
3. कुछ भी बाहर जाने से पहले निजी data हटाना

## असली उदाहरण: privacy team की माँग

एक अस्पताल का booking system span attributes में मरीज़ों के email दर्ज कर रहा है। Privacy team इसे इसी हफ़्ते रुकवाना चाहती है, पर सुधार 30 services में करना है।

वे उसी दिन gateway Collector में एक `delete` action जोड़ देते हैं, जिससे वहाँ से गुज़रने वाला सारा data सुरक्षित हो जाता है। Code का सुधार आराम से बाद में हो जाता है।

> Hash करना पूरी तरह पहचान छिपाना नहीं है। कोई जाने-पहचाने emails की सूची को hash करके मिला सकता है। अगर वह मान चाहिए ही नहीं, तो `delete` इस्तेमाल करें।

## इंटरव्यू के सवाल

<details>
<summary>Processor लिखा है, पर उसका कोई असर नहीं। क्यों?</summary>

शायद वह `service` के अंदर pipeline की `processors` सूची में नहीं है। सिर्फ़ लिखने से कुछ नहीं होता, pipeline में उसका नाम होना चाहिए।

</details>

<details>
<summary>वही data दो backends को कैसे भेजेंगे?</summary>

दो exporters बनाएँ और दोनों को pipeline में लिखें। Collector दोनों को एक-एक प्रति भेजता है।

</details>

<details>
<summary>Collector की config में API keys जाने से कैसे बचाएँगे?</summary>

`${env:NAME}` से environment variable इस्तेमाल करें, और उसका मान Kubernetes Secrets जैसे secret store से दें।

</details>

<details>
<summary>Filter parent span हटा दे पर उसके children रख ले, तो क्या होगा?</summary>

Children अनाथ हो जाते हैं और backend में trace टूटा हुआ दिखता है। सिर्फ़ ऐसे spans हटाएँ जो अकेले हों, जैसे health checks, या tail sampling से पूरे trace पर फ़ैसला लें।

</details>
