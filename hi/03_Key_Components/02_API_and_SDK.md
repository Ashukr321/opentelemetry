# API और SDK

**API** वह है जिसे आपका code call करता है। **SDK** वह है जो असली काम करता है। इन्हें जानबूझकर अलग रखा गया है, और "क्यों?" इंटरव्यू का पसंदीदा सवाल है।

## Recipe card और chef

API एक recipe card है: वह बताता है कि *क्या* करना है। अकेला card कुछ नहीं पकाता। SDK वह chef है जो उसे पढ़कर पकाता है। Card बदले बिना आप chef बदल सकते हैं।

## इन्हें अलग क्यों रखा गया?

मान लीजिए आपने एक npm library बनाई जो database से बात करती है। आपने उसमें OpenTelemetry API की calls डाल दीं।

- जिसके app में SDK **है**, उसे आपके spans मिलेंगे।
- जिसके app में SDK **नहीं** है, वहाँ API calls कुछ नहीं करतीं (इन्हें "no-op" कहते हैं) और लगभग कोई बोझ नहीं डालतीं।

इस तरह आपकी library किसी पर monitoring नहीं थोपती।

**नियम: library सिर्फ़ API पर निर्भर रहे। SDK application install करे।**

## SDK के अंदर क्या है

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../diagrams/svg/hi/sdk-pipeline-dark.svg">
  <img alt="SDK में span का रास्ता, शुरू होने से भेजे जाने तक" src="../../diagrams/svg/hi/sdk-pipeline-light.svg">
</picture>

<details>
<summary>शब्दों में</summary>

```text
Span शुरू → Sampler (रखें या छोड़ें) → Span ख़त्म → Span processor (batch बनाता है) → Exporter (OTLP से भेजता है)
```

</details>

| हिस्सा | काम |
| --- | --- |
| **Provider** | Tracers और meters बनाता है और settings रखता है |
| **Sampler** | तय करता है कि trace दर्ज करना है या नहीं |
| **Processor** | पूरे हुए spans सँभालता है, आमतौर पर batch बनाकर |
| **Exporter** | Data भेजता है, आमतौर पर OTLP से |
| **Resource** | बताता है कि data कौन भेज रहा है |

## SDK set up करें

`instrumentation.mjs` बनाएँ:

```js
import { NodeSDK } from "@opentelemetry/sdk-node";
import { getNodeAutoInstrumentations } from "@opentelemetry/auto-instrumentations-node";

const sdk = new NodeSDK({
  instrumentations: [getNodeAutoInstrumentations()],
});
sdk.start();

// Send whatever is still waiting before the process exits
process.on("SIGTERM", () => sdk.shutdown().finally(() => process.exit(0)));
```

आख़िरी हिस्सा process बंद होने से पहले बचा हुआ data भेज देता है। इस file को अपने app से **पहले** load करें, ताकि यह libraries के load होते ही उनसे जुड़ सके:

```bash
node --import ./instrumentation.mjs app.js
```

## API इस्तेमाल करें

```js
const { trace } = require("@opentelemetry/api");

// Add business detail to the span that is already running
trace.getActiveSpan()?.setAttribute("app.cart.items", 3);
```

यह चल रहे span में business की जानकारी जोड़ता है। अक्सर यही एक line सबसे काम की manual instrumentation होती है: automatic spans भी मिलते हैं, और वे बातें भी जुड़ जाती हैं जो सिर्फ़ आप जानते हैं।

## असली उदाहरण: आख़िरी spans गायब

एक team रात में एक छोटी job चलाती है। Job ठीक चलती है, पर उसके traces कभी नहीं दिखते।

SDK spans को जमा करके हर कुछ सेकंड में भेजता है। Job उससे पहले ही पूरी होकर बंद हो जाती है और batch वहीं रह जाता है। हल एक line का है: बंद होने से पहले `await sdk.shutdown()`, जो बचा हुआ batch भेज देता है।

## इंटरव्यू के सवाल

<details>
<summary>API और SDK अलग क्यों हैं?</summary>

ताकि library अपने अंदर instrumentation रख सके और users पर कोई telemetry setup न थोपे। Library हल्के और stable API पर निर्भर रहती है। SDK लगाना है या नहीं, और कैसे, यह application का मालिक तय करता है। SDK न हो तो API calls कुछ नहीं करतीं।

</details>

<details>
<summary>SimpleSpanProcessor और BatchSpanProcessor में क्या फ़र्क़ है?</summary>

Simple हर span को ख़त्म होते ही भेज देता है: debugging के लिए अच्छा, पर धीमा। Batch spans को जमा करके background में भेजता है, और production में यही चाहिए। Batch के साथ बंद होते समय shutdown या flush ज़रूर call करें, ताकि कुछ छूटे नहीं।

</details>

<details>
<summary>SDK को बाकी application से पहले क्यों शुरू होना चाहिए?</summary>

Auto-instrumentation `http` और `express` जैसी libraries के load होते समय उनसे जुड़ती है। वे पहले load हो गईं तो जुड़ने का मौका निकल जाता है और spans नहीं दिखते।

</details>

<details>
<summary>क्या OpenTelemetry मेरे application को धीमा करता है?</summary>

थोड़ा असर पड़ता है, पर आमतौर पर कम, क्योंकि data जमा करके background में भेजा जाता है। Spans और attributes जितने ज़्यादा, असर उतना ज़्यादा। Sampling करें, तेज़ loops में spans न बनाएँ, और अपने असली load पर नापकर देखें।

</details>
