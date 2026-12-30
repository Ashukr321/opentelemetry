# यह कौन-सी समस्या हल करता है?

OpenTelemetry दो समस्याएँ हल करता है: **आज के software के अंदर क्या चल रहा है, यह दिखता नहीं**, और **जो tools यह दिखाते थे, वे आपको अपने साथ बाँध लेते थे**।

## समस्या 1: एक click, कई services

एक ही application हो तो error के साथ stack trace मिलता है, जो सीधे उस line को दिखाता है। Microservices में एक click दस services, तीन databases और एक queue से गुज़र सकता है। हर एक अपने logs, अपनी machine पर, अपने format में लिखता है।

इसलिए अब मुश्किल सवाल "error क्या है?" नहीं, बल्कि "error **कहाँ** है?" है।

**OTel क्या करता है:** हर request को एक अलग **trace ID** देता है और उसे एक service से दूसरी तक पहुँचाता है। इससे सारे टुकड़े जुड़कर एक पूरी कहानी बन जाते हैं।

## समस्या 2: vendor lock-in

मान लीजिए आपने Vendor A की library 60 services में डाल दी। दो साल बाद bill तीन गुना हो गया। छोड़ने के लिए 60 services का code बदलना पड़ेगा, इसलिए आप रुक जाते हैं और पैसे देते रहते हैं।

**OTel क्या करता है:** code सिर्फ़ OpenTelemetry को जानता है। Vendor बदलना बस एक setting का काम रह जाता है।

## समस्या 3: हर team का अपना तरीका

एक team `status` लिखती है, दूसरी `http_code`, तीसरी `responseStatus`। सब पर एक साथ चलने वाली query कोई नहीं लिख सकता।

**OTel क्या करता है:** **semantic conventions** आम चीज़ों के नाम तय कर देते हैं। HTTP status हमेशा `http.response.status_code` होता है।

## समस्या 4: signals आपस में जुड़े नहीं होते

Metric बताता है कि 14:02 पर errors बढ़ीं। फिर आप 14:02 के आसपास के logs हाथ से खंगालते हैं और उम्मीद करते हैं कि कुछ मिल जाए।

**OTel क्या करता है:** logs में trace ID आ सकती है, और metrics को उदाहरण वाले traces से जोड़ा जा सकता है। इससे आप "errors बढ़ गईं" से सीधे उस खराब request तक पहुँच जाते हैं।

## असली उदाहरण: रात 3 बजे की गड़बड़

एक alert आता है: checkout धीमा है।

| मिनट | OpenTelemetry के बिना | OpenTelemetry के साथ |
| --- | --- | --- |
| 0 | Alert: checkout का p95 6 सेकंड है | वही alert |
| 5 | Checkout service के logs देखे। कुछ नहीं मिला। | एक धीमा trace खोला। सारा समय `inventory-service` में जा रहा है। |
| 20 | Payments team को जगाया। गलती उनकी नहीं है। | Span में दिखा कि एक ही SQL query 200 बार चली। |
| 90 | किसी को inventory देखने का ख़याल आया। | पुराना version कब का वापस लग चुका है। |

Bug वही था। फ़र्क़ सिर्फ़ इतना है कि वह कितनी जल्दी **मिला**। (ये समय समझाने के लिए हैं।)

## कब इसकी ज़रूरत शायद न हो

- एक छोटा app, अच्छे logs और कम users। Logs से शुरू करें।
- ऐसी static website जिसमें backend नहीं है।

इसका असली फ़ायदा तब मिलता है जब request network पार करके दूसरी service तक जाए, या जब आप आगे चलकर tool बदलने की आज़ादी चाहते हों।

## इंटरव्यू के सवाल

<details>
<summary>OpenTelemetry मुख्य रूप से कौन-सी समस्या हल करता है?</summary>

बिखरी हुई और vendor से बँधी instrumentation की समस्या। पहले हर vendor का अपना agent और format था, इसलिए services के बीच data जुड़ नहीं पाता था और tool बदलने का मतलब code बदलना था। OTel telemetry को बनाने, नाम देने और भेजने का एक standard तरीका देता है।

</details>

<details>
<summary>Microservices में सिर्फ़ logs काफ़ी क्यों नहीं हैं?</summary>

Logs हर service के अपने होते हैं। साझा ID के बिना पता नहीं चलता कि कौन-सी lines एक ही request की हैं। Logs यह भी नहीं दिखाते कि किसने किसे call किया और समय कहाँ गया। Traces ढाँचा और समय दिखाते हैं, फिर logs से बारीकी मिलती है।

</details>

<details>
<summary>Monitoring और observability में क्या फ़र्क़ है?</summary>

**Monitoring** उन समस्याओं पर नज़र रखती है जिनका आपको पहले से अंदाज़ा था ("CPU 80% से ऊपर जाए तो बताओ")। **Observability** का मतलब है ऐसे सवालों के जवाब भी पा लेना जो पहले सोचे नहीं थे ("सिर्फ़ पुणे के Android users का checkout धीमा क्यों है?")।

</details>

<details>
<summary>क्या OpenTelemetry vendor lock-in पूरी तरह ख़त्म कर देता है?</summary>

यह **instrumentation और data भेजने** के हिस्से से lock-in हटाता है, और दोबारा करने में सबसे महँगा हिस्सा यही है। Dashboards, alert rules और query languages अब भी backend के होते हैं और उन्हें दोबारा बनाना पड़ता है।

</details>
