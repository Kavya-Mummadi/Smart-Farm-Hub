import CropCard from "./CropCard";
import riceImage from "@/assets/crops/rice.jpg";
import wheatImage from "@/assets/crops/wheat.jpg";
import maizeImage from "@/assets/crops/maize.jpg";
import cottonImage from "@/assets/crops/cotton.jpg";

const CropOverviewSection = () => {
  const crops = [
    {
      name: "Rice",
      season: "Kharif (June - November)",
      diseases: ["Blast", "Brown Spot", "Sheath Blight"],
      image: riceImage,
    },
    {
      name: "Wheat",
      season: "Rabi (October - March)",
      diseases: ["Rust", "Powdery Mildew", "Karnal Bunt"],
      image: wheatImage,
    },
    {
      name: "Maize",
      season: "Kharif & Rabi",
      diseases: ["Northern Leaf Blight", "Stalk Rot", "Downy Mildew"],
      image: maizeImage,
    },
    {
      name: "Cotton",
      season: "Kharif (April - September)",
      diseases: ["Leaf Curl Virus", "Bacterial Blight", "Boll Rot"],
      image: cottonImage,
    },
  ];

  return (
    <section id="crops" className="py-16 md:py-20 bg-secondary/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="font-heading font-bold text-3xl md:text-4xl text-foreground mb-4">
            Crop Overview
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Explore common crops and learn about their growing seasons and potential disease threats.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {crops.map((crop, index) => (
            <div 
              key={crop.name}
              className="animate-fade-in-up"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <CropCard {...crop} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CropOverviewSection;
