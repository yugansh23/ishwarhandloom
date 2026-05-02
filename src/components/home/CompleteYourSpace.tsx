import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import SectionEyebrow from "@/components/ui/SectionEyebrow";
import { lookbooks } from "@/data/lookbooks";
import { buildWaLink } from "@/data/products";

const CompleteYourSpace = () => {
  return (
    <section className="py-24 bg-background">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <SectionEyebrow>Lookbooks</SectionEyebrow>
          <h2 className="font-serif text-3xl md:text-5xl font-semibold text-foreground mt-3 mb-4">
            Complete your <span className="font-display-italic text-primary">space</span>
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Curated room-by-room edits — pair our handlooms together for a ready-to-style look.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {lookbooks.map((look, i) => (
            <motion.a
              key={look.id}
              href={buildWaLink(`${look.title} lookbook`)}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="group relative block aspect-[4/5] overflow-hidden rounded-2xl"
            >
              <img
                src={look.image}
                alt={look.title}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-foreground/85 via-foreground/30 to-transparent" />
              <div className="absolute inset-0 p-7 flex flex-col justify-end text-background">
                <div className="flex flex-wrap gap-2 mb-3">
                  {look.pieces.map((piece) => (
                    <span key={piece} className="text-[10px] tracking-[0.2em] uppercase border border-background/40 px-2 py-1 rounded-full">
                      {piece}
                    </span>
                  ))}
                </div>
                <h3 className="font-serif text-2xl md:text-3xl mb-2 leading-tight">{look.title}</h3>
                <p className="font-display-italic text-background/85 text-lg mb-4">{look.subtitle}</p>
                <div className="flex items-center gap-2 text-sm font-medium group-hover:text-accent transition-colors">
                  Shop the look
                  <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </div>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CompleteYourSpace;