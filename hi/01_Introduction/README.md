# OpenTelemetry क्या है?

OpenTelemetry (OTel) एक open-source project है। यह developers को अपने applications से logs, metrics और traces इकट्ठा करने का एक ही standard तरीका देता है।

**Telemetry** का सीधा मतलब है "कहीं और से भेजा गया माप"। कार का dashboard engine का तापमान दिखाता है; उस जानकारी को engine से dashboard तक लाने वाली wiring telemetry है। OpenTelemetry software के लिए वही standard wiring है।

![हाथ से बना चित्र: application से data OpenTelemetry Collector तक जाता है, और वहाँ से backend तक](../../resources/1.png)

## Universal adapter का उदाहरण

हर देश में plug का आकार अलग होता है। Universal adapter हो तो एक ही charger हर जगह चल जाता है।

Monitoring tools का भी यही हाल था: हर एक का अपना agent, अपनी library और अपना data format। OpenTelemetry वह adapter है। आप अपने code में इसे **एक बार** जोड़ते हैं, फिर data किसी भी tool में भेज सकते हैं।

## यह तीन कदमों में कैसे काम करता है

1. **Instrument करना।** अपने application में OpenTelemetry की libraries जोड़ें। वे दर्ज करती हैं कि request में कितना समय लगा, कौन-सी errors आईं और कितनी requests आईं।
2. **इकट्ठा करना।** App यह data **OpenTelemetry Collector** को भेजता है। इसे डाकघर का छँटाई केंद्र समझिए: सब कुछ यहाँ आता है, साफ़ होता है, और तय होता है कि कौन-सी चीज़ कहाँ जाएगी।
3. **देखना।** Collector data को Datadog, Grafana या New Relic जैसे **backend** को भेजता है, जहाँ आपको dashboards और alerts मिलते हैं।

> Production में Collector रखने की सलाह दी जाती है, पर यह ज़रूरी नहीं है। छोटा app सीधे backend को भी data भेज सकता है।

## एक असली उदाहरण

एक online दुकान में Node.js की website, Java की payment service और Python की recommendation service है।

| | OTel से पहले | OTel के साथ |
| --- | --- | --- |
| Libraries | तीन vendor agents, तीन तरह की settings | तीनों भाषाओं में एक जैसे concepts |
| एक order का पीछा करना | Services के बीच संभव नहीं | एक trace में तीनों services |
| Vendor बदलना | हर service में code दोबारा बदलना | सिर्फ़ Collector की exporter setting बदलना |

## Open source होने का क्या फ़ायदा है

- Code मुफ़्त है और सबके लिए खुला है।
- इसे एक बड़ी community सँभालती है, जिसमें आपस में मुकाबला करने वाली monitoring कंपनियों के engineers भी हैं।
- यह **Cloud Native Computing Foundation (CNCF)** का हिस्सा है, जहाँ Kubernetes भी है। OTel मई 2019 में जुड़ा और 11 मई 2026 को **Graduated** हुआ, जो सबसे ऊँचा स्तर है ([CNCF का पेज](https://www.cncf.io/projects/opentelemetry/))।

## OpenTelemetry क्या नहीं है

- यह **dashboard नहीं है**। इसमें charts देखने की कोई screen नहीं है।
- यह **database नहीं है**। यह आपका data सँभालकर नहीं रखता।
- यह **Datadog या Grafana की जगह नहीं लेता**। यह उन तक data पहुँचाता है।

## इंटरव्यू के सवाल

<details>
<summary>OpenTelemetry क्या है, और यह क्या नहीं करता?</summary>

यह telemetry, यानी traces, metrics और logs, बनाने, इकट्ठा करने और भेजने का vendor-neutral standard और tools का समूह है। यह data को store नहीं करता, दिखाता नहीं और उस पर alert नहीं भेजता। यह काम अलग backend करता है।

</details>

<details>
<summary>App से dashboard तक telemetry का रास्ता बताइए।</summary>

App में instrumentation data बनाता है, और SDK उसे batch करके OTLP से भेजता है। Collector उसे लेता है, process करता है (filter, enrich, sample) और एक या ज़्यादा backends को भेजता है। Backend उसे store करता है और dashboards और alerts दिखाता है।

</details>

<details>
<summary>"Vendor-neutral" का असल में क्या मतलब है?</summary>

आपका application code सिर्फ़ OpenTelemetry पर निर्भर होता है, किसी vendor की library पर नहीं। Backend बदलने या जोड़ने के लिए आप exporter की setting बदलते हैं, आमतौर पर Collector में, और application को नहीं छेड़ते। हाँ, dashboards, alerts और saved queries नए tool में दोबारा बनाने पड़ते हैं।

</details>

<details>
<summary>OpenTelemetry की शुरुआत कैसे हुई?</summary>

यह 2019 में दो मिलते-जुलते projects को जोड़कर बना: **OpenTracing** (tracing API) और **OpenCensus** (Google की tracing और metrics libraries)। दो अलग-अलग "standards" होने से दोनों को अपनाना धीमा पड़ रहा था।

</details>
