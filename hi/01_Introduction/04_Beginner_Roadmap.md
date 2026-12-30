# शुरुआती roadmap: शून्य से शुरू करें

रोज़ थोड़ा-थोड़ा समय दें तो क़रीब चार हफ़्तों में आप OpenTelemetry की काम की बातें सीख सकते हैं। Kubernetes, cloud account या paid tool की ज़रूरत नहीं है।

## शुरू करने से पहले

आपको बस इतना चाहिए:

- किसी एक भाषा में basic programming (यहाँ के उदाहरण JavaScript में हैं)
- HTTP request क्या होती है, इसका मोटा-मोटा अंदाज़ा
- Terminal में commands चलाना

अगर "HTTP request" नया शब्द है, तो पहले एक दिन उसी को दें। आगे सब कुछ उसी पर टिका है।

## हफ़्ता 1: शब्द समझें

- [ ] [OpenTelemetry क्या है?](README.md) और [यह कौन-सी समस्या हल करता है?](02_Problems_It_Solves.md) पढ़ें
- [ ] [तीन signals](../02_Core_Concepts/README.md) सीखें
- [ ] [Traces और spans](../02_Core_Concepts/02_Traces_and_Spans.md) अच्छी तरह सीखें। सबसे ज़रूरी यही है।

**खुद को परखें:** किसी दोस्त को parcel delivery का उदाहरण देकर trace समझाएँ।

## हफ़्ता 2: इसे चलते हुए देखें

- [ ] Auto-instrumentation से [पहले trace की lab](../04_Hands_On/README.md) करें
- [ ] Jaeger की screen पर धीमा span ढूँढें
- [ ] [Manual instrumentation](../03_Key_Components/02_API_and_SDK.md) से अपना एक span जोड़ें

**खुद को परखें:** अपने app को जानबूझकर ख़राब करें, फिर सिर्फ़ trace देखकर गड़बड़ ढूँढें।

## हफ़्ता 3: Collector जोड़ें

- [ ] [Collector](../03_Key_Components/04_Collector.md) और [OTLP](../03_Key_Components/05_OTLP.md) के बारे में पढ़ें
- [ ] App और Jaeger के बीच [Collector pipeline](../04_Hands_On/02_Collector_Pipeline.md) लगाएँ
- [ ] Health checks को filter करके हटाएँ

**खुद को परखें:** App को छुए बिना वही data दो जगह भेजें।

## हफ़्ता 4: Team की तरह सोचें

- [ ] [असली उदाहरण](../05_Real_World_Scenarios/README.md) पढ़ें और समझें
- [ ] [Sampling](../04_Hands_On/03_Sampling.md) सीखें
- [ ] [इंटरव्यू के सवालों](../07_Reference/02_Interview_Questions.md) के जवाब बोलकर दें

**खुद को परखें:** अपने किसी छोटे project में OTel लगाएँ और उसे portfolio में रखें।

## शुरुआती लोग ये गलतियाँ करते हैं

| गलती | इसके बजाय यह करें |
| --- | --- |
| Kubernetes और Collector से एक साथ शुरू करना | एक app से शुरू करें जो spans को console पर दिखाए |
| हर function के लिए span बनाना | सीमाओं को trace करें: requests, database calls, बाहरी APIs |
| App के दूसरे imports के बाद OTel load करना | इसे सबसे पहले load करें, वरना कुछ भी trace नहीं होगा |
| पूरी specification पढ़ने बैठ जाना | कुछ बनाएँ, फिर जहाँ अटकें वही पढ़ें |
| `service.name` भूल जाना | इसे हमेशा set करें, वरना service का नाम `unknown_service` दिखेगा |

## Portfolio project का एक idea

Order service और payment service वाली एक छोटी दुकान बनाएँ। Payment को कभी-कभी fail होने दें। फिर screenshots के साथ छोटा README लिखें: "यह रही गड़बड़, और trace ने मुझे कारण ऐसे दिखाया"। CV में tools की सूची लिखने से बेहतर, यह दिखाता है कि आप debug करना जानते हैं।

## इंटरव्यू के सवाल

<details>
<summary>पहले से चल रहे system में OpenTelemetry कैसे लाएँगे?</summary>

छोटे कदमों में। एक ज़रूरी request path चुनें, उसकी services में auto-instrumentation जोड़ें और data एक backend को भेजें। किसी असली समस्या पर इसका फ़ायदा दिखाएँ। फिर Collector जोड़ें, नाम तय करें, business steps के लिए manual spans डालें और दूसरी teams तक ले जाएँ।

</details>

<details>
<summary>सबसे पहले क्या instrument करेंगे?</summary>

किनारे वाले हिस्से: आने वाली HTTP requests, बाहर जाने वाली calls और database queries। ज़्यादातर देरी और failures यहीं होते हैं, और auto-instrumentation इन्हें अपने आप पकड़ लेती है। उसके बाद कमाई वाले business steps, जैसे checkout या sign-up।

</details>

<details>
<summary>आपकी service unknown_service दिख रही है। क्यों?</summary>

`service.name` set नहीं है। `OTEL_SERVICE_NAME` environment variable set करें, या SDK की setting में resource में `service.name` जोड़ें।

</details>
