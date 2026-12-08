import { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { 
  Leaf, ArrowLeft, Upload, Camera, Loader2, AlertTriangle,
  CheckCircle2, XCircle, Activity, Sparkles, CloudOff
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { useFarmerProfile } from "@/hooks/useFarmerProfile";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import RemedySection, { type RemedyData } from "@/components/RemedySection";
import { useFarmChat } from "@/hooks/useFarmAssistant";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import { useOfflineSync } from "@/hooks/useOfflineSync";
import { queueUpload, cacheRemedy } from "@/lib/offlineQueue";

interface DetectionResult {
  isHealthy: boolean;
  diseaseName: string;
  confidenceScore: number;
  severity: "Low" | "Medium" | "High" | "None";
  symptoms: string;
  recommendations: string;
  diseaseDescription?: string;
  causes?: string;
  preventiveMeasures?: string[];
  treatments?: {
    organic: { name: string; details: string; dosage?: string; applicationMethod?: string }[];
    chemical: { name: string; details: string; dosage?: string; applicationMethod?: string; safetyWarning?: string }[];
    governmentRecommended: { name: string; details: string; source?: string }[];
  };
  safetyNotes?: string[];
}

const SUPPORTED_CROPS = ["Rice", "Wheat", "Tomato", "Cotton"];

const DetectDisease = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { profile } = useFarmerProfile();
  const { toast } = useToast();
  const { setDiseaseContext } = useFarmChat();
  const { isOnline, quality } = useNetworkStatus();
  const { pendingCount } = useOfflineSync(user?.id);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedCrop, setSelectedCrop] = useState<string>("");
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<DetectionResult | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
    }
  }, [user, authLoading, navigate]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        toast({
          title: "Invalid file type",
          description: "Please select an image file (JPG, PNG, etc.)",
          variant: "destructive",
        });
        return;
      }
      
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Please select an image under 10MB",
          variant: "destructive",
        });
        return;
      }

      setSelectedImage(file);
      setResult(null);
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedImage || !selectedCrop || !user) return;

    // If offline, queue the upload for later sync
    if (!isOnline) {
      try {
        await queueUpload(selectedImage, selectedCrop);
        toast({
          title: "Saved for later",
          description: "Your image has been queued and will be analyzed when you're back online.",
        });
        resetAnalysis();
      } catch (err) {
        toast({ title: "Queue failed", description: "Could not save image offline.", variant: "destructive" });
      }
      return;
    }

    setUploading(true);
    setUploadProgress(10);

    try {
      const fileExt = selectedImage.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;
      
      setUploadProgress(30);

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from("crop-images")
        .upload(fileName, selectedImage, {
          cacheControl: "3600",
          upsert: false,
        });

      if (uploadError) throw uploadError;

      setUploadProgress(60);
      setUploading(false);
      setAnalyzing(true);

      const { data: { publicUrl } } = supabase.storage
        .from("crop-images")
        .getPublicUrl(fileName);

      const { data: functionData, error: functionError } = await supabase.functions.invoke(
        "detect-disease",
        {
          body: { 
            imageUrl: publicUrl,
            cropType: selectedCrop 
          }
        }
      );

      if (functionError) throw functionError;

      if (functionData.error) {
        throw new Error(functionData.error);
      }

      setResult(functionData.result);

      // Cache remedy data for offline access
      if (!functionData.result.isHealthy && functionData.result.treatments) {
        cacheRemedy(functionData.result.diseaseName, selectedCrop, functionData.result).catch(() => {});
      }

      // Update chatbot context with detected disease
      if (!functionData.result.isHealthy) {
        setDiseaseContext({
          cropType: selectedCrop,
          diseaseName: functionData.result.diseaseName,
          severity: functionData.result.severity,
          confidenceScore: functionData.result.confidenceScore,
        });
      } else {
        setDiseaseContext(null);
      }

      if (profile) {
        // Save crop image record
        const { data: imageRecord, error: imageError } = await supabase
          .from("crop_images")
          .insert({
            profile_id: profile.id,
            file_url: publicUrl,
            crop_name: selectedCrop,
            notes: functionData.result.isHealthy
              ? "Healthy crop"
              : `Analyzed: ${functionData.result.diseaseName}`,
          })
          .select("id")
          .single();

        // Save disease result linked to the image
        if (!imageError && imageRecord && !functionData.result.isHealthy) {
          await supabase.from("disease_results").insert({
            image_id: imageRecord.id,
            disease_name: functionData.result.diseaseName,
            confidence_score: functionData.result.confidenceScore,
            severity: functionData.result.severity,
          });
        }
      }

      toast({
        title: "Analysis complete",
        description: "Your crop image has been analyzed successfully.",
      });

    } catch (error) {
      console.error("Analysis error:", error);
      toast({
        title: "Analysis failed",
        description: error instanceof Error ? error.message : "Failed to analyze the image",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
      setAnalyzing(false);
      setUploadProgress(0);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "Low": return "bg-accent/20 text-accent-foreground border-accent/40";
      case "Medium": return "bg-harvest/20 text-harvest border-harvest/40";
      case "High": return "bg-destructive/20 text-destructive border-destructive/40";
      default: return "bg-primary/20 text-primary border-primary/40";
    }
  };

  const resetAnalysis = () => {
    setSelectedImage(null);
    setImagePreview(null);
    setResult(null);
    setSelectedCrop("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const getRemedyData = (): RemedyData | null => {
    if (!result || result.isHealthy || !result.treatments) return null;
    return {
      diseaseDescription: result.diseaseDescription || "",
      causes: result.causes || "",
      preventiveMeasures: result.preventiveMeasures || [],
      treatments: result.treatments,
      safetyNotes: result.safetyNotes || [],
    };
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const remedyData = getRemedyData();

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
          <h1 className="font-heading font-bold text-3xl text-foreground mb-2">
            Crop Disease Detection
          </h1>
          <p className="text-muted-foreground">
            Upload a photo of your crop to detect diseases and get treatment recommendations
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Upload Section */}
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="w-5 h-5 text-primary" />
                Upload Crop Image
              </CardTitle>
              <CardDescription>
                Supported crops: Rice, Wheat, Tomato, Cotton
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Crop Selection */}
              <div className="space-y-2">
                <Label htmlFor="crop-type">Select Crop Type</Label>
                <Select value={selectedCrop} onValueChange={setSelectedCrop}>
                  <SelectTrigger id="crop-type">
                    <SelectValue placeholder="Choose a crop" />
                  </SelectTrigger>
                  <SelectContent>
                    {SUPPORTED_CROPS.map((crop) => (
                      <SelectItem key={crop} value={crop}>
                        {crop}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Image Upload */}
              <div className="space-y-2">
                <Label>Upload Image</Label>
                <div 
                  className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
                    imagePreview 
                      ? "border-primary/50 bg-primary/5" 
                      : "border-border hover:border-primary/50 hover:bg-primary/5"
                  }`}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="hidden"
                    onChange={handleFileSelect}
                  />
                  
                  {imagePreview ? (
                    <div className="space-y-3">
                      <img 
                        src={imagePreview} 
                        alt="Selected crop" 
                        className="max-h-48 mx-auto rounded-lg object-cover"
                      />
                      <p className="text-sm text-muted-foreground">
                        Click to change image
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="w-16 h-16 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
                        <Camera className="w-8 h-8 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">
                          Click to upload or take a photo
                        </p>
                        <p className="text-sm text-muted-foreground">
                          JPG, PNG up to 10MB
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Upload Progress */}
              {uploading && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Uploading...</span>
                    <span className="text-primary">{uploadProgress}%</span>
                  </div>
                  <Progress value={uploadProgress} className="h-2" />
                </div>
              )}

              {/* Pending uploads indicator */}
              {pendingCount > 0 && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-accent/10 border border-accent/30 text-sm">
                  <CloudOff className="w-4 h-4 text-accent-foreground" />
                  <span className="text-accent-foreground font-medium">
                    {pendingCount} image{pendingCount > 1 ? "s" : ""} queued for upload
                  </span>
                  {isOnline && (
                    <Badge variant="outline" className="ml-auto text-xs">Syncing…</Badge>
                  )}
                </div>
              )}

              {/* Analyze Button */}
              <Button 
                className="w-full bg-gradient-nature hover:opacity-90 transition-opacity"
                disabled={!selectedImage || !selectedCrop || uploading || analyzing}
                onClick={handleAnalyze}
              >
                {analyzing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    Analyzing...
                  </>
                ) : uploading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    Uploading...
                  </>
                ) : !isOnline ? (
                  <>
                    <CloudOff className="w-4 h-4 mr-2" />
                    Save for Later (Offline)
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Analyze with AI
                  </>
                )}
              </Button>

              {result && (
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={resetAnalysis}
                >
                  Analyze Another Image
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Results Section */}
          <Card className={`border-border/50 ${result ? "" : "opacity-60"}`}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-primary" />
                Detected Disease Results
              </CardTitle>
              <CardDescription>
                {result ? "Analysis completed" : "Upload an image to see results"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {analyzing ? (
                <div className="flex flex-col items-center justify-center py-12 space-y-4">
                  <div className="relative">
                    <div className="w-16 h-16 rounded-full bg-primary/20 animate-pulse" />
                    <Loader2 className="w-8 h-8 text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-spin" />
                  </div>
                  <p className="text-muted-foreground text-center">
                    AI is analyzing your crop image...
                  </p>
                </div>
              ) : result ? (
                <div className="space-y-6">
                  {/* Health Status */}
                  <div className="flex items-center gap-3 p-4 rounded-lg bg-secondary/50">
                    {result.isHealthy ? (
                      <CheckCircle2 className="w-10 h-10 text-primary" />
                    ) : (
                      <XCircle className="w-10 h-10 text-destructive" />
                    )}
                    <div>
                      <p className="font-heading font-semibold text-lg">
                        {result.diseaseName}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {result.isHealthy ? "Your crop appears healthy" : "Disease detected"}
                      </p>
                    </div>
                  </div>

                  {/* Confidence & Severity */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-lg bg-secondary/30">
                      <p className="text-sm text-muted-foreground mb-1">Confidence</p>
                      <div className="flex items-center gap-2">
                        <span className="font-heading font-bold text-2xl text-foreground">
                          {result.confidenceScore}%
                        </span>
                      </div>
                      <Progress value={result.confidenceScore} className="h-2 mt-2" />
                    </div>
                    <div className="p-4 rounded-lg bg-secondary/30">
                      <p className="text-sm text-muted-foreground mb-1">Severity</p>
                      <Badge className={`${getSeverityColor(result.severity)} text-sm px-3 py-1`}>
                        {result.severity}
                      </Badge>
                    </div>
                  </div>

                  {/* Symptoms */}
                  <div>
                    <h4 className="font-medium text-foreground mb-2 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-harvest" />
                      Observed Symptoms
                    </h4>
                    <p className="text-sm text-muted-foreground leading-relaxed bg-secondary/30 p-3 rounded-lg">
                      {result.symptoms}
                    </p>
                  </div>

                  {/* Brief Recommendations (kept for healthy crops) */}
                  {result.isHealthy && result.recommendations && (
                    <div>
                      <h4 className="font-medium text-foreground mb-2 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-primary" />
                        Recommendations
                      </h4>
                      <p className="text-sm text-muted-foreground leading-relaxed bg-primary/5 p-3 rounded-lg border border-primary/20">
                        {result.recommendations}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                    <Activity className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <p className="text-muted-foreground">
                    Select a crop and upload an image to get AI-powered disease detection
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Remedy & Treatment Section — shown below when disease detected */}
        {result && !result.isHealthy && remedyData && (
          <div className="mt-8">
            <h2 className="font-heading font-bold text-2xl text-foreground mb-6 text-center">
              Remedy & Treatment Suggestions
            </h2>
            <RemedySection diseaseName={result.diseaseName} data={remedyData} />
          </div>
        )}
      </main>
    </div>
  );
};

export default DetectDisease;
