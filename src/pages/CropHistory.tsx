import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Leaf, ArrowLeft, History, Calendar, FileDown, Loader2,
  AlertTriangle, CheckCircle2, ChevronDown, ChevronUp,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";
import { useFarmerProfile } from "@/hooks/useFarmerProfile";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface HistoryEntry {
  id: string;
  file_url: string;
  crop_name: string | null;
  notes: string | null;
  uploaded_at: string | null;
  disease_results: {
    id: string;
    disease_name: string;
    confidence_score: number | null;
    severity: string | null;
    detected_at: string | null;
  }[];
}

interface MonthlySummary {
  month: string;
  totalScans: number;
  healthyCount: number;
  diseasedCount: number;
  topDiseases: { name: string; count: number }[];
}

const severityColor = (s: string | null) => {
  switch (s) {
    case "Low": return "bg-accent/20 text-accent-foreground border-accent/40";
    case "Medium": return "bg-harvest/20 text-harvest border-harvest/40";
    case "High": return "bg-destructive/20 text-destructive border-destructive/40";
    default: return "bg-muted text-muted-foreground";
  }
};

const CropHistory = () => {
  const { user, loading: authLoading } = useAuth();
  const { profile } = useFarmerProfile();
  const { toast } = useToast();

  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    if (!profile) return;
    const fetchHistory = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("crop_images")
        .select("id, file_url, crop_name, notes, uploaded_at, disease_results(id, disease_name, confidence_score, severity, detected_at)")
        .eq("profile_id", profile.id)
        .order("uploaded_at", { ascending: false })
        .limit(50);

      if (error) {
        console.error("History fetch error:", error);
      } else {
        setEntries((data as unknown as HistoryEntry[]) || []);
      }
      setLoading(false);
    };
    fetchHistory();
  }, [profile]);

  const getMonthlySummaries = (): MonthlySummary[] => {
    const grouped: Record<string, HistoryEntry[]> = {};
    for (const e of entries) {
      const d = e.uploaded_at ? new Date(e.uploaded_at) : new Date();
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      (grouped[key] ??= []).push(e);
    }

    return Object.entries(grouped)
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([month, items]) => {
        const diseasedItems = items.filter(i => i.disease_results.length > 0);
        const diseaseCount: Record<string, number> = {};
        diseasedItems.forEach(i =>
          i.disease_results.forEach(dr => {
            diseaseCount[dr.disease_name] = (diseaseCount[dr.disease_name] || 0) + 1;
          })
        );
        const topDiseases = Object.entries(diseaseCount)
          .sort(([, a], [, b]) => b - a)
          .slice(0, 3)
          .map(([name, count]) => ({ name, count }));

        return {
          month,
          totalScans: items.length,
          healthyCount: items.length - diseasedItems.length,
          diseasedCount: diseasedItems.length,
          topDiseases,
        };
      });
  };

  const handleDownloadReport = (summary: MonthlySummary) => {
    const [year, mo] = summary.month.split("-");
    const monthName = new Date(+year, +mo - 1).toLocaleString("en-IN", { month: "long", year: "numeric" });

    const lines = [
      "╔══════════════════════════════════════╗",
      "║    SmartFarm - Crop Health Report     ║",
      "╚══════════════════════════════════════╝",
      "",
      `Report Period: ${monthName}`,
      `Generated: ${new Date().toLocaleDateString("en-IN")}`,
      "",
      "── Summary ──────────────────────────────",
      `Total Scans:       ${summary.totalScans}`,
      `Healthy Crops:     ${summary.healthyCount}`,
      `Diseased Crops:    ${summary.diseasedCount}`,
      `Health Rate:       ${summary.totalScans ? Math.round((summary.healthyCount / summary.totalScans) * 100) : 0}%`,
      "",
      "── Top Diseases Detected ────────────────",
      ...(summary.topDiseases.length > 0
        ? summary.topDiseases.map((d, i) => `  ${i + 1}. ${d.name} (${d.count} occurrence${d.count > 1 ? "s" : ""})`)
        : ["  No diseases detected this month."]),
      "",
      "── Recommendations ─────────────────────",
      "• Continue regular crop monitoring",
      "• Apply preventive treatments before season changes",
      "• Consult the SmartFarm Assistant for personalized advice",
      "",
      "Report generated by SmartFarm AI",
    ];

    const blob = new Blob([lines.join("\n")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `SmartFarm_Report_${summary.month}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Report downloaded", description: `${monthName} crop health report saved.` });
  };

  const formatDate = (d: string | null) =>
    d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "Unknown";

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const summaries = getMonthlySummaries();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full bg-card/80 backdrop-blur-md border-b border-border/50">
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center justify-between">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-nature rounded-xl flex items-center justify-center shadow-nature">
                <Leaf className="w-5 h-5 text-white" />
              </div>
              <span className="font-heading font-bold text-xl text-foreground">
                Smart<span className="text-primary">Farm</span>
              </span>
            </Link>
            <Button variant="outline" size="sm" asChild>
              <Link to="/dashboard">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Dashboard
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="mb-8">
          <h1 className="font-heading font-bold text-3xl text-foreground mb-1">
            History & Reports
          </h1>
          <p className="text-muted-foreground">
            Track your crop health history and download monthly reports.
          </p>
        </div>

        {/* Monthly Reports */}
        {summaries.length > 0 && (
          <div className="mb-10">
            <h2 className="font-heading font-semibold text-xl text-foreground mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary" />
              Monthly Reports
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {summaries.map((s) => {
                const [year, mo] = s.month.split("-");
                const label = new Date(+year, +mo - 1).toLocaleString("en-IN", { month: "long", year: "numeric" });
                const healthRate = s.totalScans ? Math.round((s.healthyCount / s.totalScans) * 100) : 0;
                return (
                  <Card key={s.month} className="border-border/50">
                    <CardContent className="p-5">
                      <p className="font-semibold text-foreground mb-3">{label}</p>
                      <div className="grid grid-cols-3 gap-2 text-center mb-3">
                        <div className="p-2 rounded-lg bg-secondary/40">
                          <p className="text-lg font-bold text-foreground">{s.totalScans}</p>
                          <p className="text-xs text-muted-foreground">Scans</p>
                        </div>
                        <div className="p-2 rounded-lg bg-primary/10">
                          <p className="text-lg font-bold text-primary">{s.healthyCount}</p>
                          <p className="text-xs text-muted-foreground">Healthy</p>
                        </div>
                        <div className="p-2 rounded-lg bg-destructive/10">
                          <p className="text-lg font-bold text-destructive">{s.diseasedCount}</p>
                          <p className="text-xs text-muted-foreground">Diseased</p>
                        </div>
                      </div>
                      {s.topDiseases.length > 0 && (
                        <div className="mb-3">
                          <p className="text-xs text-muted-foreground mb-1">Top issues:</p>
                          <div className="flex flex-wrap gap-1">
                            {s.topDiseases.map(d => (
                              <Badge key={d.name} variant="outline" className="text-xs">
                                {d.name} ({d.count})
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                      <Button size="sm" variant="outline" className="w-full" onClick={() => handleDownloadReport(s)}>
                        <FileDown className="w-4 h-4 mr-2" />
                        Download Report
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {/* Detection History */}
        <h2 className="font-heading font-semibold text-xl text-foreground mb-4 flex items-center gap-2">
          <History className="w-5 h-5 text-primary" />
          Detection History
        </h2>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-28" />)}
          </div>
        ) : entries.length === 0 ? (
          <Card className="border-border/50">
            <CardContent className="py-12 text-center">
              <History className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="font-medium text-foreground mb-1">No detection history yet</p>
              <p className="text-sm text-muted-foreground mb-4">
                Start by analyzing a crop image to build your history.
              </p>
              <Button asChild>
                <Link to="/detect-disease">Detect Disease</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {entries.map((entry) => {
              const isExpanded = expandedId === entry.id;
              const hasDiseases = entry.disease_results.length > 0;
              return (
                <Card key={entry.id} className="border-border/50 overflow-hidden">
                  <button
                    className="w-full text-left"
                    onClick={() => setExpandedId(isExpanded ? null : entry.id)}
                  >
                    <CardContent className="p-4 flex items-center gap-4">
                      <img
                        src={entry.file_url}
                        alt={entry.crop_name || "Crop"}
                        className="w-16 h-16 rounded-lg object-cover shrink-0 bg-muted"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-semibold text-sm text-foreground truncate">
                            {entry.crop_name || "Unknown Crop"}
                          </p>
                          {hasDiseases ? (
                            <Badge variant="outline" className="text-xs bg-destructive/10 text-destructive border-destructive/30">
                              {entry.disease_results[0].disease_name}
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-xs bg-primary/10 text-primary border-primary/30">
                              Healthy
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">{formatDate(entry.uploaded_at)}</p>
                        {entry.notes && (
                          <p className="text-xs text-muted-foreground mt-0.5 truncate">{entry.notes}</p>
                        )}
                      </div>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-muted-foreground shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />
                      )}
                    </CardContent>
                  </button>

                  {isExpanded && (
                    <div className="px-4 pb-4 border-t border-border/50">
                      <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <img
                            src={entry.file_url}
                            alt={entry.crop_name || "Crop"}
                            className="w-full max-h-64 rounded-lg object-cover bg-muted"
                          />
                        </div>
                        <div className="space-y-3">
                          {hasDiseases ? (
                            entry.disease_results.map(dr => (
                              <div key={dr.id} className="space-y-2">
                                <div className="flex items-center gap-2">
                                  <AlertTriangle className="w-4 h-4 text-destructive" />
                                  <p className="font-semibold text-sm text-foreground">{dr.disease_name}</p>
                                </div>
                                <div className="flex gap-3">
                                  {dr.confidence_score != null && (
                                    <div className="text-xs">
                                      <span className="text-muted-foreground">Confidence: </span>
                                      <span className="font-medium text-foreground">{dr.confidence_score}%</span>
                                    </div>
                                  )}
                                  {dr.severity && (
                                    <Badge className={`text-xs ${severityColor(dr.severity)}`}>
                                      {dr.severity}
                                    </Badge>
                                  )}
                                </div>
                                <p className="text-xs text-muted-foreground">
                                  Detected: {formatDate(dr.detected_at)}
                                </p>
                              </div>
                            ))
                          ) : (
                            <div className="flex items-center gap-2">
                              <CheckCircle2 className="w-5 h-5 text-primary" />
                              <p className="text-sm text-foreground">No diseases detected — crop was healthy.</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default CropHistory;
