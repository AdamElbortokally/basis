// Technology explainers (/learn/). One entry per spec that matters most, mapped to the Basis factors it
// explains. This is general, well-established technology explanation (Basis analysis): no phone-specific
// facts, no brand claims and no figures beyond the examples a spec sheet uses. Everything about real phones
// on an explainer page is computed from data/phones at build time (views/ExplainerView.tsx).
//
// Arabic lives in data/explainers-ar.ts, keyed by the English text like the phone write-ups, so an edited
// English sentence shows in English until it is retranslated. scripts/check-i18n.ts fails the build if any
// sentence here has no Arabic or a translation changes a number; scripts/validate.ts checks the links.
import type { FactorKey, PriorityId } from "../lib/types.ts";

export interface Explainer {
  slug: string;
  /** Priority group the explainer is listed under on /learn/. */
  group: PriorityId;
  /** Short name, used on cards and in "Learn more" links. */
  title: string;
  /** Page heading. */
  headline: string;
  /** One or two sentences: the page lede, the meta description and the card text. */
  summary: string;
  /** The Basis factors this explainer covers, scored and listed on the page. */
  factors: FactorKey[];
  /** Related glossary term ids (data/glossary.ts). */
  glossary: string[];
  /** The Basis chain: spec → hardware → capability → real-world benefit → who should care, plus its limits. */
  chain: { spec: string; hardware: string; capability: string; benefit: string; whoCares: string; limits: string };
  /** For novices. */
  plain: string[];
  /** Short technical notes for enthusiasts. */
  enthusiast: string[];
  /** Other explainer slugs. */
  related: string[];
}

export const explainers: Explainer[] = [
  {
    slug: "sensor-size",
    group: "photography",
    title: "Main camera sensor size",
    headline: "Why sensor size matters more than megapixels",
    summary: "A bigger main sensor gathers more light in every shot. Here is what that changes in your photos, where it stops mattering, and how the phones on Basis compare.",
    factors: ["main-sensor-size"],
    glossary: ["isp", "ois"],
    chain: {
      spec: "Main sensor size, written as an inch-type fraction such as 1/1.3-inch or 1-inch.",
      hardware: "A larger light-sensitive area behind the main lens, with larger pixels or more pixels to combine.",
      capability: "More light is collected in the same exposure, so there is less noise to clean up, and the larger format gives shallower depth of field.",
      benefit: "Night and indoor shots that keep texture instead of looking smeared, faster shutter speeds for moving children and pets, and background blur that comes from the optics rather than software.",
      whoCares: "Anyone who shoots in dim restaurants, at concerts, indoors or at night, and people who want portraits that look natural.",
      limits: "In bright daylight most modern sensors look similar. Processing, lens quality and stabilisation can matter as much as size, and a larger sensor makes the camera bump bigger.",
    },
    plain: [
      "The sensor is the chip that turns light into a photo. Think of it as a window: a bigger window lets more light into the room in the same moment. When there is plenty of light, a small window is fine. When it is dark, the bigger one makes a visible difference.",
      "Megapixels tell you how many dots the photo is divided into, not how much light was collected. A small sensor with many megapixels has to share the same light between more, smaller pixels. That is why a bigger sensor usually beats a higher megapixel count in low light.",
      "A bigger sensor also gives a more natural background blur, because blur depends on the size of the image the lens projects. Portrait modes imitate it with software; a larger sensor gets part of the way there for real.",
    ],
    enthusiast: [
      "The inch-type name is a convention inherited from old video camera tubes, not the sensor's diagonal. A 1-inch type sensor measures roughly two-thirds of an inch across the diagonal.",
      "Light gathered grows with the sensor's area, which grows with the square of its dimensions, so a modest-looking change in the fraction is a larger change in light.",
      "Many high-resolution sensors use pixel binning: in low light, groups of neighbouring pixels are read as one larger pixel, and full resolution is kept for bright scenes.",
      "The phone's ISP and its multi-frame processing decide how much of the sensor's advantage reaches the final image, which is why Basis gives independent camera tests the largest weight in photography.",
    ],
    related: ["optical-zoom", "ultra-wide"],
  },
  {
    slug: "optical-zoom",
    group: "photography",
    title: "Optical zoom vs crop zoom",
    headline: "Optical zoom, crop zoom and what “optical-quality” really means",
    summary: "A telephoto lens brings distant subjects closer before the photo is taken; cropping only enlarges what the main camera already saw. Here is the difference, and how the phones on Basis compare.",
    factors: ["telephoto-optical-zoom"],
    glossary: ["periscope", "ois"],
    chain: {
      spec: "Optical zoom, quoted as a multiple of the main camera such as 3× or 5×.",
      hardware: "A separate telephoto camera with a longer lens. For long reaches, a periscope design folds the light sideways with a prism so the lens fits inside the phone.",
      capability: "The subject fills the frame through the lens itself, so detail is recorded by the sensor rather than stretched from fewer pixels.",
      benefit: "Sharper photos of a stage, a child on a sports pitch, wildlife or a detail on a building, and flattering portraits without standing too close.",
      whoCares: "Travellers, parents at school events, concert-goers and anyone who photographs things they cannot walk up to.",
      limits: "Beyond the lens's native reach every phone is cropping again. Telephoto cameras usually have smaller sensors, so in dim light some phones switch to a crop of the main camera instead.",
    },
    plain: [
      "There are two ways to zoom on a phone. Optical zoom uses a different lens that magnifies the scene, like binoculars. Crop zoom, often called digital zoom, takes the normal photo and enlarges the middle of it, like zooming into a picture on your screen afterwards.",
      "Cropping throws pixels away, so detail drops the further you go. Optical zoom keeps the whole sensor working on the part of the scene you care about.",
      "Marketing terms such as “optical-quality” or “lossless” zoom usually describe a crop from a high-resolution main sensor. It can look good for short steps, but it is not a telephoto lens, and Basis does not count it.",
    ],
    enthusiast: [
      "Zoom multiples are relative to the main camera's field of view, so the same “3×” can mean slightly different focal lengths on different phones.",
      "Between native lenses, phones use hybrid zoom: a crop from the nearest lens, often merged with data from the next one.",
      "Telephoto modules usually pair a smaller sensor with a narrower aperture, which is why low-light telephoto results vary so much between phones and why independent camera tests matter here.",
    ],
    related: ["sensor-size", "ultra-wide"],
  },
  {
    slug: "ultra-wide",
    group: "photography",
    title: "Ultra-wide camera resolution",
    headline: "What ultra-wide resolution changes, and what it doesn't",
    summary: "The ultra-wide camera fits more of the scene into the frame, and its resolution decides how much detail survives at the edges and in close-ups. Here is what to expect, and how the phones on Basis compare.",
    factors: ["ultrawide-resolution"],
    glossary: ["isp", "hdr"],
    chain: {
      spec: "Ultra-wide camera resolution in megapixels, such as 12MP or 50MP.",
      hardware: "A wide-angle lens with its own sensor, which takes in a much wider field of view than the main camera.",
      capability: "More pixels to describe a wide scene, and detail to spare after software corrects the lens's distortion at the edges.",
      benefit: "Landscapes, interiors, group shots and architecture that stay sharp when you zoom in, and on many phones close-up macro shots from the same camera.",
      whoCares: "People who photograph rooms, buildings, landscapes, large groups or small objects up close.",
      limits: "Ultra-wide sensors are usually small, so more megapixels don't guarantee good low-light results. If you rarely switch to the ultra-wide, this factor matters little.",
    },
    plain: [
      "The ultra-wide is the camera you pick when you can't step back far enough: a small room, a tall building, everyone around the table. It squeezes a very wide view onto a sensor that is usually much smaller than the main one.",
      "Because the view is so wide, each object in the scene gets only a few pixels. A higher resolution gives each one more, so faces at the edge of a group photo and the far side of a landscape keep more detail.",
      "Many phones also use the ultra-wide for macro, focusing very close to flowers, food or text. More resolution helps there too.",
    ],
    enthusiast: [
      "Wide lenses stretch the corners of the image. Software straightens the lines afterwards, which spreads the corner pixels further apart and softens them; extra resolution leaves more detail after that correction.",
      "High-resolution ultra-wides often bin pixels in low light, just like main cameras, so their full resolution is mainly a daylight advantage.",
      "Resolution is only one part of the result: lens sharpness, autofocus and processing decide how much of it is real detail.",
    ],
    related: ["sensor-size", "optical-zoom"],
  },
  {
    slug: "4k-frame-rate",
    group: "video",
    title: "4K frame rate",
    headline: "4K at 30, 60 or 120fps: what the frame rate buys you",
    summary: "Frame rate is how many pictures per second a video records. At 4K, a higher rate means smoother motion and slow motion at full detail. Here is when it matters, and how the phones on Basis compare.",
    factors: ["max-4k-framerate"],
    glossary: ["ois", "hdr"],
    chain: {
      spec: "The highest frame rate available at 4K resolution, such as 4K at 60fps or 4K at 120fps.",
      hardware: "A sensor that can be read out quickly enough, and an image processor and video encoder that can handle that many full-detail frames every second.",
      capability: "More frames per second at full 4K detail, played back in real time for smooth motion or slowed down.",
      benefit: "Smoother pans and action clips, and slow-motion moments (a goal, a jump, a splash) without dropping to a lower resolution.",
      whoCares: "People who film sport, children, pets, travel or social media content, and anyone who edits slow motion.",
      limits: "Higher frame rates leave less time to expose each frame, so they need more light: indoors and at night, 30fps often looks cleaner. Files get larger and phones get warmer on long takes.",
    },
    plain: [
      "Video is a fast sequence of still pictures. At 30 frames per second (fps), motion looks normal. At 60fps it looks smoother, which helps with fast movement and panning.",
      "Higher rates are also how slow motion works: record 120 frames every second, play them back at 30, and one second of action stretches to four. Doing that at full 4K detail is what this factor measures.",
      "If you mostly record calm moments, conversations or night scenes, 4K at 30fps is enough, and you may prefer it.",
    ],
    enthusiast: [
      "For natural-looking motion the shutter is usually kept near twice the frame rate, so each frame at 120fps gets a much shorter exposure than at 30fps. That is why high-frame-rate footage needs more light.",
      "Some phones offer their highest 4K frame rate only on certain cameras, or switch off some stabilisation or processing modes at that rate.",
      "Data rate rises with frame rate. Plan storage, especially if you combine high frame rates with 10-bit or Log recording.",
    ],
    related: ["log-and-raw-video", "ram-and-storage"],
  },
  {
    slug: "log-and-raw-video",
    group: "video",
    title: "Log and RAW video",
    headline: "Log and RAW video: more room to edit, more work to do",
    summary: "Log and RAW recording keep detail that normal video throws away, so footage can be colour-graded later. Here is who benefits, who doesn't, and how the phones on Basis compare.",
    factors: ["pro-video-formats"],
    glossary: ["log", "prores", "hdr"],
    chain: {
      spec: "Log profiles (often 10-bit) and RAW or ProRes-class video formats.",
      hardware: "Recording modes that apply less contrast and processing, and keep more image information in each frame.",
      capability: "Highlight and shadow detail is preserved, so colour, contrast and exposure can be adjusted in editing software.",
      benefit: "Footage that can be matched with a dedicated camera in an edit, skies that don't burn out, and a look you choose rather than one the phone chose for you.",
      whoCares: "Creators and filmmakers who colour-grade, and anyone cutting phone footage together with other cameras.",
      limits: "If you post clips straight from the phone, Log looks flat and grey until it is graded, and RAW files fill storage fast. Standard video is the better choice for most people.",
    },
    plain: [
      "Normal phone video is finished inside the phone: contrast, colour and sharpening are baked in. It looks good straight away, but whatever the phone discarded can't be recovered later.",
      "Log video records a deliberately flat, grey-looking image that keeps more detail in bright and dark areas. You then apply your own colour grade in an editing app. RAW and ProRes-class formats go further and keep even more of what the sensor saw.",
      "Think of the difference between a printed photo and its negative: the negative takes work, but gives you far more control.",
    ],
    enthusiast: [
      "Log is a tone curve, not a codec. Pairing it with 10-bit recording matters, because grading 8-bit Log can produce visible banding in skies.",
      "A LUT (look-up table) converts Log footage to a standard colour space as a starting point for grading.",
      "RAW and ProRes-class formats need far higher data rates than standard compressed video, so storage size and transfer speed become part of the workflow.",
    ],
    related: ["4k-frame-rate", "ram-and-storage"],
  },
  {
    slug: "refresh-rate",
    group: "gaming",
    title: "Refresh rate and LTPO",
    headline: "120Hz, 144Hz and LTPO: what a faster screen changes",
    summary: "Refresh rate is how often the screen redraws each second. Higher rates make scrolling and games look smoother, and LTPO lets the screen slow down when nothing moves. Here is what to expect, and how the phones on Basis compare.",
    factors: ["display-refresh-rate"],
    glossary: ["ltpo", "oled"],
    chain: {
      spec: "Maximum refresh rate in hertz (Hz), such as 60Hz, 120Hz or 144Hz, and whether the panel is LTPO.",
      hardware: "A display and driver that can redraw the image more times per second. An LTPO backplane can also vary that rate on the fly.",
      capability: "More updates per second, so moving content shifts in smaller steps. With LTPO, the rate can fall very low on still content.",
      benefit: "Scrolling, animations and supported games that look and feel smoother, without paying the full battery cost all day.",
      whoCares: "Gamers, people who scroll a lot, and anyone moving from an older 60Hz phone, where the difference is easy to see.",
      limits: "Games only benefit if they support the higher rate and the chip can render that many frames. Above 120Hz the difference is harder to notice, and a high rate that never drops costs battery.",
    },
    plain: [
      "A screen doesn't show continuous motion; it shows a quick series of images. A 60Hz screen updates 60 times a second and a 120Hz screen twice as often, so scrolling text and moving objects look smoother and feel more responsive.",
      "Redrawing more often uses more power. LTPO screens solve this by changing speed on the fly: fast while you scroll or play, very slow while you read a still page. That is also what makes an always-on display practical.",
      "For games, the screen is only half the story. The game must offer a high frame-rate mode and the chip must keep up, which is why Basis weights measured graphics performance far more than refresh rate.",
    ],
    enthusiast: [
      "Refresh rate (how often the panel redraws) is different from touch sampling rate (how often it reads your finger) and from the frame rate a game actually renders.",
      "Some phones reach their highest refresh rate only in selected games or settings. Basis scores the maximum the manufacturer lists.",
      "LTPO stands for low-temperature polycrystalline oxide: a backplane that can hold the image steady at very low refresh rates, so the panel can slow down to save power.",
    ],
    related: ["sustained-performance", "battery-life"],
  },
  {
    slug: "sustained-performance",
    group: "gaming",
    title: "Cooling and sustained performance",
    headline: "Peak speed vs sustained speed: throttling, explained",
    summary: "Every phone slows down when it gets hot, and how much of its top speed it keeps over a long session matters more for gaming than the peak. Here is how cooling works, what a vapor chamber can and can't do, and how the phones on Basis compare.",
    factors: ["sustained-performance", "gpu-benchmark", "cooling-design"],
    glossary: ["vapor-chamber", "soc"],
    chain: {
      spec: "A peak graphics benchmark, a stress-test stability percentage, and the listed cooling design (graphite or vapor chamber).",
      hardware: "A chip that turns power into heat, and a cooling system that spreads that heat through the phone's body, with no fan to carry it away.",
      capability: "How long the chip can hold high speeds before it has to slow down to stay within safe temperatures.",
      benefit: "Games that keep a steady frame rate after twenty minutes, not just in the first two, and long video recording or navigation that doesn't stutter.",
      whoCares: "Mobile gamers, people who record long videos, and anyone who uses demanding apps for long stretches, especially in hot weather.",
      limits: "For messaging, browsing and photos, short bursts of speed are all you need and throttling rarely shows. A listed vapor chamber is a design claim, not a result.",
    },
    plain: [
      "A phone's chip runs hot under heavy load, and a phone has no fan. When it gets too warm, it lowers its speed to protect itself and to keep the body comfortable to hold. This is called throttling.",
      "That is why a benchmark run once on a cool phone tells only part of the story. A stress test runs the same heavy workload again and again and reports how much of its best result the phone still delivers.",
      "Cooling hardware spreads the heat: graphite sheets in most phones and, in many flagship and gaming phones, a vapor chamber. How well it works depends on the whole design, so Basis gives a listed vapor chamber a small weight and trusts the measured test far more.",
    ],
    enthusiast: [
      "Basis uses the 3DMark Wild Life Extreme stress test: the benchmark runs in a loop, and stability is the lowest loop score as a percentage of the best one.",
      "A slow chip can show very high stability simply because it never gets hot enough to throttle. That is why Basis caps the sustained-performance rating at the peak graphics rating: holding a low peak steady is not strong sustained performance.",
      "Room temperature, a thick case, charging while playing and screen brightness all change how a phone heats up, so real sessions can differ from lab runs.",
    ],
    related: ["refresh-rate", "ram-and-storage"],
  },
  {
    slug: "ram-and-storage",
    group: "productivity",
    title: "RAM and storage",
    headline: "RAM and storage: how much is enough",
    summary: "RAM is the phone's working memory; storage is where your apps, photos and videos live. Here is what more of each changes, when it stops helping, and how the phones on Basis compare.",
    factors: ["ram", "base-storage"],
    glossary: ["lpddr", "ufs"],
    chain: {
      spec: "RAM and base storage in gigabytes (GB), such as 8GB of RAM and 256GB of storage.",
      hardware: "LPDDR working memory next to the chip, and UFS flash storage that keeps your data when the phone is off.",
      capability: "More apps and browser tabs held in memory at once, room for on-device AI models, and space for years of photos, video and apps.",
      benefit: "Apps that resume where you left them instead of reloading, and no juggling of what to delete before a trip.",
      whoCares: "Heavy multitaskers, people who keep a phone for many years, and anyone who records a lot of 4K video.",
      limits: "Past a point, extra RAM makes little visible difference in everyday use, because software decides how it is used. Storage usually can't be added later, so for many buyers the base storage matters more than RAM.",
    },
    plain: [
      "RAM is like the top of a desk: the bigger it is, the more you can keep open at once. When it fills up, the phone closes apps in the background, and they restart when you go back to them.",
      "Storage is the filing cabinet. The system and preinstalled apps take part of it before you start, and video fills it fastest. Many phones, including most flagships, have no memory-card slot, so the storage you buy is the storage you keep.",
      "Basis scores the cheapest configuration, because that is the one the advertised price buys.",
    ],
    enthusiast: [
      "On-device AI features load their models into RAM, which is one reason flagship phones have moved to larger memory sizes.",
      "Storage speed matters as well as size: newer UFS versions open apps, save large photos and copy files faster. Basis scores capacity, not speed.",
      "Some phones offer “virtual RAM” that borrows storage space. It is much slower than real memory, and Basis does not count it.",
    ],
    related: ["software-updates", "log-and-raw-video"],
  },
  {
    slug: "software-updates",
    group: "productivity",
    title: "Software update years",
    headline: "Update promises: how long your phone stays supported",
    summary: "A phone stops getting security fixes when its maker stops supporting it. Here is what an update promise covers, why Basis only counts commitments in writing, and how the phones on Basis compare.",
    factors: ["software-support-years"],
    glossary: ["soc"],
    chain: {
      spec: "Years of operating system and security updates the manufacturer commits to in writing.",
      hardware: "Not hardware at all: it is a software commitment, although the chip and memory decide how well new versions run on an older phone.",
      capability: "New operating system versions and regular security patches for the promised period.",
      benefit: "A phone that stays safe for banking and messaging for longer, keeps receiving new features, and holds more of its resale value.",
      whoCares: "Anyone who keeps a phone for three years or more, buys one for a family member, or uses it for banking and work.",
      limits: "A promise is a commitment, not a guarantee, and not every new feature reaches older models. If you replace your phone every two years, it matters less.",
    },
    plain: [
      "Phones need updates for two reasons: new versions of the operating system bring features and fixes, and security patches close holes that attackers could use. When updates stop, the phone keeps working but becomes riskier over time.",
      "Some makers now promise many years of both. Others promise fewer, or put nothing in writing. Basis only counts a published, written commitment; where there isn't one, the factor stays Data pending.",
      "A longer promise also makes a phone a better long-term buy, and often a better second-hand one.",
    ],
    enthusiast: [
      "Promises often count operating system upgrades and security updates separately, and security updates may become less frequent in the later years.",
      "Support is usually counted from the model's launch, not from the day you buy it, so a phone bought late in its life has fewer years left.",
      "Basis records each promise with its source and evidence type. It cannot verify what a manufacturer will do in future.",
    ],
    related: ["ram-and-storage", "sim-and-satellite"],
  },
  {
    slug: "battery-life",
    group: "battery",
    title: "Battery capacity vs measured endurance",
    headline: "Why mAh doesn't tell you how long a battery lasts",
    summary: "Battery capacity is the size of the tank; endurance is how far the phone actually goes on it. Here is why efficiency matters as much as mAh, why Basis weights measured tests highest, and how the phones on Basis compare.",
    factors: ["independent-endurance", "battery-capacity"],
    glossary: ["soc", "ltpo", "oled"],
    chain: {
      spec: "Battery capacity in milliamp-hours (mAh), and measured endurance in hours from an independent test.",
      hardware: "A battery cell that stores energy, and a chip, screen, modem and software that decide how quickly it is used.",
      capability: "Hours of real use on one charge, which depends on efficiency as much as on the size of the battery.",
      benefit: "Getting through a long day, a flight or a day of navigation abroad without hunting for a socket.",
      whoCares: "Heavy users, travellers, people who game or navigate a lot, and anyone whose phone is their only device away from home.",
      limits: "Lab tests use fixed brightness and tasks; your signal, apps and habits change the result. Every battery also holds less charge as it ages.",
    },
    plain: [
      "mAh measures how much charge a battery holds, like the size of a fuel tank. But two cars with the same tank can travel very different distances. A phone with an efficient chip and screen can outlast one with a bigger battery.",
      "That is why Basis gives measured endurance the largest weight in the battery score and treats capacity as a starting point. The measured figure is GSMArena's Active Use Score, a standardised mix of everyday tasks run on every phone it tests.",
      "Capacity still sets the ceiling, and it shrinks with age: after a few years of charging, every battery holds less than it did when new.",
    ],
    enthusiast: [
      "Stored energy is capacity multiplied by voltage, so watt-hours compare batteries more fairly than mAh when cell voltages differ.",
      "Newer silicon-carbon cells fit more capacity into the same space, which is why some recent phones list much larger capacities without growing thicker.",
      "Some phones are sold with different capacities in different regions. Basis scores the lower figure and shows both.",
    ],
    related: ["charging", "refresh-rate"],
  },
  {
    slug: "charging",
    group: "battery",
    title: "Charging speed",
    headline: "Charging watts: what fast charging really means",
    summary: "Charging power in watts sets how quickly energy can flow into the battery, but only for part of the charge. Here is what the number means in practice, and how the phones on Basis compare.",
    factors: ["wired-charging", "wireless-charging"],
    glossary: [],
    chain: {
      spec: "Maximum wired and wireless charging power in watts (W).",
      hardware: "Charging circuits, battery cells, and a charger and cable that can agree on high power safely.",
      capability: "More energy per minute while the battery is low, before charging slows down to protect the cell as it fills.",
      benefit: "A useful top-up in the time it takes to shower or drink a coffee, and less worry when you forgot to charge overnight.",
      whoCares: "People who don't charge on a routine, travellers moving between sockets, and heavy users who top up during the day.",
      limits: "The peak rate is held for only part of the charge and often needs the brand's own charger. If you charge overnight, charging speed barely matters.",
    },
    plain: [
      "Watts measure how fast energy flows. A higher figure means the battery can fill faster, but phones charge at their peak only while the battery is fairly empty and cool. As it fills, the phone slows down to protect the battery.",
      "To reach the advertised speed you often need a compatible charger and cable, sometimes the brand's own. A standard USB-C charger will usually still work, just more slowly.",
      "Wireless charging is convenient, but it is generally slower and less efficient than a cable, and it makes more heat.",
    ],
    enthusiast: [
      "Power is voltage multiplied by current. Fast-charging systems raise one or both, and many split the battery into two cells to take more power at once.",
      "USB Power Delivery (USB PD) is the common standard; many brands add their own protocols for their top speeds.",
      "Basis scores the peak power the manufacturer lists. Time to a full charge depends on the whole charging curve, which a peak figure does not describe.",
    ],
    related: ["battery-life"],
  },
  {
    slug: "sim-and-satellite",
    group: "travel",
    title: "eSIM, physical SIM and satellite messaging",
    headline: "SIM flexibility and satellite messaging for travellers",
    summary: "Whether a phone takes a physical SIM, an eSIM or both decides how easily you get connected abroad, and satellite features can help where there is no signal at all. Here is what each changes, and how the phones on Basis compare.",
    factors: ["esim-support", "satellite-messaging"],
    glossary: ["esim"],
    chain: {
      spec: "SIM options (physical SIM, eSIM or both) and any listed satellite communication feature.",
      hardware: "A SIM card tray, an embedded SIM chip or both, and on some phones a modem and antennas that can reach satellites.",
      capability: "Two numbers, or a home line and a travel data plan, side by side; on satellite-capable phones, short messages with no mobile network.",
      benefit: "Landing with data already working, keeping your home number for calls and codes, and a way to reach help in the mountains or at sea.",
      whoCares: "Frequent travellers, people with two numbers, hikers, sailors and anyone who spends time far from mobile coverage.",
      limits: "eSIM depends on carrier support in each country, and some local prepaid SIMs are sold only as cards. Satellite features work only in supported countries, need a clear view of the sky, and are slow.",
    },
    plain: [
      "A physical SIM is the small card from your carrier. An eSIM is a SIM built into the phone that you download instead. Phones that support both let you keep your home SIM and add a travel data plan before you board.",
      "Some models are eSIM-only. That works where carriers support eSIM, but it is awkward where the cheapest local option is a physical card. Basis scores the most restrictive major-market model and says when versions differ.",
      "Satellite features let a phone send short messages through satellites when there is no mobile signal. Some phones offer it only for emergencies, others for ordinary messages too.",
    ],
    enthusiast: [
      "Phone-to-satellite links carry very little data, so messages are short and can take a while to send, and you usually need to point the phone towards the sky.",
      "Availability is set country by country and can change; some services are free for a period and may need a subscription later.",
      "Dual-SIM phones combine physical SIMs and eSIMs in different ways depending on the model, so check how many lines can be active at once.",
    ],
    related: ["battery-life", "software-updates"],
  },
];

export const explainerBySlug: Record<string, Explainer> = Object.fromEntries(explainers.map((e) => [e.slug, e]));

/** The explainer that covers a factor, if any. */
export const explainerForFactor = (key: FactorKey): Explainer | undefined => explainers.find((e) => e.factors.includes(key));

/** The explainers that link to a glossary term. */
export const explainersForTerm = (id: string): Explainer[] => explainers.filter((e) => e.glossary.includes(id));

/** Every translatable sentence of an explainer, with where it sits (for checks and error messages). */
export function explainerTexts(e: Explainer): [string, string][] {
  const out: [string, string][] = [
    [`${e.slug}.title`, e.title],
    [`${e.slug}.headline`, e.headline],
    [`${e.slug}.summary`, e.summary],
  ];
  for (const [k, v] of Object.entries(e.chain)) out.push([`${e.slug}.chain.${k}`, v]);
  e.plain.forEach((s, i) => out.push([`${e.slug}.plain[${i}]`, s]));
  e.enthusiast.forEach((s, i) => out.push([`${e.slug}.enthusiast[${i}]`, s]));
  return out;
}
