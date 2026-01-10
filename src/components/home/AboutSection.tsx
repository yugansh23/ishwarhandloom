import { motion } from "framer-motion";
import { CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import quiltsImg from "@/assets/category-quilts.jpg";

const highlights = [
  "25+ Years of family legacy in handloom textiles",
  "Direct from weavers - no middlemen",
  "Traditional techniques passed through generations",
  "Eco-friendly and sustainable practices",
  "Custom orders and bulk pricing available",
];

const AboutSection = () => {
  return (
    <section id="about" className="py-20 bg-background">
      <div className="container">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Image */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative"
          >
            <div className="aspect-[4/5] rounded-2xl overflow-hidden">
              <img
                src={quiltsImg}
                alt="Traditional Indian Handloom"
                className="w-full h-full object-cover"
              />
            </div>
            {/* Floating Card */}
            <div className="absolute -bottom-6 -right-6 bg-primary text-primary-foreground p-6 rounded-xl shadow-medium max-w-[200px]">
              <div className="font-serif text-4xl font-bold">25+</div>
              <div className="text-primary-foreground/80 text-sm">
                Years of Handloom Excellence
              </div>
            </div>
          </motion.div>

          {/* Content */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <span className="text-accent font-medium tracking-wider uppercase text-sm">
              Our Story
            </span>
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mt-2 mb-6">
              A Legacy of{" "}
              <span className="text-primary">Indian Craftsmanship</span>
            </h2>
            <p className="text-muted-foreground leading-relaxed mb-6">
              For over 25 years, Ishwar Handloom has been bringing the finest 
              handwoven textiles from across India to homes in Delhi and beyond. 
              Our journey began with a simple belief: every home deserves the 
              warmth and beauty of authentic handloom.
            </p>
            <p className="text-muted-foreground leading-relaxed mb-8">
              We work directly with skilled artisan communities, ensuring fair 
              wages and preserving traditional weaving techniques that have been 
              passed down through generations.
            </p>

            {/* Highlights */}
            <ul className="space-y-3 mb-8">
              {highlights.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span className="text-foreground">{item}</span>
                </li>
              ))}
            </ul>

            <Button size="lg" asChild>
              <a href="#contact">Visit Our Store</a>
            </Button>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;