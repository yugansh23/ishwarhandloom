import { Sparkles } from "lucide-react";

const features = [
  "Handcrafted Excellence",
  "Premium Cotton",
  "Traditional Weaving",
  "Artisan Made",
  "Eco-Friendly",
  "100% Natural",
  "Delhi NCR Delivery",
  "Bulk Orders Welcome",
];

const MarqueeStrip = () => {
  return (
    <div className="bg-secondary py-4 overflow-hidden border-y border-border">
      <div className="flex animate-[marquee_30s_linear_infinite]">
        {[...features, ...features].map((feature, index) => (
          <div
            key={index}
            className="flex items-center gap-3 mx-8 whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4 text-accent" />
            <span className="text-sm font-medium text-foreground tracking-wide uppercase">
              {feature}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MarqueeStrip;