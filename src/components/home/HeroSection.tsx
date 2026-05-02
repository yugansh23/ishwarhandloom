import { motion } from "framer-motion";
import { ArrowRight, Hammer, Truck, ShieldCheck, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import heroImage from "@/assets/hero-fabric-macro.jpg";
import { buildWaLink } from "@/data/products";

const valueCards = [
  { icon: Heart, title: "Heritage", text: "Family weavers since 1980" },
  { icon: Hammer, title: "Handcrafted", text: "Every piece woven by hand" },
  { icon: ShieldCheck, title: "Honest Pricing", text: "Direct from our atelier" },
  { icon: Truck, title: "Delhi Delivery", text: "Free across Delhi NCR" },
];

const HeroSection = () => {
  return (
    <section className="relative min-h-[92vh] flex items-end overflow-hidden bg-[hsl(var(--maroon-dark))]">
      {/* Background Image */}
      <div className="absolute inset-0">
        <img
          src={heroImage}
          alt="Close-up of handwoven Indian handloom fabric in maroon, cream and gold"
          className="w-full h-full object-cover"
          width={1920}
          height={1080}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/85 via-foreground/55 to-foreground/30" />
        <div className="absolute inset-0 bg-gradient-to-r from-foreground/40 via-transparent to-transparent" />
      </div>

      {/* Content */}
      <div className="container relative z-10 pt-32 pb-20 md:pb-32">
        <div className="max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 bg-background/10 backdrop-blur-sm border border-background/20 rounded-full mb-6"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-accent" />
            <span className="text-xs tracking-[0.25em] uppercase text-background/90">
              Est. 1980 · Uttam Nagar, West Delhi
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="font-serif text-background leading-[1.05] tracking-tight mb-6"
            style={{ fontSize: "clamp(2.5rem, 6vw, 4.75rem)" }}
          >
            The quiet luxury of{" "}
            <span className="font-display-italic text-accent">handwoven</span>{" "}
            Indian textiles.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg md:text-xl text-background/80 mb-10 leading-relaxed"
          >
            Curtains, bedsheets, quilts, blankets and more — woven by hand in our
            family atelier and shipped from Delhi to your home.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4"
          >
            <Button size="lg" className="gap-2 text-base bg-accent text-accent-foreground hover:bg-accent/90" asChild>
              <a href="#collections">
                Explore the Collection
                <ArrowRight className="w-4 h-4" />
              </a>
            </Button>
            <Button size="lg" variant="outline" className="gap-2 text-base bg-transparent border-background/40 text-background hover:bg-background/10 hover:text-background" asChild>
              <a href={buildWaLink()} target="_blank" rel="noopener noreferrer">
                Chat on WhatsApp
              </a>
            </Button>
          </motion.div>
        </div>
      </div>

      {/* Floating value cards */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.5 }}
        className="hidden md:block absolute right-8 lg:right-16 bottom-10 z-10 w-[340px] lg:w-[400px]"
      >
        <div className="grid grid-cols-2 gap-3">
          {valueCards.map((card) => (
            <div
              key={card.title}
              className="bg-background/15 backdrop-blur-md border border-background/25 rounded-xl p-4 text-background"
            >
              <card.icon className="w-5 h-5 text-accent mb-2" />
              <div className="font-serif text-base font-semibold leading-tight">{card.title}</div>
              <div className="text-xs text-background/75 mt-1 leading-snug">{card.text}</div>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
};

export default HeroSection;