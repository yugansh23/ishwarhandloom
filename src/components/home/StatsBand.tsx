import { motion } from "framer-motion";
import { Award, Users, Package, Layers } from "lucide-react";

const stats = [
  { icon: Award, value: "Since 1980", label: "Family Legacy" },
  { icon: Users, value: "10,000+", label: "Happy Homes" },
  { icon: Package, value: "500+", label: "Handloom Pieces" },
  { icon: Layers, value: "6", label: "Categories" },
];

const StatsBand = () => {
  return (
    <section className="bg-primary text-primary-foreground py-12">
      <div className="container">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="flex flex-col items-center text-center"
            >
              <s.icon className="w-7 h-7 text-accent mb-3" />
              <div className="font-serif text-2xl md:text-3xl font-semibold">{s.value}</div>
              <div className="text-primary-foreground/70 text-sm tracking-wide mt-1">{s.label}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StatsBand;