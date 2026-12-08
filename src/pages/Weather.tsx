import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Leaf, ArrowLeft, Thermometer, Droplets, CloudRain, Wind,
  AlertTriangle, Sun, CloudSnow, Bug, Flame, Snowflake, MapPin, RefreshCw,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useWeather, type WeatherAlert } from "@/hooks/useWeather";

const alertIcons: Record<WeatherAlert["type"], typeof AlertTriangle> = {
  heavy_rain: CloudRain,
  drought: Sun,
  pest_risk: Bug,
  heat_wave: Flame,
  frost: Snowflake,
};

const severityColors: Record<WeatherAlert["severity"], string> = {
  low: "bg-primary/10 text-primary border-primary/30",
  medium: "bg-accent/20 text-accent-foreground border-accent/40",
  high: "bg-destructive/10 text-destructive border-destructive/30",
};

const Weather = () => {
  const { weather, loading, error, fetchWeather } = useWeather();
  const [locationName, setLocationName] = useState("India (Default)");

  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLocationName("Your Location");
          fetchWeather(pos.coords.latitude, pos.coords.longitude);
        },
        () => fetchWeather()
      );
    } else {
      fetchWeather();
    }
  }, [fetchWeather]);

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    const today = new Date();
    if (d.toDateString() === today.toDateString()) return "Today";
    const tmr = new Date(today);
    tmr.setDate(tmr.getDate() + 1);
    if (d.toDateString() === tmr.toDateString()) return "Tomorrow";
    return d.toLocaleDateString("en-IN", { weekday: "short", month: "short", day: "numeric" });
  };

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
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-heading font-bold text-3xl text-foreground mb-1">
              Weather & Alerts
            </h1>
            <p className="text-muted-foreground flex items-center gap-1.5">
              <MapPin className="w-4 h-4" /> {locationName}
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => fetchWeather()} disabled={loading}>
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>

        {error && (
          <Card className="mb-6 border-destructive/30 bg-destructive/5">
            <CardContent className="py-4 text-sm text-destructive">
              {error}. Using default location data.
            </CardContent>
          </Card>
        )}

        {loading && !weather ? (
          <div className="grid gap-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-32" />)}
            </div>
            <Skeleton className="h-48" />
            <Skeleton className="h-64" />
          </div>
        ) : weather ? (
          <div className="space-y-8">
            {/* Current Conditions */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="border-border/50">
                <CardContent className="p-5 flex flex-col items-center text-center">
                  <div className="w-12 h-12 rounded-xl bg-destructive/10 flex items-center justify-center mb-3">
                    <Thermometer className="w-6 h-6 text-destructive" />
                  </div>
                  <p className="text-2xl font-bold text-foreground">{weather.temperature}°C</p>
                  <p className="text-xs text-muted-foreground mt-1">Temperature</p>
                </CardContent>
              </Card>

              <Card className="border-border/50">
                <CardContent className="p-5 flex flex-col items-center text-center">
                  <div className="w-12 h-12 rounded-xl bg-sky/10 flex items-center justify-center mb-3">
                    <Droplets className="w-6 h-6 text-sky" />
                  </div>
                  <p className="text-2xl font-bold text-foreground">{weather.humidity}%</p>
                  <p className="text-xs text-muted-foreground mt-1">Humidity</p>
                </CardContent>
              </Card>

              <Card className="border-border/50">
                <CardContent className="p-5 flex flex-col items-center text-center">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-3">
                    <CloudRain className="w-6 h-6 text-primary" />
                  </div>
                  <p className="text-2xl font-bold text-foreground">{weather.rainfall}mm</p>
                  <p className="text-xs text-muted-foreground mt-1">Rainfall</p>
                </CardContent>
              </Card>

              <Card className="border-border/50">
                <CardContent className="p-5 flex flex-col items-center text-center">
                  <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center mb-3">
                    <Wind className="w-6 h-6 text-muted-foreground" />
                  </div>
                  <p className="text-2xl font-bold text-foreground">{weather.windSpeed} km/h</p>
                  <p className="text-xs text-muted-foreground mt-1">Wind Speed</p>
                </CardContent>
              </Card>
            </div>

            {/* Alerts */}
            <div>
              <h2 className="font-heading font-semibold text-xl text-foreground mb-4 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-accent" />
                Farming Alerts
              </h2>
              <div className="space-y-3">
                {weather.alerts.map((alert, i) => {
                  const Icon = alertIcons[alert.type];
                  return (
                    <Card key={i} className={`border ${severityColors[alert.severity].split(" ").filter(c => c.startsWith("border")).join(" ")}`}>
                      <CardContent className="p-4 flex gap-4">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${severityColors[alert.severity].split(" ").slice(0, 1).join(" ")}`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="font-semibold text-sm text-foreground">{alert.title}</p>
                            <Badge variant="outline" className={`text-xs ${severityColors[alert.severity]}`}>
                              {alert.severity}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground leading-relaxed">{alert.message}</p>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>

            {/* 7-Day Forecast */}
            <div>
              <h2 className="font-heading font-semibold text-xl text-foreground mb-4">
                7-Day Forecast
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                {weather.forecast.map((day) => (
                  <Card key={day.date} className="border-border/50">
                    <CardContent className="p-4 text-center space-y-2">
                      <p className="text-xs font-medium text-muted-foreground">{formatDate(day.date)}</p>
                      <p className="text-sm font-semibold text-foreground">
                        {Math.round(day.tempMax)}° / {Math.round(day.tempMin)}°
                      </p>
                      <p className="text-xs text-muted-foreground">{day.description}</p>
                      {day.rainfall > 0 && (
                        <p className="text-xs text-sky flex items-center justify-center gap-1">
                          <Droplets className="w-3 h-3" /> {day.rainfall}mm
                        </p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </main>
    </div>
  );
};

export default Weather;
