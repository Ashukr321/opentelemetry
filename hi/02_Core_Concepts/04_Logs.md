# Logs

**Log** किसी घटना का समय के साथ लिखा record है। OpenTelemetry आपसे logging library बदलने को नहीं कहता। वह आपके मौजूदा logs को traces से जोड़ देता है।

## जो कड़ी गायब थी: trace ID

एक आम log line ऐसी होती है:

```text
12:01:03 ERROR payment failed
```

कौन-सा ग्राहक? कौन-सी request? पता करने का कोई तरीका नहीं। अब वही घटना OpenTelemetry की जानकारी के साथ:

```json
{
  "timestamp": "2026-12-30T12:01:03Z",
  "severity": "ERROR",
  "body": "payment failed",
  "trace_id": "7f129bde4c1a4f0e9a5b2c3d4e5f6a7b",
  "span_id": "931c0a1b2c3d4e5f",
  "attributes": { "payment.provider": "acme-bank" }
}
```

यह trace ID अपने backend में डालें और पूरी request सामने आ जाएगी।

## यह आपके मौजूदा logger के साथ कैसे चलता है

आप Winston, Pino, Log4j या Python का `logging` ही इस्तेमाल करते रहते हैं। **Log bridge** (या appender) नाम का एक छोटा जोड़ हर record OpenTelemetry को देता है, जो उसमें trace ID और span ID जोड़कर भेजता है।

अगर app को बिल्कुल नहीं बदल सकते, तो Collector disk पर रखी log files भी पढ़ सकता है।

> हर भाषा में support अलग है। जैसे Java, .NET, Go और PHP में logs stable हैं, पर यह लिखते समय JavaScript और Python में अभी बन रहे थे। [Status table](https://opentelemetry.io/docs/languages/) देखें।

## Structured logs सादे text से बेहतर हैं

```js
// Hard to search
logger.error("payment failed for order 991 after 4000ms");

// Easy to search: order_id = 991
logger.error({ order_id: 991, duration_ms: 4000 }, "payment failed");
```

पहले वाले में खोजना मुश्किल है। दूसरे में सीधे `order_id = 991` से खोज सकते हैं।

## असली उदाहरण: भूसे के ढेर में सुई

एक bank हर घंटे लाखों log lines लिखता है। एक ग्राहक बताता है कि दोपहर क़रीब 3 बजे transfer fail हुआ। 3 बजे के आसपास "error" खोजने पर 40,000 lines मिलती हैं।

Trace ID हो तो support team उस ग्राहक का transfer खोलती है, उसकी trace ID लेती है और सीधे उससे जुड़ी 14 lines देख लेती है।

## Log में क्या कभी न लिखें

- Passwords, tokens और API keys
- पूरा card number
- ऐसा निजी data जिसे रखने की कोई वजह नहीं

इसे वहीं रोकें जहाँ यह लिखा जाता है। Collector में हटाना एक अच्छी दूसरी परत है, असली योजना नहीं।

## इंटरव्यू के सवाल

<details>
<summary>OTel logs के लिए क्या logging library बदलनी पड़ती है?</summary>

नहीं। OpenTelemetry मौजूदा loggers के लिए bridges देता है। आपकी logging calls वही रहती हैं; bridge records को OTel के log format में बदलता है और trace की जानकारी जोड़ता है।

</details>

<details>
<summary>Log correlation क्या है?</summary>

हर log record में चल रही trace ID और span ID जोड़ना, ताकि trace से उसके logs तक और logs से trace तक जा सकें।

</details>

<details>
<summary>Structured logging क्या है और इससे क्या फ़ायदा है?</summary>

Logs को खुले text की जगह key-value data में लिखना, आमतौर पर JSON में। फिर fields पर भरोसे से filter और group कर सकते हैं, text को तोड़ने-मरोड़ने की ज़रूरत नहीं पड़ती।

</details>

<details>
<summary>Telemetry में निजी data जाने से कैसे रोकेंगे?</summary>

सबसे पहले, उसे दर्ज ही न करें। फिर Collector में सुरक्षा की एक और परत रखें, जो भेजने से पहले attributes को हटा या hash कर दे। और backend तक पहुँच सीमित रखें।

</details>
