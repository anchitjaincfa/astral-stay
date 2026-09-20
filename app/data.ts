export type EvidenceKind = "measured" | "modeled" | "forecast";

export type Stay = {
  slug: string;
  name: string;
  place: string;
  region: string;
  score: number;
  className: string;
  sky: number;
  quiet: number;
  wild: number;
  stewardship: number;
  price: string;
  coordinates: string;
  elevation: string;
  description: string;
  measurements: { label: string; value: string; kind: EvidenceKind }[];
};

// Score = sky × 40% + quiet × 30% + wild access × 20% + stewardship × 10%.
export const stays: Stay[] = [
  {
    slug: "juniper-cabin",
    name: "Juniper Cabin",
    place: "Basin & Range",
    region: "Nevada, USA",
    score: 91,
    className: "desert",
    sky: 96,
    quiet: 94,
    wild: 82,
    stewardship: 80,
    price: "$218",
    coordinates: "38.45° N · 117.16° W",
    elevation: "6,140 ft",
    description: "A cedar-lined field cabin at the edge of a dark-sky basin, with a west-facing deck and no visible road lights.",
    measurements: [
      { label: "Median sky darkness", value: "21.72 mag/arcsec²", kind: "measured" },
      { label: "Clear-night probability", value: "78%", kind: "modeled" },
      { label: "Night sound floor", value: "24 dBA", kind: "measured" },
    ],
  },
  {
    slug: "alder-lookout",
    name: "Alder Lookout",
    place: "North Cascades",
    region: "Washington, USA",
    score: 86,
    className: "forest",
    sky: 83,
    quiet: 91,
    wild: 93,
    stewardship: 70,
    price: "$284",
    coordinates: "48.62° N · 121.08° W",
    elevation: "3,880 ft",
    description: "A compact timber lookout above the alder line, built for rain watching, long walks, and quiet mornings.",
    measurements: [
      { label: "Canopy separation", value: "68°", kind: "modeled" },
      { label: "Night sound floor", value: "27 dBA", kind: "measured" },
      { label: "Trail access", value: "0.7 mi", kind: "measured" },
    ],
  },
  {
    slug: "red-earth-casita",
    name: "Red Earth Casita",
    place: "High Desert",
    region: "New Mexico, USA",
    score: 89,
    className: "mesa",
    sky: 94,
    quiet: 87,
    wild: 85,
    stewardship: 84,
    price: "$196",
    coordinates: "35.89° N · 106.31° W",
    elevation: "7,020 ft",
    description: "An earthen casita tucked below a basalt mesa, with a roof terrace calibrated to the winter Milky Way.",
    measurements: [
      { label: "Median sky darkness", value: "21.55 mag/arcsec²", kind: "measured" },
      { label: "Horizon openness", value: "81%", kind: "modeled" },
      { label: "Artificial glow", value: "very low", kind: "modeled" },
    ],
  },
];

export const tonight = {
  cloud: "12%",
  moon: "18% waning",
  visibility: "Excellent",
  window: "10:40 pm – 3:20 am",
};
