import { motion } from "framer-motion";
import { MessageCircle } from "lucide-react";
import { Product, buildWaLink } from "@/data/products";

const ProductCard = ({ product, index = 0 }: { product: Product; index?: number }) => {
  return (
    <motion.a
      href={buildWaLink(product.name)}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.06 }}
      className="group block bg-card rounded-xl overflow-hidden shadow-card hover:shadow-medium transition-all"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-secondary">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        {product.tag && (
          <span className="absolute top-3 left-3 bg-accent text-accent-foreground text-[10px] tracking-[0.2em] uppercase px-3 py-1 rounded-full font-medium">
            {product.tag}
          </span>
        )}
        <div className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300 bg-primary text-primary-foreground px-4 py-3 flex items-center justify-center gap-2 text-sm font-medium">
          <MessageCircle className="w-4 h-4" />
          Enquire on WhatsApp
        </div>
      </div>
      <div className="p-5">
        <div className="text-xs uppercase tracking-[0.2em] text-accent mb-2">{product.category}</div>
        <h3 className="font-serif text-lg text-foreground leading-snug mb-1">{product.name}</h3>
        <p className="text-sm text-muted-foreground">{product.material}</p>
      </div>
    </motion.a>
  );
};

export default ProductCard;