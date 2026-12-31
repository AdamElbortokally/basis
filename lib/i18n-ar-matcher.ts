// Arabic UI strings added by the intelligence workstream (Find my phone, matcher, understanding).
// Same rules as lib/i18n-ar.ts: keyed by the exact English text, Western digits kept, and never a key that is
// already in lib/i18n-ar.ts or another lib/i18n-ar-*.ts file (scripts/check-i18n.ts fails on duplicates).
// Kept apart from the main list so parallel branches do not edit the same lines; merge into lib/i18n-ar.ts later.
export const AR_MATCHER: Record<string, string> = {
  // The answer card: a provisional score is counted, pulled towards the typical phone (lib/explain.ts reasonsFor).
  "Only {c}% of the evidence is in, so the fit counts it as {counted}, pulled towards the typical phone. What's known — {facts}.":
    "لم يتوفر سوى {c}% من الأدلة، لذا تُحتسب في نسبة الملاءمة {counted}، مسحوبةً نحو الهاتف المعتاد. المعروف — {facts}.",
  // What a budget in pounds or riyals was compared with (lib/explain.ts budgetLines).
  "Checked against its current price at {store}: {price}.": "قورنت الميزانية بسعره الحالي لدى {store}: {price}.",
  "Basis tracks no official-store price in {country} for this phone, so your {budget} was compared with its US launch price, {usd} (about {local} at the {asOf} rate). Prices in {country} are often higher, so check before you buy.":
    "لا يتتبع Basis سعرًا في متجر رسمي في {country} لهذا الهاتف، لذا قورنت ميزانيتك {budget} بسعر إطلاقه الأمريكي {usd} (نحو {local} بسعر صرف {asOf}). والأسعار في {country} أعلى في الغالب، فتحقق منها قبل الشراء.",
  "Basis tracks no official-store price in {country} for this phone, so your {budget} was compared with its US launch price, {usd}.":
    "لا يتتبع Basis سعرًا في متجر رسمي في {country} لهذا الهاتف، لذا قورنت ميزانيتك {budget} بسعر إطلاقه الأمريكي {usd}.",
  "Of the {n} phones within your budget, the price checked was: {parts}.": "من بين {n} هاتفًا ضمن ميزانيتك، كان السعر المقارَن: {parts}.",
  "{n} against an official-store price in {country}": "{n} بسعر متجر رسمي في {country}",
  "{n} against the US launch price": "{n} بسعر الإطلاق الأمريكي",
  "{n} against an official launch price from another country, converted": "{n} بسعر إطلاق رسمي من بلد آخر بعد تحويله",
  "{n} against an official-store price in another country, converted": "{n} بسعر متجر رسمي في بلد آخر بعد تحويله",
  "Basis tracks no official-store price in {country} for this phone and it had no US launch, so your {budget} was compared with its official launch price in another country, {original}, converted to {usd} (about {local} at the {asOf} rate). Prices in {country} are often higher, so check before you buy.":
    "لا يتتبع Basis سعرًا في متجر رسمي في {country} لهذا الهاتف ولم يُطرح في الولايات المتحدة، لذا قورنت ميزانيتك {budget} بسعر إطلاقه الرسمي في بلد آخر، {original}، محوَّلًا إلى {usd} (نحو {local} بسعر صرف {asOf}). والأسعار في {country} أعلى في الغالب، فتحقق منها قبل الشراء.",
  "Basis tracks no official-store price in {country} for this phone, so your {budget} was compared with its price at {store}, {original}, converted to {usd} (about {local} at the {asOf} rate). Prices in {country} are often higher, so check before you buy.":
    "لا يتتبع Basis سعرًا في متجر رسمي في {country} لهذا الهاتف، لذا قورنت ميزانيتك {budget} بسعره لدى {store}، {original}، محوَّلًا إلى {usd} (نحو {local} بسعر صرف {asOf}). والأسعار في {country} أعلى في الغالب، فتحقق منها قبل الشراء.",
  "{price} (compared without its {rate}% tax)": "{price} (قورن دون ضريبته البالغة {rate}%)",
  "official launch price {launch} in another country, about {local}, over your {budget}": "سعر الإطلاق الرسمي {launch} في بلد آخر، نحو {local}، أعلى من ميزانيتك {budget}",
  "official launch price {launch} in another country, about ${price}, over your ${budget}": "سعر الإطلاق الرسمي {launch} في بلد آخر، نحو ${price}، أعلى من ميزانيتك ${budget}",
  "Some phones were left out because Basis has no price for them. Compare their local prices yourself.": "استُبعدت بعض الهواتف لأن Basis لا يملك سعرًا لها. قارن أسعارها المحلية بنفسك.",
  "See which phones ({n})": "عرض أسماء الهواتف ({n})",
  // Left-out reason for a pounds or riyals budget checked against a converted launch price (lib/matcher.ts).
  "US launch price ${price} (about {local}), over your {budget}": "سعر الإطلاق الأمريكي ${price} (نحو {local})، أعلى من ميزانيتك {budget}",
  // A dirham budget: Basis reads no store prices in dirhams (lib/understand.ts).
  "about ${usd} ({currency} at {rate}/$, {asOf}), compared with US launch prices: Basis tracks no store prices in {currency}.":
    "نحو ${usd} ({currency} بسعر {rate}/$، {asOf})، وتُقارن بأسعار الإطلاق الأمريكية: لا يتتبع Basis أسعار متاجر بـ{currency}.",
  // Spec figures named in the box (lib/understand.ts).
  "battery capacity is part of Battery; measured endurance counts most": "سعة البطارية جزء من البطارية؛ والتحمّل المقيس هو الأهم",
  "screen refresh rate is part of the Gaming score": "معدل تحديث الشاشة جزء من درجة الألعاب",
  "memory is part of Productivity": "الذاكرة جزء من الإنتاجية",
  // Water and dust resistance (lib/understand.ts, lib/matcher.ts, the answer card's filter chip).
  "only phones the maker rates IP67 or better: dust-tight and rated to survive a dunk in water": "الهواتف التي يصنّفها صانعها IP67 أو أفضل فقط: محكمة ضد الغبار ومصنّفة لتحمّل الغمر في الماء",
  "rated {rating}, below IP67": "مصنّف {rating}، أقل من IP67",
  "IP rating not on file yet, so water resistance is not confirmed": "لا يوجد تصنيف IP مسجّل بعد، لذا مقاومة الماء غير مؤكدة",
  "IP67 or better": "IP67 أو أفضل",
  "not a filter: if water matters, say “waterproof” and Basis keeps only phones rated IP67 or better": "ليس شرطًا: إن كانت مقاومة الماء مهمة فاكتب «ضد المية» ليُبقي Basis الهواتف المصنّفة IP67 أو أفضل فقط",
  "up to ${usd}: the US launch price; for a phone with no US launch, its official launch price elsewhere or its official-store price, converted": "حتى ${usd}: سعر الإطلاق الأمريكي؛ وللهاتف الذي لم يُطرح في الولايات المتحدة، سعر إطلاقه الرسمي في بلد آخر أو سعر متجره الرسمي، محوَّلًا",
  // The best match is never decided by a provisional score (lib/matcher.ts top, lib/explain.ts).
  "{phones} has a higher fit ({fit}%), but part of it rests on a provisional score (under 60% of the evidence), so Basis never names it the best match. It is listed below.":
    "{phones} نسبة ملاءمته أعلى ({fit}%)، لكن جزءًا منها يقوم على درجة مبدئية (أقل من 60% من الأدلة)، لذا لا يسمّيه Basis أبدًا الأنسب. وهو مذكور أدناه.",
  "{phones} have a higher fit (up to {fit}%), but part of each rests on a provisional score (under 60% of the evidence), so Basis never names them the best match. They are listed below.":
    "{phones}: نسبة ملاءمتها أعلى (حتى {fit}%)، لكن جزءًا من كل منها يقوم على درجة مبدئية (أقل من 60% من الأدلة)، لذا لا يسمّيها Basis أبدًا الأنسب. وهي مذكورة أدناه.",
  "provisional: {areas} (under 60% of the evidence)": "مبدئية: {areas} (أقل من 60% من الأدلة)",
  "a wish, not a must: not used as a filter (say it is a must to keep only phones rated IP67 or better)": "رغبة لا شرط: لا تُستخدم كشرط (قل إنها ضرورية ليُبقي Basis الهواتف المصنّفة IP67 أو أفضل فقط)",
};
