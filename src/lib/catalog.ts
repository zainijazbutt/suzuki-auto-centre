export const shop = {
  name: "Suzuki Auto Centre",
  address: "Near Bijli Ghar, Sabzazar, Multan Road, Lahore",
  whatsapp: process.env.NEXT_PUBLIC_SHOP_WHATSAPP?.trim() || "923238049787",
};

export const makes = ["Suzuki", "Toyota", "Honda", "Kia", "Hyundai", "MG"];
export const categories = [
  { name: "Brake Pads", icon: "sample-brake-pads" },
  { name: "Brake Discs", icon: "category-brake-discs" },
  { name: "Bearings", icon: "category-bearings" },
  { name: "Spark Plugs", icon: "category-spark-plugs" },
  { name: "Engine Oils", icon: "category-engine-oil" },
];
export const models: Record<string, string[]> = {
  Suzuki: ["Alto 660cc", "Wagon R", "Cultus", "Swift", "Mehran"],
  Honda: ["Civic Reborn", "Civic Rebirth", "City"],
  Toyota: ["Corolla", "Yaris"],
  Kia: ["Sportage"],
  Hyundai: ["Tucson"],
  MG: ["HS"],
};
export const products = [
  ...categories.slice(2).map(({ name, icon }) => ({
    slug: icon.slice(9),
    name: name === "Bearings" ? "Wheel Bearings" : name,
    icon,
    manufacturer: "",
    make: name === "Spark Plugs" ? "Suzuki" : "",
    model: "",
    category: name,
  })),
  {
    slug: "wagon-r-acer-brake-pads",
    name: "Wagon R Brake Pads",
    manufacturer: "Acer Premium Ceramic",
    make: "Suzuki",
    model: "Wagon R",
    category: "Brake Pads",
    icon: "sample-brake-pads",
  },
  {
    slug: "wagon-r-mk-brake-pads",
    name: "Wagon R Brake Pads",
    manufacturer: "MK Kashiyama",
    make: "Suzuki",
    model: "Wagon R",
    category: "Brake Pads",
    icon: "sample-brake-pads",
  },
  {
    slug: "wagon-r-sml-brake-pads",
    name: "Wagon R Brake Pads",
    manufacturer: "SML",
    make: "Suzuki",
    model: "Wagon R",
    category: "Brake Pads",
    icon: "sample-brake-pads",
  },
  {
    slug: "alto-660-brake-discs",
    name: "Alto 660cc Brake Discs",
    manufacturer: "",
    make: "Suzuki",
    model: "Alto 660cc",
    category: "Brake Discs",
    icon: "category-brake-discs",
  },
  {
    slug: "civic-reborn-brake-discs",
    name: "Civic Reborn Brake Discs",
    manufacturer: "",
    make: "Honda",
    model: "Civic Reborn",
    category: "Brake Discs",
    icon: "category-brake-discs",
  },
  {
    slug: "civic-rebirth-brake-discs",
    name: "Civic Rebirth Brake Discs",
    manufacturer: "",
    make: "Honda",
    model: "Civic Rebirth",
    category: "Brake Discs",
    icon: "category-brake-discs",
  },
];
export type Product = (typeof products)[number];

export function catalogUrl(filters: Record<string, string>) {
  const query = new URLSearchParams(
    Object.entries(filters).filter(([, value]) => value),
  );
  return query.size ? "/shop?" + query : "/shop";
}
