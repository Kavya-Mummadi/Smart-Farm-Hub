clear
import { Link } from "react-router-dom";
import { Search, Pill, Cloud, MessageCircle, FlaskConical, Users } from "lucide-react";
import QuickAccessCard from "./QuickAccessCard";

const QuickAccessSection = () => {
  const features = [
    {
      title: "Detect Crop Disease",
      description: "Upload a photo of your crop and get instant AI-powered disease detection with treatment options.",
      icon: Search,
      variant: "disease" as const,
      href: "/detect-disease",
    },
    {
      title: "Crop Remedies",
      description: "Access a comprehensive library of organic and chemical treatments for common crop diseases.",
      icon: Pill,
      variant: "remedy" as const,
      href: "/crop-remedies",
    },
    {
      title: "Weather Updates",
      description: "Real-time weather forecasts and alerts tailored for your farm location and crop needs.",
      icon: Cloud,
      variant: "weather" as const,
      href: "/weather",
    },
    {
      title: "Farming Assistant",
      description: "Chat with our AI assistant for personalized farming advice and best practices.",
      icon: MessageCircle,
      variant: "assistant" as const,
      href: "#",
    },
    {
      title: "Soil Health",
      description: "Get AI-powered fertilizer and crop recommendations based on your soil type and nutrient levels.",
      icon: FlaskConical,
      variant: "soil" as const,
      href: "/soil-health",
    },
    {
      title: "Community Forum",
      description: "Connect with fellow farmers, share experiences, ask questions and find solutions together.",
      icon: Users,
      variant: "forum" as const,
      href: "/forum",
    },
  ];

  return (
    <section className="py-16 md:py-20 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="font-heading font-bold text-3xl md:text-4xl text-foreground mb-4">
            Quick Access
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Everything you need to manage your farm efficiently, right at your fingertips.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <Link 
              key={feature.title}
              to={feature.href}
              className="animate-fade-in-up block"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <QuickAccessCard {...feature} />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default QuickAccessSection;
