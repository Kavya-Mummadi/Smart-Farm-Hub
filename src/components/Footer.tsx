import { Leaf } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-foreground py-12">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-nature rounded-xl flex items-center justify-center">
              <Leaf className="w-5 h-5 text-white" />
            </div>
            <span className="font-heading font-bold text-xl text-background">
              Smart<span className="text-nature-light">Farm</span>
            </span>
          </div>

          <nav className="flex flex-wrap justify-center gap-6">
            <a href="#" className="text-sm text-background/70 hover:text-background transition-colors">
              About
            </a>
            <a href="#" className="text-sm text-background/70 hover:text-background transition-colors">
              Features
            </a>
            <a href="#" className="text-sm text-background/70 hover:text-background transition-colors">
              Contact
            </a>
            <a href="#" className="text-sm text-background/70 hover:text-background transition-colors">
              Privacy Policy
            </a>
          </nav>

          <p className="text-sm text-background/50">
            © 2026 SmartFarm. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
