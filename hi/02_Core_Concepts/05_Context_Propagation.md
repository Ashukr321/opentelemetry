# Context Propagation

Context propagation यानी trace ID एक service से दूसरी तक कैसे पहुँचती है। इसके बिना एक trace की जगह कई बिखरे हुए traces मिलते हैं।

## Relay race का उदाहरण

हर धावक अगले को baton देता है। यहाँ baton **context** है: trace ID और अभी के span की ID। Baton गिर गया तो अगला धावक एक नई ही दौड़ शुरू कर देता है।

## HTTP पर यह कैसे चलता है

Call करने वाली service `traceparent` नाम का header जोड़ती है, जिसे **W3C Trace Context** standard ने तय किया है:

```text
traceparent: 00-7f129bde4c1a4f0e9a5b2c3d4e5f6a7b-89b3c0a1b2d3e4f5-01
             │  │                                │                └ flags (01 = sampled)
             │  │                                └ ID of the calling span
             │  └ trace ID
             └ version
```

इसमें चार हिस्से हैं: version, trace ID, call करने वाले span की ID, और flags (`01` यानी sampled)।

1. Service A यह header अपनी बाहर जाने वाली request में **डालती** (inject) है।
2. Service B आने वाली request से इसे **निकालती** (extract) है।
3. Service B उसी trace ID से अपना span बनाती है और A के span को parent रखती है।

आम HTTP libraries के लिए auto-instrumentation यह सब अपने आप करती है।

## Baggage: अपनी जानकारी साथ भेजना

**Baggage** भी ऐसे ही, `baggage` header में चलता है, पर इसमें आपकी चुनी हुई जानकारी होती है:

```text
baggage: customer.tier=gold,app.version=4.2
```

पाँच services आगे वाली service भी `customer.tier` पढ़ सकती है, और बीच की APIs बदलनी नहीं पड़तीं।

> Baggage **सादे text में आगे की हर service को जाता है**, उन बाहरी कंपनियों को भी जिन्हें आप call करते हैं। इसमें secrets या निजी data कभी न रखें। यह spans में अपने आप जुड़ता भी नहीं है।

## असली उदाहरण: आधे रास्ते में रुका trace

एक team देखती है कि traces message queue पर ख़त्म हो जाते हैं। इधर से orders अंदर जाते हैं, उधर से अलग, बिना संबंध वाले traces निकलते हैं।

कारण: message में context डाला ही नहीं गया था। HTTP headers अपने आप queue पार नहीं करते। वे message भेजते समय context को **message headers** में डालते हैं और पढ़ते समय निकालते हैं। दोनों आधे हिस्से जुड़ जाते हैं।

## Propagation कहाँ टूटता है

| क्या दिखता है | संभावित कारण |
| --- | --- |
| Trace एक service पर रुक जाता है | वह service instrument नहीं है |
| Trace proxy पर रुक जाता है | Proxy अनजान headers हटा देता है |
| Trace queue पर रुक जाता है | Message में context नहीं डाला गया |
| हर service में नया trace | Services अलग header format इस्तेमाल करती हैं, जैसे B3 और W3C |

## इंटरव्यू के सवाल

<details>
<summary>Context propagation क्या है?</summary>

Trace ID, parent span ID और sampling flag को एक process से दूसरे तक पहुँचाना, ताकि अलग-अलग services के spans एक ही trace में जुड़ें। OTel default में W3C Trace Context headers इस्तेमाल करता है।

</details>

<details>
<summary>traceparent header के अंदर क्या होता है?</summary>

Hyphen से अलग किए चार हिस्से: version, 32 अक्षर की trace ID, 16 अक्षर की parent span ID, और flags, जहाँ `01` का मतलब sampled है।

</details>

<details>
<summary>Kafka या RabbitMQ से context कैसे भेजेंगे?</summary>

Message भेजते समय context को message headers में डालें और पढ़ते समय निकालें। कई messaging libraries के लिए auto-instrumentation मौजूद है। Batch हो तो हर message के trace से span links जोड़ें।

</details>

<details>
<summary>Baggage क्या है और इसमें क्या खतरा है?</summary>

Request के साथ आगे की सारी services तक जाने वाले key-value जोड़े। खतरा data बाहर जाने का है, क्योंकि यह सादे headers में जाता है, शायद दूसरी कंपनियों तक भी। इससे हर request का आकार भी बढ़ता है।

</details>
