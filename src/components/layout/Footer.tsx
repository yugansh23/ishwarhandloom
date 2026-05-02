import { MapPin, Phone, Mail, Clock } from "lucide-react";
import logo from "@/assets/logo-ishwar.jpeg";

const Footer = () => {
  return (
    <footer className="bg-primary text-primary-foreground">
      {/* Main Footer */}
      <div className="container py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img src={logo} alt="Ishwar Handloom seal" className="w-14 h-14 rounded-full object-cover ring-1 ring-primary-foreground/20" width={56} height={56} />
              <div>
                <div className="font-serif text-2xl font-semibold tracking-tight leading-tight">Ishwar Handloom</div>
                <div className="text-[10px] tracking-[0.3em] uppercase text-accent mt-1">Est. 1980</div>
              </div>
            </div>
            <p className="text-primary-foreground/80 leading-relaxed">
              Bringing authentic Indian handloom textiles to your home from our family atelier in Uttam Nagar, West Delhi — since 1980.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-serif text-lg font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-3">
              {["Home", "Collections", "About Us", "Contact"].map((link) => (
                <li key={link}>
                  <a 
                    href={`#${link.toLowerCase().replace(" ", "-")}`}
                    className="text-primary-foreground/80 hover:text-accent transition-colors"
                  >
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="font-serif text-lg font-semibold mb-4">Categories</h4>
            <ul className="space-y-3">
              {["Curtains", "Bedsheets", "Quilts", "Blankets", "Sofa Covers", "Cushion Covers"].map((cat) => (
                <li key={cat}>
                  <a 
                    href="#collections"
                    className="text-primary-foreground/80 hover:text-accent transition-colors"
                  >
                    {cat}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="font-serif text-lg font-semibold mb-4">Visit Our Store</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                <span className="text-primary-foreground/80">
                  Uttam Nagar,<br />West Delhi, India
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-accent flex-shrink-0" />
                <a href="tel:+919013282866" className="text-primary-foreground/80 hover:text-accent transition-colors">
                  +91 90132 82866
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-accent flex-shrink-0" />
                <a href="mailto:info@ishwarhandloom.com" className="text-primary-foreground/80 hover:text-accent transition-colors">
                  info@ishwarhandloom.com
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-accent flex-shrink-0" />
                <span className="text-primary-foreground/80">
                  Mon - Sat: 10AM - 8PM
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-primary-foreground/20">
        <div className="container py-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-primary-foreground/60 text-sm">
            © 2025 Ishwar Handloom. All rights reserved.
          </p>
          <div className="flex items-center gap-6 text-sm">
            <a href="#" className="text-primary-foreground/60 hover:text-accent transition-colors">
              Privacy Policy
            </a>
            <a href="#" className="text-primary-foreground/60 hover:text-accent transition-colors">
              Terms of Service
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;