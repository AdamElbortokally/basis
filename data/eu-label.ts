// The EU energy label for smartphones (Regulation (EU) 2023/1669, in force since 20 June 2025), per phone.
//
// DISPLAY ONLY, never scored: every figure is the manufacturer's own declaration in the EU's EPREL database, not a
// Basis or independent measurement, and the page says so. An entry goes in only after the phone's EPREL record was
// opened (https://eprel.ec.europa.eu/screen/product/smartphonestablets20231669/<registration number>) and its model
// identifier matched this exact phone; copy the figures as the record shows them and leave out any it doesn't show.
// EU models can differ from those sold in Egypt or Saudi Arabia; `model` names the registered EU model.
// lib/eu-label.ts (checkEuLabel) enforces the shape; scripts/validate.ts runs it.
export const EU_CLASSES = ["A", "B", "C", "D", "E", "F", "G"] as const;
export type EuClass = (typeof EU_CLASSES)[number];

export interface EuLabel {
  /** The EPREL public record that was opened. */
  url: string;
  checked: string;
  /** Model identifier as registered in EPREL, e.g. "SM-S948B/DS". */
  model: string;
  /** Energy efficiency class, A (best) to G. */
  energyClass?: EuClass;
  /** Battery endurance per full charge, in minutes (the label shows hours and minutes). */
  enduranceMinutes?: number;
  /** Full charge cycles until capacity falls to 80%. */
  cycles?: number;
  /** Repeated free-fall reliability class, as the record shows it. */
  dropClass?: EuClass;
  /** Repairability class, A (best) to E. */
  repairClass?: EuClass;
  /** Ingress protection as declared, e.g. "IP68". */
  ip?: string;
  /** Minimum guaranteed years of OS / security updates from the end of placement on the EU market, as declared. */
  updatesYears?: number;
  /** Battery replaceable by the user, as declared. */
  userReplaceableBattery?: boolean;
}

// Apple model numbers (A3520 = iPhone 17 etc., "other countries and regions") are from https://support.apple.com/en-us/108044.
export const EU_LABELS: Record<string, EuLabel> = {
  "galaxy-s26-ultra": {
    url: "https://eprel.ec.europa.eu/screen/product/smartphonestablets20231669/2488593",
    checked: "2026-12-15",
    model: "SM-S948B/DS",
    energyClass: "A",
    enduranceMinutes: 3300,
    cycles: 1200,
    dropClass: "A",
    repairClass: "C",
    ip: "IP68",
    updatesYears: 5,
    userReplaceableBattery: false,
  },
  "galaxy-s26": {
    url: "https://eprel.ec.europa.eu/screen/product/smartphonestablets20231669/2523577",
    checked: "2026-12-15",
    model: "SM-S942B/DS",
    energyClass: "A",
    enduranceMinutes: 3060,
    cycles: 1200,
    dropClass: "A",
    repairClass: "C",
    ip: "IP68",
    updatesYears: 5,
    userReplaceableBattery: false,
  },
  "galaxy-s26-plus": {
    url: "https://eprel.ec.europa.eu/screen/product/smartphonestablets20231669/2532406",
    checked: "2026-12-15",
    model: "SM-S947B/DS",
    energyClass: "A",
    enduranceMinutes: 3300,
    cycles: 1200,
    dropClass: "A",
    repairClass: "C",
    ip: "IP68",
    updatesYears: 5,
    userReplaceableBattery: false,
  },
  "galaxy-s26-fe": {
    url: "https://eprel.ec.europa.eu/screen/product/smartphonestablets20231669/2707876",
    checked: "2026-12-15",
    model: "SM-S741B/DS",
    energyClass: "A",
    enduranceMinutes: 3000,
    cycles: 1200,
    dropClass: "A",
    repairClass: "C",
    ip: "IP68",
    updatesYears: 5,
    userReplaceableBattery: false,
  },
  "galaxy-a57": {
    url: "https://eprel.ec.europa.eu/screen/product/smartphonestablets20231669/2526633",
    checked: "2026-12-15",
    model: "SM-A576B/DS",
    energyClass: "A",
    enduranceMinutes: 3120,
    cycles: 1200,
    dropClass: "A",
    repairClass: "C",
    ip: "IP68",
    updatesYears: 5,
    userReplaceableBattery: false,
  },
  "galaxy-a37": {
    url: "https://eprel.ec.europa.eu/screen/product/smartphonestablets20231669/2533371",
    checked: "2026-12-15",
    model: "SM-A376B/DS",
    energyClass: "A",
    enduranceMinutes: 3180,
    cycles: 1200,
    dropClass: "B",
    repairClass: "C",
    ip: "IP68",
    updatesYears: 5,
    userReplaceableBattery: false,
  },
  "galaxy-a27": {
    url: "https://eprel.ec.europa.eu/screen/product/smartphonestablets20231669/2680724",
    checked: "2026-12-15",
    model: "SM-A276B/DS",
    energyClass: "A",
    enduranceMinutes: 3070,
    cycles: 1200,
    dropClass: "B",
    repairClass: "C",
    ip: "IP64",
    updatesYears: 5,
    userReplaceableBattery: true,
  },
  "galaxy-z-flip8": {
    url: "https://eprel.ec.europa.eu/screen/product/smartphonestablets20231669/2610204",
    checked: "2026-12-15",
    model: "SM-F776B",
    energyClass: "A",
    enduranceMinutes: 2650,
    cycles: 1200,
    dropClass: "A",
    repairClass: "C",
    ip: "IP48",
    updatesYears: 5,
    userReplaceableBattery: true,
  },
  "galaxy-s25-ultra": {
    url: "https://eprel.ec.europa.eu/screen/product/smartphonestablets20231669/2339789",
    checked: "2026-12-15",
    model: "SM-S938B/DS",
    energyClass: "B",
    enduranceMinutes: 2694,
    cycles: 2000,
    dropClass: "A",
    repairClass: "C",
    ip: "IP68",
    updatesYears: 5,
    userReplaceableBattery: false,
  },
  "iphone-17": {
    url: "https://eprel.ec.europa.eu/screen/product/smartphonestablets20231669/2402623",
    checked: "2026-12-15",
    model: "A3520",
    energyClass: "A",
    enduranceMinutes: 2460,
    cycles: 1000,
    dropClass: "B",
    repairClass: "C",
    ip: "IP68",
    updatesYears: 5,
    userReplaceableBattery: false,
  },
  "iphone-17-pro": {
    url: "https://eprel.ec.europa.eu/screen/product/smartphonestablets20231669/2402615",
    checked: "2026-12-15",
    model: "A3523",
    energyClass: "A",
    enduranceMinutes: 2820,
    cycles: 1000,
    dropClass: "B",
    repairClass: "C",
    ip: "IP68",
    updatesYears: 5,
    userReplaceableBattery: false,
  },
  "iphone-17-pro-max": {
    url: "https://eprel.ec.europa.eu/screen/product/smartphonestablets20231669/2402618",
    checked: "2026-12-15",
    model: "A3526",
    energyClass: "A",
    enduranceMinutes: 3180,
    cycles: 1000,
    dropClass: "B",
    repairClass: "C",
    ip: "IP68",
    updatesYears: 5,
    userReplaceableBattery: false,
  },
  "iphone-17e": {
    url: "https://eprel.ec.europa.eu/screen/product/smartphonestablets20231669/2556297",
    checked: "2026-12-15",
    model: "A3634",
    energyClass: "A",
    enduranceMinutes: 2700,
    cycles: 1000,
    dropClass: "B",
    repairClass: "C",
    ip: "IP68",
    updatesYears: 5,
    userReplaceableBattery: false,
  },
  "iphone-18-pro": {
    url: "https://eprel.ec.europa.eu/screen/product/smartphonestablets20231669/2774822",
    checked: "2026-12-15",
    model: "A3714",
    energyClass: "A",
    enduranceMinutes: 3120,
    cycles: 1000,
    dropClass: "B",
    repairClass: "C",
    ip: "IP68",
    updatesYears: 5,
    userReplaceableBattery: false,
  },
  "iphone-18-pro-max": {
    url: "https://eprel.ec.europa.eu/screen/product/smartphonestablets20231669/2774823",
    checked: "2026-12-15",
    model: "A3717",
    energyClass: "A",
    enduranceMinutes: 3720,
    cycles: 1000,
    dropClass: "B",
    repairClass: "C",
    ip: "IP68",
    updatesYears: 5,
    userReplaceableBattery: false,
  },
  "iphone-duo": {
    url: "https://eprel.ec.europa.eu/screen/product/smartphonestablets20231669/2774825",
    checked: "2026-12-15",
    model: "A3720",
    energyClass: "A",
    enduranceMinutes: 3090,
    cycles: 1000,
    dropClass: "B",
    repairClass: "C",
    ip: "IP68",
    updatesYears: 5,
    userReplaceableBattery: false,
  },
};
