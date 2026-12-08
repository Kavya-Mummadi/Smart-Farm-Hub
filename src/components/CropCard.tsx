import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, AlertTriangle } from "lucide-react";

interface CropCardProps {
  name: string;
  season: string;
  diseases: string[];
  image: string;
}

const CropCard = ({ name, season, diseases, image }: CropCardProps) => {
  return (
    <Card className="overflow-hidden transition-all duration-300 hover-lift border border-border/50 bg-card">
      <div className="relative h-48 overflow-hidden">
        <img 
          src={image} 
          alt={name} 
          className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <h3 className="absolute bottom-4 left-4 font-heading 
        ont-bold text-xl text-white drop-shadow-lg">
          {name}
        </h3>
        /</div>      <CardContent className="p-5 space-y-4">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Calendar className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium">{season}</span>
        </div>
        
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <AlertTriangle className="w-4 h-4 text-harvest" />
            <span>Common Diseases</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {diseases.map((disease, index) => (
              <Badge 
                key={index} 
                variant="secondary"
                className="text-xs font-medium bg-secondary/80 hover:bg-secondary"
              >
                {disease}
              </Badge>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default CropCard;
