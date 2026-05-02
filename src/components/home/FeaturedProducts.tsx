import { motion } from "framer-motion";
import SectionEyebrow from "@/components/ui/SectionEyebrow";
import ProductCard from "./ProductCard";
import { featuredProducts } from "@/data/products";

const FeaturedProducts = () => {
  return (
    <section className="relative py-24 bg-[hsl(var(--maroon-dark))]">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <SectionEyebrow>Featured Products</SectionEyebrow>
          <h2 className="font-serif text-3xl md:text-5xl font-semibold text-primary-foreground mt-3 mb-4">
            This Season&rsquo;s <span className="font-display-italic text-accent">favourites</span>
          </h2>
          <p className="text-primary-foreground/75 max-w-xl mx-auto">
            Hand-picked pieces from our atelier in Uttam Nagar — each one woven, finished and inspected by our family team.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredProducts.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturedProducts;