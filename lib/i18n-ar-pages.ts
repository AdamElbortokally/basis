// Arabic UI strings added by the pages workstream (phone, library, compare, glossary, methodology, SEO).
// Same rules as lib/i18n-ar.ts: keyed by the exact English text, Western digits kept, and never a key that is
// already in lib/i18n-ar.ts or another lib/i18n-ar-*.ts file (scripts/check-i18n.ts fails on duplicates).
// Kept apart from the main list so parallel branches do not edit the same lines; merge into lib/i18n-ar.ts later.
export const AR_PAGES: Record<string, string> = {
  "Includes one area that rests on fewer than 3 evidenced factors: {list}.": "يشمل مجالًا واحدًا مبنيًا على أقل من 3 عوامل موثقة: {list}.",
  "Includes two areas that rest on fewer than 3 evidenced factors: {list}.": "يشمل مجالين مبنيين على أقل من 3 عوامل موثقة: {list}.",
  "Ahead on {factor}: {value} · the {other}: {otherValue}": "متفوق في {factor}: {value} · {other}: {otherValue}",
  "Behind on {factor}: {value} · the {other}: {otherValue}": "متأخر في {factor}: {value} · {other}: {otherValue}",
  "In short": "باختصار",
  "Great for": "مناسب لـ",
  "Less ideal for": "أقل ملاءمة لـ",
  "The full verdict": "الحكم الكامل",
  "Clear all filters": "مسح كل عوامل التصفية",
  "{b} Category score = sum of (weight × rating) ÷ sum of the weights of evidenced factors.": "{b} درجة المجال = مجموع (الوزن × التقييم) ÷ مجموع أوزان العوامل المدعومة بالأدلة.",
  "Score = sum of (weight × factor rating) ÷ sum of the weights of evidenced factors. Each factor rating comes from a fixed rubric shared by every phone; pending factors are left out of the score and lower evidence coverage instead.":
    "الدرجة = مجموع (الوزن × تقييم العامل) ÷ مجموع أوزان العوامل المدعومة بالأدلة. يأتي تقييم كل عامل من معيار ثابت مشترك بين كل الهواتف، وتُستبعد العوامل المعلّقة من الدرجة وتخفض تغطية الأدلة بدلًا من ذلك.",
  "Raises the score:": "يرفع الدرجة:",
  "Lowers the score:": "يخفض الدرجة:",
  "Strongest area": "أقوى مجال",
  "Strongest area, but still weak:": "أقوى مجال، لكنه لا يزال ضعيفًا:",
  "How this score works": "كيف تُحسب هذه الدرجة",
  "Score history and updates": "سجل الدرجة والتحديثات",
  "Out of stock at the official stores": "غير متوفر حاليًا في المتاجر الرسمية",
  "Open what you need": "افتح ما تحتاجه",
  "The reasoning chain and the evidence behind each number": "سلسلة الاستدلال والأدلة وراء كل رقم",
  "Set what matters to you and see if it fits": "حدّد ما يهمك واعرف إن كان يناسبك",
  "Each area in full: facts, sources and limits": "كل مجال بالتفصيل: الحقائق والمصادر والحدود",
  "Strengths, limitations and what is easy to miss": "نقاط القوة والقيود وما يسهل إغفاله",
  "SIM, bands, charging and availability by market": "الشريحة والنطاقات والشحن والتوفر حسب السوق",
  "What to check before you pay": "ما تتحقق منه قبل الدفع",
  "Rankings and suggested comparisons": "الترتيب والمقارنات المقترحة",
};
