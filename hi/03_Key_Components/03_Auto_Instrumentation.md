# Auto-Instrumentation

Auto-instrumentation लोकप्रिय libraries से telemetry इकट्ठा करती है, और आपको **application code नहीं बदलना पड़ता**। इसे zero-code instrumentation भी कहते हैं। नए लोगों के लिए शुरुआत की सबसे अच्छी जगह यही है।

## Coffee machine का उदाहरण

आप एक button दबाते हैं; machine सही समय पर beans पीसती है, पानी गरम करती है और coffee बनाती है। आपको ये कदम सीखने नहीं पड़े। पर वह वही drinks बनाती है जो उसे आते हैं, और उसे नहीं पता कि आज आपके दोस्त का जन्मदिन है।

Auto-instrumentation भी ऐसी ही है। उसे HTTP, Express और PostgreSQL आते हैं। उसे नहीं पता कि "loyalty discount" क्या है।

## यह क्या पकड़ती है और क्या नहीं

| अपने आप पकड़ लेती है | आपको खुद जोड़ना होगा |
| --- | --- |
| आने और जाने वाली HTTP requests | Business के कदम, जैसे "coupon लगाना" |
| Database queries | Business की जानकारी, जैसे order कितना बड़ा है |
| Redis, Kafka, gRPC जैसी calls | आपके अपने functions में लगा समय |
| Services के बीच trace headers | कोई चीज़ क्यों मायने रखती है |

हाथ से बने पहले चित्र में लिखा है कि OTel "functions कितना समय लेते हैं" यह दर्ज करता है। आपके **अपने** functions के लिए manual span चाहिए।

## यह कैसे काम करती है

| भाषा | तरीका |
| --- | --- |
| Java | Agent (`-javaagent`) classes load होते समय bytecode बदलता है |
| Python | शुरू होते समय library के functions को लपेट लेता है |
| Node.js | Modules import होते समय उन्हें लपेट लेता है |
| .NET | Runtime के profiler hooks इस्तेमाल करता है |
| Go | पहले से compile होता है, इसलिए eBPF और build के समय चलने वाले tools जैसे विकल्प हैं |

## Node.js में आज़माएँ

```bash
npm install @opentelemetry/api @opentelemetry/auto-instrumentations-node
```

```bash
node --require @opentelemetry/auto-instrumentations-node/register app.js
```

Java में source code बिल्कुल नहीं बदलना पड़ता:

```bash
java -javaagent:opentelemetry-javaagent.jar -jar shop.jar
```

## असली उदाहरण: वह पुराना app जिसे कोई छूना नहीं चाहता

एक कंपनी दस साल पुराने Java system पर चलती है। बनाने वाले developers जा चुके हैं और कोई उसे बदलना नहीं चाहता।

वे start command में Java agent जोड़कर उसे restart करते हैं। Traces दिखने लगते हैं और पता चलता है कि एक report page सैकड़ों छोटी queries चलाता है। Application की एक line बदले बिना यह मिल गया।

## सबसे अच्छा तरीका: दोनों

पहले auto-instrumentation से सब जगह की जानकारी लें। फिर जहाँ business के लिए ज़रूरी हो, जैसे checkout, sign-up और search, वहाँ कुछ manual spans जोड़ें। Production में आमतौर पर यही होता है।

## इंटरव्यू के सवाल

<details>
<summary>Automatic और manual instrumentation में क्या फ़र्क़ है?</summary>

Automatic जानी-पहचानी libraries से जुड़ती है और लगभग कोई code नहीं माँगती। Manual में आप खुद OTel API call करके spans, attributes और metrics जोड़ते हैं। Automatic से फैलाव मिलता है, manual से business का मतलब। ज़्यादातर teams दोनों इस्तेमाल करती हैं।

</details>

<details>
<summary>Java में code बदले बिना auto-instrumentation कैसे होती है?</summary>

`-javaagent` से load हुआ Java agent, JVM के libraries load करते समय उनका bytecode बदल देता है और उनमें spans बनाने वाली calls डाल देता है।

</details>

<details>
<summary>Auto-instrumentation लगाई, पर spans नहीं दिख रहे। क्या जाँचेंगे?</summary>

1. क्या यह application code से पहले load हो रही है?
2. क्या वह library और उसका version supported है?
3. क्या exporter का endpoint सही है, पहुँच में है, और protocol के हिसाब से port सही है?
4. क्या sampling सब कुछ छोड़ रही है?
5. क्या process batch भेजने से पहले बंद हो जाता है?

Console exporter लगाकर जल्दी पता चल जाता है कि दिक्कत spans बनने में है या भेजने में।

</details>

<details>
<summary>Kubernetes पर 100 services में instrumentation कैसे जोड़ेंगे?</summary>

OpenTelemetry Operator से। वह एक annotation देखकर pods में auto-instrumentation डाल सकता है, इसलिए teams को अपनी images एक-एक करके नहीं बदलनी पड़तीं।

</details>
