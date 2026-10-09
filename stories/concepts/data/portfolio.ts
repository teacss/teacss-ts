export const categories = [
  { id: "office", label: "Office", color: "bg-color:office-900" },
  { id: "retail", label: "Retail", color: "bg-color:retail-900" },
  { id: "residential", label: "Residential", color: "bg-color:residential-900" },
  { id: "industrial", label: "Industrial", color: "bg-color:industrial-900" },
  { id: "other", label: "Other", color: "bg-color:other-900" },
] as const;

export type Category = (typeof categories)[number]["id"];
export const occupancyScale = ["bg-color:occupancy-300", "bg-color:occupancy-500", "bg-color:occupancy-700", "bg-color:occupancy-800", "bg-color:occupancy-900"];
export const directionScale = ["bg-color:down-900", "bg-color:down-500", "bg-color:neutral-150", "bg-color:up-500", "bg-color:up-900"];
export const directionText = { up: "text-color:up-900", down: "text-color:down-900" } as const;
export const statusColors = {
  leased: "bg-color:neutral-200 text-color:neutral-950",
  vacant: "bg-color:neutral-200 text-color:neutral-950",
  renewal: "bg-color:warning-200 text-color:warning-950",
  review: "bg-color:general-200 text-color:general-950",
} as const;

interface Asset {
  asset: string;
  city: string;
  area: number;
  yield: string;
  category: Category;
  occupancy: number;
  status: keyof typeof statusColors;
  label: string;
  lang?: string;
}

export const assets: readonly Asset[] = [
  { asset: "Harbour Point", city: "Shenzhen", area: 18400, yield: "5.2%", category: "retail", occupancy: 98, status: "leased", label: "Leased" },
  { asset: "North Gate Park", city: "Suzhou", area: 9850, yield: "4.1%", category: "residential", occupancy: 86, status: "renewal", label: "Renewal due" },
  { asset: "Riverside Tower", city: "Hangzhou", area: 26300, yield: "6.0%", category: "office", occupancy: 92, status: "review", label: "Under review" },
  { asset: "East Logistics", city: "Ningbo", area: 41700, yield: "3.4%", category: "industrial", occupancy: 0, status: "vacant", label: "Vacant" },
  { asset: "滨江中心", city: "杭州", area: 32600, yield: "5.8%", category: "other", occupancy: 95, status: "leased", label: "已出租", lang: "zh-CN" },
];

export const categoryTotals = categories.map((category) => ({ ...category, area: assets.filter((asset) => asset.category === category.id).reduce((total, asset) => total + asset.area, 0) }));
export const totalArea = assets.reduce((total, asset) => total + asset.area, 0);
export const occupancy = assets.reduce((total, asset) => total + asset.area * asset.occupancy, 0) / totalArea;
