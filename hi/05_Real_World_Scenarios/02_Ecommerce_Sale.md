# Sale में checkout धीमा पड़ना

एक दुकान की त्योहार वाली sale आधी रात को शुरू होती है। Traffic आठ गुना है और checkout बहुत धीमा हो गया है। इस उदाहरण में तीनों signals साथ काम आते हैं।

## कदम 1: metric खतरे की घंटी बजाता है

```text
http.server.request.duration   route=/checkout
p50: 0.3 s → 0.4 s
p95: 0.9 s → 7.8 s
```

Median लगभग वही है, पर सबसे धीमे 5% लोग बुरी तरह परेशान हैं। औसत इसका बड़ा हिस्सा छिपा देता।

## कदम 2: दायरा घटाएँ

Team p95 को attributes से बाँटती है:

| किससे बाँटा | नतीजा |
| --- | --- |
| Region | हर जगह एक जैसा |
| Service version | हर जगह एक ही version |
| Coupon लगाया? | **Coupon के साथ 7.9 सेकंड, बिना 0.5 सेकंड** |

यह इसलिए हो पाया क्योंकि किसी ने `app.coupon.used` attribute जोड़ा था। इसका मान सिर्फ़ हाँ या ना है, इसलिए metric पर रखना सुरक्षित है।

## कदम 3: trace दिखाता है कि कहाँ

```text
POST /checkout                 7900 ms
├─ reserve stock                 60 ms
├─ validate coupon             7500 ms
│  ├─ SELECT coupon_rules        35 ms
│  ├─ SELECT coupon_rules        36 ms
│  └─ ... 200 more, one after another
└─ create payment               280 ms
```

यह **N+1 query** है: सारे rules के लिए एक query की जगह हर rule के लिए अलग query। 5 rules थे तब किसी ने ध्यान नहीं दिया। Sale team ने 200 जोड़ दिए थे।

## कदम 4: सुधार

- **अभी:** coupon rules को एक मिनट के लिए cache करें।
- **इसी हफ़्ते:** सारे rules एक ही query में लाएँ।
- **अगली बार के लिए:** सिर्फ़ ज़्यादा traffic नहीं, sale जैसे असली data से load test करें।

p95 फिर एक सेकंड से नीचे आ जाता है।

## यह जल्दी क्यों मिल गया

1. Latency histogram में थी, इसलिए p95 मिल सका।
2. एक business attribute ने परेशान users को बाकियों से अलग कर दिया।
3. Database calls अपने आप instrument हो रही थीं।

इनमें से एक भी न होता, तो रात लंबी होती।

## इंटरव्यू के सवाल

<details>
<summary>N+1 query क्या है और trace में कैसी दिखती है?</summary>

Code एक query से सूची लाता है और फिर उसकी हर चीज़ के लिए एक और query चलाता है। Trace में एक parent के नीचे बहुत-से छोटे, लगभग एक जैसे database spans लाइन से दिखते हैं। हल है join या एक ही batch query।

</details>

<details>
<summary>p50 ठीक है पर p99 बहुत ख़राब। इससे क्या समझेंगे?</summary>

कुछ requests किसी अलग रास्ते से जा रही हैं: कोई ख़ास feature, ग्राहक, shard, खाली cache या lock। Data को attributes से बाँटकर देखें कि धीमी requests में क्या एक जैसा है।

</details>

<details>
<summary>बड़ी sale से पहले observability की तैयारी कैसे करेंगे?</summary>

ज़रूरी कामों के लक्ष्य तय करें, उनका dashboard बनाएँ, और error rate और p95 पर alerts लगाएँ। देख लें कि sampling में errors बच रही हैं, app के साथ Collector का भी load test करें, और जानबूझकर डाली गई गड़बड़ ढूँढने का अभ्यास करें।

</details>
