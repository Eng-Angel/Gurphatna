# 🏠 «غرفتنا» — موقع هدية كوكا للوزة
### خطة المشروع الكاملة: الفكرة، الفيتشرز، المحتوى، التقنية، والتنفيذ على مراحل

> **الحالة:** تخطيط  |  **المطوّر:** كوكا  |  **المهدى إليها:** جورجينا (لوزة / لولو)
> **الستاك:** Next.js (App Router) + TypeScript + Tailwind + Supabase + Framer Motion
> **القاعدة الذهبية:** الموقع يتسلّم في أي مرحلة من المرحلة ٥ وطالع. كل اللي بعدها إضافات.

---

## 0. ملخص في ٣٠ ثانية

الموقع عبارة عن **غرفة دافية مرسومة بنفس ستايل الاستيكرز**. لوزة تدخل بباسوورد (تاريخ أول رسالة)، تلاقي نفسها في غرفتكم، وكل حاجة في الغرفة بتفتح ميزة:

- 📖 **الكتاب** على المكتب ← الكتيب كامل بقلب صفحات.
- 💻 **الكمبيوتر القديم** ← صور، فيديوهات، رسايل، رسم، وتيرمينال بأسرار.
- 🖼️ **حيطة البولارويد** ← صوركم.
- 🌌 **الشباك** ← سما بنجوم لحظاتكم.
- ✉️ **صندوق البريد** ← رسايل بتتفتح بتاريخ.
- 🎵 **الأسطوانة** ← أغنيتكم.
- 🚪 **الباب** ← المفاجأة الأخيرة (بتتفتح بعد ما تكتشف الأسرار).
- 🧍‍♂️🧍‍♀️ **استيكراتكم** ماشيين في الغرفة وبيتفاعلوا معاها.

---

## 1. تجربة المستخدم (أول ٣ دقايق)

| الخطوة | اللي بيحصل | المشاعر المطلوبة |
|---|---|---|
| ١ | رابط خاص ← شاشة سودا فيها نجوم وقفل صغير. تلميح: *«اليوم اللي بدأت فيه الحكاية»* | فضول |
| ٢ | تكتب `٢٥٠٨٢٠٢٥` ← القفل يفتح، والنجوم تتجمع وتكوّن قلب | "أوه!" |
| ٣ | **مشهد افتتاحي ٦ ثواني:** الكاميرا بتقرب على الغرفة، وحوزومبول (استيكرك) يلوّح ويقول: *«أهلًا يا لوزة، الغرفة دي بتاعتك»* | دفا |
| ٤ | الغرفة بتتفتح ومعاها موسيقى هادية. حاجات بتلمع (hotspots) تلمّح إنها تتدوس | استكشاف |
| ٥ | أول حاجة تدوس عليها غالبًا: الكتاب ← ينفتح بصوت ورق وحركة | انبهار |
| ٦ | تقفل الكتاب، تلاقي عداد "إنجازات: ١/١٨" ← تحب تكمل | لعب |

**مبدأ التصميم:** مفيش قوائم ولا أزرار تقيلة. الغرفة هي الواجهة، وكل حاجة تتدوس.

---

## 2. خريطة الغرفة

```
┌────────────────────────────────────────────────────────────────┐
│  [رف الكتب/الألعاب]   [حيطة البولارويد]        [الشباك/السما]  │
│   🎮 كويز/ذاكرة          🖼️ صوركم                🌌 نجوم      │
│                                                                │
│  [الأسطوانة 🎵]   [المكتب: 📖 الكتاب + 💻 الكمبيوتر]  [الباب 🚪]│
│                                                  [✉️ البريد]   │
│          🧍‍♂️  ←  أرضية فاضية للاستيكرز  →  🧍‍♀️               │
└────────────────────────────────────────────────────────────────┘
```

### جدول الـ Hotspots

| # | العنصر | الميزة | اللي يحصل لما تدوس | أصول مطلوبة |
|---|---|---|---|---|
| H1 | الكتاب على المكتب | **الكتيب** (Flipbook) | الكتاب يكبر ويتفتح كامل الشاشة | صفحات الكتيب WebP، صوت قلب ورق |
| H2 | الكمبيوتر القديم | **نظام ذكرياتنا** | شباك سطح مكتب مصغر بتطبيقات | أيقونات، أصوات تشغيل |
| H3 | حيطة البولارويد | **المعرض** | الصورة تكبر + تعليق مكتوب + نبذة | صور، تعليقات |
| H4 | التلفزيون الصغير (أو شاشة الكمبيوتر) | **السينما** | تشغيل الفيديوهين | فيديوهات 720p + poster |
| H5 | الشباك | **سماء اللحظات** | السما تقرب، النجوم تتوصل، كل نجمة ذكرى | بيانات الذكريات |
| H6 | صندوق البريد | **الرسايل** | الظرف يتفتح لو الميعاد جه، مقفول لو لسه | نصوص الرسايل + تواريخ |
| H7 | الأسطوانة | **أغنيتنا** | تشغيل الأغنية + كلمات بتتحرك | mp3 + كلمات متزامنة |
| H8 | رف الكتب | **الألعاب** | كويز، ذاكرة، كارت خدش | أسئلة + كروت |
| H9 | الباب | **المفاجأة النهائية** | مقفول بقفل لحد ما تكمل الإنجازات | رسالة/فيديو ختامي |
| H10 | استيكر كوكا | تفاعل | يتحرك، يغيّر تعبيره، يقول جمل | ٣+ تعبيرات |
| H11 | استيكر لوزة | تفاعل | نفس الفكرة، وبتتبع إصبعها | ٣+ تعبيرات |
| H12 | النبتة/الكوباية/الإضاءة | Easter eggs | حاجات صغيرة مخفية بتدي إنجازات | عناصر في الصورة |

---

## 3. كتالوج الفيتشرز

**الأولوية:** 🟢 أساسي (MVP) | 🟡 إضافي مهم | 🔵 رفاهية (لو الوقت سمح)

### أ) الدخول والهوية
| ID | الفيتشر | الأولوية | التفاصيل |
|---|---|---|---|
| F-01 | بوابة الباسوورد | 🟢 | تاريخ `25082025`، تلميح، رسالة خطأ لطيفة، تقبل أرقام عربي/إنجليزي |
| F-02 | مشهد افتتاحي | 🟡 | نجوم تتجمع قلب ← زوم على الغرفة |
| F-03 | تذكّر الدخول | 🟢 | كوكي ١٨٠ يوم عشان متكتبش الباسوورد كل مرة |
| F-04 | رابط خاص + noindex | 🟢 | مفيش جوجل ولا مشاركة عامة |
| F-05 | تثبيت كتطبيق (PWA) | 🟡 | أيقونة على شاشة الموبايل باستيكرها |

### ب) الغرفة
| ID | الفيتشر | الأولوية | التفاصيل |
|---|---|---|---|
| F-10 | مشهد الغرفة + hotspots | 🟢 | صورة خلفية + نقاط تفاعل بنسب مئوية |
| F-11 | نهار/ليل | 🟡 | الغرفة تتغير حسب ساعة جهازها (٦ص–٦م نهار) |
| F-12 | تمرير أفقي على الموبايل | 🟢 | الغرفة أعرض من الشاشة، سحب بإصبع + snap |
| F-13 | استيكرات متحركة | 🟡 | تنفّس/هز خفيف، تغيير تعبير بالضغط، قلوب تطلع |
| F-14 | استيكرات بتمشي | 🔵 | بيتحركوا لمكان الضغطة |
| F-15 | تلميح ذكي | 🟡 | لو سكتت ٢٠ ثانية، hotspot يلمع |
| F-16 | مدير الصوت | 🟢 | موسيقى خلفية + sfx + زرار كتم يفتكر اختيارها |
| F-17 | عداد "اكتشفتي X من Y" | 🟡 | دايرة تقدم صغيرة في الركن |

### ج) الكتاب
| ID | الفيتشر | الأولوية | التفاصيل |
|---|---|---|---|
| F-20 | Flipbook ٢٠ صفحة | 🟢 | قلب صفحات حقيقي بالسحب، صوت ورق |
| F-21 | تكبير بالقرص (pinch) | 🟢 | لقراءة الأشعار على الموبايل |
| F-22 | قراءة بصوتك | 🟡 | ملف صوتي لكل قصيدة، زرار ▶ على الصفحة |
| F-23 | عناصر مخفية في الصفحات | 🟡 | الختم/التذكرة/الفاتورة لما تتداس تطلع نكتة أو رسالة |
| F-24 | تحميل PDF | 🟢 | زرار "احفظي الكتيب" |
| F-25 | علامة قراءة | 🔵 | تفتكر آخر صفحة وقفت عندها |
| F-26 | فصول مرتبطة بالموقع | 🟡 | قراءة فصل تفتح حاجة (صورة/رسالة) في باقي الغرفة |

### د) الصور والفيديو
| ID | الفيتشر | الأولوية | التفاصيل |
|---|---|---|---|
| F-30 | حيطة البولارويد | 🟢 | بولارويد مائلة على خيط، hover/tap يكبر |
| F-31 | Lightbox | 🟢 | تكبير، سحب للصورة اللي بعدها، تعليق |
| F-32 | مشغّل الفيديو | 🟢 | بوستر، تحكم، ملء الشاشة، Skeleton للتحميل |
| F-33 | فتح المحتوى بالتدريج | 🟡 | الصور/الفيديوهات تتفتح مع فصول الكتاب (F-26) |
| F-34 | إضافة ذكريات جديدة بدون كود | 🟡 | صفحة أدمن سرية لك أنت تضيف صورة/فيديو/تعليق |

### هـ) الوقت والرسايل
| ID | الفيتشر | الأولوية | التفاصيل |
|---|---|---|---|
| F-40 | عدادات الحكاية | 🟢 | «صحاب من ١ سنة وشهر و٦ أيام» و«حبيبين من ٦ شهور و٦ أيام» + ثواني حية |
| F-41 | رسايل مقفولة بتاريخ | 🟢 | الجسم بيتبعت من السيرفر بس لما الميعاد يجي |
| F-42 | رسالة اليوم | 🟡 | رسالة جديدة كل يوم لمدة ٣٠ يوم (الأرشيف يتراكم) |
| F-43 | مناسبات | 🟡 | عيد ميلادها، ذكرى ٢٥، رأس السنة، الكريسماس: رسالة خاصة ومشهد خاص |
| F-44 | دفتر الزوار | 🟡 | هي تكتب ردها وتحفظه، وإنت تشوفه (Supabase) |
| F-45 | برطمان الأحلام | 🟡 | قايمة أحلام مشتركة (جواز، بزنس، سفر...) تعلّم عليها "اتحققت" |

### و) الكمبيوتر القديم (Retro OS)
| ID | الفيتشر | الأولوية | التفاصيل |
|---|---|---|---|
| F-50 | سطح مكتب بشبابيك | 🟡 | سحب، تكبير/تصغير، شريط مهام، قايمة ابدأ |
| F-51 | Photos | 🟡 | معرض الصور بشكل برنامج قديم |
| F-52 | Media Player | 🟡 | الفيديوهات كـ Playlist |
| F-53 | Notes | 🟡 | الرسايل الصغيرة والملاحظات المخفية |
| F-54 | Paint | 🔵 | ترسم وتحفظ الرسمة (Supabase Storage) وإنت تشوفها |
| F-55 | Terminal | 🟡 | أوامر وأسرار (انظر الملحق ب) |
| F-56 | حوزومبول المساعد (Clippy) | 🟡 | شخصية بتعلّق وتلمّح |
| F-57 | رسايل خطأ ظريفة | 🔵 | `Error 404: لقينا حد أحلى منك` |
| F-58 | Screensaver | 🔵 | استيكرات بترتد لو ماحدش لمس ٣٠ ثانية |

### ز) الألعاب
| ID | الفيتشر | الأولوية | التفاصيل |
|---|---|---|---|
| F-60 | كويز «تعرفيني قد إيه؟» | 🟡 | ١٠ أسئلة، نتيجة بتعليق مضحك، تتسجل |
| F-61 | لعبة الذاكرة | 🟡 | كروت من الاستيكرات والصور |
| F-62 | كارت خدش | 🟡 | تخدشي تكشفي رسالة/كوبون ("تذكرة خروجة") |
| F-63 | كابينة الصور | 🔵 | كاميرا الموبايل + إطار استيكراتكم + تحميل |
| F-64 | صانع الاستيكر | 🔵 | تختاري تعبير ليكي وليك وتكتبي جملة وتنزل صورة |
| F-65 | لعبة ألغام بالقلوب | 🔵 | Minesweeper صغير |

### ح) السما والموسيقى
| ID | الفيتشر | الأولوية | التفاصيل |
|---|---|---|---|
| F-70 | سما اللحظات | 🟡 | نجوم = ذكريات، تدوسي نجمة تفتح ذكرى، النجوم تتوصل قلب |
| F-71 | نجمة شهابية | 🔵 | بتعدّي أحيانًا، لو لحقتيها تطلب أمنية تتسجل |
| F-72 | السما الحقيقية | 🔵 | شكل السما يوم ٢٥/٨ و٢٥/٣ (مرحلة متقدمة، انظر ٩-م٨) |
| F-73 | أغنيتنا | 🟡 | تشغيل + كلمات متزامنة + مؤثر على الغرفة (إضاءة تنبض) |

### ط) الأسرار والنهاية
| ID | الفيتشر | الأولوية | التفاصيل |
|---|---|---|---|
| F-80 | نظام الإنجازات | 🟡 | ١٨ إنجاز (الملحق ج) |
| F-81 | أسرار مخفية | 🟡 | Konami، ضغطات متتالية، كلمات في Terminal |
| F-82 | الباب والمفاجأة | 🟢 | بعد الإنجازات ← الباب ينفتح ← الصفحة البيضاء + رسالتك |
| F-83 | رسالة فيديو منك | 🟡 | فيديو ختامي (ينصح بيه بشدة) |
| F-84 | «الصفحة البيضاء» التفاعلية | 🟡 | هي تكتب أول سطر في الفصل الجاي وتتحفظ |

---

## 4. المحتوى المطلوب منك (Checklist)

### 📸 وسائط
- [ ] صورتين الحقيقيتين (موجودين: `photo1.jpg`, `photo2.jpg`)
- [ ] فيديوهين (ضغطهم ٧٢٠p بالأمر في الملحق د)
- [ ] ٥-٨ صور تانية لو في (حتى لو سكرين شوت محادثة مهمة، بإذنها)
- [ ] مقطع صوتي منك لكل قصيدة (٧ ملفات ٣٠-٦٠ ثانية) ← اختياري
- [ ] أغنيتكم (mp3) وكلماتها المتزامنة
- [ ] فيديو ختامي منك (٣٠-٩٠ ثانية)

### ✍️ كلام
- [ ] ٣٠ رسالة قصيرة (سطرين-ثلاثة) للرسالة اليومية + ٥-٦ رسايل طويلة للمناسبات
- [ ] تعليقات الصور (جملة لكل صورة)
- [ ] ١٠-١٢ سؤال للكويز بإجابات ومحتوى (انظر الملحق ج)
- [ ] قايمة الأحلام الأولى (٦-١٠ أحلام)
- [ ] ٥-٧ "أسباب بحبك" لكروت الخدش

### 🎨 استيكرات إضافية (بنفس الستايل)
مطلوب إنك تولّد (أو أنا أكتبلك البرومبت، الملحق هـ):
- [ ] وقوف/مشي/تلويح لكل واحد
- [ ] قراءة كتاب، شرب قهوة، نايم، بيضحك
- [ ] قلب، نجمة، ظرف، كاميرا، سماعة، مفتاح
- [ ] صور الغرفة (نهار + ليل)

### ❓ قرارات مفتوحة
| القرار | الاقتراح الافتراضي | محتاج منك |
|---|---|---|
| ستايل الكمبيوتر القديم | **Y2K وردي/لافندر** (يلبس الاستيكرات) | Win95 ولا Y2K؟ |
| أغنيتكم | — | مين؟ |
| مكان الاعتراف | — | ممكن يتحط في الكتاب والسما |
| تاريخ التسليم | — | حدد ميعاد عشان نقسم المراحل عليه |
| رابط الموقع | `ghurfatna.vercel.app` أو دومين حقيقي | عايز دومين؟ |

---

## 5. الهوية البصرية والصوت

### الألوان
نفس رحلة الكتيب بتتكرر في الغرفة:
| المزاج | اللون | يظهر فين |
|---|---|---|
| دافي ورقي | `#f6ecd6` كريمي | خلفية الواجهات والكتاب |
| ذهبي | `#c4923a` | الزخارف، الأزرار الرئيسية |
| وردي رومانسي | `#cf5878` | القلوب، الإنجازات |
| ليل عميق | `#1a1530` ← `#3a2a5e` | الشباك، البوابة |
| ترابي | `#8c3b4f` | الإهداء، الأختام |

### الخطوط (نفس الكتيب بالظبط)
- **Aref Ruqaa**: العناوين.
- **Amiri**: الشعر.
- **Lemonada**: النصوص العامية.
- **Reem Kufi**: التفاصيل الصغيرة.
- تُحمَّل بـ `next/font/local` من `/public/fonts` (subset عربي + لاتيني).

### الحركة
- Framer Motion: spring ناعمة (stiffness 120، damping 18).
- كل hotspot: نبض خفيف كل ٥ ثواني.
- احترم `prefers-reduced-motion`.

### الصوت (ملف `sfx`)
| الاسم | متى |
|---|---|
| `page-flip.mp3` | قلب صفحة |
| `book-open.mp3` | فتح الكتاب |
| `click-soft.mp3` | أي ضغطة |
| `mail-open.mp3` | فتح ظرف |
| `door-creak.mp3` | الباب |
| `twinkle.mp3` | نجمة |
| `ding.mp3` | إنجاز |
| `boot-chime.mp3` | الكمبيوتر |
| `type.mp3` | Terminal |
| `ambient-room.mp3` | خلفية هادية (loop) |
- ابدأ كل الصوت بعد أول ضغطة (قيود الموبايل). زرار كتم ثابت.

---

## 6. التقنية والمعمارية

### الستاك
| الطبقة | الاختيار | السبب |
|---|---|---|
| إطار العمل | Next.js 15 (App Router) + TS | ستاكك |
| التنسيق | Tailwind + CSS variables | سرعة |
| الحركة | Framer Motion | spring + gestures |
| قلب الصفحات | `react-pageflip` | أسهل حل (انظر المخاطر RTL) |
| الصوت | `howler` | سهل ومدعوم موبايل |
| الحالة | Zustand | الإنجازات + الشبابيك + الصوت |
| الداتا | Supabase (Postgres + Storage) | رسايل، دفتر زوار، رسومات |
| النشر | Vercel | رابط خاص + env |
| التواريخ | `date-fns` (أو دوال بسيطة) | العدادات |

### هيكل المشروع
```
ghurfatna/
├─ app/
│  ├─ layout.tsx               # RTL + fonts + providers
│  ├─ page.tsx                 # الغرفة
│  ├─ gate/page.tsx            # البوابة
│  ├─ admin/page.tsx           # لوحة كوكا السرية
│  └─ api/
│     ├─ gate/route.ts         # تحقق الباسوورد
│     ├─ letters/route.ts      # الرسايل (يفرج عن النص بعد الميعاد بس)
│     ├─ guestbook/route.ts
│     ├─ wishes/route.ts
│     ├─ achievements/route.ts
│     └─ drawings/route.ts
├─ components/
│  ├─ room/        (Room, Hotspot, Characters, DayNight, SceneAudio)
│  ├─ book/        (Flipbook, PageOverlay, ReadAloud)
│  ├─ gallery/     (PolaroidWall, Lightbox, VideoPlayer)
│  ├─ os/          (Desktop, Window, Taskbar, apps/*)
│  ├─ games/       (Quiz, Memory, ScratchCard, Photobooth)
│  ├─ sky/         (NightSky, Constellations)
│  ├─ letters/     (Mailbox, Envelope, Counters)
│  └─ ui/          (Achievement toast, Clippy, SoundToggle)
├─ data/           (hotspots.ts, memories.ts, quiz.ts, achievements.ts, terminal.ts)
├─ lib/            (supabase.ts, time.ts, sound.ts, store.ts)
├─ middleware.ts
├─ public/
│  ├─ fonts/ stickers/ room/ book/ photos/ sfx/ music/ voice/
│  └─ manifest.webmanifest
└─ supabase/schema.sql
```

### الـ env
```bash
GATE_PASSWORD_SHA256=...        # sha256 للباسوورد (الملحق د)
SESSION_TOKEN=...               # نص عشوائي طويل
ADMIN_PASSWORD_SHA256=...       # باسوورد لوحتك أنت
NEXT_PUBLIC_SUPABASE_URL=...
SUPABASE_SERVICE_ROLE_KEY=...   # سيرفر فقط، مش NEXT_PUBLIC
```

### ميزانية الأداء
| العنصر | الحد الأقصى |
|---|---|
| تحميل أول شاشة (البوابة) | < 300 KB |
| خلفية الغرفة (WebP) | < 450 KB لكل وضع |
| كل استيكر (WebP) | < 60 KB |
| صفحة كتاب (WebP) | < 150 KB (تحمّل lazy) |
| فيديو | ≤ 10 MB (720p)، `preload="metadata"` |
| JS الأول | < 200 KB gzip (حمّل Retro OS والألعاب `dynamic import`) |

---

## 7. الأمان والخصوصية

1. **كل الصفحات خلف الـ middleware** ما عدا `/gate` والأصول اللازمة لها.
2. الباسوورد بيتقارن على **السيرفر** بـ SHA-256 + `timingSafeEqual`، مش في المتصفح.
3. الكوكي `httpOnly + secure + sameSite=lax`.
4. **الرسايل المقفولة:** الـ API يرجّع `body` بس لو `now() >= unlock_at`. قبل كده يرجّع العنوان والميعاد بس.
5. جداول Supabase فيها RLS مفعّل **من غير policies**، يعني مفيش وصول من المتصفح، كله عن طريق API routes بـ service role.
6. الفيديوهات الحساسة في **Supabase Storage خاص** وبيتبعتلها signed URL ٦٠ دقيقة.
7. `<meta name="robots" content="noindex,nofollow">` + `robots.txt` يمنع الكل.
8. مفيش Analytics خارجي ولا تتبع.
9. حد أقصى ٥ محاولات باسوورد غلط / ١٥ دقيقة (جدول `gate_attempts` أو Upstash).
10. لوحة الأدمن بباسوورد منفصل، ومحدش يعرف رابطها.

---

## 8. قاعدة البيانات (`supabase/schema.sql`)

```sql
create extension if not exists "pgcrypto";

create table letters (
  id          uuid primary key default gen_random_uuid(),
  slug        text unique not null,
  title       text not null,
  body        text not null,
  unlock_at   timestamptz not null,
  sticker     text,                      -- اسم استيكر يظهر مع الرسالة
  kind        text not null default 'daily' check (kind in ('daily','occasion','special')),
  opened_at   timestamptz
);

create table guestbook (
  id          uuid primary key default gen_random_uuid(),
  author      text not null check (author in ('koka','loza')),
  message     text not null,
  mood        text,
  created_at  timestamptz not null default now()
);

create table wishes (
  id          uuid primary key default gen_random_uuid(),
  text        text not null,
  added_by    text not null check (added_by in ('koka','loza')),
  done        boolean not null default false,
  done_at     timestamptz,
  created_at  timestamptz not null default now()
);

create table achievements (
  key          text primary key,
  unlocked_at  timestamptz not null default now()
);

create table quiz_runs (
  id          uuid primary key default gen_random_uuid(),
  score       int not null,
  total       int not null,
  created_at  timestamptz not null default now()
);

create table drawings (
  id            uuid primary key default gen_random_uuid(),
  author        text not null check (author in ('koka','loza')),
  storage_path  text not null,
  created_at    timestamptz not null default now()
);

create table white_page (
  id          uuid primary key default gen_random_uuid(),
  author      text not null check (author in ('koka','loza')),
  line        text not null,
  created_at  timestamptz not null default now()
);

create table gate_attempts (
  id          bigserial primary key,
  ip          text not null,
  created_at  timestamptz not null default now()
);

-- RLS شغّال من غير policies = لا وصول من المتصفح، كله عبر service role من السيرفر
alter table letters        enable row level security;
alter table guestbook      enable row level security;
alter table wishes         enable row level security;
alter table achievements   enable row level security;
alter table quiz_runs      enable row level security;
alter table drawings       enable row level security;
alter table white_page     enable row level security;
alter table gate_attempts  enable row level security;
```

---

## 9. خطة التنفيذ على مراحل

> **كل مرحلة = جلسة أو اتنين شغل.** كل مرحلة بتنتهي بحاجة تشتغل وتتشاف.
> 🏁 **خط الإطلاق الأدنى (MVP):** نهاية المرحلة ٥.

### 🔖 Project Brief (حطه مرة واحدة كـ `CLAUDE.md` أو `.cursorrules` في جذر المشروع)

```text
PROJECT: "Ghurfatna" - a private romantic gift website from Koka to his girlfriend Loza (Georgina).
LANGUAGE: Arabic (Egyptian dialect for UI copy, classical Arabic for poems). dir="rtl", lang="ar".
STACK: Next.js 15 App Router, TypeScript (strict), Tailwind CSS, Framer Motion, Zustand, howler, Supabase (server-side only via service role), deployed on Vercel.
EXPERIENCE: The whole UI is an illustrated cozy room (single background image + percentage-positioned hotspots). Each object opens a feature. No traditional navbar.
DESIGN: warm paper cream (#f6ecd6), gold (#c4923a), rose (#cf5878), night (#1a1530). Fonts (local via next/font/local): Aref Ruqaa (titles), Amiri (poetry), Lemonada (body), Reem Kufi (small UI).
MOBILE FIRST: assume she opens it on a phone in portrait. The room is wider than the viewport and pans horizontally with snap points.
PRIVACY: everything except /gate is behind middleware cookie check. noindex everywhere. No third-party analytics.
SECURITY: never expose unlock-gated letter bodies to the client before unlock_at. Supabase service-role key is server-only.
CODE RULES: complete files only (no "...rest of code"), strict TS, small components, data in /data/*.ts, no hard-coded Arabic strings inside logic files (keep in data files), accessible (aria-labels in Arabic), respect prefers-reduced-motion.
PERFORMANCE: lazy-load heavy parts with next/dynamic (flipbook, retro OS, games, sky). Images as WebP. Videos preload="metadata".
```

---

### 🟣 المرحلة ٠: التجهيز (من غير كود)
**الهدف:** تجمع كل المواد قبل ما تبدأ، عشان الكود ماينتظرش.

**المهام**
- [ ] ضغط الفيديوهات (الأوامر في الملحق د).
- [ ] تصدير صفحات الكتيب WebP (الملحق د).
- [ ] تحويل الاستيكرات لـ WebP بحجم مناسب.
- [ ] توليد صورة الغرفة نهار + ليل (البرومبت الملحق هـ).
- [ ] توليد الاستيكرات الإضافية.
- [ ] كتابة أول ١٠ رسايل + تعليقات الصور + أسئلة الكويز.
- [ ] اختيار الأغنية وتسجيل الأصوات (اختياري).
- [ ] اتخاذ القرارات المفتوحة (قسم ٤).

**المخرجات:** مجلد `assets-ready/` منظم.
**معيار القبول:** عندك صورة غرفة واحدة على الأقل + ٢٠ صفحة كتاب WebP + الفيديوهين مضغوطين.

---

### 🟢 المرحلة ١: الأساس والبوابة
**الهدف:** مشروع شغال، RTL، خطوط، بوابة باسوورد حقيقية.

**المهام**
- [ ] `create-next-app` + Tailwind + TS strict.
- [ ] الخطوط local + `layout.tsx` RTL + meta noindex.
- [ ] CSS variables للألوان.
- [ ] `middleware.ts` + `/api/gate` (الكود الكامل في الملحق د).
- [ ] صفحة `/gate`: خلفية نجوم، حقل أرقام، تلميح، اهتزاز عند الخطأ، تقبل الأرقام العربية.
- [ ] نجوم تتجمع لقلب عند النجاح (Canvas أو SVG).
- [ ] Zustand store (sound, achievements).
- [ ] Deploy أول مرة على Vercel + env.

**المخرجات:** رابط يدخلك البوابة وبعدها صفحة فاضية "أهلًا يا لوزة".
**معايير القبول**
- باسوورد غلط ← رسالة لطيفة بدون كشف أي حاجة.
- بدون كوكي ← أي رابط يرجّع `/gate`.
- Lighthouse Performance ≥ 90 على البوابة.

**Prompt**
```text
Following CLAUDE.md, set up phase 1.
1) Initialize the Next.js project structure from the brief with local fonts (Aref Ruqaa, Amiri, Lemonada, Reem Kufi) under public/fonts, RTL layout, CSS variables, noindex metadata and robots.txt that disallows all.
2) Implement middleware.ts and app/api/gate/route.ts: password compared on the server by SHA-256 + timingSafeEqual against GATE_PASSWORD_SHA256; normalize Arabic-Indic digits to Latin and strip non-digits before hashing; sets httpOnly secure sameSite=lax cookie "loza_session" = SESSION_TOKEN for 180 days; max 5 failed attempts per IP per 15 minutes (use a simple in-memory Map for now).
3) Build app/gate/page.tsx: night-sky background with twinkling stars (canvas), a small lock, a numeric input, the hint "اليوم اللي بدأت فيه الحكاية", a shake animation + a sweet Arabic error message on wrong input, and on success animate the stars gathering into a heart shape then router.replace("/").
4) app/page.tsx: placeholder screen "أهلًا يا لوزة" using the fonts.
5) Zustand store in lib/store.ts with: soundOn (persisted), achievements (Set, persisted), unlock(key).
Return complete files only.
```

---

### 🟢 المرحلة ٢: الغرفة
**الهدف:** الغرفة بتظهر وكل hotspot بيعمل حاجة (حتى لو placeholder).

**المهام**
- [ ] مكوّن `Room`: wrapper عرضه `max(100vw, 178vh)`، الخلفية `<Image>`، `overflow-x: auto` + `scroll-snap`.
- [ ] `data/hotspots.ts` بإحداثيات % + وضع `?debug=1` يرسم المربعات (الملحق د).
- [ ] مكوّن `Hotspot`: نبض، label عند hover، sfx، يفتح modal/overlay.
- [ ] `DayNight`: نسختين صورة، cross-fade حسب ساعة الجهاز + لمبات الإضاءة.
- [ ] استيكرات كوكا ولوزة (تنفّس، تعبير يتغير بالضغط، قلوب تطلع).
- [ ] مدير الصوت (howler): ambient + sfx + كتم محفوظ.
- [ ] مشهد افتتاحي (٦ ثواني، قابل للتخطي).
- [ ] تلميح لو سكتت ٢٠ ثانية.
- [ ] عداد الإنجازات الصغير.

**المخرجات:** غرفة تتجول فيها، وكل عنصر بيفتح overlay فاضي بعنوانه.
**معايير القبول**
- شغالة سلس ٦٠fps على موبايل متوسط.
- hotspots مظبوطة على صورة الليل والنهار.
- الصوت ما بيشتغلش قبل أول ضغطة.
- `?debug=1` يرسم المربعات.

**Prompt**
```text
Phase 2: the Room (see CLAUDE.md).
Create components/room/{Room,Hotspot,Characters,DayNight,SceneAudio}.tsx and data/hotspots.ts.
- Room: wrapper width = max(100vw, 178vh), height 100dvh; background images /room/day.webp and /room/night.webp cross-fading based on local hour (6-18 = day); horizontal scroll-snap on mobile with 3 snap points (left / center / right); hotspots positioned with percentage left/top/width/height inside the wrapper.
- Hotspot: invisible button with aria-label (Arabic), soft pulse every 5s, label tooltip, plays "click-soft" sfx, calls onOpen(id).
- data/hotspots.ts exports a typed array (id, label, x, y, w, h, action) for: book, computer, polaroids, cinema, window, mailbox, record, shelf, door. Include a ?debug=1 mode that outlines hotspots and prints their ids.
- Characters: two transparent stickers (/stickers/koka-*.webp, /stickers/loza-*.webp) with idle breathing animation, tap cycles happy -> love -> angry (funny) and spawns floating hearts via Framer Motion.
- SceneAudio with howler: ambient loop + sfx map, global mute toggle persisted in the Zustand store, audio starts only after first user interaction.
- Intro cutscene (6s, skippable): zoom into the room, the Koka sticker waves and shows a speech bubble "أهلًا يا لوزة، الغرفة دي بتاعتك".
- Idle hint: after 20s with no interaction, pulse one undiscovered hotspot.
- Overlay system: a generic <Overlay id> component that animates in/out; for now each overlay shows its title.
Complete files only.
```

---

### 🟢 المرحلة ٣: الكتاب
**الهدف:** الكتيب ينفتح من على المكتب ويتقلب بشكل ممتع.

**المهام**
- [ ] `Flipbook` بـ `react-pageflip` وصفحات WebP lazy.
- [ ] حل RTL (انظر المخاطر ١).
- [ ] صوت قلب + فتح كتاب.
- [ ] pinch-zoom للصفحة (Framer Motion أو `react-zoom-pan-pinch`).
- [ ] طبقة overlay فوق الصفحات: مناطق تدوسها (الختم/التذكرة/الفاتورة) تفتح نكتة (F-23).
- [ ] زرار تحميل PDF.
- [ ] تذكر آخر صفحة.
- [ ] حفظ إنجاز `opened_book` و`finished_book`.

**المخرجات:** الكتاب كامل ٢٠ صفحة تتقلب.
**معايير القبول**
- القلب بالسحب والضغط على الحواف.
- الصفحة الأولى تظهر الغلاف.
- بدون lag على موبايل (الصور lazy).
- الأرقام والترتيب صح من اليمين لليسار.

**Prompt**
```text
Phase 3: the Book.
Build components/book/{Flipbook,PageOverlay}.tsx using react-pageflip with 20 WebP pages from /book/page-01.webp ... page-20.webp (aspect 148:210). 
- Open from the "book" hotspot as a full-screen overlay with a scale-up animation and "book-open" sfx; play "page-flip" sfx on every flip.
- The book is Arabic so reading direction is right-to-left. Implement the RTL workaround: reverse the page order and mirror the container with scaleX(-1), counter-mirroring each page's content with scaleX(-1). Start on the cover.
- Lazy-load only the current page +/- 2.
- Pinch-to-zoom on a page (react-zoom-pan-pinch), double-tap to zoom.
- PageOverlay: configurable clickable regions per page in data/bookHotspots.ts (percent coordinates) that open a small Arabic note popup (wax seal, bus ticket, receipt).
- A "download PDF" button linking to /book/koka-and-loza-booklet.pdf.
- Persist last page in localStorage and unlock achievements "opened_book" and "finished_book" when reaching the last page.
Complete files only.
```

---

### 🟢 المرحلة ٤: الصور والفيديو
**الهدف:** حيطة البولارويد والسينما.

**المهام**
- [ ] `PolaroidWall`: بولارويد بزوايا مختلفة معلقة بخيط وكلاب.
- [ ] `Lightbox`: سحب بين الصور، تعليق، إغلاق بسحب لتحت.
- [ ] `VideoPlayer`: poster، تحكم مخصص، fullscreen، Skeleton.
- [ ] `data/memories.ts` (صور + فيديوهات + تعليقات + تاريخ + فصل مرتبط).
- [ ] رفع الفيديوهات لـ Supabase Storage + signed URL.
- [ ] إنجاز `saw_all_photos` و`watched_videos`.

**المخرجات:** صورتين وفيديوهين شغالين بشكل لطيف.
**معايير القبول**
- الفيديو يبدأ بسرعة (`faststart`) ومتحملش الصفحة.
- الـ Lightbox بيشتغل بالإبهام.
- إضافة صورة جديدة = سطر في `memories.ts` بس.

**Prompt**
```text
Phase 4: Photos and Videos.
- data/memories.ts: typed array of memories {id, type: "photo"|"video", src, poster?, caption, date?, chapter?}.
- components/gallery/PolaroidWall.tsx: polaroids slightly rotated, hanging on a string with clothespins (SVG), hover/tap lifts and scales, opens Lightbox.
- Lightbox.tsx: swipe left/right between items, pinch-zoom for photos, swipe down to close, Arabic caption in Lemonada font.
- VideoPlayer.tsx: custom controls (play/pause, seek, fullscreen), poster image, skeleton while loading, preload="metadata". Video URLs come from /api/media/[id] which returns a Supabase Storage signed URL valid for 60 minutes (server-only, behind the session cookie).
- Unlock achievements "saw_all_photos" and "watched_videos".
Complete files only.
```

---

### 🟢 المرحلة ٥: الوقت والرسايل  🏁 **(خط الإطلاق الأدنى)**
**الهدف:** العدادات وصندوق البريد.

**المهام**
- [ ] `lib/time.ts` (الدوال في الملحق د).
- [ ] `Counters`: «صحاب من..» و«حبيبين من..» + ثواني حية + عداد "اللي جاي".
- [ ] `Mailbox`: ظروف مرتبة، المفتوح بيتفتح بحركة، المقفول عليه ميعاده.
- [ ] `/api/letters`: لا يرجّع النص قبل `unlock_at`.
- [ ] رسالة اليوم (F-42) + رسايل المناسبات (F-43).
- [ ] دفتر الزوار (F-44).
- [ ] برطمان الأحلام (F-45).
- [ ] صفحة `/admin` (باسوورد منفصل) لإضافة رسالة/ذكرى/حلم.
- [ ] تشغيل SQL وحشو أول ١٠ رسايل.

**المخرجات:** موقع كامل ينفع يتسلّم: غرفة + كتاب + صور + فيديو + رسايل + عدادات.
**معايير القبول**
- تغيير ساعة الجهاز ما يفتحش رسالة مقفولة (السيرفر هو المرجع).
- العداد يطلع **١ سنة، ١ شهر، ٦ أيام** يوم ١/١٠/٢٠٢٦ و**٦ شهور، ٦ أيام** للحب.
- دفتر الزوار: اللي تكتبه لوزة يظهر ليك في الأدمن.

**Prompt**
```text
Phase 5: Time and Letters.
- lib/time.ts: diffYMD(from, to) returning {y,m,d} (calendar-accurate), and a live seconds counter hook.
- components/letters/Counters.tsx: shows "صحاب من X" since 2025-08-25 and "حبيبين من Y" since 2026-03-25 in Arabic numerals (toLocaleString("ar-EG")), with a live ticking seconds line, inside a vintage ticket-style card.
- app/api/letters/route.ts: GET returns all letters; body is included only when now() >= unlock_at (server time), otherwise body = null and unlock_at is returned. POST /api/letters/[slug]/open sets opened_at.
- components/letters/{Mailbox,Envelope}.tsx: envelopes laid out like a stack; unlocked ones animate open with the "mail-open" sfx and show the letter on a paper card with a sticker; locked ones show a wax-seal lock and a countdown.
- Guestbook (GET/POST /api/guestbook) where author is inferred from the cookie role; wishes jar (GET/POST/PATCH /api/wishes).
- app/admin/page.tsx protected by ADMIN_PASSWORD_SHA256 (separate cookie) to add letters, memories and wishes.
- supabase/schema.sql as provided; use @supabase/supabase-js with the service-role key on the server only.
Complete files only.
```

---

### 🟡 المرحلة ٦: الكمبيوتر القديم
**الهدف:** «ذكرياتنا OS» مصغّر جوه الغرفة.

**المهام**
- [ ] شاشة التشغيل (boot) وبعدها سطح المكتب.
- [ ] `Window`: سحب، تكبير، تصغير، z-index (`react-rnd`).
- [ ] `Taskbar` + قايمة ابدأ.
- [ ] Apps: **Book.exe** (يفتح الفلوبوك)، Photos، Media Player، Notes، Paint، Terminal.
- [ ] Paint: Canvas + أدوات (فرشة، لون، ممحاة) + حفظ لـ Supabase Storage.
- [ ] Terminal: أوامر الملحق ب.
- [ ] حوزومبول المساعد.
- [ ] رسايل خطأ ظريفة + Screensaver.
- [ ] نسخة موبايل: الشبابيك full-screen وبدون سحب.

**المخرجات:** كمبيوتر شغال بـ ٦ برامج.
**معايير القبول**
- شباك واحد بس في الموبايل، بدون تشابك.
- Paint يحفظ ويظهر لك أنت في الأدمن.
- أمر `help` في Terminal بيعرض الأوامر.

**Prompt**
```text
Phase 6: Retro OS inside the room. Style: Y2K pastel (lavender/pink gradients, rounded window chrome, sticker icons). [Switch to "Windows 95 classic gray/navy" if I decide so.]
Build components/os/{Desktop,Window,Taskbar,StartMenu}.tsx and apps in components/os/apps/: Book (opens the existing Flipbook), Photos (uses data/memories.ts), MediaPlayer (playlist of the two videos), Notes (reads letters marked kind="note"), Paint (canvas with brush/color/eraser/clear + save PNG to Supabase Storage through /api/drawings), Terminal (command registry in data/terminal.ts).
- Windows: draggable/resizable on desktop with react-rnd; on mobile each window is full-screen and only one is open at a time.
- Boot sequence with "boot-chime" sfx, then login-less desktop.
- Clippy-like assistant "حوزومبول" (sticker) that pops lines from data/clippy.ts every ~40s and on certain actions.
- Fun Arabic error dialogs and a screensaver after 30s idle (stickers bouncing like the DVD logo).
Complete files only.
```

---

### 🟡 المرحلة ٧: الألعاب
**الهدف:** رف الألعاب.

**المهام**
- [ ] `Quiz`: ١٠ أسئلة، تقدم، نتيجة بتعليق (الملحق ج)، إنجاز `quiz_perfect`.
- [ ] `Memory`: ٨ أزواج من الاستيكرات والصور، عدّاد حركات.
- [ ] `ScratchCard`: Canvas خدش، تكشف رسالة/كوبون، ٥-٧ كروت.
- [ ] `Photobooth` (🔵): `getUserMedia` + إطار استيكرات + تحميل.
- [ ] `StickerMaker` (🔵).
- [ ] شاشة الاختيار (رف الكتب).

**معايير القبول**
- الألعاب lazy-loaded (مش بتتحمل مع الغرفة).
- الكويز يشتغل بضغطة واحدة بالموبايل.
- الكاميرا تطلب إذن بلُطف وتشتغل fallback لو رفضت.

**Prompt**
```text
Phase 7: Games shelf (all lazy-loaded with next/dynamic).
- data/quiz.ts typed questions {q, options[4], correct, funFact}. Component Quiz with progress bar, haptic-like animations, final screen with a witty Arabic comment by score range, POST score to /api/quiz.
- Memory: 4x4 grid of cards using stickers/photos, flip animation, move counter, win confetti.
- ScratchCard: canvas scratch with pointer events and touch support; reveals a message when >55% scratched; messages in data/scratch.ts.
- Photobooth (optional): getUserMedia, overlay frame with our stickers, capture to canvas, download PNG; graceful fallback if permission denied.
- A games-shelf overlay with 3-4 big tappable cards.
Complete files only.
```

---

### 🟡 المرحلة ٨: السما والموسيقى
**الهدف:** الشباك والأسطوانة.

**المهام**
- [ ] `NightSky`: Canvas بنجوم خلفية + «نجوم الذكريات» (١٠-١٢).
- [ ] دوس على نجمة ← كارت ذكرى (صورة/جملة/تاريخ).
- [ ] توصيل النجوم بخط يكوّن قلب لما تكتشفهم كلهم.
- [ ] نجمة شهابية عشوائية + أمنية.
- [ ] 🔵 السما الحقيقية: `astronomy-engine` + كتالوج نجوم ساطعة لحساب الشكل يوم ٢٥/٨/٢٠٢٥ و٢٥/٣/٢٠٢٦ من المنيا (إحداثيات تقريبية) — لو معقدة، استخدم رسم فني يشبهها.
- [ ] الأسطوانة: تشغيل mp3 + كلمات متزامنة (`lrc` بسيط) + نبض في إضاءة الغرفة.

**معايير القبول**
- ٦٠fps على الموبايل (Canvas مش DOM).
- النجمة بتتدوس بسهولة بالإصبع (hit area أكبر من النقطة).
- الأغنية بتقف لما تفتح الكتاب (ducking).

**Prompt**
```text
Phase 8: Window sky and record player.
- components/sky/NightSky.tsx: full-screen canvas, ~200 background twinkling stars, plus 12 "memory stars" from data/skyMemories.ts {id, x, y, title, text, date?, photo?}. Tapping a memory star (hit radius >= 28px) opens a card. After all are discovered, draw constellation lines forming a heart and unlock the "sky_complete" achievement. Occasional shooting star; catching it records a wish via /api/wishes.
- Optional (flagged stretch): compute a stylized real-sky for 2025-08-25 and 2026-03-25 from Minya, Egypt using astronomy-engine; fall back to the artistic sky if too heavy.
- components/room/RecordPlayer.tsx: toggles music (howler), shows synced lyrics from an .lrc file, pulses the room lighting to the beat (simple amplitude analyser), and ducks the volume when the book overlay is open.
Complete files only.
```

---

### 🟡 المرحلة ٩: الأسرار والنهاية
**الهدف:** الإنجازات والباب والمفاجأة.

**المهام**
- [ ] `data/achievements.ts` + Toast جميل + سجل الإنجازات.
- [ ] أسرار: Konami، ٧ ضغطات على النبتة، ٣ ضغطات على الاستيكر، كلمات Terminal.
- [ ] الباب: يتفتح بعد ١٦/١٨ إنجاز (كلها ماعدا أصعب اتنين).
- [ ] مشهد النهاية: الباب → ضوء → «الصفحة البيضاء» التفاعلية.
- [ ] فيديو ختامي منك + حقل تكتب فيه أول سطر في الفصل الجاي.
- [ ] حفظ كل حاجة والعودة للغرفة بعد النهاية بوضع "مكتمل".

**معايير القبول**
- الإنجازات محفوظة على السيرفر (متتكررش لو غيرت جهاز).
- الباب مش بيتفتح قبل الشرط.
- النهاية بتشتغل حتى لو فتحتها بعد أسابيع.

**Prompt**
```text
Phase 9: Secrets, achievements, finale.
- data/achievements.ts: 18 achievements {key, title, description, hint}. A toast with a "ding" sfx and sticker; an achievements overlay listing locked ones with hints only.
- Persist via /api/achievements (GET/POST) keyed in Supabase.
- Hidden triggers: Konami code, tapping the plant 7 times, tapping a sticker 3 times, special Terminal commands, opening the app at 00:00-00:10 local time ("night owl").
- The door hotspot: locked with a lock icon until >= 16 achievements; opens with "door-creak", a warm light floods the screen, then reveals the finale: a final video message, and the interactive "White Page" where she types the first line of the next chapter (POST /api/white-page), displayed back beautifully on a page that matches the book style.
- After finishing, the room gets a subtle "completed" glow and a new hotspot to re-watch the finale.
Complete files only.
```

---

### 🔵 المرحلة ١٠: التلميع والنشر والتسليم
**المهام**
- [ ] اختبار على ٣ موبايلات (آيفون/أندرويد/صغيرة) + لابتوب.
- [ ] قائمة الاختبار (الملحق و).
- [ ] تحسين الصور والـ bundle (Lighthouse ≥ 90).
- [ ] PWA: manifest + أيقونة + splash.
- [ ] 404 لطيفة.
- [ ] نسخة احتياطية: تصدير Supabase + نسخة من `/public`.
- [ ] رابط/دومين نهائي.
- [ ] **خطة التسليم:** كارت مطبوع فيه QR + التلميح (مش الباسوورد)، والكتيب المطبوع. حدد وقت ومكان ولحظة.
- [ ] تجربة كاملة معاك مرة أخيرة من الصفر (مسح كوكي).

**معايير القبول:** مفيش خطأ كونسول، مفيش عنصر متراكب، مفيش نص مقصوص على شاشة ٣٦٠px.

---

### 📅 الجدول التقريبي

| المرحلة | الجلسات | مرحلة تراكمية |
|---|---|---|
| ٠ تجهيز | ٣-٥ أيام (بالتوازي) | — |
| ١ أساس | ١ | — |
| ٢ غرفة | ٢-٣ | — |
| ٣ كتاب | ٢ | — |
| ٤ صور وفيديو | ١-٢ | — |
| ٥ وقت ورسايل | ٢ | 🏁 **MVP** |
| ٦ كمبيوتر | ٣ | — |
| ٧ ألعاب | ٢-٣ | — |
| ٨ سما وموسيقى | ٢ | — |
| ٩ أسرار ونهاية | ٢ | ✨ كامل |
| ١٠ تلميع | ٢ | 🚀 |

**ملاحظة:** لو معاد التسليم قريب، ابدأ بالمراحل ٠-٥ (+١٠ بشكل مختصر). كل الباقي ممكن يتضاف **بعد التسليم** كتحديثات مفاجئة («اتضافت ميزة جديدة في غرفتنا»).

---

## 10. المخاطر والحلول

| # | الخطر | الحل |
|---|---|---|
| ١ | `react-pageflip` مش بيدعم RTL | اقلب الترتيب + `scaleX(-1)` على الحاوية والصفحات. البديل: فلوبوك مخصص بـ Framer Motion 3D |
| ٢ | الغرفة تظهر مقصوصة على موبايل | تمرير أفقي + snap، واختبر إحداثيات الـ hotspots بـ `?debug=1` |
| ٣ | صوت الموبايل مش بيشتغل أوتوماتيك | ابدأ الصوت بعد أول لمسة، وزرار كتم ثابت |
| ٤ | الفيديوهات تقيلة | 720p + `faststart` + Supabase Storage + `preload="metadata"` |
| ٥ | تغيير ساعة الجهاز يفتح الرسايل | الميعاد يتحقق على السيرفر |
| ٦ | رابط اتسرّب | باسوورد + middleware + noindex، وتقدر تغيّر `SESSION_TOKEN` فيتطرد أي حد |
| ٧ | عدم تناسق الغرفة نهار/ليل | ولّد الليل بـ "edit this exact image" (الملحق هـ) |
| ٨ | الاستيكرات مقصوصة بخلفية بيضا | PNG/WebP شفاف + أضف خط أبيض ببرنامج إزالة الخلفية |
| ٩ | الموقع يخلص ويفضل ليها شيء تعمله | رسالة يومية + برطمان الأحلام + تحديثات مفاجئة |
| ١٠ | أخطاء إعراب في الشعر | راجع أي قصيدة جديدة قبل ما تتحط (وأنا أراجعها) |

---

# 📎 الملاحق

## الملحق أ: Prompt توليد الغرفة (للـ AI)

**الغرفة نهار:**
```text
A cozy warm illustrated room interior, wide 16:9 composition, same soft watercolor-meets-sticker style as chibi couple stickers (thick soft outlines, pastel colors, warm light). Elements placed clearly and separated for interactive hotspots:
- Center: a wooden desk with a large open storybook glowing softly, and next to it a retro cream-colored CRT computer with a small pastel screen.
- Above the desk: a wall with many polaroid photos hanging on a string with clothespins.
- Right side: a big arched window (show a plain soft blue sky, nothing else) and a wooden door with warm light beneath it; next to the door a small vintage mailbox with a few envelopes.
- Left side: a bookshelf with colorful books and board games, a record player on a small table.
- Fairy lights across the top, a potted plant, a small coffee cup on the desk.
- Leave the center-bottom floor empty for two characters to be placed later.
No people, no text, no watermark. Cozy, romantic, Egyptian-modern feeling.
```

**نفس الغرفة بالليل (ارفع صورة النهار واطلب):**
```text
Edit this exact image into night time. Keep every object in exactly the same position and shape. Make the window show a deep night sky (plain dark gradient blue-purple, leave stars out so I can animate them), turn on the fairy lights and a warm desk lamp, make the screen glow, make the room warm and moody. Do not move or remove anything.
```

## الملحق ب: أوامر الـ Terminal والأسرار

| الأمر | الرد |
|---|---|
| `help` | قايمة الأوامر |
| `whoami` | `حوزومبول` |
| `who --loves` | `لوزة` |
| `love --status` | `الحالة: مستقرة جدًا. ٦ شهور و٦ أيام وبيزيد.` (حسب التاريخ الحي) |
| `date --us` | `٢٥/٨ بدأنا نتكلم، ٢٥/٣ بدأنا نحب. شكلي بحب رقم ٢٥ 😏` |
| `ls memories` | قايمة ملفات وهمية (`first_message.txt`, `bus_rides/`, `hossam_menu.pdf`...) |
| `cat first_message.txt` | يفتح رسالة الاعتذار الأولى (نسخة طريفة) |
| `open book` | يفتح الكتاب |
| `play song` | يشغل الأغنية |
| `sudo kiss` | `Permission denied. جربي تطلبي بأدب 😌` |
| `rm -rf خناقات` | `تم المسح بنجاح. الذاكرة الجديدة: صفر خناقات (لحد ما نتخانق تاني).` |
| `ping لوزة` | `Reply from لوزة: time<1ms` (قلبي قريب منك) |
| `matrix` | مطر قلوب بدل الأكواد |
| `konami` | سر مخفي (إنجاز) |

**حوزومبول (جمل المساعد):**
- «شكلك بتدوري على حاجة... جربي الشباك 😏»
- «سمعت إن في ظرف مقفول لسه بيستنى ميعاده.»
- «ماما قالتلي أقولك: كلي كويس.»
- «الصور على الحيطة بتتبسم لما حد يبصلها.»
- «لو لقيتي النبتة بتتحرك، ماتخافيش. دي أنا.»
- «٧ ضغطات على النبتة... مجرد تجربة.»

## الملحق ج: الإنجازات وأسئلة الكويز

### الإنجازات (١٨)
| Key | الاسم | الشرط |
|---|---|---|
| `first_login` | وصلتي! | دخلت الموقع |
| `opened_book` | فتحتي الحكاية | فتحت الكتاب |
| `finished_book` | قريتي للآخر | وصلت آخر صفحة |
| `heard_poem` | سمعتي صوتي | شغلتي قصيدة |
| `saw_all_photos` | حيطة الذكريات | شفتي كل الصور |
| `watched_videos` | سينما لوزة | شاهدتي الفيديوهين |
| `first_letter` | أول ظرف | فتحتي رسالة |
| `guestbook` | ردّيتي | كتبتي في الدفتر |
| `wish_added` | حلم جديد | أضفتي حلم |
| `terminal` | هكرة حب | فتحتي Terminal |
| `hozombol` | ناديتيه باسمه | ضغطتي على حوزومبول |
| `memory_win` | ذاكرة حديد | كسبتي لعبة الذاكرة |
| `quiz_perfect` | تعرفيني | كويز ١٠/١٠ |
| `scratch` | خدشتي | كشفتي كارت |
| `sky_complete` | سماء مكتملة | كل نجوم الذكريات |
| `night_owl` | بومة الليل | دخلتي بين ١٢-١٢:١٠ |
| `konami` | مدمنة ألعاب | الكود السري |
| `all_found` | الباب مفتوح | ١٦+ إنجاز |

### أسئلة الكويز (تقدر تعدّل)
1. أول رسالة بينا كانت يوم؟ → **٢٥/٨/٢٠٢٥**
2. يوم الاعتراف؟ → **٢٥/٣/٢٠٢٦**
3. «كوكا» جت منين؟ → **من اسمي (ملاك)**
4. اسم الدلع اللي بدلعك بيه؟ → **لوزة / لولو**
5. أول اسم عرفته ليكي؟ → **جينا** (واتصدمت إنه جورجينا)
6. «حوزومبول» ده مين؟ → **أنا (وماما بتحبه)**
7. بنجيب أكلنا من عند مين؟ → **حسام**
8. بنقعد فين لما بنسيب المحاضرات؟ → **كافيتريا الأسنان**
9. إيه اللي بنركبه سوا كل يوم؟ → **باص الكلية**
10. إيه حلمنا الكبير؟ → **جواز + بزنس + سفر الدنيا**
11. `[سؤال شخصي من عندك: أكلتها المفضلة]`
12. `[سؤال شخصي: أول خروجة]`

**تعليقات النتيجة:**
- ١٠/١٠: «أنتِ فعلًا حافظاني. خلاص هكتبلك شيك على بياض.»
- ٧-٩: «قريب جدًا! لسه شوية وتبقي موسوعة كوكا.»
- ٤-٦: «بتحاولي... هنراجع سوا بعد الغدا.»
- أقل: «مش مشكلة، إحنا لسه بنكتب الحكاية.»

## الملحق د: كودات جاهزة

### 1) `middleware.ts`
```ts
import { NextRequest, NextResponse } from "next/server";

const COOKIE = "loza_session";
const PUBLIC_PREFIXES = ["/gate", "/api/gate", "/_next", "/favicon", "/fonts", "/stickers/gate", "/manifest", "/robots.txt"];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (PUBLIC_PREFIXES.some((p) => pathname.startsWith(p))) return NextResponse.next();

  const token = req.cookies.get(COOKIE)?.value;
  if (!token || token !== process.env.SESSION_TOKEN) {
    return NextResponse.redirect(new URL("/gate", req.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/((?!_next/static|_next/image).*)"] };
```

### 2) `app/api/gate/route.ts`
```ts
import { NextRequest, NextResponse } from "next/server";
import { createHash, timingSafeEqual } from "crypto";

const toLatinDigits = (s: string) =>
  s.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));

const attempts = new Map<string, { n: number; t: number }>();
const WINDOW = 15 * 60 * 1000;

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const now = Date.now();
  const rec = attempts.get(ip);
  if (rec && now - rec.t < WINDOW && rec.n >= 5) {
    return NextResponse.json({ ok: false, locked: true }, { status: 429 });
  }

  const { password } = await req.json().catch(() => ({ password: "" }));
  const digits = toLatinDigits(String(password ?? "")).replace(/\D/g, "");
  const given = createHash("sha256").update(digits).digest();
  const expected = Buffer.from(process.env.GATE_PASSWORD_SHA256 ?? "", "hex");

  const ok = given.length === expected.length && timingSafeEqual(given, expected);
  if (!ok) {
    attempts.set(ip, { n: rec && now - rec.t < WINDOW ? rec.n + 1 : 1, t: rec && now - rec.t < WINDOW ? rec.t : now });
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  attempts.delete(ip);
  const res = NextResponse.json({ ok: true });
  res.cookies.set("loza_session", process.env.SESSION_TOKEN!, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 180,
    path: "/",
  });
  return res;
}
```

### 3) توليد الـ hash والـ token
```bash
node -e "console.log(require('crypto').createHash('sha256').update('25082025').digest('hex'))"
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 4) `lib/time.ts`
```ts
export const FRIENDS_SINCE = new Date("2025-08-25T00:00:00+03:00");
export const COUPLE_SINCE = new Date("2026-03-25T00:00:00+03:00");

export function diffYMD(from: Date, to: Date = new Date()) {
  let y = to.getFullYear() - from.getFullYear();
  let m = to.getMonth() - from.getMonth();
  let d = to.getDate() - from.getDate();
  if (d < 0) {
    m -= 1;
    d += new Date(to.getFullYear(), to.getMonth(), 0).getDate();
  }
  if (m < 0) {
    y -= 1;
    m += 12;
  }
  return { y, m, d };
}

export const ar = (n: number) => n.toLocaleString("ar-EG");

export function formatSince(from: Date, to: Date = new Date()) {
  const { y, m, d } = diffYMD(from, to);
  const parts: string[] = [];
  if (y) parts.push(y === 1 ? "سنة" : y === 2 ? "سنتين" : `${ar(y)} سنين`);
  if (m) parts.push(m === 1 ? "شهر" : m === 2 ? "شهرين" : `${ar(m)} شهور`);
  if (d) parts.push(d === 1 ? "يوم" : d === 2 ? "يومين" : `${ar(d)} أيام`);
  return parts.join(" و");
}
// formatSince(FRIENDS_SINCE, new Date("2026-10-01")) => "سنة وشهر و٦ أيام"
// formatSince(COUPLE_SINCE,  new Date("2026-10-01")) => "٦ شهور و٦ أيام"
```

### 5) `data/hotspots.ts` (إحداثيات مبدئية، تتظبط بـ `?debug=1`)
```ts
export type HotspotAction =
  | "book" | "computer" | "polaroids" | "cinema" | "window"
  | "mailbox" | "record" | "shelf" | "door";

export type Hotspot = {
  id: HotspotAction;
  label: string; // يظهر عند hover وللـ aria-label
  x: number; y: number; w: number; h: number; // نسب مئوية من أبعاد الصورة
};

export const HOTSPOTS: Hotspot[] = [
  { id: "book",      label: "الكتاب",          x: 43, y: 58, w: 12, h: 10 },
  { id: "computer",  label: "الكمبيوتر",       x: 56, y: 48, w: 12, h: 18 },
  { id: "polaroids", label: "حيطة الذكريات",   x: 34, y: 14, w: 26, h: 24 },
  { id: "cinema",    label: "السينما",         x: 62, y: 38, w: 8,  h: 8  },
  { id: "window",    label: "الشباك",          x: 74, y: 12, w: 16, h: 36 },
  { id: "mailbox",   label: "صندوق البريد",    x: 88, y: 52, w: 7,  h: 10 },
  { id: "record",    label: "الأسطوانة",       x: 12, y: 60, w: 10, h: 10 },
  { id: "shelf",     label: "الألعاب",         x: 6,  y: 22, w: 18, h: 30 },
  { id: "door",      label: "الباب",           x: 91, y: 28, w: 8,  h: 36 },
];
```

### 6) ضغط الفيديو وتصدير الكتاب
```bash
# فيديو 720p خفيف ويبدأ بسرعة
ffmpeg -i input.mp4 -vf "scale=-2:720" -c:v libx264 -crf 26 -preset slow \
  -c:a aac -b:a 96k -movflags +faststart video1.mp4

# صورة poster من أول ثانية
ffmpeg -i input.mp4 -ss 00:00:01 -vframes 1 -vf "scale=-2:720" poster1.jpg

# صفحات الكتيب WebP
pdftoppm -r 150 -png koka-and-loza-booklet.pdf page
for f in page-*.png; do cwebp -q 82 "$f" -o "${f%.png}.webp"; done
# يطلع page-01.webp ... page-20.webp ← حطهم في public/book/
```

## الملحق هـ: Prompts الاستيكرات الإضافية
ارفع شيت الشخصيتين كمرجع، وقل:
```text
Using the same two chibi characters from the reference sticker sheet (same faces, hair, glasses, outfits and sticker style with thick white outline, transparent background), create separate stickers: 
1) boy waving hello, 2) girl waving hello, 3) boy reading a book, 4) girl reading a book, 
5) boy holding a coffee cup, 6) girl holding a coffee cup, 7) boy sleeping with a small zzz, 8) girl sleeping with a small zzz,
9) boy and girl holding hands walking, 10) both looking up at stars, 11) girl holding a glowing heart, 12) boy holding a bunch of envelopes.
Consistent design across all, no text, transparent background.
```
وأيقونات صغيرة بنفس الستايل: `ظرف، قلب، نجمة، مفتاح، سماعة، كاميرا، كتاب، قفل، شمعة`.

## الملحق و: قائمة الاختبار النهائية

**الأمان**
- [ ] بدون كوكي كل الروابط ترجّع `/gate`
- [ ] باسوورد غلط ٦ مرات ← قفل مؤقت
- [ ] رسالة مقفولة: `body` مش موجود في الـ Network tab
- [ ] `robots` و`noindex` شغالين

**الموبايل (٣٦٠px وآيفون)**
- [ ] الغرفة بتتمرر وبتقف على الـ snap
- [ ] الـ hotspots تتدوس بسهولة
- [ ] الكتاب والفيديو ملء الشاشة بدون قص
- [ ] الصوت بيشتغل بعد أول ضغطة
- [ ] مفيش scroll أفقي غير مقصود في الصفحات التانية

**الوظائف**
- [ ] كل الـ ١٨ إنجاز بيتفتحوا
- [ ] الرسالة بتتفتح في ميعادها بالظبط
- [ ] دفتر الزوار وبرطمان الأحلام بيتسجلوا وبتشوفهم من الأدمن
- [ ] الباب بيتفتح بعد الشرط والنهاية بتشتغل

**الأداء**
- [ ] Lighthouse ≥ 90 للبوابة وللغرفة
- [ ] الفيديو يبدأ في أقل من ٣ ثواني على 4G

**التسليم**
- [ ] نسخة احتياطية
- [ ] اختبار من الصفر بمسح الكوكي
- [ ] كارت QR جاهز + الكتيب مطبوع
- [ ] خطة اللحظة (فين ومتى وإزاي هتديها الرابط)

---

> **الخطوة الجاية:** حدد (١) ستايل الكمبيوتر، (٢) ميعاد التسليم التقريبي، وابعتلي صور الغرفة اللي هتولّدها. وأبدأ بالمرحلة ١ بالكود كامل.
