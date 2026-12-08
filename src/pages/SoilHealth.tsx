import { useState } from "react";
import { ArrowLeft, FlaskConical, Leaf, Sprout, AlertTriangle, Loader2, Droplets, Layers } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { soilTypes, type SoilTypeInfo } from "@/data/soilTypes";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

interface Recommendation {
  soilAssessment: string;
  suitableCrops: string[];
  fertilizerRecommendations: {
    name: string;
    type: string;
    dosage: string;
    timing: string;
    benefit: string;
  }[];
  soilImprovementTips: string[];
  warnings: string[];
}

const SoilHealth = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [recommendation, setRecommendation] = useState<Recommendation | null>(null);

  // Form state
  const [soilType, setSoilType] = useState("");
  const [ph, setPh] = useState("");
  const [nitrogen, setNitrogen] = useState("");
  const [phosphorus, setPhosphorus] = useState("");
  const [potassium, setPotassium] = useState("");
  const [cropInterest, setCropInterest] = useState("");
  const [region, setRegion] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!soilType || !ph) {
      toast({ title: "Missing fields", description: "Please select a soil type and enter pH level.", variant: "destructive" });
      return;
    }
    const phNum = parseFloat(ph);
    if (isNaN(phNum) || phNum < 0 || phNum > 14) {
      toast({ title: "Invalid pH", description: "pH must be between 0 and 14.", variant: "destructive" });
      return;
    }

    setLoading(true);
    setRecommendation(null);
    try {
      const { data, error } = await supabase.functions.invoke("soil-recommendation", {
        body: { soilType, ph: phNum, nitrogen: nitrogen || undefined, phosphorus: phosphorus || undefined, potassium: potassium || undefined, cropInterest, region },
      });
      if (error) throw error;
      if (data?.recommendation) {
        setRecommendation(data.recommendation);
      } else {
        throw new Error("No recommendation received");
      }
    } catch (err: any) {
      console.error(err);
      toast({ title: "Error", description: err.message || "Failed to get recommendations.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1">
        {/* Hero */}
        <section className="bg-gradient-to-br from-primary/10 via-secondary/20 to-background py-10 md:py-14">
          <div className="container mx-auto px-4">
            <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-6 transition-colors">
              <ArrowLeft className="w-4 h-4" /> Back to Home
            </Link>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-nature flex items-center justify-center shadow-lg">
                <FlaskConical className="w-6 h-6 text-white" />
              </div>
              <h1 className="font-heading font-bold text-3xl md:text-4xl text-foreground">
                Soil Health & Fertilizer Guide
              </h1>
            </div>
            <p className="text-muted-foreground text-lg max-w-2xl">
              Enter your soil parameters to get AI-powered fertilizer and crop recommendations tailored to your farm.
            </p>
          </div>
        </section>

        <div className="container mx-auto px-4 py-8 space-y-10">
          {/* Input Form */}
          <Card className="border-2 border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-heading">
                <Droplets className="w-5 h-5 text-primary" />
                Enter Soil Parameters
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                <div className="space-y-2">
                  <Label htmlFor="soilType">Soil Type *</Label>
                  <Select value={soilType} onValueChange={setSoilType}>
                    <SelectTrigger id="soilType"><SelectValue placeholder="Select soil type" /></SelectTrigger>
                    <SelectContent>
                      {soilTypes.map(s => (
                        <SelectItem key={s.name} value={s.name}>{s.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ph">pH Level * (0-14)</Label>
                  <Input id="ph" type="number" step="0.1" min="0" max="14" placeholder="e.g. 6.5" value={ph} onChange={e => setPh(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="nitrogen">Nitrogen (kg/ha)</Label>
                  <Input id="nitrogen" type="number" min="0" placeholder="e.g. 280" value={nitrogen} onChange={e => setNitrogen(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phosphorus">Phosphorus (kg/ha)</Label>
                  <Input id="phosphorus" type="number" min="0" placeholder="e.g. 22" value={phosphorus} onChange={e => setPhosphorus(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="potassium">Potassium (kg/ha)</Label>
                  <Input id="potassium" type="number" min="0" placeholder="e.g. 150" value={potassium} onChange={e => setPotassium(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cropInterest">Crop of Interest</Label>
                  <Input id="cropInterest" placeholder="e.g. Rice, Wheat" value={cropInterest} onChange={e => setCropInterest(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="region">Region</Label>
                  <Input id="region" placeholder="e.g. Punjab, Telangana" value={region} onChange={e => setRegion(e.target.value)} />
                </div>
                <div className="sm:col-span-2 lg:col-span-3 flex justify-end">
                  <Button type="submit" disabled={loading} className="bg-gradient-nature hover:opacity-90 shadow-nature min-w-[200px]">
                    {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Analyzing...</> : <><FlaskConical className="w-4 h-4 mr-2" /> Get Recommendations</>}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* AI Recommendation Results */}
          {recommendation && (
            <div className="space-y-6 animate-fade-in-up">
              <h2 className="font-heading font-bold text-2xl text-foreground">AI Recommendation</h2>

              {/* Assessment */}
              <Card className="border-l-4 border-l-primary">
                <CardContent className="pt-6">
                  <h3 className="font-heading font-semibold text-lg mb-2 flex items-center gap-2">
                    <Layers className="w-5 h-5 text-primary" /> Soil Assessment
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">{recommendation.soilAssessment}</p>
                </CardContent>
              </Card>

              {/* Suitable Crops */}
              {recommendation.suitableCrops?.length > 0 && (
                <Card>
                  <CardContent className="pt-6">
                    <h3 className="font-heading font-semibold text-lg mb-3 flex items-center gap-2">
                      <Sprout className="w-5 h-5 text-primary" /> Suitable Crops
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {recommendation.suitableCrops.map((crop, i) => (
                        <Badge key={i} variant="secondary" className="text-sm px-3 py-1">{crop}</Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Fertilizer Recommendations */}
              {recommendation.fertilizerRecommendations?.length > 0 && (
                <Card>
                  <CardContent className="pt-6">
                    <h3 className="font-heading font-semibold text-lg mb-4 flex items-center gap-2">
                      <FlaskConical className="w-5 h-5 text-primary" /> Fertilizer Recommendations
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {recommendation.fertilizerRecommendations.map((fert, i) => (
                        <div key={i} className="rounded-xl border border-border/60 p-4 bg-secondary/20 space-y-2">
                          <div className="flex items-center justify-between">
                            <p className="font-semibold text-foreground">{fert.name}</p>
                            <Badge variant={fert.type === "organic" ? "default" : "outline"} className={fert.type === "organic" ? "bg-primary/80" : ""}>
                              {fert.type}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground"><span className="font-medium text-foreground">Dosage:</span> {fert.dosage}</p>
                          <p className="text-sm text-muted-foreground"><span className="font-medium text-foreground">When:</span> {fert.timing}</p>
                          <p className="text-sm text-muted-foreground"><span className="font-medium text-foreground">Benefit:</span> {fert.benefit}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Improvement Tips */}
              {recommendation.soilImprovementTips?.length > 0 && (
                <Card>
                  <CardContent className="pt-6">
                    <h3 className="font-heading font-semibold text-lg mb-3 flex items-center gap-2">
                      <Leaf className="w-5 h-5 text-primary" /> Soil Improvement Tips
                    </h3>
                    <ul className="space-y-2">
                      {recommendation.soilImprovementTips.map((tip, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                          <span className="mt-1 w-2 h-2 rounded-full bg-primary shrink-0" />
                          {tip}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              {/* Warnings */}
              {recommendation.warnings?.length > 0 && (
                <Card className="border-l-4 border-l-destructive">
                  <CardContent className="pt-6">
                    <h3 className="font-heading font-semibold text-lg mb-3 flex items-center gap-2 text-destructive">
                      <AlertTriangle className="w-5 h-5" /> Warnings
                    </h3>
                    <ul className="space-y-2">
                      {recommendation.warnings.map((w, i) => (
                        <li key={i} className="text-sm text-muted-foreground">{w}</li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Static Soil Types Reference */}
          <section>
            <h2 className="font-heading font-bold text-2xl text-foreground mb-6">Soil Types Reference Guide</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {soilTypes.map((soil) => (
                <SoilTypeCard key={soil.name} soil={soil} onUse={() => { setSoilType(soil.name); window.scrollTo({ top: 0, behavior: "smooth" }); }} />
              ))}
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
};

const SoilTypeCard = ({ soil, onUse }: { soil: SoilTypeInfo; onUse: () => void }) => (
  <Card className={`bg-gradient-to-br ${soil.color} border-border/40 hover:shadow-md transition-shadow`}>
    <CardContent className="p-5 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-heading font-semibold text-lg text-foreground">{soil.name}</h3>
        <Badge variant="outline" className="text-xs">pH {soil.phRange}</Badge>
      </div>
      <p className="text-sm text-muted-foreground">{soil.description}</p>

      <div>
        <p className="text-xs font-semibold text-foreground mb-1">Best Crops</p>
        <div className="flex flex-wrap gap-1">
          {soil.bestCrops.map(c => <Badge key={c} variant="secondary" className="text-xs">{c}</Badge>)}
        </div>
      </div>

      <div>
        <p className="text-xs font-semibold text-foreground mb-1">Common Deficiencies</p>
        <div className="flex flex-wrap gap-1">
          {soil.commonDeficiencies.map(d => <Badge key={d} variant="destructive" className="text-xs bg-destructive/15 text-destructive border-none">{d}</Badge>)}
        </div>
      </div>

      <Button variant="outline" size="sm" className="w-full mt-2" onClick={onUse}>
        Use this soil type ↑
      </Button>
    </CardContent>
  </Card>
);

export default SoilHealth;
