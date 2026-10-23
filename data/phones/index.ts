// Registry of phones. Adding a phone = add its data file and one import here.
import type { PhoneData } from "../../lib/types.ts";
import iphone17Pro from "./iphone-17-pro.ts";
import iphone17ProMax from "./iphone-17-pro-max.ts";
import galaxyS26 from "./galaxy-s26.ts";
import galaxyS26Ultra from "./galaxy-s26-ultra.ts";
import oneplus15 from "./oneplus-15.ts";
import pixel10Pro from "./pixel-10-pro.ts";
import pixel10ProXl from "./pixel-10-pro-xl.ts";
import xiaomi17Ultra from "./xiaomi-17-ultra.ts";

export const phones: PhoneData[] = [iphone17Pro, iphone17ProMax, galaxyS26Ultra, galaxyS26, pixel10Pro, pixel10ProXl, oneplus15, xiaomi17Ultra];
