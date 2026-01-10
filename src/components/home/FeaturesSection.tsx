import { motion } from "framer-motion";
import { Truck, Shield, Phone, Repeat, Sparkles, Heart } from "lucide-react";

const features = [
  {
    icon: Truck,
    title: "Free Delhi NCR Delivery",
    description: "Complimentary delivery on orders above ₹999 in Delhi NCR region",
  },
  {
    icon: Shield,
    title: "Quality Guaranteed",
    description: "100% authentic handloom products with quality assurance",
  },
  {
    icon: Phone,
    title: "WhatsApp Support",
    description: "Quick responses and personalized assistance via WhatsApp",
  },
  {
    icon: Repeat,
    title: "Easy Returns",
    description: "Hassle-free returns within 7 days of delivery",
  },
  {
    icon: Sparkles,
    title: "Handcrafted",
    description: "Each piece is handwoven by skilled Indian artisans",
  },
  {
    icon: Heart,
    title: "Bulk Orders",
    description: "Special pricing for hotels, offices, and bulk purchases",
  },
];

const FeaturesSection = () => {
  return (
    <section className="py-20 bg-secondary">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <span className="text-accent font-medium tracking-wider uppercase text-sm">
            Why Choose Us
          </span>
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-foreground mt-2">
            The Ishwar Handloom Promise
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-background rounded-xl p-6 shadow-card hover:shadow-medium transition-shadow group"
            >
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                <feature.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-serif text-xl font-semibold text-foreground mb-2">
                {feature.title}
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;