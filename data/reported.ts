import type { FactorKey } from "../lib/types.ts";

/**
 * Figures Basis has NOT verified. They may only be shown with a "not verified" label and must never reach
 * lib/scoring.ts, the matcher or a comparison verdict (scripts/test-reported.ts enforces both). A figure the
 * manufacturer's own page contradicts does not belong here. "database": copied from a spec database.
 * "test": measured by a review site that is not one of the labs Basis scores from.
 */
export interface ReportedFigure {
  value: string;
  by: string;
  kind: "database" | "test";
  test?: string;
  url: string;
  checked: string;
}

export const reported: Record<string, Partial<Record<FactorKey, ReportedFigure>>> = {
  "honor-magic9-pro-max": {
    "gpu-benchmark": {
      "value": "7865",
      "by": "Tech Advisor",
      "kind": "test",
      "test": "3DMark Wild Life Extreme",
      "url": "https://www.techadvisor.com/article/3303016/honor-magic-9-pro-max-review.html",
      "checked": "2026-12-29"
    },
    "sustained-performance": {
      "value": "67.1%",
      "by": "Tech Advisor",
      "kind": "test",
      "test": "3DMark Wild Life Extreme Stress Test",
      "url": "https://www.techadvisor.com/article/3303016/honor-magic-9-pro-max-review.html",
      "checked": "2026-12-29"
    },
    "cpu-benchmark": {
      "value": "9337",
      "by": "Tech Advisor",
      "kind": "test",
      "test": "Geekbench 6 multi-core",
      "url": "https://www.techadvisor.com/article/3303016/honor-magic-9-pro-max-review.html",
      "checked": "2026-12-29"
    }
  },
  "iphone-duo": {
    "main-sensor-size": {
      "value": "1/1.56\"",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/apple-iphone-duo",
      "checked": "2026-12-27"
    },
    "battery-capacity": {
      "value": "4883 mAh",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/apple-iphone-duo",
      "checked": "2026-12-27"
    },
    "ram": {
      "value": "12 GB",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/apple-iphone-duo",
      "checked": "2026-12-27"
    },
    "cpu-benchmark": {
      "value": "12315",
      "by": "Tech Advisor",
      "kind": "test",
      "test": "Geekbench 6 multi-core",
      "url": "https://www.techadvisor.com/article/3268179/apple-iphone-duo-review.html",
      "checked": "2026-12-27"
    },
    "sustained-performance": {
      "value": "63.3%",
      "by": "Tech Advisor",
      "kind": "test",
      "test": "3DMark Wild Life Extreme Stress Test",
      "url": "https://www.techadvisor.com/article/3268179/apple-iphone-duo-review.html",
      "checked": "2026-12-27"
    }
  },
  "vivo-v80-lite": {
    "main-sensor-size": {
      "value": "1/2.93\"",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/vivo-v80-lite-5g",
      "checked": "2026-12-27"
    },
    "software-support-years": {
      "value": "3 (OS 3, security 5 years)",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/vivo-v80-lite-5g",
      "checked": "2026-12-27"
    },
    "max-4k-framerate": {
      "value": "30 fps",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/vivo-v80-lite-5g",
      "checked": "2026-12-27"
    }
  },
  "poco-x8": {
    "main-sensor-size": {
      "value": "1/2.76\"",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/xiaomi-poco-x8",
      "checked": "2026-12-27"
    },
    "software-support-years": {
      "value": "4 (OS 4, security 6 years)",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/xiaomi-poco-x8",
      "checked": "2026-12-27"
    }
  },
  "redmi-note-17-5g": {
    "main-sensor-size": {
      "value": "1/2.76\"",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/xiaomi-redmi-note-17",
      "checked": "2026-12-27"
    }
  },
  "redmi-note-17-pro-5g": {
    "main-sensor-size": {
      "value": "1/2.76\"",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/xiaomi-redmi-note-17-pro",
      "checked": "2026-12-27"
    }
  },
  "redmi-17-5g": {
    "main-sensor-size": {
      "value": "1/3.06\"",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/xiaomi-redmi-17-5g",
      "checked": "2026-12-27"
    }
  },
  "galaxy-a17-4g": {
    "main-sensor-size": {
      "value": "1/2.76\"",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/samsung-galaxy-a17-4g",
      "checked": "2026-12-27"
    }
  },
  "iphone-17": {
    "main-sensor-size": {
      "value": "1/1.56\"",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/apple-iphone-17",
      "checked": "2026-12-27"
    },
    "battery-capacity": {
      "value": "3692 mAh",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/apple-iphone-17",
      "checked": "2026-12-27"
    },
    "ram": {
      "value": "8 GB",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/apple-iphone-17",
      "checked": "2026-12-27"
    }
  },
  "iphone-air": {
    "main-sensor-size": {
      "value": "1/1.56\"",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/apple-iphone-air",
      "checked": "2026-12-27"
    },
    "battery-capacity": {
      "value": "3149 mAh",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/apple-iphone-air",
      "checked": "2026-12-27"
    },
    "ram": {
      "value": "12 GB",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/apple-iphone-air",
      "checked": "2026-12-27"
    }
  },
  "redmi-15c": {
    "main-sensor-size": {
      "value": "1/2.76\"",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/xiaomi-redmi-15c-5g",
      "checked": "2026-12-27"
    }
  },
  "iphone-16": {
    "main-sensor-size": {
      "value": "1/1.56\"",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/apple-iphone-16",
      "checked": "2026-12-27"
    },
    "battery-capacity": {
      "value": "3561 mAh",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/apple-iphone-16",
      "checked": "2026-12-27"
    },
    "ram": {
      "value": "8 GB",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/apple-iphone-16",
      "checked": "2026-12-27"
    }
  },
  "xiaomi-18-pro": {
    "cooling-design": {
      "value": "vapor-chamber",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/xiaomi-18-pro",
      "checked": "2026-12-27"
    }
  },
  "xiaomi-18-pro-max": {
    "cooling-design": {
      "value": "vapor-chamber",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/xiaomi-18-pro-max",
      "checked": "2026-12-27"
    }
  },
  "vivo-v80": {
    "cooling-design": {
      "value": "vapor-chamber",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/vivo-v80",
      "checked": "2026-12-27"
    },
    "software-support-years": {
      "value": "4 (OS 4, security 6 years)",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/vivo-v80",
      "checked": "2026-12-27"
    }
  },
  "galaxy-s26-fe": {
    "cooling-design": {
      "value": "vapor-chamber",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/samsung-galaxy-s26-fe",
      "checked": "2026-12-27"
    }
  },
  "xiaomi-17t": {
    "cooling-design": {
      "value": "vapor-chamber",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/xiaomi-17t",
      "checked": "2026-12-27"
    }
  },
  "xiaomi-17t-pro": {
    "cooling-design": {
      "value": "vapor-chamber",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/xiaomi-17t-pro",
      "checked": "2026-12-27"
    },
    "software-support-years": {
      "value": "5 (OS 5, security 6 years)",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/xiaomi-17t-pro",
      "checked": "2026-12-27"
    }
  },
  "honor-600": {
    "cooling-design": {
      "value": "vapor-chamber",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/honor-600",
      "checked": "2026-12-27"
    },
    "max-4k-framerate": {
      "value": "60 fps",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/honor-600",
      "checked": "2026-12-27"
    }
  },
  "honor-600-pro": {
    "cooling-design": {
      "value": "vapor-chamber",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/honor-600-pro",
      "checked": "2026-12-27"
    },
    "max-4k-framerate": {
      "value": "60 fps",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/honor-600-pro",
      "checked": "2026-12-27"
    }
  },
  "vivo-x300-fe": {
    "cooling-design": {
      "value": "vapor-chamber",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/vivo-x300-fe",
      "checked": "2026-12-27"
    }
  },
  "galaxy-a37": {
    "cooling-design": {
      "value": "vapor-chamber",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/samsung-galaxy-a37-5g",
      "checked": "2026-12-27"
    }
  },
  "poco-x8-pro": {
    "cooling-design": {
      "value": "vapor-chamber",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/xiaomi-poco-x8-pro",
      "checked": "2026-12-27"
    },
    "software-support-years": {
      "value": "5 (OS 5, security 6 years)",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/xiaomi-poco-x8-pro",
      "checked": "2026-12-27"
    }
  },
  "pixel-10-pro": {
    "cooling-design": {
      "value": "vapor-chamber",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/google-pixel-10-pro",
      "checked": "2026-12-27"
    }
  },
  "pixel-10-pro-xl": {
    "cooling-design": {
      "value": "vapor-chamber",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/google-pixel-10-pro-xl",
      "checked": "2026-12-27"
    }
  },
  "honor-400": {
    "cooling-design": {
      "value": "vapor-chamber",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/honor-400",
      "checked": "2026-12-27"
    },
    "max-4k-framerate": {
      "value": "30 fps",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/honor-400",
      "checked": "2026-12-27"
    }
  },
  "honor-400-pro": {
    "cooling-design": {
      "value": "vapor-chamber",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/honor-400-pro",
      "checked": "2026-12-27"
    },
    "max-4k-framerate": {
      "value": "60 fps",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/honor-400-pro",
      "checked": "2026-12-27"
    }
  },
  "vivo-x500": {
    "telephoto-optical-zoom": {
      "value": "3x",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/vivo-x500",
      "checked": "2026-12-27"
    },
    "software-support-years": {
      "value": "5 (OS 5, security 7 years)",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/vivo-x500",
      "checked": "2026-12-27"
    }
  },
  "vivo-x500-pro": {
    "telephoto-optical-zoom": {
      "value": "3.5x",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/vivo-x500-pro",
      "checked": "2026-12-27"
    },
    "software-support-years": {
      "value": "5 (OS 5, security 7 years)",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/vivo-x500-pro",
      "checked": "2026-12-27"
    }
  },
  "vivo-x500-pro-max": {
    "telephoto-optical-zoom": {
      "value": "3.5x",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/vivo-x500-pro-max",
      "checked": "2026-12-27"
    },
    "software-support-years": {
      "value": "5 (OS 5, security 7 years)",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/vivo-x500-pro-max",
      "checked": "2026-12-27"
    }
  },
  "vivo-x300-ultra": {
    "telephoto-optical-zoom": {
      "value": "3.7x",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/vivo-x300-ultra",
      "checked": "2026-12-27"
    }
  },
  "vivo-x300-pro": {
    "telephoto-optical-zoom": {
      "value": "3.7x",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/vivo-x300-pro",
      "checked": "2026-12-27"
    }
  },
  "nothing-phone-4a": {
    "ultrawide-resolution": {
      "value": "8 MP",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/nothing-phone-4a",
      "checked": "2026-12-30"
    }
  },
  "nothing-phone-4a-pro": {
    "ultrawide-resolution": {
      "value": "8 MP",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/nothing-phone-4a-pro",
      "checked": "2026-12-27"
    },
    "wireless-charging": {
      "value": "none",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/nothing-phone-4a-pro",
      "checked": "2026-12-27"
    }
  },
  "pixel-10a": {
    "wired-charging": {
      "value": "30 W",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/google-pixel-10a",
      "checked": "2026-12-27"
    }
  },
  "tecno-pova-8-5g": {
    "wireless-charging": {
      "value": "none",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/tecno-pova-8-5g",
      "checked": "2026-12-27"
    }
  },
  "tecno-spark-50": {
    "wireless-charging": {
      "value": "none",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/tecno-spark-50-5g",
      "checked": "2026-12-27"
    }
  },
  "tecno-spark-50-5g": {
    "wireless-charging": {
      "value": "none",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/tecno-spark-50-5g",
      "checked": "2026-12-27"
    }
  },
  "tecno-camon-50-ultra": {
    "wireless-charging": {
      "value": "none",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/tecno-camon-50-ultra",
      "checked": "2026-12-27"
    },
    "max-4k-framerate": {
      "value": "30 fps",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/tecno-camon-50-ultra",
      "checked": "2026-12-27"
    }
  },
  "tecno-camon-50-pro": {
    "wireless-charging": {
      "value": "none",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/tecno-camon-50-pro-5g",
      "checked": "2026-12-27"
    }
  },
  "moto-g-2026": {
    "wireless-charging": {
      "value": "none",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/motorola-moto-g-2026",
      "checked": "2026-12-27"
    },
    "software-support-years": {
      "value": "2 (OS 2, security 2 years)",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/motorola-moto-g-2026",
      "checked": "2026-12-27"
    }
  },
  "tecno-pova-slim-5g": {
    "wireless-charging": {
      "value": "none",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/tecno-pova-slim-5g",
      "checked": "2026-12-27"
    }
  },
  "galaxy-a07": {
    "wireless-charging": {
      "value": "none",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/samsung-galaxy-a07-5g",
      "checked": "2026-12-27"
    }
  },
  "infinix-hot-60-pro-plus": {
    "wireless-charging": {
      "value": "none",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/infinix-hot-60-pro-plus",
      "checked": "2026-12-27"
    }
  },
  "infinix-smart-10": {
    "wireless-charging": {
      "value": "none",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/infinix-smart-10",
      "checked": "2026-12-27"
    }
  },
  "galaxy-s25-edge": {
    "wireless-charging": {
      "value": "15 W",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/samsung-galaxy-s25-edge",
      "checked": "2026-12-27"
    },
    "software-support-years": {
      "value": "7 (OS 7, security 7 years)",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/samsung-galaxy-s25-edge",
      "checked": "2026-12-27"
    }
  },
  "galaxy-s25": {
    "wireless-charging": {
      "value": "15 W",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/samsung-galaxy-s25",
      "checked": "2026-12-27"
    }
  },
  "galaxy-s25-ultra": {
    "wireless-charging": {
      "value": "25 W",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/samsung-galaxy-s25-ultra",
      "checked": "2026-12-27"
    }
  },
  "oppo-find-x10": {
    "software-support-years": {
      "value": "5 (OS 5, security 6 years)",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/oppo-find-x10",
      "checked": "2026-12-27"
    }
  },
  "oppo-find-x10-pro-max": {
    "software-support-years": {
      "value": "5 (OS 5, security 6 years)",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/oppo-find-x10-pro-max",
      "checked": "2026-12-27"
    }
  },
  "vivo-v70-fe": {
    "max-4k-framerate": {
      "value": "30 fps",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/vivo-v70-fe",
      "checked": "2026-12-27"
    }
  },
  "infinix-note-60-pro": {
    "software-support-years": {
      "value": "3 (OS 3, security 5 years)",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/infinix-note-60-pro",
      "checked": "2026-12-27"
    }
  },
  "realme-16-pro": {
    "software-support-years": {
      "value": "5 (OS 5, security 6 years)",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/realme-16-pro",
      "checked": "2026-12-27"
    }
  },
  "xiaomi-17-ultra": {
    "software-support-years": {
      "value": "6 (OS 6, security 6 years)",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/xiaomi-17-ultra",
      "checked": "2026-12-27"
    }
  },
  "redmi-note-15-pro-5g": {
    "software-support-years": {
      "value": "4 (OS 4, security 6 years)",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/xiaomi-redmi-note-15-pro-5g",
      "checked": "2026-12-27"
    }
  },
  "oneplus-15": {
    "software-support-years": {
      "value": "4 (OS 4, security 6 years)",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/oneplus-15",
      "checked": "2026-12-27"
    },
    "sustained-performance": {
      "value": "63.7%",
      "by": "Bandicoot Lab",
      "kind": "test",
      "test": "3DMark Wild Life Extreme Stress Test",
      "url": "https://bandicootlab.com/phone/oneplus-15",
      "checked": "2026-12-27"
    }
  },
  "honor-x9e-pro": {
    "gpu-benchmark": {
      "value": "1232",
      "by": "UL Benchmarks (median of user results)",
      "kind": "test",
      "test": "3DMark Wild Life Extreme",
      "url": "https://benchmarks.ul.com/hardware/phone/Honor+X9e+Pro+review",
      "checked": "2026-12-29"
    },
    "cpu-benchmark": {
      "value": "3309",
      "by": "tbreak",
      "kind": "test",
      "test": "Geekbench 6 multi-core",
      "url": "https://tbreak.com/honor-x9e-pro-review/",
      "checked": "2026-12-29"
    }
  },
  "honor-x9c": {
    "software-support-years": {
      "value": "2 (OS 2, security 3 years)",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/honor-x9c",
      "checked": "2026-12-27"
    },
    "max-4k-framerate": {
      "value": "30 fps",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/honor-x9c",
      "checked": "2026-12-27"
    },
    "gpu-benchmark": {
      "value": "612",
      "by": "Hitech Century",
      "kind": "test",
      "test": "3DMark Wild Life Extreme",
      "url": "https://hitechcentury.com/honor-x9c-review-malaysia/",
      "checked": "2026-12-27"
    },
    "cpu-benchmark": {
      "value": "2770",
      "by": "Hitech Century",
      "kind": "test",
      "test": "Geekbench 6 multi-core",
      "url": "https://hitechcentury.com/honor-x9c-review-malaysia/",
      "checked": "2026-12-27"
    }
  },
  "oneplus-13": {
    "software-support-years": {
      "value": "4 (OS 4, security 6 years)",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/oneplus-13",
      "checked": "2026-12-27"
    }
  },
  "tecno-pova-8-pro-5g": {
    "max-4k-framerate": {
      "value": "30 fps",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/tecno-pova-8-pro-5g",
      "checked": "2026-12-27"
    }
  },
  "iphone-18-pro": {
    "battery-capacity": {
      "value": "4288 mAh",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/apple-iphone-18-pro",
      "checked": "2026-12-27"
    },
    "ram": {
      "value": "12 GB",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/apple-iphone-18-pro",
      "checked": "2026-12-27"
    }
  },
  "iphone-18-pro-max": {
    "battery-capacity": {
      "value": "5567 mAh",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/apple-iphone-18-pro-max",
      "checked": "2026-12-27"
    },
    "ram": {
      "value": "12 GB",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/apple-iphone-18-pro-max",
      "checked": "2026-12-27"
    }
  },
  "iphone-17e": {
    "battery-capacity": {
      "value": "4005 mAh",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/apple-iphone-17e",
      "checked": "2026-12-27"
    },
    "ram": {
      "value": "8 GB",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/apple-iphone-17e",
      "checked": "2026-12-27"
    }
  },
  "iphone-17-pro": {
    "battery-capacity": {
      "value": "4252 mAh",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/apple-iphone-17-pro",
      "checked": "2026-12-27"
    },
    "ram": {
      "value": "12 GB",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/apple-iphone-17-pro",
      "checked": "2026-12-27"
    }
  },
  "iphone-17-pro-max": {
    "battery-capacity": {
      "value": "5088 mAh",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/apple-iphone-17-pro-max",
      "checked": "2026-12-27"
    },
    "ram": {
      "value": "12 GB",
      "by": "NanoReview",
      "kind": "database",
      "url": "https://nanoreview.net/en/phone/apple-iphone-17-pro-max",
      "checked": "2026-12-27"
    }
  },
  "pixel-11-pro-fold": {
    "gpu-benchmark": {
      "value": "3252",
      "by": "Tech Advisor",
      "kind": "test",
      "test": "3DMark Wild Life Extreme",
      "url": "https://www.techadvisor.com/article/3214796/google-pixel-11-pro-fold-review.html",
      "checked": "2026-12-27"
    }
  },
  "galaxy-z-fold7": {
    "sustained-performance": {
      "value": "64.3%",
      "by": "SlashGear",
      "kind": "test",
      "test": "3DMark Wild Life Extreme Stress Test",
      "url": "https://www.slashgear.com/1927653/samsung-galaxy-z-fold-7-review-foldable-smartphone-features-price-release",
      "checked": "2026-12-27"
    }
  },
  "oppo-reno14": {
    "cpu-benchmark": {
      "value": "3948",
      "by": "Technobaboy",
      "kind": "test",
      "test": "Geekbench 6 multi-core",
      "url": "https://www.technobaboy.com/2025/09/16/oppo-reno14-5g-review-tough-build-4k-underwater-videos-big-battery/",
      "checked": "2026-12-27"
    }
  },
  "oppo-reno14-pro": {
    "gpu-benchmark": {
      "value": "4004",
      "by": "Beebom",
      "kind": "test",
      "test": "3DMark Wild Life Extreme",
      "url": "https://gadgets.beebom.com/guides/mediatek-dimensity-8450-benchmark-specs",
      "checked": "2026-12-27"
    },
    "sustained-performance": {
      "value": "71.3%",
      "by": "Beebom",
      "kind": "test",
      "test": "3DMark Wild Life Extreme Stress Test",
      "url": "https://gadgets.beebom.com/guides/mediatek-dimensity-8450-benchmark-specs",
      "checked": "2026-12-27"
    },
    "cpu-benchmark": {
      "value": "6268",
      "by": "Beebom",
      "kind": "test",
      "test": "Geekbench 6 multi-core",
      "url": "https://gadgets.beebom.com/guides/mediatek-dimensity-8450-benchmark-specs",
      "checked": "2026-12-27"
    }
  }
};
