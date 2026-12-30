# Sampling: काम के traces रखें

Sampling का मतलब है सिर्फ़ कुछ traces रखना। Traffic ज़्यादा हो तो हर trace रखना महँगा है, और ज़्यादातर एक जैसे, सफल और उबाऊ होते हैं।

## CCTV का उदाहरण

कोई दुकान हर घंटे की video हमेशा नहीं रखती। वह उस घंटे की रखती है जब चोरी हुई। Sampling को भी यही करना चाहिए: errors और धीमी requests रखें, और तुलना के लिए थोड़ी-सी सामान्य requests।

## दो तरीके

| | Head sampling | Tail sampling |
| --- | --- | --- |
| फ़ैसला कब | Trace **शुरू** होते ही | Trace लगभग **पूरा** होने के बाद |
| कहाँ | SDK में | Collector में |
| क्या सारी errors रख सकता है? | **नहीं।** उसे अभी पता ही नहीं | **हाँ** |
| ख़र्च | बहुत कम | इंतज़ार के दौरान traces रखने के लिए memory |
| किसके लिए अच्छा | बहुत ज़्यादा traffic, सीधी ज़रूरत | काम के traces बचाना |

## Head sampling

10% traces रखें, दो settings से और बिना code के:

```bash
OTEL_TRACES_SAMPLER=parentbased_traceidratio
OTEL_TRACES_SAMPLER_ARG=0.1
```

**Parent-based** का मतलब है "अगर call करने वाले ने फ़ैसला ले लिया है, तो वही मानो"। इसके बिना हर service अलग फ़ैसला लेती है और traces के टुकड़े गायब मिलते हैं।

## Tail sampling

Collector में यह processor जोड़ें (यह contrib version में है):

```yaml
processors:
  tail_sampling:
    decision_wait: 10s
    num_traces: 50000
    policies:
      - name: keep-errors
        type: status_code
        status_code: { status_codes: [ERROR] }
      - name: keep-slow
        type: latency
        latency: { threshold_ms: 1000 }
      - name: keep-some-normal
        type: probabilistic
        probabilistic: { sampling_percentage: 5 }
```

इनमें से **कोई एक** policy भी हाँ कहे, तो trace रख लिया जाता है।

## असली उदाहरण: गायब सबूत

एक ticket site पैसे बचाने के लिए शुरू में ही सिर्फ़ 1% traces रखती है। एक ग्राहक बताता है कि payment fail हुआ, और 99% संभावना है कि वह trace फेंका जा चुका है।

वे tail sampling पर चले जाते हैं: सारी errors, 1 सेकंड से धीमा सब कुछ, और बाकी का 5%। Data अब भी 100% से बहुत कम है, पर ज़रूरत पड़ने पर failures मिल जाते हैं।

## एक से ज़्यादा Collector हों तो ध्यान दें

Tail sampling के लिए ज़रूरी है कि **एक trace के सारे spans एक ही Collector में** आएँ। आम load balancer के पीछे कई Collectors हों, तो spans बिखर जाते हैं और फ़ैसला अधूरे trace पर होता है।

हल है दो परतें: पहली परत load-balancing exporter से trace ID के हिसाब से spans भेजती है, और दूसरी sampling करती है।

## Metrics के बारे में चेतावनी

अगर sampling के बाद बचे traces से requests की गिनती या error rate निकालेंगे, तो वे गलत होंगे। ये metrics sampling से **पहले** बनाएँ।

## इंटरव्यू के सवाल

<details>
<summary>Head और tail sampling में क्या फ़र्क़ है?</summary>

Head sampling trace की शुरुआत में फ़ैसला लेती है: सस्ती है, पर नतीजा नहीं जानती। Tail sampling trace का इंतज़ार करती है और status या समय देखकर फ़ैसला लेती है: ज़्यादा समझदार है, पर memory और Collector चाहिए।

</details>

<details>
<summary>100% errors और 5% सफल traces कैसे रखेंगे?</summary>

Collector में tail sampling से: errors के लिए `status_code` policy और 5% वाली `probabilistic` policy। SDKs को सब कुछ भेजना होगा, क्योंकि जो पहले ही छूट गया, उसे Collector नहीं रख सकता।

</details>

<details>
<summary>Parent-based sampling क्यों ज़रूरी है?</summary>

इससे आगे की services पहली service का फ़ैसला मानती हैं, जो `traceparent` के flag में जाता है। वरना हर service अपना फ़ैसला लेगी और traces में खाली जगहें रहेंगी।

</details>

<details>
<summary>Tail sampling को scale कैसे करेंगे?</summary>

Collectors की दो परतें रखें। पहली load-balancing exporter से एक trace ID के सारे spans दूसरी परत के एक ही Collector को भेजती है, और फिर वही sampling का फ़ैसला लेता है।

</details>
