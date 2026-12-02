<div align="center">

<img src="assets/adam-logo.png" alt="شعار إضافة آدم — مؤسسة آدم التقنية" width="110" />

<br/>

# antigravity_arabic — Antigravity Arabic (Adam Extension / إضافة آدم)
### الحزمة العربية الشاملة المتناغمة مع تصميم Antigravity للتعريب المسبق، دعم العربية (`RTL/BiDi`) وحركة الأسهم، مترجم الإدخال الذكي ومؤشر التوكنز، مستكشف التخصيصات الشامل، محركات الترجمة الاختيارية، والصمود التلقائي أمام التحديثات
**Antigravity Arabic (Adam Extension / إضافة آدم) — Native-Styled Control Panel, Zero-Flash Offline Localization (`2,700+` Entries + Hover Pre-Localization), Coherent BiDi Thinking Translation, Lexical Arrow & Word-Jump Sync, Smart Arabic→English Composer + Token Estimator, Customizations Explorer (Skills • Rules • Agents • MCP), Security Hardening, and Update-Resilient Auto-Launcher**

[![Developer](https://img.shields.io/badge/Developed%20By-%D9%85%D8%A4%D8%B3%D8%B3%D8%A9%20%D8%A2%D8%AF%D9%85%20%D8%A7%D9%84%D8%AA%D9%82%D9%86%D9%8A%D8%A9-374151.svg)]()
[![Release](https://img.shields.io/badge/Release-1.0.0-10b981.svg)]()
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Platform](https://img.shields.io/badge/Platform-Windows%20%7C%20macOS%20%7C%20Linux-38bdf8.svg)]()
[![Offline Dict](https://img.shields.io/badge/Offline%20UI%20%26%20Slash%20Dict-2700%2B%20Entries-6366f1.svg)]()

<br/>

[**🇸🇦 الدليل العربي الكامل**](#-الدليل-العربي-الكامل) • [**🇬🇧 English Documentation**](#-english-documentation)

</div>

---

## 🇸🇦 الدليل العربي الكامل

طُوّرت **إضافة آدم — Antigravity Arabic (Adam Extension)** ضمن مشروع **`antigravity_arabic`** من قِبل **مؤسسة آدم التقنية (Adam Technology Organization)** لتندمج كجزء أصيل من بيئة **Google Antigravity Desktop** و**Antigravity IDE**، بنفس لغة التصميم والألوان والمتغيرات القياسية للتطبيق (`--background`, `--card`, `--border`, `--primary`, `agy-dialog`) دون ألوان دخيلة أو تعارض بصري.

---

### ✨ أبرز المميزات

#### 1. محركات ترجمة اختيارية آمنة مع حماية الأسماء التقنية
* **الاختيار بين 4 محركات:**
  1. **Google Translate (افتراضي مجاني وسريع):** طلبات `POST` متوازية مع مهلة `7.5s` وتقسيم ثنائي ومنع تعليق النوافذ.
  2. **Ollama / نموذج محلي (`http://127.0.0.1:11434`):** ترجمة محلية بخصوصية كاملة دون إرسال النصوص للخارج.
  3. **Google Gemini API** و**OpenAI / LM Studio / المتوافق:** بمفاتيح API تُشفّر عبر نظام التشغيل (`safeStorage`) عبر العملية الرئيسية لـ Electron دون تخزين نصي مكشوف، مع اختبار اتصال فوري وخيار الرجوع التلقائي لـ Google عند تعثر الشبكة.
* **حماية الأسماء والمصطلحات التقنية (`maskTechnicalTokens`):** تبقى الأوامر (`/plan`)، إشارات `@`، المسارات، الروابط، الكتل البرمجية، الاختصارات (`API`, `MCP`, `SDK`, `JSON`, `RTL`, `UI`, ...) والأسماء التقنية (`TypeScript`, `React`, `Flutter`, `Firebase`, `Electron`, `Docker`, ...) بالإنجليزية كما هي دون ترجمتها حرفياً.

#### 2. دعم العربية الشامل وحركة الأسهم (`RTL / BiDi + Char & Word Arrow Sync`)
* **موضع المؤشر الصحيح منذ اللحظة الأولى:** يضبط موضع المؤشر في اليمين قبل بدء الكتابة في كلٍّ من صندوق الدردشة الرئيسي (`[data-lexical-editor="true"]`) ومترجم الإدخال الذكي.
* **التنقل حرفاً بحرف وكلمةً بكلمة (`Ctrl + ArrowLeft/Right`):** مزامنة اتجاه الأسهم والقفز بين الكلمات داخل الفقرات العربية في Lexical دون انعكاس، مع الحفاظ على الاتجاه الطبيعي للفقرات الإنجليزية والأوامر.

#### 3. مترجم الإدخال الذكي (`عربي ← إنجليزي`) + مؤشر الاستهلاك والموازنة
* **شريط اختياري فوق صندوق المحادثة (معطّل افتراضياً):** خياران منفصلان للعرض الآن أو تثبيت الظهور مع كل تشغيل.
* **مؤشر الاستهلاك التقديري:** يعرض تقدير التوكنز التقريبي للصياغة العربية ومقارنتها بالإنجليزية المترجمة ونسبة التوفير التقريبية قبل الإدراج (`Ctrl+Enter`).

#### 4. نافذة «إضافة آدم» بـ 3 تبويبات + مستكشف التخصيصات الشامل
* **تبويب الإعدادات:** إعدادات المحرك الاختياري، مفاتيح التحكم بالتعريب والاتجاه وشريط المترجم، التكبير الشامل (`Ctrl + Wheel` من `70%` إلى `220%` شاملاً حقل الإدخال وقوائم `/`)، وإبقاء الترجمة التلقائية معطّلة افتراضياً.
* **تبويب التخصيصات والموارد (`المهارات • القواعد • الوكلاء والعمل • خوادم MCP`):**
  * البحث والتصفية الفورية عبر المهارات (`SKILL.md`), القواعد (`GEMINI.md`, `AGENTS.md`, `.md/.mdc`), الوكلاء وسير العمل، وخوادم MCP (`mcp_config.json` وقوالب الأدوات مع إخفاء قيم المتغيرات السرية بـ `***`).
  * قراءة ملفات التخصيص وعرض تفاصيل وأدوات خوادم MCP مع **ترجمة المحتوى بالكامل** باستخدام المحرك المفعّل وإدراج المرجع مباشرة في الدردشة.
* **تبويب أدوات المبرمج:** مترجم تعليمات سريع، دليل تفاعلي لأوامر `/` المدمجة، ومحوّل مسارات حي بين `Windows` و`file:///` و`WSL`.

#### 5. تعريب تلميحات التمرير بلا وميض، ترجمة تفكير متماسكة، وحماية أمنية متكاملة
* **تلميحات التمرير بلا وميض (`Zero-Flash Tooltips`):** مطابقة غير حساسة لحالة الأحرف لأكثر من `2,700` عبارة، ترجمة فورية استباقية عند مرور المؤشر أو التركيز (`pointerenter`/`focusin`)، وإخفاء لحظي مؤقت أثناء ترجمة التلميحات الجديدة غير المضمنة حتى تظهر بالعربية مباشرة.
* **ترجمة متماسكة للتفكير والمحادثات (`Coherent BiDi Segmentation`):** دمج مقاطع النص المتجاورة داخل كل فقرة قبل الترجمة وعزل الكود والمسارات برمجياً (`unicode-bidi: isolate` + `\u2066...\u2069`) لمنع تقطيع الجمل أو انعكاس قراءة الكلمات الإنجليزية داخل النص العربي، مع استعادة كاملة للأصل بنقرة واحدة.
* **الاستمرارية بعد تحديثات Antigravity التلقائية:** عند تحديث Antigravity لملف `app.asar` يتم تجديد النسخة الاحتياطية تلقائياً وإعادة التفعيل عند الطلب، مع دعم أوامر التشغيل التلقائي (`--launch` و`--shortcut` و`--auto-sync`).
* **عزل وأمان إلكترون (`Electron Hardening`):** حصر الجسر الداخلي (`__adamNativeBridge`) وجميع قنوات `ipcMain` على نطاقات التطبيق الموثوقة فقط (`senderFrame.url`)، وتشفير مفاتيح API عبر نظام التشغيل (`safeStorage`)، وحجب عناوين SSRF الخطرة (`169.254.*`)، وتنفيذ الأوامر دون وساطة shell أو تخزين أسرار مكشوفة.

---

### 🚀 التثبيت والاستخدام

```bash
git clone https://github.com/DW-ADAM/antigravity_arabic.git
cd antigravity_arabic
node install.js
```

| الأمر | الوظيفة |
| :--- | :--- |
| `node install.js` | فحص التثبيتات، حفظ/تحديث النسخ الاحتياطية `.orig`، حقن الحزمة في `app.asar` و`IDE`، والتطبيق المباشر |
| `node install.js --launch` | فحص أثر أي تحديث رسمي جديد، إعادة التفعيل تلقائياً عند الحاجة، ثم تشغيل Antigravity |
| `node install.js --shortcut` | إنشاء اختصار تشغيل ذكي في سطح المكتب وقائمة ابدأ يحافظ على التعريب تلقائياً بعد التحديثات |
| `node install.js --sync` | إعادة الحقن بسرعة فقط إذا أزال تحديث Antigravity ملف الحزمة |
| `node install.js --auto-sync` | تفعيل مهمة مزامنة صامتة عند تسجيل الدخول لويندوز (`--remove-auto-sync` لإزالتها) |
| `node install.js --live` | تطبيق التعديلات فوراً على النافذة المفتوحة عبر `DevToolsActivePort` |
| `node install.js --status` | فحص حالة `app.asar` الفعلية والنسخ الاحتياطية والتنبيه عند استبدالها بتحديث |
| `node install.js --undo` | استعادة ملفات التطبيق الأصلية بالكامل |

---

<br/>

## 🇬🇧 English Documentation

**`antigravity_arabic` — Antigravity Arabic (Adam Extension / إضافة آدم)** is a native-styled Arabic localization and RTL/BiDi engineering package (`2,700+` UI, settings, tooltip & `/` command translations), coherent segment-aware bidirectional RTL & Lexical navigation engine (preventing word/token BiDi reversal and fixing both empty caret placement and `Ctrl+Arrow` word jumping), Smart Arabic→English prompt composer with live token estimator, unified Customizations Explorer (`Skills`, `Rules`, `Agents`, `Workflows`, and sanitized `MCP Servers`), and optional AI translation providers (`Google`, local `Ollama`, `Gemini API`, `OpenAI`-compatible) for **Google Antigravity Desktop** and **Antigravity IDE**, developed by **Adam Technology Organization (مؤسسة آدم التقنية)**.

### Highlights (v1.0.0)

1. **Optional Translation Providers & Hardened Security:** Choose between fast `Google Translate` (default zero-config), local `Ollama` / `LM Studio` (`http://127.0.0.1:11434`), `Gemini API`, or `OpenAI`-compatible servers via main-process Electron IPC + OS-backed `safeStorage` encryption, guarded by strict preload/IPC `senderFrame` origin checks, SSRF metadata blocking, `realpathSync` file confinement, and shell-free `@electron/asar` invocation.
2. **Coherent BiDi Thinking Translation + Zero-Flash Tooltips:** Merges per-word animated `<span>` runs into complete grammatical sentences while keeping technical code, flags, and English identifiers cleanly isolated LTR (`unicode-bidi: isolate` + Unicode LRI/PDI), alongside case-insensitive offline lookup (`UI_DICT_LOWER`) and hover pre-localization (`pointerenter`/`focusin`).
3. **Complete Lexical Arrow/Word Sync, Scoped Zoom & Auto-Update Recovery:** Places empty carets at RTL start immediately, synchronizes character AND `Ctrl+Arrow` word navigation, applies `Ctrl+Wheel` zoom (`70%–220%`), refreshes stale backups automatically on Antigravity updates, and supports `--launch`, `--shortcut`, `--sync`, and `--auto-sync`.
4. **Unified Customizations Explorer & Prompt Token Telemetry:** Browse, search, filter, read, translate, and insert workspace/global Skills, Rules (`.md`/`.mdc`), Agents, Workflows, and sanitized MCP servers/tools (`env` secrets masked), alongside live Arabic-to-English prompt token savings estimation.

### 📄 License & Attribution
Licensed under the [MIT License](LICENSE).
**Developed by:** **مؤسسة آدم التقنية — Adam Technology Organization**
