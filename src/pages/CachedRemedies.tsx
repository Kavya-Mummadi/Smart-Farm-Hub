import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Leaf, ArrowLeft, Trash2, WifiOff, Clock, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import RemedySection, { type RemedyData } from "@/components/RemedySection";
import { getAllCachedRemedies, type CachedRemedy } from "@/lib/offlineQueue";
import { formatDistanceToNow } from "date-fns";

const CachedRemedies = () => {
  const [remedies, setRemedies] = useState<CachedRemedy[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    getAllCachedRemedies()
      .then(setRemedies)
      .finally(() => setLoading(false));
  }, []);

  const filtered = remedies.filter(
    (r) =>
      r.diseaseName.toLowerCase().includes(search.toLowerCase()) ||
      r.cropType.toLowerCase().includes(search.toLowerCase())
  );

  const getRemedyData = (r: CachedRemedy): RemedyData | null => {
    const d = r.data;
    if (!d?.treatments) return null;
    return {
      diseaseDescription: d.diseaseDescription || "",
      causes: d.causes || "",
      preventiveMeasures: d.preventiveMeasures || [],
      treatments: d.treatments,
      safetyNotes: d.safetyNotes || [],
    };
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full bg-card/80 backdrop-blur-md border-b border-border/50">
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center justify-between">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-nature rounded-xl flex items-center justify-center shadow-nature">
                <Leaf className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-heading font-bold text-xl text-foreground">
                Smart<span className="text-primary">Farm</span>
              </span>
            </Link>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/dashboard">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-2">
            <WifiOff className="w-5 h-5 text-muted-foreground" />
            <Badge variant="outline" className="text-xs">Available Offline</Badge>
          </div>
          <h1 className="font-heading font-bold text-3xl text-foreground mb-2">
            Saved Remedies
          </h1>
          <p className="text-muted-foreground">
            Browse previously detected treatments — available even without internet
          </p>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by disease or crop name…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>

        {loading ? (
          <p className="text-center text-muted-foreground py-12">Loading cached remedies…</p>
        ) : filtered.length === 0 ? (
          <Card className="border-border/50">
            <CardContent className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                <Leaf className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground mb-1 font-medium">
                {search ? "No matching remedies found" : "No remedies cached yet"}
              </p>
              <p className="text-sm text-muted-foreground">
                {search
                  ? "Try a different search term."
                  : "Analyze a crop image to save remedy data for offline access."}
              </p>
              {!search && (
                <Button asChild className="mt-4 bg-gradient-nature">
                  <Link to="/detect-disease">Detect a Disease</Link>
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filtered.map((remedy) => {
              const isExpanded = expanded === remedy.diseaseName;
              const remedyData = getRemedyData(remedy);

              return (
                <div key={remedy.diseaseName}>
                  <Card
                    className="border-border/50 cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => setExpanded(isExpanded ? null : remedy.diseaseName)}
                  >
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">{remedy.diseaseName}</CardTitle>
                        <Badge variant="outline" className="bg-primary/10 text-primary border-primary/30">
                          {remedy.cropType}
                        </Badge>
                      </div>
                      <CardDescription className="flex items-center gap-1 text-xs">
                        <Clock className="w-3 h-3" />
                        Cached {formatDistanceToNow(new Date(remedy.cachedAt), { addSuffix: true })}
                      </CardDescription>
                    </CardHeader>
                    {!isExpanded && (
                      <CardContent className="pt-0">
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {remedy.data?.diseaseDescription || "Tap to view treatment details"}
                        </p>
                      </CardContent>
                    )}
                  </Card>

                  {isExpanded && remedyData && (
                    <div className="mt-4 mb-2">
                      <RemedySection diseaseName={remedy.diseaseName} data={remedyData} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default CachedRemedies;
