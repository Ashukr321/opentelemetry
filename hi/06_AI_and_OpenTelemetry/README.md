# OpenTelemetry पर AI का असर

AI और OpenTelemetry एक-दूसरे की मदद करते हैं। AI tools telemetry से समस्याएँ जल्दी ढूँढते हैं, और OpenTelemetry उन्हें वह साफ़ और एक जैसा data देता है जिसकी उन्हें ज़रूरत है।

![हाथ से बना चित्र: metrics, traces और logs OpenTelemetry से होकर AI engine तक जाते हैं, जो anomaly detection, root cause analysis, predictive alerts और natural language queries देता है](../../resources/4.png)

> **एक ज़रूरी बात।** चित्र में AI/ML engine "OpenTelemetry foundation" वाले डिब्बे के अंदर दिखाया गया है। असल में OpenTelemetry में **कोई AI नहीं है**। वह data इकट्ठा करता है, एक जैसा बनाता है, जानकारी जोड़ता है और भेजता है। AI आपके backend में या उस data को पढ़ने वाले किसी अलग tool में होता है।

## AI क्या जोड़ता है

### 1. Anomaly detection (असामान्य बात पकड़ना)

यह सीखता है कि "सामान्य" कैसा दिखता है, और जो उससे मेल न खाए वह बताता है। तय नियम कहता है "एक मिनट में 1000 से ज़्यादा requests हों तो alert"। सीखने वाला system जानता है कि दोपहर में 1000 सामान्य है और सुबह 4 बजे अजीब।

### 2. Root cause analysis (असली कारण ढूँढना)

यह एक ही समय के traces, logs और metrics मिलाकर संभावित कारण बताता है: "version 2.4.1 deploy होने के दो मिनट बाद errors शुरू हुईं"।

### 3. Predictive alerts (पहले से चेतावनी)

यह मौसम के अनुमान की तरह रुझान को आगे बढ़ाकर देखता है: "इस रफ़्तार से छह घंटे में disk भर जाएगी"।

### 4. Natural language queries (आम भाषा में सवाल)

आप पूछते हैं, "कल शाम checkout धीमा क्यों था?" और tool आपके लिए query लिख देता है।

## AI को OpenTelemetry क्यों चाहिए

- **एक जैसे नाम।** `service.name` का मतलब हर जगह एक ही है, इसलिए model को अंदाज़ा नहीं लगाना पड़ता।
- **जुड़े हुए signals।** Trace ID logs को requests से जोड़ती है। जिस data में साझा पहचान न हो, उसे AI भरोसे से नहीं जोड़ सकता।
- **कहीं भी ले जाने लायक data।** दोबारा instrument किए बिना दूसरा AI tool आज़मा सकते हैं।

कमज़ोर telemetry देंगे, तो जवाब भी कमज़ोर मिलेंगे।

## सावधानी से इस्तेमाल करें

- **यह सुझाव देता है, साबित नहीं करता।** दो बातें साथ हुईं, इसका मतलब यह नहीं कि एक ने दूसरी को पैदा किया। सबूत खुद देखें।
- **झूठे alerts भी आते हैं।** Sale या छुट्टी का दिन model को असामान्य लगता है।
- **यह आपका data देखता है।** किसी बाहरी AI service को telemetry भेजने से पहले निजी data हटाएँ।
- **ख़र्च होता है।** बहुत सारे data की जाँच सस्ती नहीं है।

## असली उदाहरण: धीरे-धीरे भरती memory

एक app की memory हर घंटे 1% बढ़ती है। तय नियम वाला कोई alert नहीं आता, क्योंकि memory अभी 60% पर है। रुझान देखने वाला model शुक्रवार दोपहर को चेतावनी देता है कि रविवार सुबह memory ख़त्म हो जाएगी। Team versions मिलाती है, एक ऐसा cache पाती है जो कभी खाली नहीं होता, और weekend से पहले उसे ठीक कर देती है।

इसके लिए हमेशा AI नहीं चाहिए। Prometheus में एक सीधा linear prediction भी यही पकड़ सकता है। पहले आसान tool आज़माएँ।

## इंटरव्यू के सवाल

<details>
<summary>AI से observability कैसे बेहतर होती है?</summary>

वह सामान्य व्यवहार सीखकर असामान्य बातें पकड़ता है, signals मिलाकर कारण सुझाता है, रुझान से आगे का अनुमान लगाता है, और आम भाषा के सवालों को queries में बदलता है। इससे जाँच जल्दी होती है, पर नतीजा engineer को ही पक्का करना होता है।

</details>

<details>
<summary>क्या OpenTelemetry में AI features हैं?</summary>

नहीं। वह telemetry बनाने, process करने और भेजने का standard है। AI features उन backends या tools से आते हैं जो यह data पढ़ते हैं। हाँ, AI applications पर नज़र रखने के लिए OTel ने conventions बनाए हैं, पर वह अलग बात है।

</details>

<details>
<summary>तय threshold और anomaly detection में क्या फ़र्क़ है?</summary>

तय threshold एक पक्की सीमा है: सीधी और समझाने में आसान, पर दिन के उतार-चढ़ाव नहीं जानती। Anomaly detection सीखे हुए सामान्य स्तर से तुलना करती है: बदलती रहती है, पर झूठे alerts दे सकती है और समझाना मुश्किल है। बहुत ज़रूरी सीमाओं के लिए तय threshold अक्सर अब भी सही है।

</details>

<details>
<summary>Alert पर AI को खुद कदम उठाने देने में क्या जोखिम है?</summary>

गलत अनुमान हालत और बिगाड़ सकता है, जैसे ठीक चल रहे database को restart कर देना। पहले सिर्फ़ सुझाव लें, फिर कम जोखिम वाले और वापस लिए जा सकने वाले कदमों की ही अनुमति दें, सीमाओं, audit log और बंद करने के तरीके के साथ।

</details>
