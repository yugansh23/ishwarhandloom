const materials = ["Pure Cotton", "Mulberry Silk", "Khadi", "Jute", "Pure Wool", "Linen", "Block Print", "Zari Border"];

const MaterialsMarquee = () => {
  return (
    <div className="bg-background border-y border-border py-6 overflow-hidden">
      <div className="flex animate-[marquee_40s_linear_infinite]">
        {[...materials, ...materials, ...materials].map((m, i) => (
          <div key={i} className="flex items-center gap-4 mx-10 whitespace-nowrap">
            <span className="font-display-italic text-2xl text-accent">&mdash;</span>
            <span className="font-serif text-xl md:text-2xl text-foreground/80 tracking-wide">{m}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MaterialsMarquee;