import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Search, Filter, Leaf, FlaskConical, ShieldCheck, AlertTriangle, ChevronDown, ChevronUp, Sprout, Bug, Droplets, BadgeCheck } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { cropRemedies, cropTypes, treatmentTypes, severityLevels, type RemedyItem } from "@/data/cropRemedies";

const severityColor: Record<string, string> = {
  Low: "bg-primary/10 text-primary border-primary/30",
  Medium: "bg-harvest/10 text-harvest border-harvest/30",
  High: "bg-destructive/10 text-destructive border-destructive/30",
};

const RemedyExpandedDetails = ({ remedy }: { remedy: RemedyItem }) => (
  <div className="space-y-5 pt-4 border-t border-border/50 animate-fade-in-up">
    {/* Disease Description */}
    <div>
      <h4 className="flex items-center gap-2 font-heading font-semibold text-foreground mb-2">
        <Bug className="w-4 h-4 text-destructive" />
        Disease Description
      </h4>
      <p className="text-sm text-muted-foreground leading-relaxed">{remedy.diseaseDescription}</p>
    </div>

    {/* Symptoms */}
    <div>
      <h4 className="flex items-center gap-2 font-heading font-semibold text-foreground mb-2">
        <AlertTriangle className="w-4 h-4 text-harvest" />
        Symptoms
      </h4>
      <ul className="space-y-1.5">
        {remedy.symptoms.map((s, i) => (
          <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
            <span className="w-1.5 h-1.5 rounded-full bg-harvest mt-1.5 shrink-0" />
            {s}
          </li>
        ))}
      </ul>
    </div>

    {/* Causes */}
    <div>
      <h4 className="flex items-center gap-2 font-heading font-semibold text-foreground mb-2">
        <Droplets className="w-4 h-4 text-sky" />
        Causes
      </h4>
      <ul className="space-y-1.5">
        {remedy.causes.map((c, i) => (
          <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
            <span className="w-1.5 h-1.5 rounded-full bg-sky mt-1.5 shrink-0" />
            {c}
          </li>
        ))}
      </ul>
    </div>

    {/* Organic Remedies */}
    {remedy.organicRemedies.length > 0 && (
      <div>
        <h4 className="flex items-center gap-2 font-heading font-semibold text-foreground mb-3">
          <Sprout className="w-4 h-4 text-primary" />
          Organic Remedies
        </h4>
        <div className="space-y-3">
          {remedy.organicRemedies.map((r, i) => (
            <div key={i} className="p-3 rounded-lg bg-primary/5 border border-primary/20 space-y-1.5">
              <div className="flex items-center gap-2">
                <Sprout className="w-3.5 h-3.5 text-primary" />
                <span className="font-medium text-sm text-foreground">{r.name}</span>
              </div>
              <p className="text-sm text-muted-foreground">{r.details}</p>
              {r.dosage && (
                <p className="text-xs text-muted-foreground"><span className="font-medium text-foreground">Dosage:</span> {r.dosage}</p>
              )}
              {r.applicationMethod && (
                <p className="text-xs text-muted-foreground"><span className="font-medium text-foreground">Application:</span> {r.applicationMethod}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    )}

    {/* Chemical Remedies */}
    {remedy.chemicalRemedies.length > 0 && (
      <div>
        <h4 className="flex items-center gap-2 font-heading font-semibold text-foreground mb-3">
          <FlaskConical className="w-4 h-4 text-harvest" />
          Chemical Remedies
        </h4>
        <div className="space-y-3">
          {remedy.chemicalRemedies.map((r, i) => (
            <div key={i} className="p-3 rounded-lg bg-harvest/5 border border-harvest/20 space-y-1.5">
              <div className="flex items-center gap-2">
                <FlaskConical className="w-3.5 h-3.5 text-harvest" />
                <span className="font-medium text-sm text-foreground">{r.name}</span>
              </div>
              <p className="text-sm text-muted-foreground">{r.details}</p>
              {r.dosage && (
                <p className="text-xs text-muted-foreground"><span className="font-medium text-foreground">Dosage:</span> {r.dosage}</p>
              )}
              {r.applicationMethod && (
                <p className="text-xs text-muted-foreground"><span className="font-medium text-foreground">Application:</span> {r.applicationMethod}</p>
              )}
              {r.safetyWarning && (
                <div className="flex items-start gap-1.5 mt-1 p-2 rounded bg-destructive/5 border border-destructive/20">
                  <AlertTriangle className="w-3.5 h-3.5 text-destructive mt-0.5 shrink-0" />
                  <span className="text-xs text-muted-foreground"><span className="font-medium text-destructive">Warning:</span> {r.safetyWarning}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    )}

    {/* Preventive Measures */}
    <div>
      <h4 className="flex items-center gap-2 font-heading font-semibold text-foreground mb-2">
        <ShieldCheck className="w-4 h-4 text-primary" />
        Preventive Measures
      </h4>
      <ul className="space-y-1.5">
        {remedy.preventiveMeasures.map((m, i) => (
          <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
            <Leaf className="w-3.5 h-3.5 text-primary mt-0.5 shrink-0" />
            {m}
          </li>
        ))}
      </ul>
    </div>

    {/* Safety Notes */}
    {remedy.safetyNotes.length > 0 && (
      <div className="p-3 rounded-lg bg-destructive/5 border border-destructive/20">
        <h4 className="flex items-center gap-2 font-heading font-semibold text-destructive mb-2">
          <AlertTriangle className="w-4 h-4" />
          Safety Notes
        </h4>
        <ul className="space-y-1.5">
          {remedy.safetyNotes.map((n, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
              <AlertTriangle className="w-3.5 h-3.5 text-destructive mt-0.5 shrink-0" />
              {n}
            </li>
          ))}
        </ul>
      </div>
    )}
  </div>
);

const RemedyCard = ({ remedy }: { remedy: RemedyItem }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <Card className="border-border/50 hover-lift transition-all duration-300">
      <CardContent className="p-5 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="outline" className="text-xs bg-secondary text-secondary-foreground border-border">
                {remedy.cropName}
              </Badge>
              <Badge variant="outline" className={`text-xs ${severityColor[remedy.severity]}`}>
                {remedy.severity}
              </Badge>
            </div>
            <h3 className="font-heading font-semibold text-foreground text-lg leading-tight">
              {remedy.diseaseName}
            </h3>
          </div>
          <div className="w-16 h-16 rounded-lg bg-muted flex items-center justify-center shrink-0">
            <Bug className="w-7 h-7 text-muted-foreground/50" />
          </div>
        </div>

        <p className="text-sm text-muted-foreground leading-relaxed">
          {remedy.shortDescription}
        </p>

        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Sprout className="w-3.5 h-3.5 text-primary" />
            {remedy.organicRemedies.length} Organic
          </span>
          <span className="flex items-center gap-1">
            <FlaskConical className="w-3.5 h-3.5 text-harvest" />
            {remedy.chemicalRemedies.length} Chemical
          </span>
        </div>

        <Button
          variant="outline"
          size="sm"
          className="w-full mt-1"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? (
            <>
              <ChevronUp className="w-4 h-4 mr-1" />
              Hide Details
            </>
          ) : (
            <>
              <ChevronDown className="w-4 h-4 mr-1" />
              View Full Remedy
            </>
          )}
        </Button>

        {expanded && <RemedyExpandedDetails remedy={remedy} />}
      </CardContent>
    </Card>
  );
};

const CropRemedies = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [cropFilter, setCropFilter] = useState("all");
  const [treatmentFilter, setTreatmentFilter] = useState("all");
  const [severityFilter, setSeverityFilter] = useState("all");

  const filteredRemedies = useMemo(() => {
    return cropRemedies.filter((r) => {
      // Search
      const q = searchQuery.toLowerCase();
      if (q && !r.cropName.toLowerCase().includes(q) && !r.diseaseName.toLowerCase().includes(q)) {
        return false;
      }
      // Crop type
      if (cropFilter !== "all" && r.cropName !== cropFilter) return false;
      // Severity
      if (severityFilter !== "all" && r.severity !== severityFilter) return false;
      // Treatment type
      if (treatmentFilter === "Organic" && r.organicRemedies.length === 0) return false;
      if (treatmentFilter === "Chemical" && r.chemicalRemedies.length === 0) return false;
      return true;
    });
  }, [searchQuery, cropFilter, treatmentFilter, severityFilter]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-8 md:py-12">
        {/* Back link */}
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>

        {/* Page Header */}
        <div className="mb-8">
          <h1 className="font-heading font-bold text-3xl md:text-4xl text-foreground mb-2">
            Crop Disease Remedies Library
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl">
            Access a comprehensive library of organic and chemical treatments for common crop diseases.
          </p>
        </div>

        {/* Search & Filters */}
        <Card className="border-border/50 mb-8">
          <CardContent className="p-4 md:p-6">
            <div className="flex flex-col md:flex-row gap-3">
              {/* Search */}
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search by crop or disease name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>

              {/* Crop Type Filter */}
              <Select value={cropFilter} onValueChange={setCropFilter}>
                <SelectTrigger className="w-full md:w-40">
                  <SelectValue placeholder="Crop Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Crops</SelectItem>
                  {cropTypes.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Treatment Type Filter */}
              <Select value={treatmentFilter} onValueChange={setTreatmentFilter}>
                <SelectTrigger className="w-full md:w-44">
                  <SelectValue placeholder="Treatment Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Treatments</SelectItem>
                  {treatmentTypes.map((t) => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Severity Filter */}
              <Select value={severityFilter} onValueChange={setSeverityFilter}>
                <SelectTrigger className="w-full md:w-36">
                  <SelectValue placeholder="Severity" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Severity</SelectItem>
                  {severityLevels.map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Results count */}
        <p className="text-sm text-muted-foreground mb-4">
          Showing {filteredRemedies.length} of {cropRemedies.length} remedies
        </p>

        {/* Remedies Grid */}
        {filteredRemedies.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredRemedies.map((remedy) => (
              <RemedyCard key={remedy.id} remedy={remedy} />
            ))}
          </div>
        ) : (
          <Card className="border-border/50">
            <CardContent className="p-12 text-center">
              <Search className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="font-heading font-semibold text-foreground mb-2">No remedies found</h3>
              <p className="text-sm text-muted-foreground">
                Try adjusting your search or filters to find what you're looking for.
              </p>
            </CardContent>
          </Card>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default CropRemedies;
