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

export const EU_LABELS: Record<string, EuLabel> = {};
