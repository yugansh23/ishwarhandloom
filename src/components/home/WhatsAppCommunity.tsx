import { motion } from "framer-motion";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import SectionEyebrow from "@/components/ui/SectionEyebrow";

export const WHATSAPP_COMMUNITY_URL = "https://chat.whatsapp.com/HtQJMsbcH7OHOVi5LZkm2z";

const WhatsAppCommunity = () => {
  return (
    <section className="py-24 bg-secondary">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl mx-auto text-center bg-background rounded-3xl p-10 md:p-16 shadow-soft border border-border"
        >
          <SectionEyebrow>Stay in the Loop</SectionEyebrow>
          <h2 className="font-serif text-3xl md:text-5xl font-semibold text-foreground mt-4 mb-5">
            Join our <span className="font-display-italic text-primary">WhatsApp Community</span>
          </h2>
          <p className="text-muted-foreground mx-auto mb-8 text-base md:text-lg">
            Get first access to new arrivals, festival drops, and stories from our weavers — straight to your WhatsApp. No spam, just handloom.
          </p>
          <Button
            size="lg"
            asChild
            className="bg-[#25D366] hover:bg-[#1ebe57] text-white gap-2 px-8 py-6 text-base"
          >
            <a href={WHATSAPP_COMMUNITY_URL} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="w-5 h-5" />
              Join Community on WhatsApp
            </a>
          </Button>
        </motion.div>
      </div>
    </section>
  );
};

export default WhatsAppCommunity;