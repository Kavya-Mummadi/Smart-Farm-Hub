import {
  Leaf, FlaskConical, ShieldCheck, AlertTriangle, BadgeCheck,
  ChevronDown, Sprout, Bug, Droplets
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface Treatment {
  name: string;
  details: string;
  dosage?: string;
  applicationMethod?: string;
  safetyWarning?: string;
  source?: string;
}

interface Treatments {
  organic: Treatment[];
  chemical: Treatment[];
  governmentRecommended: Treatment[];
}

export interface RemedyData {
  diseaseDescription: string;
  causes: string;
  preventiveMeasures: string[];
  treatments: Treatments;
  safetyNotes: string[];
}

interface RemedySectionProps {
  diseaseName: string;
  data: RemedyData;
}

const TreatmentCard = ({
  treatment,
  type,
}: {
  treatment: Treatment;
  type: "organic" | "chemical" | "government";
}) => {
  const typeStyles = {
    organic: {
      badge: "bg-primary/10 text-primary border-primary/30",
      icon: <Sprout className="w-4 h-4 text-primary" />,
      label: "Organic",
    },
    chemical: {
      badge: "bg-harvest/10 text-harvest border-harvest/30",
      icon: <FlaskConical className="w-4 h-4 text-harvest" />,
      label: "Chemical",
    },
    government: {
      badge: "bg-sky/10 text-sky border-sky/30",
      icon: <BadgeCheck className="w-4 h-4 text-sky" />,
      label: "Govt. Recommended",
    },
  };

  const style = typeStyles[type];

  return (
    <div className="p-4 rounded-lg bg-card border border-border/50 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          {style.icon}
          <h5 className="font-heading font-semibold text-foreground">
            {treatment.name}
          </h5>
        </div>
        <Badge variant="outline" className={`text-xs ${style.badge}`}>
          {style.label}
        </Badge>
      </div>

      <p className="text-sm text-muted-foreground leading-relaxed">
        {treatment.details}
      </p>

      {treatment.dosage && (
        <div className="flex items-start gap-2 text-sm">
          <Droplets className="w-4 h-4 text-sky mt-0.5 shrink-0" />
          <div>
            <span className="font-medium text-foreground">Dosage:</span>{" "}
            <span className="text-muted-foreground">{treatment.dosage}</span>
          </div>
        </div>
      )}

      {treatment.applicationMethod && (
        <div className="flex items-start gap-2 text-sm">
          <Sprout className="w-4 h-4 text-primary mt-0.5 shrink-0" />
          <div>
            <span className="font-medium text-foreground">Application:</span>{" "}
            <span className="text-muted-foreground">
              {treatment.applicationMethod}
            </span>
          </div>
        </div>
      )}

      {treatment.source && (
        <div className="flex items-start gap-2 text-sm">
          <BadgeCheck className="w-4 h-4 text-sky mt-0.5 shrink-0" />
          <div>
            <span className="font-medium text-foreground">Source:</span>{" "}
            <span className="text-muted-foreground">{treatment.source}</span>
          </div>
        </div>
      )}

      {treatment.safetyWarning && (
        <div className="flex items-start gap-2 p-2.5 rounded-md bg-destructive/5 border border-destructive/20 text-sm">
          <AlertTriangle className="w-4 h-4 text-destructive mt-0.5 shrink-0" />
          <div>
            <span className="font-medium text-destructive">
              Safety Warning:
            </span>{" "}
            <span className="text-muted-foreground">
              {treatment.safetyWarning}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

const RemedySection = ({ diseaseName, data }: RemedySectionProps) => {
  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Disease Description & Causes */}
      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Bug className="w-5 h-5 text-destructive" />
            About {diseaseName}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h4 className="font-medium text-foreground mb-1 text-sm">
              Description
            </h4>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {data.diseaseDescription}
            </p>
          </div>
          <div>
            <h4 className="font-medium text-foreground mb-1 text-sm">
              Causes
            </h4>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {data.causes}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Preventive Measures */}
      {data.preventiveMeasures?.length > 0 && (
        <Card className="border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <ShieldCheck className="w-5 h-5 text-primary" />
              Preventive Measures
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {data.preventiveMeasures.map((measure, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 text-sm text-muted-foreground"
                >
                  <Leaf className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                  <span>{measure}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Treatment Options */}
      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <FlaskConical className="w-5 h-5 text-harvest" />
            Treatment Options
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Accordion type="multiple" defaultValue={["organic"]} className="w-full">
            {/* Organic Remedies */}
            {data.treatments?.organic?.length > 0 && (
              <AccordionItem value="organic">
                <AccordionTrigger className="hover:no-underline">
                  <div className="flex items-center gap-2">
                    <Sprout className="w-4 h-4 text-primary" />
                    <span className="font-heading font-medium">
                      Organic Remedies
                    </span>
                    <Badge
                      variant="outline"
                      className="ml-2 bg-primary/10 text-primary border-primary/30"
                    >
                      {data.treatments.organic.length}
                    </Badge>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-3 pt-2">
                    {data.treatments.organic.map((t, i) => (
                      <TreatmentCard key={i} treatment={t} type="organic" />
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
            )}

            {/* Chemical Treatments */}
            {data.treatments?.chemical?.length > 0 && (
              <AccordionItem value="chemical">
                <AccordionTrigger className="hover:no-underline">
                  <div className="flex items-center gap-2">
                    <FlaskConical className="w-4 h-4 text-harvest" />
                    <span className="font-heading font-medium">
                      Chemical Fertilizers / Pesticides
                    </span>
                    <Badge
                      variant="outline"
                      className="ml-2 bg-harvest/10 text-harvest border-harvest/30"
                    >
                      {data.treatments.chemical.length}
                    </Badge>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-3 pt-2">
                    {data.treatments.chemical.map((t, i) => (
                      <TreatmentCard key={i} treatment={t} type="chemical" />
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
            )}

            {/* Government Recommended */}
            {data.treatments?.governmentRecommended?.length > 0 && (
              <AccordionItem value="government">
                <AccordionTrigger className="hover:no-underline">
                  <div className="flex items-center gap-2">
                    <BadgeCheck className="w-4 h-4 text-sky" />
                    <span className="font-heading font-medium">
                      Government-Recommended Solutions
                    </span>
                    <Badge
                      variant="outline"
                      className="ml-2 bg-sky/10 text-sky border-sky/30"
                    >
                      {data.treatments.governmentRecommended.length}
                    </Badge>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-3 pt-2">
                    {data.treatments.governmentRecommended.map((t, i) => (
                      <TreatmentCard
                        key={i}
                        treatment={t}
                        type="government"
                      />
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
            )}
          </Accordion>
        </CardContent>
      </Card>

      {/* Safety Notes */}
      {data.safetyNotes?.length > 0 && (
        <Card className="border-destructive/30 bg-destructive/5">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg text-destructive">
              <AlertTriangle className="w-5 h-5" />
              Safety Warnings & Precautions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {data.safetyNotes.map((note, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 text-sm text-muted-foreground"
                >
                  <AlertTriangle className="w-4 h-4 text-destructive mt-0.5 shrink-0" />
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default RemedySection;
