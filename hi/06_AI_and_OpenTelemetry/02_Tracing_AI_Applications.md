# AI applications को trace करना

पिछले पेज पर AI, observability की मदद कर रहा था। यहाँ उलटा है: large language model (LLM) को call करने वाले app के अंदर OpenTelemetry से झाँकना।

## AI apps को tracing क्यों चाहिए

LLM वाला feature बिना किसी error के भी गड़बड़ कर सकता है:

- जवाब धीमा आया, पर कौन-सा कदम धीमा था?
- Bill दोगुना हो गया, पर tokens किस feature ने ख़र्च किए?
- जवाब गलत है, पर क्या सही document मिला भी था?

## Trace कैसा दिखता है

एक support chatbot पहले documents खोजता है, फिर model से पूछता है:

```text
POST /chat                           3.4 s
├─ embed question                    0.1 s
├─ search documents                  0.2 s
└─ chat <model name>                 3.0 s
     gen_ai.usage.input_tokens  = 6200
     gen_ai.usage.output_tokens = 310
```

छोटे-से सवाल के लिए 6,200 input tokens बताते हैं कि शायद ज़रूरत से ज़्यादा document text भेजा जा रहा है। इससे जवाब धीमा और महँगा होता है।

## Standard attribute names

OpenTelemetry में **GenAI semantic conventions** हैं:

| Attribute | मतलब |
| --- | --- |
| `gen_ai.operation.name` | क्या किया गया, जैसे `chat` |
| `gen_ai.provider.name` | Model किसका है |
| `gen_ai.request.model` | आपने कौन-सा model माँगा |
| `gen_ai.usage.input_tokens` | कितने tokens भेजे |
| `gen_ai.usage.output_tokens` | कितने tokens मिले |
| `gen_ai.response.finish_reasons` | Model क्यों रुका |

> ये conventions **अभी बन रहे हैं** और इनके नाम पहले भी बदल चुके हैं। 2026 में ये [अपने अलग repository](https://github.com/open-telemetry/semantic-conventions-genai) में चले गए। इन पर dashboards बनाने से पहले वहाँ देख लें।

## उदाहरण

```js
const span = trace.getActiveSpan();
span?.setAttributes({
  "gen_ai.operation.name": "chat",
  "gen_ai.request.model": modelName,
  "gen_ai.usage.input_tokens": usage.inputTokens,
  "gen_ai.usage.output_tokens": usage.outputTokens,
  "app.feature": "support-chat", // your own: which feature to bill
});
```

`modelName` और `usage` आपके provider के जवाब से आते हैं, और हर provider में field के नाम अलग होते हैं। `app.feature` आपका अपना attribute है, जिससे पता चलता है कि ख़र्च किस feature का है।

## Prompts में सावधानी

Prompts और जवाबों में अक्सर निजी data होता है। पूरा text default में दर्ज न करें। Debugging के लिए चाहिए ही हो, तो थोड़े-से नमूने लें, निजी जानकारी हटाएँ, पहुँच सीमित रखें और जल्दी मिटा दें।

## असली उदाहरण: महँगा retry

एक AI assistant का bill तीन गुना हो गया, जबकि traffic उतना ही है। एक सवाल के trace में model की **चार** calls दिखती हैं। Model का जवाब कभी-कभी सही JSON नहीं होता था, इसलिए code चुपचाप तीन बार तक दोबारा कोशिश करता था।

Team structured output माँगती है, retry को एक तक सीमित करती है और हर request के tokens पर alert लगाती है।

## इंटरव्यू के सवाल

<details>
<summary>LLM application में किन चीज़ों पर नज़र रखेंगे?</summary>

Latency, streaming हो तो पहला token आने का समय, input और output tokens, हर feature का ख़र्च, error और retry की दर, finish reasons, और document खोजने वाले कदम की गुणवत्ता। जवाब कितना अच्छा है, इसकी अलग जाँच चाहिए; अकेली telemetry यह नहीं बता सकती।

</details>

<details>
<summary>AI agent की calls को सिर्फ़ log करने की जगह trace क्यों करें?</summary>

Agent एक के बाद एक model और tools को call करता है, और बाद के कदम पहले वालों पर टिके होते हैं। Trace यह क्रम और ढाँचा बचाए रखता है, इसलिए loops, दोहराई गई calls और वह कदम दिख जाता है जहाँ बात बिगड़ी।

</details>

<details>
<summary>क्या prompts को traces में रखना चाहिए?</summary>

Default में नहीं। उनमें निजी या गोपनीय data हो सकता है और वे बहुत बड़े हो सकते हैं। Model और tokens की गिनती जैसी जानकारी रखें, और पूरा text सिर्फ़ ज़रूरत पर, निजी data हटाकर, सीमित पहुँच और कम समय के लिए रखें।

</details>
