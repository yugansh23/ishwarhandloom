import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import HeroSection from "@/components/home/HeroSection";
import MarqueeStrip from "@/components/home/MarqueeStrip";
import StatsBand from "@/components/home/StatsBand";
import CategoriesSection from "@/components/home/CategoriesSection";
import FeaturedProducts from "@/components/home/FeaturedProducts";
import CompleteYourSpace from "@/components/home/CompleteYourSpace";
import FeaturesSection from "@/components/home/FeaturesSection";
import MaterialsMarquee from "@/components/home/MaterialsMarquee";
import AboutSection from "@/components/home/AboutSection";
import TestimonialsSection from "@/components/home/TestimonialsSection";
import WhatsAppCommunity from "@/components/home/WhatsAppCommunity";
import ContactSection from "@/components/home/ContactSection";
import WhatsAppButton from "@/components/WhatsAppButton";

const Index = () => {
  return (
    <div className="min-h-screen">
      <Header />
      <main>
        <HeroSection />
        <MarqueeStrip />
        <StatsBand />
        <CategoriesSection />
        <FeaturedProducts />
        <div id="lookbooks"><CompleteYourSpace /></div>
        <FeaturesSection />
        <MaterialsMarquee />
        <AboutSection />
        <TestimonialsSection />
        <WhatsAppCommunity />
        <ContactSection />
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
};

export default Index;