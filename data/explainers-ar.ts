// Arabic text of the technology explainers (data/explainers.ts), keyed by the English sentence like the
// phone write-ups in data/phones-ar. Kept out of lib/i18n-ar.ts so these long paragraphs stay in the
// server-rendered pages and never reach the browser bundle that the interactive tools load.
// Keep every number exactly as in the English, in Western digits; scripts/check-i18n.ts checks it.
export const EXPLAINERS_AR: Record<string, string> = {
  // sensor-size
  "Main camera sensor size": "حجم مستشعر الكاميرا الرئيسية",
  "Why sensor size matters more than megapixels": "لماذا يهمّ حجم المستشعر أكثر من عدد الميغابكسل",
  "A bigger main sensor gathers more light in every shot. Here is what that changes in your photos, where it stops mattering, and how the phones on Basis compare.":
    "يجمع المستشعر الرئيسي الأكبر ضوءًا أكثر في كل لقطة. إليك ما يغيّره ذلك في صورك، ومتى يتوقف عن أن يكون مهمًا، وكيف تتفاوت الهواتف على Basis.",
  "Main sensor size, written as an inch-type fraction such as 1/1.3-inch or 1-inch.":
    "حجم المستشعر الرئيسي، ويُكتب ككسر من فئة البوصة مثل 1/1.3 بوصة أو 1 بوصة.",
  "A larger light-sensitive area behind the main lens, with larger pixels or more pixels to combine.":
    "مساحة أكبر حساسة للضوء خلف العدسة الرئيسية، بوحدات بكسل أكبر أو بعدد أكبر منها يمكن دمجه.",
  "More light is collected in the same exposure, so there is less noise to clean up, and the larger format gives shallower depth of field.":
    "يُجمع ضوء أكثر في زمن التعريض نفسه، فيقلّ التشويش الذي يجب تنظيفه، ويمنح الحجم الأكبر عمق ميدان أضيق.",
  "Night and indoor shots that keep texture instead of looking smeared, faster shutter speeds for moving children and pets, and background blur that comes from the optics rather than software.":
    "لقطات ليلية وداخلية تحتفظ بالتفاصيل بدل أن تبدو ملطّخة، وسرعات غالق أعلى لتصوير الأطفال والحيوانات الأليفة وهم يتحركون، وخلفية ضبابية مصدرها العدسة لا البرمجيات.",
  "Anyone who shoots in dim restaurants, at concerts, indoors or at night, and people who want portraits that look natural.":
    "كل من يصوّر في المطاعم الخافتة الإضاءة أو الحفلات أو داخل المنازل أو ليلًا، ومن يريد صور بورتريه تبدو طبيعية.",
  "In bright daylight most modern sensors look similar. Processing, lens quality and stabilisation can matter as much as size, and a larger sensor makes the camera bump bigger.":
    "في ضوء النهار الساطع تتقارب نتائج معظم المستشعرات الحديثة. وقد تهمّ المعالجة وجودة العدسة والتثبيت بقدر ما يهمّ الحجم، كما أن المستشعر الأكبر يجعل بروز الكاميرا أكبر.",
  "The sensor is the chip that turns light into a photo. Think of it as a window: a bigger window lets more light into the room in the same moment. When there is plenty of light, a small window is fine. When it is dark, the bigger one makes a visible difference.":
    "المستشعر هو الشريحة التي تحوّل الضوء إلى صورة. تخيّله نافذة: النافذة الأكبر تُدخل ضوءًا أكثر إلى الغرفة في اللحظة نفسها. حين يكون الضوء وفيرًا تكفي نافذة صغيرة، أما في الظلام فيصنع الأكبر فرقًا واضحًا.",
  "Megapixels tell you how many dots the photo is divided into, not how much light was collected. A small sensor with many megapixels has to share the same light between more, smaller pixels. That is why a bigger sensor usually beats a higher megapixel count in low light.":
    "عدد الميغابكسل يخبرك بعدد النقاط التي تُقسم إليها الصورة، لا بكمية الضوء التي جُمعت. فالمستشعر الصغير ذو الميغابكسل الكثيرة مضطر إلى توزيع الضوء نفسه على وحدات بكسل أكثر وأصغر. لهذا يتفوّق المستشعر الأكبر عادةً على عدد الميغابكسل الأعلى في الإضاءة المنخفضة.",
  "A bigger sensor also gives a more natural background blur, because blur depends on the size of the image the lens projects. Portrait modes imitate it with software; a larger sensor gets part of the way there for real.":
    "ويمنح المستشعر الأكبر أيضًا خلفية ضبابية أكثر طبيعية، لأن الضبابية تعتمد على حجم الصورة التي تُسقطها العدسة. أوضاع البورتريه تحاكيها بالبرمجيات، أما المستشعر الأكبر فيقطع جزءًا من الطريق فعليًا.",
  "The inch-type name is a convention inherited from old video camera tubes, not the sensor's diagonal. A 1-inch type sensor measures roughly two-thirds of an inch across the diagonal.":
    "تسمية «فئة البوصة» عُرف موروث من أنابيب كاميرات الفيديو القديمة، وليست قطر المستشعر. فالمستشعر من فئة 1 بوصة يبلغ قطره نحو ثلثي البوصة تقريبًا.",
  "Light gathered grows with the sensor's area, which grows with the square of its dimensions, so a modest-looking change in the fraction is a larger change in light.":
    "تزداد كمية الضوء المجموع مع مساحة المستشعر، والمساحة تزداد مع مربع أبعاده، لذا فإن تغيّرًا يبدو متواضعًا في الكسر هو تغيّر أكبر في الضوء.",
  "Many high-resolution sensors use pixel binning: in low light, groups of neighbouring pixels are read as one larger pixel, and full resolution is kept for bright scenes.":
    "تستخدم مستشعرات كثيرة عالية الدقة دمج البكسل: في الإضاءة المنخفضة تُقرأ مجموعات من وحدات البكسل المتجاورة كوحدة واحدة أكبر، وتُترك الدقة الكاملة للمشاهد الساطعة.",
  "The phone's ISP and its multi-frame processing decide how much of the sensor's advantage reaches the final image, which is why Basis gives independent camera tests the largest weight in photography.":
    "يحدّد معالج الصور (ISP) في الهاتف ومعالجته متعددة الإطارات مقدار ما يصل من ميزة المستشعر إلى الصورة النهائية، ولهذا يمنح Basis اختبارات الكاميرا المستقلة الوزن الأكبر في التصوير.",

  // optical-zoom
  "Optical zoom vs crop zoom": "التقريب البصري مقابل التقريب بالقص",
  "Optical zoom, crop zoom and what “optical-quality” really means": "التقريب البصري والتقريب بالقص، وما المقصود فعلًا بـ«جودة بصرية»",
  "A telephoto lens brings distant subjects closer before the photo is taken; cropping only enlarges what the main camera already saw. Here is the difference, and how the phones on Basis compare.":
    "عدسة التيليفوتو تقرّب الأشياء البعيدة قبل التقاط الصورة، أما القص فيكتفي بتكبير ما رأته الكاميرا الرئيسية أصلًا. إليك الفرق، وكيف تتفاوت الهواتف على Basis.",
  "Optical zoom, quoted as a multiple of the main camera such as 3× or 5×.": "التقريب البصري، ويُذكر كمضاعف للكاميرا الرئيسية مثل 3× أو 5×.",
  "A separate telephoto camera with a longer lens. For long reaches, a periscope design folds the light sideways with a prism so the lens fits inside the phone.":
    "كاميرا تيليفوتو مستقلة بعدسة أطول. وللمسافات البعيدة يثني التصميم البيريسكوبي الضوء جانبيًا بموشور كي تتسع العدسة داخل الهاتف.",
  "The subject fills the frame through the lens itself, so detail is recorded by the sensor rather than stretched from fewer pixels.":
    "يملأ الهدف الإطار عبر العدسة نفسها، فيسجّل المستشعر التفاصيل بدل أن تُمطّ من عدد أقل من وحدات البكسل.",
  "Sharper photos of a stage, a child on a sports pitch, wildlife or a detail on a building, and flattering portraits without standing too close.":
    "صور أوضح لخشبة مسرح أو طفل في ملعب أو حياة برية أو تفصيلة في مبنى، وصور بورتريه جميلة دون الاقتراب كثيرًا.",
  "Travellers, parents at school events, concert-goers and anyone who photographs things they cannot walk up to.":
    "المسافرون، والآباء والأمهات في فعاليات المدرسة، وروّاد الحفلات، وكل من يصوّر أشياء لا يستطيع الاقتراب منها.",
  "Beyond the lens's native reach every phone is cropping again. Telephoto cameras usually have smaller sensors, so in dim light some phones switch to a crop of the main camera instead.":
    "بعد المدى الأصلي للعدسة يعود كل هاتف إلى القص. وغالبًا ما تكون مستشعرات كاميرات التيليفوتو أصغر، لذا تنتقل بعض الهواتف في الإضاءة الخافتة إلى قص صورة الكاميرا الرئيسية بدلًا منها.",
  "There are two ways to zoom on a phone. Optical zoom uses a different lens that magnifies the scene, like binoculars. Crop zoom, often called digital zoom, takes the normal photo and enlarges the middle of it, like zooming into a picture on your screen afterwards.":
    "في الهاتف طريقتان للتقريب. التقريب البصري يستخدم عدسة أخرى تكبّر المشهد، مثل المنظار. أما التقريب بالقص، ويُسمى غالبًا التقريب الرقمي، فيأخذ الصورة العادية ويكبّر وسطها، كأنك تكبّر صورة على شاشتك بعد التقاطها.",
  "Cropping throws pixels away, so detail drops the further you go. Optical zoom keeps the whole sensor working on the part of the scene you care about.":
    "القص يتخلّص من وحدات بكسل، فتقلّ التفاصيل كلما زدت التقريب. أما التقريب البصري فيُبقي المستشعر كله مشغولًا بالجزء الذي يهمّك من المشهد.",
  "Marketing terms such as “optical-quality” or “lossless” zoom usually describe a crop from a high-resolution main sensor. It can look good for short steps, but it is not a telephoto lens, and Basis does not count it.":
    "العبارات التسويقية مثل التقريب «بجودة بصرية» أو «بلا فقد» تصف عادةً قصًا من مستشعر رئيسي عالي الدقة. قد يبدو جيدًا في الخطوات القصيرة، لكنه ليس عدسة تيليفوتو، ولا يحتسبه Basis.",
  "Zoom multiples are relative to the main camera's field of view, so the same “3×” can mean slightly different focal lengths on different phones.":
    "مضاعفات التقريب نسبية إلى مجال رؤية الكاميرا الرئيسية، لذا قد يعني «3×» نفسه أطوالًا بؤرية مختلفة قليلًا من هاتف إلى آخر.",
  "Between native lenses, phones use hybrid zoom: a crop from the nearest lens, often merged with data from the next one.":
    "بين العدسات الأصلية تستخدم الهواتف التقريب الهجين: قص من أقرب عدسة، يُدمج غالبًا مع بيانات من العدسة التالية.",
  "Telephoto modules usually pair a smaller sensor with a narrower aperture, which is why low-light telephoto results vary so much between phones and why independent camera tests matter here.":
    "تجمع وحدات التيليفوتو عادةً بين مستشعر أصغر وفتحة عدسة أضيق، ولهذا تتفاوت نتائجها في الإضاءة المنخفضة كثيرًا بين الهواتف، ولهذا أيضًا تهمّ اختبارات الكاميرا المستقلة هنا.",

  // ultra-wide
  "Ultra-wide camera resolution": "دقة الكاميرا فائقة الاتساع",
  "What ultra-wide resolution changes, and what it doesn't": "ما الذي تغيّره دقة الكاميرا فائقة الاتساع، وما الذي لا تغيّره",
  "The ultra-wide camera fits more of the scene into the frame, and its resolution decides how much detail survives at the edges and in close-ups. Here is what to expect, and how the phones on Basis compare.":
    "تُدخل الكاميرا فائقة الاتساع جزءًا أكبر من المشهد في الإطار، وتحدّد دقتها مقدار التفاصيل التي تبقى عند الحواف وفي اللقطات القريبة. إليك ما تتوقعه، وكيف تتفاوت الهواتف على Basis.",
  "Ultra-wide camera resolution in megapixels, such as 12MP or 50MP.": "دقة الكاميرا فائقة الاتساع بالميغابكسل، مثل 12MP أو 50MP.",
  "A wide-angle lens with its own sensor, which takes in a much wider field of view than the main camera.":
    "عدسة واسعة الزاوية بمستشعر خاص بها، تلتقط مجال رؤية أوسع بكثير من الكاميرا الرئيسية.",
  "More pixels to describe a wide scene, and detail to spare after software corrects the lens's distortion at the edges.":
    "وحدات بكسل أكثر لوصف مشهد واسع، وتفاصيل فائضة بعد أن تصحّح البرمجيات تشوّه العدسة عند الحواف.",
  "Landscapes, interiors, group shots and architecture that stay sharp when you zoom in, and on many phones close-up macro shots from the same camera.":
    "مناظر طبيعية وتصميمات داخلية وصور جماعية ومبانٍ تبقى واضحة حين تكبّرها، وفي هواتف كثيرة لقطات ماكرو قريبة من الكاميرا نفسها.",
  "People who photograph rooms, buildings, landscapes, large groups or small objects up close.":
    "من يصوّرون الغرف أو المباني أو المناظر الطبيعية أو المجموعات الكبيرة أو الأشياء الصغيرة عن قرب.",
  "Ultra-wide sensors are usually small, so more megapixels don't guarantee good low-light results. If you rarely switch to the ultra-wide, this factor matters little.":
    "مستشعرات الكاميرات فائقة الاتساع صغيرة عادةً، لذا لا يضمن عدد أكبر من الميغابكسل نتائج جيدة في الإضاءة المنخفضة. وإن كنت نادرًا ما تنتقل إليها، فهذا العامل قليل الأهمية لك.",
  "The ultra-wide is the camera you pick when you can't step back far enough: a small room, a tall building, everyone around the table. It squeezes a very wide view onto a sensor that is usually much smaller than the main one.":
    "الكاميرا فائقة الاتساع هي ما تختاره حين لا تستطيع الابتعاد بما يكفي: غرفة صغيرة، مبنى شاهق، كل من يجلس حول المائدة. وهي تضغط مشهدًا واسعًا جدًا على مستشعر يكون عادةً أصغر كثيرًا من المستشعر الرئيسي.",
  "Because the view is so wide, each object in the scene gets only a few pixels. A higher resolution gives each one more, so faces at the edge of a group photo and the far side of a landscape keep more detail.":
    "ولأن المشهد واسع جدًا، لا يحظى كل عنصر فيه إلا ببضع وحدات بكسل. الدقة الأعلى تمنح كلًّا منها المزيد، فتحتفظ الوجوه على طرف الصورة الجماعية والجانب البعيد من المنظر الطبيعي بتفاصيل أكثر.",
  "Many phones also use the ultra-wide for macro, focusing very close to flowers, food or text. More resolution helps there too.":
    "وتستخدم هواتف كثيرة الكاميرا فائقة الاتساع للتصوير الماكرو أيضًا، فتركّز عن قرب شديد على الزهور أو الطعام أو النصوص. والدقة الأعلى تساعد هناك كذلك.",
  "Wide lenses stretch the corners of the image. Software straightens the lines afterwards, which spreads the corner pixels further apart and softens them; extra resolution leaves more detail after that correction.":
    "العدسات الواسعة تمطّ زوايا الصورة. ثم تقوّم البرمجيات الخطوط، فتتباعد وحدات البكسل في الزوايا وتفقد حدّتها، والدقة الإضافية تُبقي تفاصيل أكثر بعد هذا التصحيح.",
  "High-resolution ultra-wides often bin pixels in low light, just like main cameras, so their full resolution is mainly a daylight advantage.":
    "كثيرًا ما تدمج الكاميرات فائقة الاتساع عالية الدقة وحدات البكسل في الإضاءة المنخفضة، كما تفعل الكاميرات الرئيسية، لذا فدقتها الكاملة ميزة نهارية في الأساس.",
  "Resolution is only one part of the result: lens sharpness, autofocus and processing decide how much of it is real detail.":
    "الدقة جزء واحد فقط من النتيجة: حدّة العدسة والتركيز التلقائي والمعالجة هي ما يحدّد كم منها تفاصيل حقيقية.",

  // 4k-frame-rate
  "4K frame rate": "معدل الإطارات بدقة 4K",
  "4K at 30, 60 or 120fps: what the frame rate buys you": "4K بمعدل 30 أو 60 أو 120fps: ماذا يمنحك معدل الإطارات",
  "Frame rate is how many pictures per second a video records. At 4K, a higher rate means smoother motion and slow motion at full detail. Here is when it matters, and how the phones on Basis compare.":
    "معدل الإطارات هو عدد الصور التي يسجّلها الفيديو في الثانية. وبدقة 4K يعني المعدل الأعلى حركة أكثر سلاسة وحركة بطيئة بكامل التفاصيل. إليك متى يهمّ ذلك، وكيف تتفاوت الهواتف على Basis.",
  "The highest frame rate available at 4K resolution, such as 4K at 60fps or 4K at 120fps.":
    "أعلى معدل إطارات متاح بدقة 4K، مثل 4K بمعدل 60fps أو 4K بمعدل 120fps.",
  "A sensor that can be read out quickly enough, and an image processor and video encoder that can handle that many full-detail frames every second.":
    "مستشعر يمكن قراءته بسرعة كافية، ومعالج صور ومُرمّز فيديو قادران على التعامل مع هذا العدد من الإطارات الكاملة التفاصيل كل ثانية.",
  "More frames per second at full 4K detail, played back in real time for smooth motion or slowed down.":
    "إطارات أكثر في الثانية بكامل تفاصيل 4K، تُعرض بالسرعة الحقيقية لحركة سلسة أو تُبطّأ.",
  "Smoother pans and action clips, and slow-motion moments (a goal, a jump, a splash) without dropping to a lower resolution.":
    "حركات تحريك ومقاطع حركة أكثر سلاسة، ولحظات بالحركة البطيئة (هدف، قفزة، رذاذ ماء) دون النزول إلى دقة أقل.",
  "People who film sport, children, pets, travel or social media content, and anyone who edits slow motion.":
    "من يصوّرون الرياضة أو الأطفال أو الحيوانات الأليفة أو السفر أو محتوى وسائل التواصل، وكل من يحرّر لقطات بالحركة البطيئة.",
  "Higher frame rates leave less time to expose each frame, so they need more light: indoors and at night, 30fps often looks cleaner. Files get larger and phones get warmer on long takes.":
    "المعدلات الأعلى تترك وقتًا أقل لتعريض كل إطار، فتحتاج إلى ضوء أكثر: داخل المنازل وفي الليل كثيرًا ما يبدو 30fps أنظف. كما تكبر الملفات وترتفع حرارة الهاتف في اللقطات الطويلة.",
  "Video is a fast sequence of still pictures. At 30 frames per second (fps), motion looks normal. At 60fps it looks smoother, which helps with fast movement and panning.":
    "الفيديو تتابع سريع لصور ثابتة. بمعدل 30 إطارًا في الثانية (fps) تبدو الحركة طبيعية، وبمعدل 60fps تبدو أكثر سلاسة، وهذا يفيد مع الحركة السريعة وتحريك الكاميرا.",
  "Higher rates are also how slow motion works: record 120 frames every second, play them back at 30, and one second of action stretches to four. Doing that at full 4K detail is what this factor measures.":
    "والمعدلات الأعلى هي أيضًا سرّ الحركة البطيئة: سجّل 120 إطارًا في الثانية واعرضها بمعدل 30، فتمتد الثانية الواحدة من الحركة إلى أربع. وفعل ذلك بكامل تفاصيل 4K هو ما يقيسه هذا العامل.",
  "If you mostly record calm moments, conversations or night scenes, 4K at 30fps is enough, and you may prefer it.":
    "إن كنت تسجّل غالبًا لحظات هادئة أو أحاديث أو مشاهد ليلية، فدقة 4K بمعدل 30fps تكفيك، وقد تفضّلها.",
  "For natural-looking motion the shutter is usually kept near twice the frame rate, so each frame at 120fps gets a much shorter exposure than at 30fps. That is why high-frame-rate footage needs more light.":
    "لكي تبدو الحركة طبيعية تُضبط سرعة الغالق عادةً قرب ضعف معدل الإطارات، فيحصل كل إطار بمعدل 120fps على تعريض أقصر بكثير منه بمعدل 30fps. ولهذا تحتاج اللقطات عالية المعدل إلى ضوء أكثر.",
  "Some phones offer their highest 4K frame rate only on certain cameras, or switch off some stabilisation or processing modes at that rate.":
    "بعض الهواتف لا تتيح أعلى معدل إطارات بدقة 4K إلا في كاميرات معيّنة، أو توقف بعض أوضاع التثبيت أو المعالجة عند هذا المعدل.",
  "Data rate rises with frame rate. Plan storage, especially if you combine high frame rates with 10-bit or Log recording.":
    "يرتفع معدل البيانات مع معدل الإطارات. خطّط لمساحة التخزين، خاصة إن جمعت بين المعدلات العالية والتسجيل بعمق 10-bit أو بنمط Log.",

  // log-and-raw-video
  "Log and RAW video": "فيديو Log وRAW",
  "Log and RAW video: more room to edit, more work to do": "فيديو Log وRAW: مساحة أكبر للتحرير، وعمل أكثر",
  "Log and RAW recording keep detail that normal video throws away, so footage can be colour-graded later. Here is who benefits, who doesn't, and how the phones on Basis compare.":
    "يحتفظ تسجيل Log وRAW بتفاصيل يتخلّص منها الفيديو العادي، فيمكن تصحيح ألوان اللقطات لاحقًا. إليك من يستفيد ومن لا يستفيد، وكيف تتفاوت الهواتف على Basis.",
  "Log profiles (often 10-bit) and RAW or ProRes-class video formats.": "ملفات تعريف Log (غالبًا بعمق 10-bit) وصيغ فيديو RAW أو من فئة ProRes.",
  "Recording modes that apply less contrast and processing, and keep more image information in each frame.":
    "أوضاع تسجيل تطبّق تباينًا ومعالجة أقل، وتحتفظ بمعلومات صورة أكثر في كل إطار.",
  "Highlight and shadow detail is preserved, so colour, contrast and exposure can be adjusted in editing software.":
    "تُحفظ تفاصيل المناطق الساطعة والظلال، فيمكن ضبط الألوان والتباين والتعريض في برامج التحرير.",
  "Footage that can be matched with a dedicated camera in an edit, skies that don't burn out, and a look you choose rather than one the phone chose for you.":
    "لقطات يمكن مواءمتها مع كاميرا مخصّصة في المونتاج، وسماء لا تحترق إضاءتها، وطابع بصري تختاره أنت لا الهاتف.",
  "Creators and filmmakers who colour-grade, and anyone cutting phone footage together with other cameras.":
    "صنّاع المحتوى والأفلام الذين يصحّحون الألوان، وكل من يمزج لقطات الهاتف مع كاميرات أخرى في المونتاج.",
  "If you post clips straight from the phone, Log looks flat and grey until it is graded, and RAW files fill storage fast. Standard video is the better choice for most people.":
    "إن كنت تنشر المقاطع مباشرة من الهاتف، فلقطات Log تبدو باهتة ورمادية حتى تُصحّح ألوانها، وملفات RAW تملأ التخزين بسرعة. الفيديو العادي هو الخيار الأفضل لمعظم الناس.",
  "Normal phone video is finished inside the phone: contrast, colour and sharpening are baked in. It looks good straight away, but whatever the phone discarded can't be recovered later.":
    "الفيديو العادي يُنجز داخل الهاتف: التباين والألوان والحدّة مدمجة فيه. يبدو جيدًا فورًا، لكن ما تخلّص منه الهاتف لا يمكن استعادته لاحقًا.",
  "Log video records a deliberately flat, grey-looking image that keeps more detail in bright and dark areas. You then apply your own colour grade in an editing app. RAW and ProRes-class formats go further and keep even more of what the sensor saw.":
    "فيديو Log يسجّل عمدًا صورة باهتة رمادية المظهر تحتفظ بتفاصيل أكثر في المناطق الساطعة والداكنة، ثم تطبّق أنت تصحيح الألوان في تطبيق تحرير. وصيغ RAW وفئة ProRes تذهب أبعد وتحتفظ بالمزيد مما رآه المستشعر.",
  "Think of the difference between a printed photo and its negative: the negative takes work, but gives you far more control.":
    "فكّر في الفرق بين صورة مطبوعة وشريطها السالب (النيجاتيف): السالب يحتاج إلى عمل، لكنه يمنحك تحكمًا أكبر بكثير.",
  "Log is a tone curve, not a codec. Pairing it with 10-bit recording matters, because grading 8-bit Log can produce visible banding in skies.":
    "Log منحنى درجات لونية وليس ترميزًا (codec). واقترانه بالتسجيل بعمق 10-bit مهم، لأن تصحيح ألوان Log بعمق 8-bit قد يُظهر تدرّجات متقطعة واضحة في السماء.",
  "A LUT (look-up table) converts Log footage to a standard colour space as a starting point for grading.":
    "جدول LUT (جدول تحويل الألوان) يحوّل لقطات Log إلى فضاء لوني قياسي كنقطة انطلاق لتصحيح الألوان.",
  "RAW and ProRes-class formats need far higher data rates than standard compressed video, so storage size and transfer speed become part of the workflow.":
    "تحتاج صيغ RAW وفئة ProRes إلى معدلات بيانات أعلى بكثير من الفيديو المضغوط العادي، فتصبح سعة التخزين وسرعة النقل جزءًا من سير العمل.",

  // refresh-rate
  "Refresh rate and LTPO": "معدل التحديث وLTPO",
  "120Hz, 144Hz and LTPO: what a faster screen changes": "120Hz و144Hz وLTPO: ما الذي تغيّره الشاشة الأسرع",
  "Refresh rate is how often the screen redraws each second. Higher rates make scrolling and games look smoother, and LTPO lets the screen slow down when nothing moves. Here is what to expect, and how the phones on Basis compare.":
    "معدل التحديث هو عدد المرات التي تعيد فيها الشاشة رسم الصورة كل ثانية. المعدلات الأعلى تجعل التمرير والألعاب أكثر سلاسة، وتقنية LTPO تتيح للشاشة أن تبطئ حين لا يتحرك شيء. إليك ما تتوقعه، وكيف تتفاوت الهواتف على Basis.",
  "Maximum refresh rate in hertz (Hz), such as 60Hz, 120Hz or 144Hz, and whether the panel is LTPO.":
    "أقصى معدل تحديث بالهرتز (Hz)، مثل 60Hz أو 120Hz أو 144Hz، وما إذا كانت اللوحة من نوع LTPO.",
  "A display and driver that can redraw the image more times per second. An LTPO backplane can also vary that rate on the fly.":
    "شاشة ووحدة تشغيل قادرتان على إعادة رسم الصورة مرات أكثر في الثانية. ويمكن للطبقة الخلفية من نوع LTPO أيضًا تغيير هذا المعدل لحظيًا.",
  "More updates per second, so moving content shifts in smaller steps. With LTPO, the rate can fall very low on still content.":
    "تحديثات أكثر في الثانية، فيتحرك المحتوى بخطوات أصغر. ومع LTPO يمكن أن ينخفض المعدل كثيرًا عند عرض محتوى ثابت.",
  "Scrolling, animations and supported games that look and feel smoother, without paying the full battery cost all day.":
    "تمرير وحركات انتقالية وألعاب مدعومة تبدو وتُحسّ أكثر سلاسة، دون دفع كامل تكلفة البطارية طوال اليوم.",
  "Gamers, people who scroll a lot, and anyone moving from an older 60Hz phone, where the difference is easy to see.":
    "اللاعبون، ومن يكثرون التمرير، وكل من ينتقل من هاتف أقدم بمعدل 60Hz، حيث يسهل ملاحظة الفرق.",
  "Games only benefit if they support the higher rate and the chip can render that many frames. Above 120Hz the difference is harder to notice, and a high rate that never drops costs battery.":
    "لا تستفيد الألعاب إلا إذا كانت تدعم المعدل الأعلى وكانت الشريحة قادرة على رسم هذا العدد من الإطارات. وفوق 120Hz يصعب ملاحظة الفرق، والمعدل المرتفع الذي لا ينخفض أبدًا يستهلك البطارية.",
  "A screen doesn't show continuous motion; it shows a quick series of images. A 60Hz screen updates 60 times a second and a 120Hz screen twice as often, so scrolling text and moving objects look smoother and feel more responsive.":
    "الشاشة لا تعرض حركة متصلة، بل سلسلة سريعة من الصور. الشاشة بمعدل 60Hz تتحدث 60 مرة في الثانية، والشاشة بمعدل 120Hz ضعف ذلك، فيبدو النص أثناء التمرير والأجسام المتحركة أكثر سلاسة واستجابة.",
  "Redrawing more often uses more power. LTPO screens solve this by changing speed on the fly: fast while you scroll or play, very slow while you read a still page. That is also what makes an always-on display practical.":
    "إعادة الرسم بوتيرة أعلى تستهلك طاقة أكثر. وتحلّ شاشات LTPO ذلك بتغيير السرعة لحظيًا: سريعة أثناء التمرير أو اللعب، وبطيئة جدًا أثناء قراءة صفحة ثابتة. وهذا أيضًا ما يجعل الشاشة الدائمة التشغيل عملية.",
  "For games, the screen is only half the story. The game must offer a high frame-rate mode and the chip must keep up, which is why Basis weights measured graphics performance far more than refresh rate.":
    "في الألعاب، الشاشة نصف القصة فقط. يجب أن توفّر اللعبة وضعًا بمعدل إطارات مرتفع وأن تواكبها الشريحة، ولهذا يمنح Basis أداء الرسومات المقيس وزنًا أكبر بكثير من معدل التحديث.",
  "Refresh rate (how often the panel redraws) is different from touch sampling rate (how often it reads your finger) and from the frame rate a game actually renders.":
    "معدل التحديث (عدد مرات إعادة رسم اللوحة) يختلف عن معدل استجابة اللمس (عدد مرات قراءة إصبعك) وعن معدل الإطارات الذي ترسمه اللعبة فعليًا.",
  "Some phones reach their highest refresh rate only in selected games or settings. Basis scores the maximum the manufacturer lists.":
    "بعض الهواتف لا تبلغ أعلى معدل تحديث لها إلا في ألعاب أو إعدادات مختارة. ويقيّم Basis الحد الأقصى الذي تذكره الشركة المصنّعة.",
  "LTPO stands for low-temperature polycrystalline oxide: a backplane that can hold the image steady at very low refresh rates, so the panel can slow down to save power.":
    "LTPO اختصار لأكسيد متعدد البلورات منخفض الحرارة: طبقة خلفية قادرة على إبقاء الصورة ثابتة عند معدلات تحديث منخفضة جدًا، فتستطيع اللوحة أن تبطئ لتوفير الطاقة.",

  // sustained-performance
  "Cooling and sustained performance": "التبريد والأداء المستدام",
  "Peak speed vs sustained speed: throttling, explained": "السرعة القصوى مقابل السرعة المستدامة: شرح الاختناق الحراري",
  "Every phone slows down when it gets hot, and how much of its top speed it keeps over a long session matters more for gaming than the peak. Here is how cooling works, what a vapor chamber can and can't do, and how the phones on Basis compare.":
    "كل هاتف يبطئ حين يسخن، ومقدار ما يحتفظ به من سرعته القصوى في الجلسات الطويلة أهم للألعاب من الذروة نفسها. إليك كيف يعمل التبريد، وما تستطيعه غرفة التبخير وما لا تستطيعه، وكيف تتفاوت الهواتف على Basis.",
  "A peak graphics benchmark, a stress-test stability percentage, and the listed cooling design (graphite or vapor chamber).":
    "اختبار أداء رسومي للذروة، ونسبة ثبات في اختبار الإجهاد، وتصميم التبريد المُعلن (غرافيت أو غرفة تبخير).",
  "A chip that turns power into heat, and a cooling system that spreads that heat through the phone's body, with no fan to carry it away.":
    "شريحة تحوّل الطاقة إلى حرارة، ونظام تبريد ينشر هذه الحرارة في جسم الهاتف، دون مروحة تطردها.",
  "How long the chip can hold high speeds before it has to slow down to stay within safe temperatures.":
    "المدة التي تستطيع فيها الشريحة الحفاظ على سرعات عالية قبل أن تضطر إلى الإبطاء لتبقى ضمن درجات حرارة آمنة.",
  "Games that keep a steady frame rate after twenty minutes, not just in the first two, and long video recording or navigation that doesn't stutter.":
    "ألعاب تحافظ على معدل إطارات ثابت بعد عشرين دقيقة لا في الدقيقتين الأوليين فقط، وتسجيل فيديو طويل أو ملاحة لا تتقطع.",
  "Mobile gamers, people who record long videos, and anyone who uses demanding apps for long stretches, especially in hot weather.":
    "لاعبو الهواتف، ومن يسجّلون مقاطع فيديو طويلة، وكل من يستخدم تطبيقات ثقيلة لفترات طويلة، خاصة في الطقس الحار.",
  "For messaging, browsing and photos, short bursts of speed are all you need and throttling rarely shows. A listed vapor chamber is a design claim, not a result.":
    "للمراسلة والتصفح والتصوير تكفيك دفعات قصيرة من السرعة، ونادرًا ما يظهر الاختناق الحراري. وغرفة التبخير المُعلنة ادعاء تصميمي، لا نتيجة.",
  "A phone's chip runs hot under heavy load, and a phone has no fan. When it gets too warm, it lowers its speed to protect itself and to keep the body comfortable to hold. This is called throttling.":
    "تسخن شريحة الهاتف تحت الحمل الثقيل، والهاتف لا مروحة فيه. وحين تشتد حرارته يخفّض سرعته ليحمي نفسه ويُبقي جسمه مريحًا في اليد. وهذا ما يُسمى الاختناق الحراري.",
  "That is why a benchmark run once on a cool phone tells only part of the story. A stress test runs the same heavy workload again and again and reports how much of its best result the phone still delivers.":
    "لهذا لا يروي اختبار أداء يُجرى مرة واحدة على هاتف بارد إلا جزءًا من القصة. أما اختبار الإجهاد فيشغّل الحمل الثقيل نفسه مرارًا ويبيّن كم يبقى من أفضل نتيجة للهاتف.",
  "Cooling hardware spreads the heat: graphite sheets in most phones and, in many flagship and gaming phones, a vapor chamber. How well it works depends on the whole design, so Basis gives a listed vapor chamber a small weight and trusts the measured test far more.":
    "عتاد التبريد ينشر الحرارة: صفائح غرافيت في معظم الهواتف، وغرفة تبخير في كثير من الهواتف الرائدة وهواتف الألعاب. ومدى فعاليته يعتمد على التصميم كله، لذا يمنح Basis غرفة التبخير المُعلنة وزنًا صغيرًا ويثق بالاختبار المقيس أكثر بكثير.",
  "Basis uses the 3DMark Wild Life Extreme stress test: the benchmark runs in a loop, and stability is the lowest loop score as a percentage of the best one.":
    "يستخدم Basis اختبار الإجهاد 3DMark Wild Life Extreme: يُشغَّل الاختبار في حلقات متكررة، والثبات هو نتيجة أضعف حلقة كنسبة مئوية من أفضلها.",
  "A slow chip can show very high stability simply because it never gets hot enough to throttle. That is why Basis caps the sustained-performance rating at the peak graphics rating: holding a low peak steady is not strong sustained performance.":
    "قد تُظهر شريحة بطيئة ثباتًا مرتفعًا جدًا لمجرد أنها لا تسخن بما يكفي لتختنق. لهذا يحدّ Basis تقييم الأداء المستدام بتقييم ذروة الرسومات: الحفاظ على ذروة منخفضة ثابتة ليس أداءً مستدامًا قويًا.",
  "Room temperature, a thick case, charging while playing and screen brightness all change how a phone heats up, so real sessions can differ from lab runs.":
    "درجة حرارة الغرفة والغطاء السميك والشحن أثناء اللعب وسطوع الشاشة كلها تغيّر طريقة سخونة الهاتف، لذا قد تختلف الجلسات الحقيقية عن تجارب المختبر.",

  // ram-and-storage
  "RAM and storage": "الذاكرة العشوائية والتخزين",
  "RAM and storage: how much is enough": "الذاكرة العشوائية والتخزين: كم يكفي؟",
  "RAM is the phone's working memory; storage is where your apps, photos and videos live. Here is what more of each changes, when it stops helping, and how the phones on Basis compare.":
    "الذاكرة العشوائية (RAM) هي ذاكرة العمل في الهاتف، والتخزين هو المكان الذي تعيش فيه تطبيقاتك وصورك ومقاطعك. إليك ما تغيّره زيادة كلٍّ منهما، ومتى تتوقف عن الإفادة، وكيف تتفاوت الهواتف على Basis.",
  "RAM and base storage in gigabytes (GB), such as 8GB of RAM and 256GB of storage.":
    "الذاكرة العشوائية والتخزين الأساسي بالغيغابايت (GB)، مثل 8GB من الذاكرة و256GB من التخزين.",
  "LPDDR working memory next to the chip, and UFS flash storage that keeps your data when the phone is off.":
    "ذاكرة عمل من نوع LPDDR بجوار الشريحة، وتخزين فلاش من نوع UFS يحفظ بياناتك حين يكون الهاتف مطفأً.",
  "More apps and browser tabs held in memory at once, room for on-device AI models, and space for years of photos, video and apps.":
    "تطبيقات وعلامات تبويب أكثر محفوظة في الذاكرة في آن واحد، ومتسع لنماذج الذكاء الاصطناعي على الجهاز، ومساحة لسنوات من الصور والفيديو والتطبيقات.",
  "Apps that resume where you left them instead of reloading, and no juggling of what to delete before a trip.":
    "تطبيقات تستأنف من حيث تركتها بدل أن تُعاد من البداية، ولا حيرة في ما يجب حذفه قبل السفر.",
  "Heavy multitaskers, people who keep a phone for many years, and anyone who records a lot of 4K video.":
    "من يكثرون تعدّد المهام، ومن يحتفظون بالهاتف سنوات طويلة، وكل من يسجّل كثيرًا من الفيديو بدقة 4K.",
  "Past a point, extra RAM makes little visible difference in everyday use, because software decides how it is used. Storage usually can't be added later, so for many buyers the base storage matters more than RAM.":
    "بعد حدّ معيّن، لا تصنع الذاكرة الإضافية فرقًا ملحوظًا في الاستخدام اليومي، لأن البرمجيات هي التي تقرّر كيف تُستخدم. أما التخزين فلا يمكن عادةً زيادته لاحقًا، لذا يهمّ التخزين الأساسي كثيرًا من المشترين أكثر من الذاكرة.",
  "RAM is like the top of a desk: the bigger it is, the more you can keep open at once. When it fills up, the phone closes apps in the background, and they restart when you go back to them.":
    "الذاكرة العشوائية تشبه سطح المكتب: كلما كبر، أمكنك إبقاء أشياء أكثر مفتوحة في آن واحد. وحين يمتلئ، يغلق الهاتف التطبيقات في الخلفية، فتبدأ من جديد عند عودتك إليها.",
  "Storage is the filing cabinet. The system and preinstalled apps take part of it before you start, and video fills it fastest. Many phones, including most flagships, have no memory-card slot, so the storage you buy is the storage you keep.":
    "أما التخزين فهو خزانة الملفات. يشغل النظام والتطبيقات المثبّتة مسبقًا جزءًا منه قبل أن تبدأ، والفيديو هو أسرع ما يملؤه. وكثير من الهواتف، ومنها معظم الهواتف الرائدة، بلا منفذ لبطاقة ذاكرة، فالمساحة التي تشتريها هي المساحة التي تبقى معك.",
  "Basis scores the cheapest configuration, because that is the one the advertised price buys.":
    "يقيّم Basis الإصدار الأرخص، لأنه الإصدار الذي يشتريه السعر المُعلن.",
  "On-device AI features load their models into RAM, which is one reason flagship phones have moved to larger memory sizes.":
    "تُحمّل ميزات الذكاء الاصطناعي على الجهاز نماذجها في الذاكرة العشوائية، وهذا أحد أسباب انتقال الهواتف الرائدة إلى سعات ذاكرة أكبر.",
  "Storage speed matters as well as size: newer UFS versions open apps, save large photos and copy files faster. Basis scores capacity, not speed.":
    "سرعة التخزين تهمّ إلى جانب سعته: إصدارات UFS الأحدث تفتح التطبيقات وتحفظ الصور الكبيرة وتنسخ الملفات أسرع. ويقيّم Basis السعة لا السرعة.",
  "Some phones offer “virtual RAM” that borrows storage space. It is much slower than real memory, and Basis does not count it.":
    "تقدّم بعض الهواتف «ذاكرة افتراضية» تستعير جزءًا من مساحة التخزين. وهي أبطأ بكثير من الذاكرة الحقيقية، ولا يحتسبها Basis.",

  // software-updates
  "Software update years": "سنوات تحديثات البرامج",
  "Update promises: how long your phone stays supported": "وعود التحديث: إلى متى يبقى هاتفك مدعومًا",
  "A phone stops getting security fixes when its maker stops supporting it. Here is what an update promise covers, why Basis only counts commitments in writing, and how the phones on Basis compare.":
    "يتوقف الهاتف عن تلقّي إصلاحات الأمان حين توقف الشركة المصنّعة دعمه. إليك ما يشمله وعد التحديث، ولماذا لا يحتسب Basis إلا الالتزامات المكتوبة، وكيف تتفاوت الهواتف على Basis.",
  "Years of operating system and security updates the manufacturer commits to in writing.": "سنوات تحديثات نظام التشغيل والأمان التي تلتزم بها الشركة المصنّعة كتابيًا.",
  "Not hardware at all: it is a software commitment, although the chip and memory decide how well new versions run on an older phone.":
    "ليس عتادًا على الإطلاق: إنه التزام برمجي، وإن كانت الشريحة والذاكرة تحدّدان مدى جودة عمل الإصدارات الجديدة على هاتف أقدم.",
  "New operating system versions and regular security patches for the promised period.": "إصدارات جديدة من نظام التشغيل وتصحيحات أمان منتظمة طوال المدة الموعودة.",
  "A phone that stays safe for banking and messaging for longer, keeps receiving new features, and holds more of its resale value.":
    "هاتف يبقى آمنًا للمعاملات المصرفية والمراسلة مدة أطول، ويستمر في تلقّي ميزات جديدة، ويحتفظ بقيمة أعلى عند إعادة البيع.",
  "Anyone who keeps a phone for three years or more, buys one for a family member, or uses it for banking and work.":
    "كل من يحتفظ بهاتفه ثلاث سنوات أو أكثر، أو يشتري هاتفًا لأحد أفراد عائلته، أو يستخدمه للمعاملات المصرفية والعمل.",
  "A promise is a commitment, not a guarantee, and not every new feature reaches older models. If you replace your phone every two years, it matters less.":
    "الوعد التزام لا ضمان، ولا تصل كل ميزة جديدة إلى الطرازات الأقدم. وإن كنت تستبدل هاتفك كل سنتين، فالأمر أقل أهمية لك.",
  "Phones need updates for two reasons: new versions of the operating system bring features and fixes, and security patches close holes that attackers could use. When updates stop, the phone keeps working but becomes riskier over time.":
    "تحتاج الهواتف إلى التحديثات لسببين: الإصدارات الجديدة من نظام التشغيل تجلب ميزات وإصلاحات، وتصحيحات الأمان تسدّ ثغرات قد يستغلها المهاجمون. وحين تتوقف التحديثات يظل الهاتف يعمل، لكنه يصبح أكثر عرضة للخطر مع الوقت.",
  "Some makers now promise many years of both. Others promise fewer, or put nothing in writing. Basis only counts a published, written commitment; where there isn't one, the factor stays Data pending.":
    "بعض الشركات تعد اليوم بسنوات كثيرة من الاثنين، وأخرى تعد بأقل، أو لا تكتب شيئًا. ولا يحتسب Basis إلا التزامًا مكتوبًا ومنشورًا، وحيث لا يوجد يبقى العامل بانتظار البيانات.",
  "A longer promise also makes a phone a better long-term buy, and often a better second-hand one.":
    "والوعد الأطول يجعل الهاتف أيضًا شراءً أفضل على المدى البعيد، وغالبًا خيارًا مستعملًا أفضل.",
  "Promises often count operating system upgrades and security updates separately, and security updates may become less frequent in the later years.":
    "كثيرًا ما تحسب الوعود ترقيات نظام التشغيل وتحديثات الأمان كلًّا على حدة، وقد تصبح تحديثات الأمان أقل تكرارًا في السنوات الأخيرة.",
  "Support is usually counted from the model's launch, not from the day you buy it, so a phone bought late in its life has fewer years left.":
    "يُحسب الدعم عادةً من تاريخ إطلاق الطراز لا من يوم شرائك له، لذا يتبقى لهاتف اشتريته في أواخر عمره سنوات أقل.",
  "Basis records each promise with its source and evidence type. It cannot verify what a manufacturer will do in future.":
    "يسجّل Basis كل وعد مع مصدره ونوع دليله، ولا يستطيع التحقق مما ستفعله الشركة المصنّعة مستقبلًا.",

  // battery-life
  "Battery capacity vs measured endurance": "سعة البطارية مقابل التحمّل المقيس",
  "Why mAh doesn't tell you how long a battery lasts": "لماذا لا يخبرك رقم mAh بمدة صمود البطارية",
  "Battery capacity is the size of the tank; endurance is how far the phone actually goes on it. Here is why efficiency matters as much as mAh, why Basis weights measured tests highest, and how the phones on Basis compare.":
    "سعة البطارية هي حجم الخزان، والتحمّل هو المسافة التي يقطعها الهاتف به فعلًا. إليك لماذا تهمّ الكفاءة بقدر ما يهمّ رقم mAh، ولماذا يمنح Basis الاختبارات المقيسة الوزن الأعلى، وكيف تتفاوت الهواتف على Basis.",
  "Battery capacity in milliamp-hours (mAh), and measured endurance in hours from an independent test.":
    "سعة البطارية بالملي أمبير ساعة (mAh)، والتحمّل المقيس بالساعات من اختبار مستقل.",
  "A battery cell that stores energy, and a chip, screen, modem and software that decide how quickly it is used.":
    "خلية بطارية تخزّن الطاقة، وشريحة وشاشة ومودم وبرمجيات تحدّد سرعة استهلاكها.",
  "Hours of real use on one charge, which depends on efficiency as much as on the size of the battery.":
    "ساعات من الاستخدام الفعلي بشحنة واحدة، وهي تعتمد على الكفاءة بقدر ما تعتمد على حجم البطارية.",
  "Getting through a long day, a flight or a day of navigation abroad without hunting for a socket.":
    "أن تجتاز يومًا طويلًا أو رحلة طيران أو يومًا من الملاحة في الخارج دون البحث عن مقبس كهرباء.",
  "Heavy users, travellers, people who game or navigate a lot, and anyone whose phone is their only device away from home.":
    "المستخدمون المكثفون، والمسافرون، ومن يكثرون اللعب أو الملاحة، وكل من يكون هاتفه جهازه الوحيد بعيدًا عن المنزل.",
  "Lab tests use fixed brightness and tasks; your signal, apps and habits change the result. Every battery also holds less charge as it ages.":
    "تستخدم اختبارات المختبر سطوعًا ومهام ثابتة، أما قوة الإشارة لديك وتطبيقاتك وعاداتك فتغيّر النتيجة. كما أن كل بطارية تحتفظ بشحن أقل كلما تقدّم عمرها.",
  "mAh measures how much charge a battery holds, like the size of a fuel tank. But two cars with the same tank can travel very different distances. A phone with an efficient chip and screen can outlast one with a bigger battery.":
    "يقيس رقم mAh مقدار الشحن الذي تحتفظ به البطارية، مثل حجم خزان الوقود. لكن سيارتين بالخزان نفسه قد تقطعان مسافتين مختلفتين جدًا. والهاتف ذو الشريحة والشاشة الكفؤتين قد يصمد أطول من هاتف ببطارية أكبر.",
  "That is why Basis gives measured endurance the largest weight in the battery score and treats capacity as a starting point. The measured figure is GSMArena's Active Use Score, a standardised mix of everyday tasks run on every phone it tests.":
    "لهذا يمنح Basis التحمّل المقيس الوزن الأكبر في درجة البطارية، ويعامل السعة كنقطة انطلاق. والرقم المقيس هو مؤشر Active Use Score من GSMArena، وهو مزيج موحّد من المهام اليومية يُجرى على كل هاتف تختبره.",
  "Capacity still sets the ceiling, and it shrinks with age: after a few years of charging, every battery holds less than it did when new.":
    "ومع ذلك تبقى السعة هي السقف، وهي تتقلّص مع العمر: بعد بضع سنوات من الشحن تحتفظ كل بطارية بأقل مما كانت تحتفظ به وهي جديدة.",
  "Stored energy is capacity multiplied by voltage, so watt-hours compare batteries more fairly than mAh when cell voltages differ.":
    "الطاقة المخزّنة هي السعة مضروبة في الجهد، لذا تقارن الواط ساعة بين البطاريات بإنصاف أكبر من mAh حين يختلف جهد الخلايا.",
  "Newer silicon-carbon cells fit more capacity into the same space, which is why some recent phones list much larger capacities without growing thicker.":
    "تتسع خلايا السيليكون والكربون الأحدث لسعة أكبر في المساحة نفسها، ولهذا تذكر بعض الهواتف الحديثة سعات أكبر بكثير دون أن تزداد سماكتها.",
  "Some phones are sold with different capacities in different regions. Basis scores the lower figure and shows both.":
    "تُباع بعض الهواتف بسعات مختلفة في مناطق مختلفة. ويقيّم Basis الرقم الأقل ويعرض الرقمين.",

  // charging
  "Charging speed": "سرعة الشحن",
  "Charging watts: what fast charging really means": "واط الشحن: ماذا يعني الشحن السريع فعلًا",
  "Charging power in watts sets how quickly energy can flow into the battery, but only for part of the charge. Here is what the number means in practice, and how the phones on Basis compare.":
    "تحدّد قدرة الشحن بالواط سرعة تدفّق الطاقة إلى البطارية، لكن لجزء من عملية الشحن فقط. إليك ما يعنيه الرقم عمليًا، وكيف تتفاوت الهواتف على Basis.",
  "Maximum wired and wireless charging power in watts (W).": "أقصى قدرة للشحن السلكي واللاسلكي بالواط (W).",
  "Charging circuits, battery cells, and a charger and cable that can agree on high power safely.":
    "دوائر شحن وخلايا بطارية، وشاحن وكابل قادران على الاتفاق على قدرة عالية بأمان.",
  "More energy per minute while the battery is low, before charging slows down to protect the cell as it fills.":
    "طاقة أكثر في الدقيقة ما دامت البطارية منخفضة، قبل أن يتباطأ الشحن لحماية الخلية مع امتلائها.",
  "A useful top-up in the time it takes to shower or drink a coffee, and less worry when you forgot to charge overnight.":
    "شحنة مفيدة في الوقت الذي تستغرقه للاستحمام أو شرب قهوة، وقلق أقل حين تنسى الشحن ليلًا.",
  "People who don't charge on a routine, travellers moving between sockets, and heavy users who top up during the day.":
    "من لا يشحنون وفق روتين ثابت، والمسافرون المتنقلون بين المقابس، والمستخدمون المكثفون الذين يشحنون خلال اليوم.",
  "The peak rate is held for only part of the charge and often needs the brand's own charger. If you charge overnight, charging speed barely matters.":
    "لا تستمر القدرة القصوى إلا خلال جزء من الشحن، وكثيرًا ما تتطلب شاحن العلامة التجارية نفسها. وإن كنت تشحن ليلًا، فسرعة الشحن لا تكاد تهمّ.",
  "Watts measure how fast energy flows. A higher figure means the battery can fill faster, but phones charge at their peak only while the battery is fairly empty and cool. As it fills, the phone slows down to protect the battery.":
    "يقيس الواط سرعة تدفّق الطاقة. الرقم الأعلى يعني أن البطارية يمكن أن تمتلئ أسرع، لكن الهواتف لا تشحن بأقصى قدرتها إلا والبطارية فارغة نسبيًا وباردة. ومع امتلائها يبطئ الهاتف لحمايتها.",
  "To reach the advertised speed you often need a compatible charger and cable, sometimes the brand's own. A standard USB-C charger will usually still work, just more slowly.":
    "للوصول إلى السرعة المُعلنة تحتاج غالبًا إلى شاحن وكابل متوافقين، وأحيانًا من العلامة التجارية نفسها. وعادةً ما يعمل شاحن USB-C العادي أيضًا، لكن أبطأ.",
  "Wireless charging is convenient, but it is generally slower and less efficient than a cable, and it makes more heat.":
    "الشحن اللاسلكي مريح، لكنه عمومًا أبطأ وأقل كفاءة من الكابل، ويولّد حرارة أكثر.",
  "Power is voltage multiplied by current. Fast-charging systems raise one or both, and many split the battery into two cells to take more power at once.":
    "القدرة هي الجهد مضروبًا في التيار. وأنظمة الشحن السريع ترفع أحدهما أو كليهما، وكثير منها يقسم البطارية إلى خليتين لاستقبال قدرة أكبر في آن واحد.",
  "USB Power Delivery (USB PD) is the common standard; many brands add their own protocols for their top speeds.":
    "معيار USB Power Delivery (USB PD) هو المعيار الشائع، وتضيف علامات تجارية كثيرة بروتوكولاتها الخاصة لأعلى سرعاتها.",
  "Basis scores the peak power the manufacturer lists. Time to a full charge depends on the whole charging curve, which a peak figure does not describe.":
    "يقيّم Basis القدرة القصوى التي تذكرها الشركة المصنّعة. أما زمن الشحن الكامل فيعتمد على منحنى الشحن كله، وهو ما لا يصفه رقم الذروة.",

  // sim-and-satellite
  "eSIM, physical SIM and satellite messaging": "eSIM والشريحة الفعلية والمراسلة عبر الأقمار الصناعية",
  "SIM flexibility and satellite messaging for travellers": "مرونة الشريحة والمراسلة عبر الأقمار الصناعية للمسافرين",
  "Whether a phone takes a physical SIM, an eSIM or both decides how easily you get connected abroad, and satellite features can help where there is no signal at all. Here is what each changes, and how the phones on Basis compare.":
    "قبول الهاتف لشريحة فعلية أو eSIM أو كليهما يحدّد مدى سهولة اتصالك في الخارج، وميزات الأقمار الصناعية قد تساعد حيث لا توجد إشارة إطلاقًا. إليك ما يغيّره كلٌّ منهما، وكيف تتفاوت الهواتف على Basis.",
  "SIM options (physical SIM, eSIM or both) and any listed satellite communication feature.":
    "خيارات الشريحة (شريحة فعلية أو eSIM أو كلاهما) وأي ميزة اتصال عبر الأقمار الصناعية مُعلنة.",
  "A SIM card tray, an embedded SIM chip or both, and on some phones a modem and antennas that can reach satellites.":
    "درج لبطاقة الشريحة أو شريحة SIM مدمجة أو كلاهما، وفي بعض الهواتف مودم وهوائيات قادرة على الوصول إلى الأقمار الصناعية.",
  "Two numbers, or a home line and a travel data plan, side by side; on satellite-capable phones, short messages with no mobile network.":
    "رقمان، أو خط محلي وباقة بيانات للسفر، جنبًا إلى جنب، وفي الهواتف الداعمة للأقمار الصناعية رسائل قصيرة دون شبكة جوال.",
  "Landing with data already working, keeping your home number for calls and codes, and a way to reach help in the mountains or at sea.":
    "أن تهبط والبيانات تعمل بالفعل، وأن تحتفظ برقمك المحلي للمكالمات ورموز التحقق، ووسيلة لطلب المساعدة في الجبال أو في البحر.",
  "Frequent travellers, people with two numbers, hikers, sailors and anyone who spends time far from mobile coverage.":
    "المسافرون الدائمون، ومن لديهم رقمان، والمتنزهون في البراري، والبحّارة، وكل من يقضي وقتًا بعيدًا عن تغطية الشبكة.",
  "eSIM depends on carrier support in each country, and some local prepaid SIMs are sold only as cards. Satellite features work only in supported countries, need a clear view of the sky, and are slow.":
    "يعتمد eSIM على دعم شركات الاتصالات في كل بلد، وبعض الشرائح المحلية مسبقة الدفع لا تُباع إلا كبطاقات. وميزات الأقمار الصناعية لا تعمل إلا في الدول المدعومة، وتحتاج إلى رؤية واضحة للسماء، وهي بطيئة.",
  "A physical SIM is the small card from your carrier. An eSIM is a SIM built into the phone that you download instead. Phones that support both let you keep your home SIM and add a travel data plan before you board.":
    "الشريحة الفعلية هي البطاقة الصغيرة من شركة الاتصالات. أما eSIM فشريحة مدمجة في الهاتف تنزّلها بدلًا من ذلك. والهواتف التي تدعم الاثنين تتيح لك الاحتفاظ بشريحتك المحلية وإضافة باقة بيانات للسفر قبل أن تصعد إلى الطائرة.",
  "Some models are eSIM-only. That works where carriers support eSIM, but it is awkward where the cheapest local option is a physical card. Basis scores the most restrictive major-market model and says when versions differ.":
    "بعض الطرازات تعمل بـeSIM فقط. وهذا مناسب حيث تدعمها شركات الاتصالات، لكنه مزعج حيث يكون أرخص خيار محلي بطاقة فعلية. ويقيّم Basis الطراز الأكثر تقييدًا بين الأسواق الرئيسية، ويوضّح حين تختلف الإصدارات.",
  "Satellite features let a phone send short messages through satellites when there is no mobile signal. Some phones offer it only for emergencies, others for ordinary messages too.":
    "تتيح ميزات الأقمار الصناعية للهاتف إرسال رسائل قصيرة عبر الأقمار الصناعية حين لا توجد إشارة جوال. بعض الهواتف لا توفّرها إلا للطوارئ، وأخرى للرسائل العادية أيضًا.",
  "Phone-to-satellite links carry very little data, so messages are short and can take a while to send, and you usually need to point the phone towards the sky.":
    "روابط الهاتف بالأقمار الصناعية تنقل بيانات قليلة جدًا، لذا تكون الرسائل قصيرة وقد يستغرق إرسالها بعض الوقت، وعادةً ما تحتاج إلى توجيه الهاتف نحو السماء.",
  "Availability is set country by country and can change; some services are free for a period and may need a subscription later.":
    "يتحدد التوفر بلدًا بلدًا وقد يتغير، وبعض الخدمات مجانية لفترة وقد تتطلب اشتراكًا لاحقًا.",
  "Dual-SIM phones combine physical SIMs and eSIMs in different ways depending on the model, so check how many lines can be active at once.":
    "تجمع الهواتف ثنائية الشريحة بين الشرائح الفعلية وeSIM بطرق مختلفة حسب الطراز، لذا تحقّق من عدد الخطوط التي يمكن تفعيلها في آن واحد.",
};
