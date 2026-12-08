export interface SoilTypeInfo {
  name: string;
  description: string;
  characteristics: string[];
  bestCrops: string[];
  commonDeficiencies: string[];
  recommendedFertilizers: string[];
  phRange: string;
  color: string;
}

export const soilTypes: SoilTypeInfo[] = [
  {
    name: "Alluvial Soil",
    description: "Found in river plains and deltas. Very fertile and widely cultivated across India.",
    characteristics: ["Rich in potash & lime", "Sandy to loamy texture", "Good water retention", "Easy to till"],
    bestCrops: ["Rice", "Wheat", "Sugarcane", "Maize", "Cotton"],
    commonDeficiencies: ["Nitrogen", "Phosphorus", "Humus"],
    recommendedFertilizers: ["Urea", "DAP", "Vermicompost", "Green manure"],
    phRange: "6.5 – 8.0",
    color: "from-amber-100 to-yellow-50",
  },
  {
    name: "Black Soil (Regur)",
    description: "Also called cotton soil. Self-ploughing clay-rich soil that holds moisture well.",
    characteristics: ["High clay content", "Swells when wet, cracks when dry", "Rich in calcium, magnesium & iron", "Poor drainage"],
    bestCrops: ["Cotton", "Soybean", "Groundnut", "Wheat", "Sunflower"],
    commonDeficiencies: ["Nitrogen", "Phosphorus", "Organic matter"],
    recommendedFertilizers: ["Ammonium sulfate", "Single Super Phosphate (SSP)", "Farm Yard Manure (FYM)", "Neem cake"],
    phRange: "7.0 – 8.5",
    color: "from-gray-200 to-gray-100",
  },
  {
    name: "Red Soil",
    description: "Formed from weathering of crystalline rocks. Common in peninsular India.",
    characteristics: ["Rich in iron oxides", "Sandy to loamy texture", "Well-drained", "Slightly acidic"],
    bestCrops: ["Millets", "Groundnut", "Tobacco", "Pulses", "Potato"],
    commonDeficiencies: ["Nitrogen", "Phosphorus", "Humus", "Lime"],
    recommendedFertilizers: ["NPK complex", "Lime (for acid correction)", "Bone meal", "Compost"],
    phRange: "5.5 – 7.0",
    color: "from-red-100 to-orange-50",
  },
  {
    name: "Laterite Soil",
    description: "Found in areas with heavy rainfall. Hardens when exposed to air.",
    characteristics: ["Rich in iron & aluminium", "Low in nitrogen & potassium", "Acidic nature", "Porous and leached"],
    bestCrops: ["Tea", "Coffee", "Cashew", "Rubber", "Coconut"],
    commonDeficiencies: ["Nitrogen", "Potassium", "Calcium", "Organic matter"],
    recommendedFertilizers: ["Potash fertilizers (MOP)", "Urea", "Lime application", "Green leaf manure"],
    phRange: "4.5 – 6.0",
    color: "from-orange-100 to-red-50",
  },
  {
    name: "Sandy Soil",
    description: "Loose, well-drained soil found in arid and semi-arid regions.",
    characteristics: ["Large particles", "Low water retention", "Good aeration", "Warms up quickly"],
    bestCrops: ["Bajra (Pearl Millet)", "Barley", "Groundnut", "Watermelon", "Dates"],
    commonDeficiencies: ["Nitrogen", "Organic matter", "Moisture", "Most micronutrients"],
    recommendedFertilizers: ["Compost (heavy application)", "Vermicompost", "Drip fertigation with NPK", "Mulching recommended"],
    phRange: "6.0 – 7.5",
    color: "from-yellow-100 to-amber-50",
  },
  {
    name: "Clay Soil",
    description: "Heavy, dense soil with very fine particles. Retains water and nutrients well.",
    characteristics: ["Very fine particles", "High water retention", "Slow drainage", "Difficult to work when wet"],
    bestCrops: ["Rice (paddy)", "Wheat", "Cotton", "Sugarcane", "Lentils"],
    commonDeficiencies: ["Aeration / drainage", "Zinc", "Organic matter"],
    recommendedFertilizers: ["Gypsum (soil amendment)", "FYM / Compost", "Zinc sulfate", "Green manure crops"],
    phRange: "6.5 – 8.0",
    color: "from-stone-200 to-stone-100",
  },
];
