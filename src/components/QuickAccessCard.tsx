import { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface QuickAccessCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  variant: "disease" | "remedy" | "weather" | "assistant" | "soil" | "forum";
  onClick?: () => void;
}

const variantStyles = {
  disease: "bg-gradient-to-br from-red-50 to-orange-50 border-red-100 hover:border-red-200",
  remedy: "bg-gradient-to-br from-green-50 to-emerald-50 border-green-100 hover:border-green-200",
  weather: "bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-100 hover:border-blue-200",
  assistant: "bg-gradient-to-br from-amber-50 to-yellow-50 border-amber-100 hover:border-amber-200",
  soil: "bg-gradient-to-br from-stone-50 to-amber-50 border-stone-200 hover:border-stone-300",
  forum: "bg-gradient-to-br from-violet-50 to-purple-50 border-violet-100 hover:border-violet-200",
};

const iconStyles = {
  disease: "bg-gradient-to-br from-red-500 to-orange-500",
  remedy: "bg-gradient-nature",
  weather: "bg-gradient-to-br from-blue-500 to-cyan-500",
  assistant: "bg-gradient-sunset",
  soil: "bg-gradient-to-br from-stone-500 to-amber-600",
  forum: "bg-gradient-to-br from-violet-500 to-purple-500",
};

const QuickAccessCard = ({ title, description, icon: Icon, variant, onClick }: QuickAccessCardProps) => {
  return (
    <Card 
      className={`cursor-pointer transition-all duration-300 hover-lift border-2 ${variantStyles[variant]}`}
      onClick={onClick}
    >
      <CardContent className="p-6">
        <div className={`w-14 h-14 rounded-xl ${iconStyles[variant]} flex items-center justify-center mb-4 shadow-lg`}>
          <Icon className="w-7 h-7 text-white" strokeWidth={2} />
        </div>
        <h3 className="font-heading font-semibold text-lg text-foreground mb-2">{title}</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
      </CardContent>
    </Card>
  );
};

export default QuickAccessCard;
