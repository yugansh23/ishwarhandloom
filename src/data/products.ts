import curtain from "@/assets/product-curtain-1.jpg";
import bedsheet from "@/assets/product-bedsheet-1.jpg";
import quilt from "@/assets/product-quilt-1.jpg";
import blanket from "@/assets/product-blanket-1.jpg";
import sofacover from "@/assets/product-sofacover-1.jpg";
import cushion from "@/assets/product-cushion-1.jpg";

export type Product = {
  id: string;
  name: string;
  category: string;
  material: string;
  image: string;
  tag?: string;
};

export const featuredProducts: Product[] = [
  { id: "p1", name: "Cream & Maroon Border Curtain", category: "Curtains", material: "Handwoven Cotton", image: curtain, tag: "Bestseller" },
  { id: "p2", name: "Indigo Jaipuri Block-Print Bedsheet", category: "Bedsheets", material: "Pure Cotton", image: bedsheet, tag: "New" },
  { id: "p3", name: "Mustard Floral Razai Quilt", category: "Quilts", material: "Cotton-Filled", image: quilt },
  { id: "p4", name: "Terracotta Stripe Wool Blanket", category: "Blankets", material: "Pure Wool", image: blanket, tag: "Winter Pick" },
  { id: "p5", name: "Maroon Zari-Border Sofa Cover", category: "Sofa Covers", material: "Cotton + Zari", image: sofacover },
  { id: "p6", name: "Heritage Cushion Cover Set of 3", category: "Cushion Covers", material: "Embroidered Cotton", image: cushion, tag: "Set of 3" },
];

export const waPhone = "919013282866";
export const buildWaLink = (productName?: string) => {
  const text = productName
    ? `Hi! I'm interested in: ${productName}. Could you share more details and price?`
    : `Hi! I'd like to know more about your handloom collection.`;
  return `https://wa.me/${waPhone}?text=${encodeURIComponent(text)}`;
};