# तीन signals

**Signal** यानी telemetry का एक प्रकार। OpenTelemetry के तीन मुख्य signals हैं: traces, metrics और logs। हर एक अलग सवाल का जवाब देता है।

| Signal | किस सवाल का जवाब | अस्पताल का उदाहरण |
| --- | --- | --- |
| **Metrics** | *क्या* कुछ गड़बड़ है? | धड़कन वाला monitor: समय के साथ बदलती एक संख्या |
| **Traces** | गड़बड़ *कहाँ* है? | मरीज़ किन-किन विभागों से गुज़रा |
| **Logs** | गड़बड़ *क्यों* है? | डॉक्टर के लिखे notes |

## ये साथ कैसे काम करते हैं

एक online दुकान का checkout ख़राब हो गया। आमतौर पर जाँच ऐसे चलती है:

1. **Metric** खतरे की घंटी बजाता है: error rate 0.1% से 12% हो गया।
2. एक fail हुए order का **trace** दिखाता है कि error `payment-service` में है।
3. उस span का **log** कहता है: `card provider certificate expired`।

इनमें से एक भी न हो तो काम मुश्किल हो जाता है। अकेले metrics यह नहीं बताते कि कहाँ। अकेले logs यह नहीं बताते कि पहले कौन-सी service देखें।

## मुझे क्या इस्तेमाल करना चाहिए?

| मुझे चाहिए... | इस्तेमाल करें |
| --- | --- |
| धीमा होने पर alert | Metric |
| महीने भर के traffic का chart | Metric |
| एक request का धीमा कदम ढूँढना | Trace |
| कौन-सी service किसे call करती है | Trace |
| Error का पूरा message पढ़ना | Log |
| किसी घटना का audit record रखना | Log |

## सूची की बाकी चीज़ें

- **Baggage** key-value data है जो request के साथ चलता है, जैसे ग्राहक का tier। यह signals का सहायक है। देखें: [context propagation](05_Context_Propagation.md)।
- **Profiles** दिखाते हैं कि code की कौन-सी lines CPU और memory खा रही हैं। यह सबसे नया signal है और अभी बन रहा है।

## इंटरव्यू के सवाल

<details>
<summary>OpenTelemetry के तीन मुख्य signals कौन-से हैं?</summary>

Traces (एक request का रास्ता), metrics (समय के साथ जोड़ी गई संख्याएँ) और logs (समय के साथ दर्ज घटनाएँ)। Context आगे पहुँचाने के लिए baggage भी है, और profiles पर अभी काम चल रहा है।

</details>

<details>
<summary>Alert कहता है कि latency ज़्यादा है। अब कौन-सा signal देखेंगे?</summary>

Alert metric से आया था। अब मैं उसी समय का एक धीमा **trace** खोलूँगा और देखूँगा कि कौन-सा span समय ले रहा है। फिर उसी trace ID वाले **logs** पढ़कर कारण जानूँगा।

</details>

<details>
<summary>सब कुछ logs में ही क्यों न भेज दें?</summary>

Graph बनाने के लिए करोड़ों log lines गिनना धीमा और महँगा है, जबकि metric सिर्फ़ संख्याएँ रखता है। Logs यह भी नहीं दिखाते कि किस कदम के अंदर कौन-सा कदम चला और कितना समय लगा, जो spans दिखाते हैं। हर signal अपने सवाल के लिए बना है।

</details>
