/**
 * Cities Meridian serves, with each city's main branch. IFSC codes match the branch locator
 * (packages/content: DEMO0 + 001000 + city index × 10).
 */
export const CITIES = [
  ["Mumbai", "Maharashtra", 1], ["Pune", "Maharashtra", 1], ["Delhi", "Delhi", 1], ["Bengaluru", "Karnataka", 1],
  ["Chennai", "Tamil Nadu", 1], ["Hyderabad", "Telangana", 1], ["Kolkata", "West Bengal", 1], ["Ahmedabad", "Gujarat", 1],
  ["Jaipur", "Rajasthan", 2], ["Lucknow", "Uttar Pradesh", 2], ["Kochi", "Kerala", 2], ["Indore", "Madhya Pradesh", 2],
] as const;

export type CityName = (typeof CITIES)[number][0];
export const CITY_NAMES = CITIES.map((c) => c[0]) as unknown as [CityName, ...CityName[]];

export function cityInfo(name: CityName) {
  const index = CITIES.findIndex((c) => c[0] === name);
  const [city, state, tier] = CITIES[index]!;
  return { city, state, tier, ifsc: `DEMO0${String(1000 + index * 10).padStart(6, "0")}` };
}
