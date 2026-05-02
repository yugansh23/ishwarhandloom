type Props = {
  children: React.ReactNode;
  align?: "left" | "center";
};

const Leaf = () => (
  <svg width="28" height="10" viewBox="0 0 28 10" fill="none" aria-hidden="true">
    <path d="M1 5 H22" stroke="hsl(var(--gold))" strokeWidth="1" strokeLinecap="round" />
    <path d="M22 5 C 24 2, 26 2, 27 5 C 26 8, 24 8, 22 5 Z" fill="hsl(var(--gold))" />
  </svg>
);

const SectionEyebrow = ({ children, align = "center" }: Props) => {
  const wrap = align === "center" ? "justify-center" : "justify-start";
  return (
    <div className={`flex items-center gap-3 ${wrap}`}>
      <span className="rotate-180"><Leaf /></span>
      <span className="eyebrow">{children}</span>
      <Leaf />
    </div>
  );
};

export default SectionEyebrow;