import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import QuickAccessSection from "@/components/QuickAccessSection";
import CropOverviewSection from "@/components/CropOverviewSection";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <HeroSection />
        <QuickAccessSection />
        <CropOverviewSection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
