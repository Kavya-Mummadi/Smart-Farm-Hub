import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sprout } from "lucide-react";
import heroImage from "@/assets/hero-farm.jpg";

const HeroSection = () => {
  return (
    <section className="relative overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0">
        <img 
          src={heroImage} 
          alt="Smart farming landscape" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-foreground/80 via-foreground/50 to-transparent" />
      </div>

      {/* Content */}
      <div className="relative container mx-auto px-4 py-20 md:py-32">
        <div className="max-w-2xl space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 backdrop-blur-sm border border-primary/20">
            <Sprout className="w-4 h-4 text-nature-light" />
            <span className="text-sm font-medium text-nature-light">Smart Farming Solutions</span>
          </div>

          <h1 className="font-heading font-bold text-4xl md:text-5xl lg:text-6xl text-white leading-tight">
            Grow Smarter with{" "}
            <span className="text-nature-light">AI-Powered</span> Farming
          </h1>

          <p className="text-lg md:text-xl text-white/80 leading-relaxed max-w-xl">
            Detect crop diseases early, get instant remedies, and access real-time weather updates. 
            Your intelligent farming companion is here.
          </p>

          <div className="flex flex-wrap gap-4 pt-4">
            <Button 
              size="lg" 
              className="bg-gradient-nature hover:opacity-90 transition-all shadow-nature text-lg px-8"
              asChild
            >
              <Link to="/auth">
                Start Now
                <ArrowRight className="ml-2 w-5 h-5" />
              </Link>
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              className="border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white backdrop-blur-sm text-lg px-8"
            >
              Learn More
            </Button>
          </div>

          {/* Stats */}
          <div className="flex flex-wrap gap-8 pt-8 border-t border-white/20 mt-8">
            <div>
              <p className="font-heading font-bold text-3xl text-white">50K+</p>
              <p className="text-sm text-white/70">Active Farmers</p>
            </div>
            <div>
              <p className="font-heading font-bold text-3xl text-white">100+</p>
              <p className="text-sm text-white/70">Crop Diseases</p>
            </div>
            <div>
              <p className="font-heading font-bold text-3xl text-white">95%</p>
              <p className="text-sm text-white/70">Detection Accuracy</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
