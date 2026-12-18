<p align="center"><img src="assets/icons/logo.svg" width="96" alt="Haven Pulse logo"></p>

<h1 align="center">Haven Pulse · نبض هافن</h1>
<p align="center">وكيل تشغيل ذكي لمطاعم <b>هافن للضيافة</b> في الطائف: قاف، أزور برقر، كينزو، سولو سالد.<br>
An AI operations agent for a four-brand restaurant group in Taif, Saudi Arabia.</p>

<p align="center"><b>جرّب التطبيق:</b> <a href="https://iyousef-hub.github.io/haven-pulse/">iyousef-hub.github.io/haven-pulse</a></p>

> **نسخة تجريبية للعرض.** أرقام المبيعات والمخزون والهدر والمنيو تجريبية، وتتبدل بالأرقام الحقيقية بعد ربط فودكس.
> بيانات المنافسين (الأسماء، التقييمات، عدد المراجعات، المواقع) لقطة حقيقية من قوقل ماب بتاريخ ١٦ ديسمبر ٢٠٢٦.

![Desktop](docs/screens/desktop-home.jpg)

<p align="center">
  <img src="docs/screens/phone-home.jpg" width="240" alt="Phone home">
  <img src="docs/screens/phone-brief.jpg" width="240" alt="Morning brief">
  <img src="docs/screens/phone-ask.jpg" width="240" alt="Ask the agent">
</p>

## الشاشات

| الشاشة | وش فيها |
|---|---|
| لوحة اليوم | مبيعات أمس، الطلبات، تكلفة الطعام، الهدر، تقييم قوقل، رسم آخر ١٤ يوم، أهم القرارات، طريقة الطلب، بطاقات المطاعم |
| الموجز الصباحي | قرارات مرتبة حسب التوفير: اعتمد، أجّل، ارفض، مع معاينة نفس الموجز على واتساب |
| الفروع | مقارنة الأربعة، وصفحة لكل مطعم: أوقات الضغط بالساعة، أعلى الأصناف، طريقة الطلب |
| الهدر والمخزون | الهدر مقابل حدك، أسبابه، اتجاهه، ومتى يخلص كل صنف، ومسودات طلبات الشراء |
| هندسة المنيو | مصفوفة Kasavana & Smith: نجوم، خيول عمل، ألغاز، ضعيفة، ونصيحة لكل صنف |
| المنافسون | خريطة حية، ترتيبكم بين ٢٤ منافس حقيقي، وش يمدحون ويشتكون، ونصيحة الوكيل |
| صوت الزبون | نسبة الكلام الإيجابي حسب الأكل والخدمة والسعر والمكان |
| اسأل الوكيل | محادثة بالعامية مع اقتراحات جاهزة |
| التقرير الأسبوعي | جاهز للطباعة أو الحفظ PDF |
| الإعدادات والربط | الأهداف (تغيّر الألوان في كل التطبيق)، وقت الموجز، حدود الوكيل، حالة الربط، الوضع الليلي |
| كيف يشتغل والتكلفة | الطبقات الخمس، المراحل، وتكلفة التشغيل الشهرية بالخطط |

## تثبيته كتطبيق

- **آيفون وآيباد:** افتح الرابط في سفاري ← زر المشاركة ← «إضافة إلى الشاشة الرئيسية».
- **ماك (كروم):** أيقونة التثبيت في شريط العنوان.

يشتغل بدون إنترنت بعد أول فتح، ما عدا الخريطة.

## التقنية

HTML و CSS و JavaScript بدون أي build. ملف البيانات `assets/data.js`، والتطبيق `assets/app.js`.
الخريطة Leaflet مع OpenStreetMap. النشر تلقائي على GitHub Pages مع كل push على `main`.

```bash
# تشغيله محليًا
python3 -m http.server 8000   # ثم افتح http://localhost:8000
```

## الفريق

- **Yousef A. Alghamdi**, MSc in AI, Taif University
- **Abdulrahman Salem Alghamdi**, Operations Manager, Qaf
- **Haven Hospitality Est.**, Taif · admin@havensat.com

© 2026 Haven Hospitality Est. All rights reserved.
