export interface GlossaryTerm {
  id: string;
  term: string;
  full?: string;
  definition: string;
  whyYouCare: string;
}

export const glossary: GlossaryTerm[] = [
  {
    id: "ltpo",
    term: "LTPO",
    full: "Low-temperature polycrystalline oxide",
    definition: "A display backplane that lets the screen change its refresh rate on the fly, from very low when content is still to high when it moves.",
    whyYouCare: "You get smooth scrolling and games without paying the battery cost of a high refresh rate all the time, and it is what makes an always-on display practical.",
  },
  {
    id: "ois",
    term: "OIS",
    full: "Optical image stabilisation",
    definition: "A camera module that physically moves the lens or sensor to cancel small hand movements.",
    whyYouCare: "Sharper photos in low light, where the shutter stays open longer, and steadier video when you walk.",
  },
  {
    id: "periscope",
    term: "Periscope lens",
    definition: "A telephoto camera that folds light sideways with a prism so a long lens fits inside a thin phone.",
    whyYouCare: "It is how phones reach 4× or 5× true optical zoom — useful for portraits, concerts, wildlife and architecture without cropping away detail.",
  },
  {
    id: "vapor-chamber",
    term: "Vapor chamber",
    definition: "A sealed, flat metal chamber with a small amount of liquid that evaporates over hot spots and condenses elsewhere, spreading heat across the phone.",
    whyYouCare: "Better heat spreading can delay throttling in long games or video recording. The presence of one is a design claim; only a sustained test shows how well it works.",
  },
  {
    id: "ufs",
    term: "UFS",
    full: "Universal Flash Storage",
    definition: "The storage standard most Android phones use. Higher versions (UFS 4.0, 4.1) read and write faster.",
    whyYouCare: "Faster storage shortens app launches, file transfers and saving large photos or video.",
  },
  {
    id: "lpddr",
    term: "LPDDR",
    full: "Low-power double data rate memory",
    definition: "The type of RAM used in phones. Newer generations (LPDDR5X) move data faster while using less power.",
    whyYouCare: "Faster, larger memory keeps more apps open and helps on-device AI features run locally.",
  },
  {
    id: "soc",
    term: "SoC",
    full: "System on a chip",
    definition: "The single chip that contains the processor, graphics, AI engine, image processor and modem.",
    whyYouCare: "It sets the ceiling for speed, gaming, camera processing and efficiency. Peak power is not the same as sustained power, so look for sustained tests.",
  },
  {
    id: "isp",
    term: "ISP",
    full: "Image signal processor",
    definition: "The part of the SoC that turns raw sensor data into a finished photo or video frame — noise reduction, HDR merging and colour.",
    whyYouCare: "Two phones with the same sensor can produce very different photos because of the ISP and its software.",
  },
  {
    id: "prores",
    term: "ProRes",
    definition: "Apple's professional video codec family, which keeps far more image information than standard video formats.",
    whyYouCare: "It makes footage easier to grade and edit in professional workflows, but files are very large, so storage planning matters.",
  },
  {
    id: "hdr",
    term: "HDR",
    full: "High dynamic range",
    definition: "Capturing or showing a wider range between the darkest and brightest parts of an image.",
    whyYouCare: "Bright skies and shadowed faces can both keep detail. HDR video also needs an HDR-capable screen to look as intended.",
  },
  {
    id: "oled",
    term: "OLED",
    full: "Organic light-emitting diode",
    definition: "A display where every pixel makes its own light, so black pixels can switch off completely.",
    whyYouCare: "Deep blacks, high contrast and efficient dark interfaces. All the phones on Basis use OLED panels.",
  },
  {
    id: "log",
    term: "Log video",
    definition: "A flat-looking video profile that preserves highlight and shadow detail for colour grading later.",
    whyYouCare: "Useful if you edit and grade footage; unnecessary extra work if you post clips straight from the phone.",
  },
  {
    id: "esim",
    term: "eSIM",
    definition: "A SIM built into the phone that you download from a carrier instead of inserting a card.",
    whyYouCare: "You can add a travel data plan before landing. Some models are eSIM-only, which matters if you rely on local physical SIMs.",
  },
  {
    id: "ip-rating",
    term: "IP rating",
    full: "Ingress protection rating",
    definition: "A two-digit code from a standard test. The first digit is protection against dust, the second against water: IP68 means dust-tight and survives immersion to a depth and time the maker states.",
    whyYouCare: "It tells you how safe the phone is from rain, spills, pools and beach sand. It is the maker's own lab result for a new phone, and seals can wear with age.",
  },
  {
    id: "nits",
    term: "Nits",
    full: "Candela per square metre",
    definition: "The unit of screen brightness. A peak figure is the brightest the screen gets in a small bright patch for a short moment; a typical-use figure is much lower.",
    whyYouCare: "More nits means you can read the screen in direct sun. Compare peak figures with peak figures only, and remember that makers state them for brief moments, not for a whole afternoon outdoors.",
  },
];

export const glossaryById = Object.fromEntries(glossary.map((g) => [g.id, g]));
