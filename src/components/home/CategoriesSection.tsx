import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import SectionEyebrow from "@/components/ui/SectionEyebrow";
import { buildWaLink } from "@/data/products";

import curtainsImg from "@/assets/category-curtains.jpg";
import bedsheetsImg from "@/assets/category-bedsheets.jpg";
import quiltsImg from "@/assets/category-quilts.jpg";
import blanketsImg from "@/assets/category-blankets.jpg";
import sofacoversImg from "@/assets/category-sofacovers.jpg";
import cushionsImg from "@/assets/category-cushions.jpg";

const categories = [
  {
    name: "Curtains",
    description: "Elegant drapes for every room",
    image: curtainsImg,
    items: "50+ designs",
  },
  {
    name: "Bedsheets",
    description: "Premium cotton comfort",
    image: bedsheetsImg,
    items: "100+ designs",
  },
  {
    name: "Quilts",
    description: "Traditional razai warmth",
    image: quiltsImg,
    items: "40+ designs",
  },
  {
    name: "Blankets",
    description: "Soft & cozy throws",
    image: blanketsImg,
    items: "30+ designs",
  },
  {
    name: "Sofa Covers",
    description: "Transform your living space",
    image: sofacoversImg,
    items: "25+ designs",
  },
  {
    name: "Cushion Covers",
    description: "Colorful accent pieces",
    image: cushionsImg,
    items: "80+ designs",
  },
];

const CategoriesSection = () => {
  return (
    <section id="collections" className="py-20 bg-background">
      <div className="container">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <SectionEyebrow>Our Collections</SectionEyebrow>
          <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl font-semibold text-foreground mt-3 mb-4">
            Shop by <span className="font-display-italic text-primary">category</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Explore our handpicked collection of premium handloom textiles, 
            each crafted with care to bring warmth and beauty to your home.
          </p>
        </motion.div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((category, index) => (
            <motion.a
              key={category.name}
              href={buildWaLink(category.name)}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="group relative overflow-hidden rounded-xl aspect-[4/5] cursor-pointer"
            >
              {/* Image */}
              <img
                src={category.image}
                alt={category.name}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />

              {/* Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-foreground/90 via-foreground/20 to-transparent" />

              {/* Content */}
              <div className="absolute inset-0 p-6 flex flex-col justify-end">
                <span className="text-accent text-sm font-medium mb-1">
                  {category.items}
                </span>
                <h3 className="font-serif text-2xl font-bold text-background mb-1">
                  {category.name}
                </h3>
                <p className="text-background/80 text-sm mb-4">
                  {category.description}
                </p>
                <div className="flex items-center gap-2 text-background group-hover:text-accent transition-colors">
                  <span className="text-sm font-medium">Explore Collection</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CategoriesSection;