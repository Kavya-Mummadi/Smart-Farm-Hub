export interface RemedyItem {
  id: string;
  cropName: string;
  diseaseName: string;
  shortDescription: string;
  severity: "Low" | "Medium" | "High";
  diseaseDescription: string;
  symptoms: string[];
  causes: string[];
  organicRemedies: {
    name: string;
    details: string;
    dosage?: string;
    applicationMethod?: string;
  }[];
  chemicalRemedies: {
    name: string;
    details: string;
    dosage?: string;
    applicationMethod?: string;
    safetyWarning?: string;
  }[];
  preventiveMeasures: string[];
  safetyNotes: string[];
}

export const cropRemedies: RemedyItem[] = [
  {
    id: "rice-blast",
    cropName: "Rice",
    diseaseName: "Rice Blast",
    shortDescription: "A fungal disease causing diamond-shaped lesions on leaves, leading to significant yield loss.",
    severity: "High",
    diseaseDescription: "Rice blast is one of the most destructive diseases of rice worldwide. It is caused by the fungus Magnaporthe oryzae and can infect all above-ground parts of the plant including leaves, stems, and panicles.",
    symptoms: [
      "Diamond-shaped lesions with gray centers on leaves",
      "Brown to dark brown spots on leaf blades",
      "Neck rot causing panicle breakage",
      "White or grayish discoloration on nodes",
    ],
    causes: [
      "Fungal infection by Magnaporthe oryzae",
      "High humidity and prolonged leaf wetness",
      "Excess nitrogen fertilization",
      "Planting susceptible varieties",
    ],
    organicRemedies: [
      {
        name: "Neem Oil Spray",
        details: "Neem oil acts as a natural fungicide and helps control blast spread.",
        dosage: "5 ml neem oil per liter of water",
        applicationMethod: "Spray on affected leaves early morning or late evening",
      },
      {
        name: "Trichoderma viride",
        details: "A biocontrol agent that suppresses fungal pathogens in soil and on plant surfaces.",
        dosage: "4 grams per liter of water",
        applicationMethod: "Soil drenching or foliar spray at 15-day intervals",
      },
    ],
    chemicalRemedies: [
      {
        name: "Tricyclazole 75% WP",
        details: "A systemic fungicide highly effective against rice blast.",
        dosage: "0.6 grams per liter of water",
        applicationMethod: "Foliar spray at disease onset, repeat after 15 days if needed",
        safetyWarning: "Use protective gloves and mask. Do not spray near water bodies.",
      },
      {
        name: "Carbendazim 50% WP",
        details: "Broad-spectrum systemic fungicide for blast management.",
        dosage: "1 gram per liter of water",
        applicationMethod: "Spray at first appearance of symptoms",
        safetyWarning: "Maintain a 14-day pre-harvest interval.",
      },
    ],
    preventiveMeasures: [
      "Use blast-resistant rice varieties",
      "Avoid excessive nitrogen fertilizer application",
      "Maintain proper spacing between plants for air circulation",
      "Remove and destroy infected plant debris after harvest",
      "Practice crop rotation with non-host crops",
    ],
    safetyNotes: [
      "Always wear protective equipment when spraying chemicals",
      "Follow recommended dosages strictly to avoid residue on grain",
      "Store pesticides away from food, water, and children",
    ],
  },
  {
    id: "wheat-rust",
    cropName: "Wheat",
    diseaseName: "Yellow Rust (Stripe Rust)",
    shortDescription: "A fungal infection producing yellow-orange stripes on wheat leaves, reducing grain quality.",
    severity: "High",
    diseaseDescription: "Yellow rust, also known as stripe rust, is caused by the fungus Puccinia striiformis. It appears as yellow-orange pustules arranged in stripes along leaf veins and is most damaging in cooler, humid conditions.",
    symptoms: [
      "Yellow-orange pustule stripes on upper leaf surface",
      "Leaves turning yellow and drying prematurely",
      "Reduced grain filling and shriveled kernels",
      "Stunted plant growth in severe cases",
    ],
    causes: [
      "Fungal pathogen Puccinia striiformis",
      "Cool temperatures (10–15°C) with high humidity",
      "Wind-blown spores from infected fields",
      "Growing susceptible wheat varieties",
    ],
    organicRemedies: [
      {
        name: "Sulfur Dust",
        details: "Elemental sulfur is an effective organic fungicide for rust diseases.",
        dosage: "25 kg per hectare",
        applicationMethod: "Dust application early morning when dew is present",
      },
      {
        name: "Garlic Extract Spray",
        details: "Garlic has natural antifungal properties that can slow rust development.",
        dosage: "50 grams crushed garlic soaked in 1 liter water overnight, strain and spray",
        applicationMethod: "Spray on leaves every 7 days at early disease stage",
      },
    ],
    chemicalRemedies: [
      {
        name: "Propiconazole 25% EC",
        details: "A triazole fungicide highly effective against wheat rusts.",
        dosage: "1 ml per liter of water",
        applicationMethod: "Foliar spray at first sign of rust pustules",
        safetyWarning: "Avoid spraying during windy conditions. Use mask and gloves.",
      },
    ],
    preventiveMeasures: [
      "Plant rust-resistant wheat varieties recommended for your region",
      "Early sowing to escape peak rust season",
      "Monitor fields regularly from tillering to heading stage",
      "Remove volunteer wheat plants that harbor the fungus",
    ],
    safetyNotes: [
      "Do not exceed recommended fungicide dosages",
      "Wait at least 21 days after spraying before harvest",
    ],
  },
  {
    id: "tomato-blight",
    cropName: "Tomato",
    diseaseName: "Early Blight",
    shortDescription: "A common fungal disease causing dark concentric rings on tomato leaves and fruit rot.",
    severity: "Medium",
    diseaseDescription: "Early blight, caused by Alternaria solani, is one of the most common diseases in tomato. It primarily attacks older leaves first, causing characteristic target-like spots with concentric rings.",
    symptoms: [
      "Dark brown spots with concentric rings (target-like) on lower leaves",
      "Yellowing of leaves around the spots",
      "Premature leaf drop starting from the bottom",
      "Dark sunken lesions on fruit near the stem end",
    ],
    causes: [
      "Fungal infection by Alternaria solani",
      "Warm, humid weather conditions (24–29°C)",
      "Overhead irrigation wetting foliage",
      "Poor air circulation due to dense planting",
    ],
    organicRemedies: [
      {
        name: "Copper Fungicide (Bordeaux Mixture)",
        details: "A traditional organic-approved fungicide effective against early blight.",
        dosage: "10 grams copper sulfate + 10 grams lime per liter of water",
        applicationMethod: "Spray every 7–10 days starting when conditions favor disease",
      },
      {
        name: "Baking Soda Spray",
        details: "Creates an alkaline environment on leaf surface that inhibits fungal growth.",
        dosage: "1 tablespoon baking soda + few drops liquid soap per liter of water",
        applicationMethod: "Spray weekly on foliage, avoid hot afternoon sun",
      },
    ],
    chemicalRemedies: [
      {
        name: "Mancozeb 75% WP",
        details: "A protective contact fungicide widely used for blight management.",
        dosage: "2.5 grams per liter of water",
        applicationMethod: "Spray at 10-day intervals, starting before disease onset",
        safetyWarning: "Harmful if inhaled. Use mask and avoid contact with skin.",
      },
      {
        name: "Chlorothalonil 75% WP",
        details: "Broad-spectrum fungicide for leaf blight and fruit rot prevention.",
        dosage: "2 grams per liter of water",
        applicationMethod: "Foliar spray at disease onset, repeat after 10 days",
        safetyWarning: "Toxic to fish. Do not spray near ponds or streams.",
      },
    ],
    preventiveMeasures: [
      "Use drip irrigation instead of overhead watering",
      "Mulch around plants to prevent soil splash onto leaves",
      "Remove and destroy infected leaves immediately",
      "Rotate crops — avoid planting tomatoes in the same spot for 2–3 years",
      "Stake or cage plants for better air circulation",
    ],
    safetyNotes: [
      "Wash tomatoes thoroughly before eating if recently sprayed",
      "Follow pre-harvest interval guidelines on fungicide labels",
    ],
  },
  {
    id: "cotton-bollworm",
    cropName: "Cotton",
    diseaseName: "Cotton Bollworm",
    shortDescription: "A devastating pest that bores into cotton bolls, causing significant fiber and yield losses.",
    severity: "High",
    diseaseDescription: "The cotton bollworm (Helicoverpa armigera) is one of the most destructive pests of cotton. Larvae bore into squares, flowers, and bolls, feeding internally and causing extensive damage to developing fiber and seeds.",
    symptoms: [
      "Bore holes in cotton bolls with frass (excrement) visible",
      "Damaged or rotting bolls that fail to open properly",
      "Shed squares and flowers on the ground",
      "Larvae visible inside bolls when opened",
    ],
    causes: [
      "Infestation by Helicoverpa armigera moth larvae",
      "Continuous cotton monoculture",
      "Warm weather during flowering and boll formation",
      "Lack of natural predators due to broad-spectrum pesticide overuse",
    ],
    organicRemedies: [
      {
        name: "Neem Seed Kernel Extract (NSKE)",
        details: "Acts as a feeding deterrent and growth regulator for bollworm larvae.",
        dosage: "5% NSKE solution (50 grams neem kernel powder per liter of water)",
        applicationMethod: "Spray at square formation stage, repeat every 10 days",
      },
      {
        name: "Trichogramma Egg Parasitoids",
        details: "Tiny wasps that parasitize bollworm eggs, preventing larvae from hatching.",
        dosage: "1.5 lakh parasitized eggs per hectare",
        applicationMethod: "Release in field at weekly intervals during flowering",
      },
    ],
    chemicalRemedies: [
      {
        name: "Emamectin Benzoate 5% SG",
        details: "An effective insecticide with translaminar action against bollworms.",
        dosage: "0.4 grams per liter of water",
        applicationMethod: "Spray when pest population crosses economic threshold (1 larva per plant)",
        safetyWarning: "Highly toxic to bees. Do not spray during flowering when bees are active.",
      },
    ],
    preventiveMeasures: [
      "Install pheromone traps to monitor bollworm moth activity",
      "Practice crop rotation to break pest cycles",
      "Plant refuge crops around Bt cotton fields",
      "Hand-pick and destroy visible larvae and damaged bolls",
      "Encourage natural enemies like ladybugs and spiders",
    ],
    safetyNotes: [
      "Never mix insecticides without expert advice",
      "Dispose of empty pesticide containers safely — do not reuse",
      "Maintain buffer zones near beehives and pollinator habitats",
    ],
  },
  {
    id: "maize-stalk-borer",
    cropName: "Maize",
    diseaseName: "Maize Stalk Borer",
    shortDescription: "A stem-boring pest that tunnels through maize stalks, causing lodging and yield reduction.",
    severity: "Medium",
    diseaseDescription: "The maize stalk borer (Chilo partellus) is a major pest of maize. Larvae bore into the stem, disrupting nutrient and water transport, weakening the stalk, and often causing the plant to break or lodge.",
    symptoms: [
      "Small holes in the stem with frass pushed out",
      "Dead heart in young plants (central leaf whorl dies)",
      "Stem breakage (lodging) at borer entry points",
      "Poor cob development and reduced grain filling",
    ],
    causes: [
      "Larval feeding by Chilo partellus moths",
      "Carry-over of pupae in old crop stubble",
      "Late planting during peak moth emergence",
      "Monoculture without crop rotation",
    ],
    organicRemedies: [
      {
        name: "Push-Pull Technology",
        details: "Intercrop maize with Desmodium (silverleaf) to repel stalk borers, and plant Napier grass around borders to attract them away.",
        applicationMethod: "Plant Desmodium between maize rows and Napier grass as a border crop",
      },
      {
        name: "Bacillus thuringiensis (Bt) Spray",
        details: "A biological insecticide containing bacteria toxic to borer larvae.",
        dosage: "2 grams per liter of water",
        applicationMethod: "Apply into the leaf whorl at early infestation stage",
      },
    ],
    chemicalRemedies: [
      {
        name: "Carbofuran 3% CG (Granules)",
        details: "Applied directly into the leaf whorl to target stem borer larvae.",
        dosage: "8–10 granules per plant whorl",
        applicationMethod: "Drop granules into the whorl at 20–25 days after germination",
        safetyWarning: "Highly toxic. Handle with gloves. Keep away from animals and water sources.",
      },
    ],
    preventiveMeasures: [
      "Remove and destroy old maize stalks and stubble after harvest",
      "Practice early planting to avoid peak moth season",
      "Use stalk borer-resistant maize varieties if available",
      "Intercrop with legumes to confuse egg-laying moths",
    ],
    safetyNotes: [
      "Carbofuran is highly toxic — never apply without protective gear",
      "Keep livestock away from treated fields for at least 3 weeks",
    ],
  },
  {
    id: "rice-sheath-blight",
    cropName: "Rice",
    diseaseName: "Sheath Blight",
    shortDescription: "A soil-borne fungal disease causing irregular lesions on rice leaf sheaths.",
    severity: "Medium",
    diseaseDescription: "Sheath blight, caused by Rhizoctonia solani, is the second most important disease of rice after blast. The fungus infects the leaf sheath near the water line and spreads upward under warm, humid conditions.",
    symptoms: [
      "Oval or irregular greenish-gray lesions on leaf sheaths",
      "Lesions enlarge and merge, causing leaf sheath to rot",
      "Sclerotia (small brown balls) visible on infected tissue",
      "Premature leaf drying and poor grain filling",
    ],
    causes: [
      "Soil-borne fungus Rhizoctonia solani",
      "Dense planting and high nitrogen levels",
      "Warm temperatures (28–32°C) with high humidity",
      "Waterlogged conditions in paddy fields",
    ],
    organicRemedies: [
      {
        name: "Pseudomonas fluorescens",
        details: "A beneficial bacterium that suppresses Rhizoctonia solani in soil.",
        dosage: "10 grams per liter of water",
        applicationMethod: "Spray on leaf sheaths at tillering and booting stages",
      },
    ],
    chemicalRemedies: [
      {
        name: "Hexaconazole 5% EC",
        details: "A triazole fungicide effective against sheath blight.",
        dosage: "2 ml per liter of water",
        applicationMethod: "Spray targeting the lower canopy at disease onset",
        safetyWarning: "Avoid skin contact. Wash hands and face after application.",
      },
    ],
    preventiveMeasures: [
      "Avoid excessive nitrogen application",
      "Maintain optimum plant spacing (20×15 cm)",
      "Drain fields periodically to reduce humidity",
      "Remove sclerotia from soil surface before transplanting",
    ],
    safetyNotes: [
      "Store fungicides in original labeled containers",
      "Do not eat, drink, or smoke during pesticide application",
    ],
  },
  {
    id: "tomato-leaf-curl",
    cropName: "Tomato",
    diseaseName: "Tomato Leaf Curl Virus",
    shortDescription: "A viral disease spread by whiteflies causing upward curling and stunting of tomato plants.",
    severity: "High",
    diseaseDescription: "Tomato leaf curl virus (ToLCV) is transmitted by the whitefly Bemisia tabaci. Infected plants show severe leaf curling, yellowing, and stunted growth, often with near-total yield loss in severe cases.",
    symptoms: [
      "Upward curling and cupping of leaves",
      "Yellowing of leaf margins",
      "Severe stunting of plants",
      "Reduced fruit set or no fruiting at all",
    ],
    causes: [
      "Begomovirus transmitted by whitefly (Bemisia tabaci)",
      "Continuous tomato cultivation attracting whitefly populations",
      "Warm, dry weather favoring whitefly multiplication",
      "Infected seedlings from nurseries",
    ],
    organicRemedies: [
      {
        name: "Yellow Sticky Traps",
        details: "Attract and trap whiteflies, reducing their population in the field.",
        dosage: "12–15 traps per acre",
        applicationMethod: "Place at plant canopy height throughout the field",
      },
      {
        name: "Neem Oil Spray",
        details: "Repels whiteflies and disrupts their feeding and reproduction.",
        dosage: "5 ml neem oil per liter of water",
        applicationMethod: "Spray on undersides of leaves every 7 days",
      },
    ],
    chemicalRemedies: [
      {
        name: "Imidacloprid 17.8% SL",
        details: "A systemic insecticide effective against whiteflies.",
        dosage: "0.3 ml per liter of water",
        applicationMethod: "Spray at seedling stage and repeat at 15-day intervals",
        safetyWarning: "Toxic to bees. Spray in early morning or late evening when bees are inactive.",
      },
    ],
    preventiveMeasures: [
      "Use virus-resistant or tolerant tomato varieties",
      "Raise seedlings under insect-proof net nurseries",
      "Remove and destroy infected plants immediately",
      "Avoid planting tomatoes near other infected solanaceous crops",
      "Maintain field hygiene — remove weed hosts of whiteflies",
    ],
    safetyNotes: [
      "There is no cure for viral infections — management focuses on vector control",
      "Destroy infected plants by burning, not composting",
    ],
  },
  {
    id: "wheat-powdery-mildew",
    cropName: "Wheat",
    diseaseName: "Powdery Mildew",
    shortDescription: "A fungal disease causing white powdery patches on wheat leaves and stems.",
    severity: "Low",
    diseaseDescription: "Powdery mildew of wheat is caused by the fungus Blumeria graminis f. sp. tritici. It appears as white to grayish powdery coating on leaves and can reduce photosynthesis, but is generally less damaging than rusts.",
    symptoms: [
      "White to gray powdery patches on upper leaf surface",
      "Patches spread to cover entire leaf blades",
      "Yellowing and premature drying of affected leaves",
      "Reduced tillering in severe early infections",
    ],
    causes: [
      "Fungal pathogen Blumeria graminis",
      "Moderate temperatures (15–22°C) with high humidity",
      "Dense canopy with poor air circulation",
      "Excessive nitrogen fertilization",
    ],
    organicRemedies: [
      {
        name: "Milk Spray",
        details: "Milk proteins create an antiseptic effect against powdery mildew fungi.",
        dosage: "1 part milk to 9 parts water",
        applicationMethod: "Spray on affected leaves weekly in morning sunlight",
      },
    ],
    chemicalRemedies: [
      {
        name: "Sulfur 80% WP",
        details: "An inexpensive and effective fungicide for powdery mildew.",
        dosage: "3 grams per liter of water",
        applicationMethod: "Spray at first appearance of symptoms, repeat after 10 days",
        safetyWarning: "Do not apply in temperatures above 35°C to avoid leaf burn.",
      },
    ],
    preventiveMeasures: [
      "Choose powdery mildew-resistant wheat varieties",
      "Avoid excessive nitrogen — use balanced fertilization",
      "Ensure adequate spacing for air movement",
      "Destroy crop residue after harvest",
    ],
    safetyNotes: [
      "Sulfur is generally safe but can irritate eyes and skin",
      "Apply early for best results — advanced infections are harder to control",
    ],
  },
  {
    id: "cotton-leaf-curl",
    cropName: "Cotton",
    diseaseName: "Cotton Leaf Curl Disease (CLCuD)",
    shortDescription: "A viral disease transmitted by whiteflies causing severe leaf curling and stunting in cotton.",
    severity: "High",
    diseaseDescription: "Cotton leaf curl disease is caused by a complex of begomoviruses transmitted by whitefly. It is one of the most devastating diseases of cotton in South Asia, causing upward leaf curling, vein thickening, and formation of cup-shaped enations on leaves.",
    symptoms: [
      "Upward and downward curling of leaves",
      "Thickening of leaf veins (vein swelling)",
      "Cup-shaped leaf-like outgrowths (enations) on undersides of leaves",
      "Severely stunted plants with reduced boll formation",
    ],
    causes: [
      "Begomovirus complex transmitted by whitefly (Bemisia tabaci)",
      "Growing susceptible cotton varieties",
      "Late-season whitefly migration from other crops",
      "Warm and humid conditions favoring vector multiplication",
    ],
    organicRemedies: [
      {
        name: "Neem-Based Sprays",
        details: "Neem formulations deter whitefly feeding and oviposition.",
        dosage: "3–5 ml neem oil per liter of water",
        applicationMethod: "Spray undersides of leaves every 7–10 days",
      },
      {
        name: "Companion Planting with Marigold",
        details: "Marigold plants repel whiteflies and attract beneficial insects.",
        applicationMethod: "Plant marigold rows along field borders and between cotton rows",
      },
    ],
    chemicalRemedies: [
      {
        name: "Thiamethoxam 25% WG",
        details: "A neonicotinoid insecticide for whitefly control.",
        dosage: "0.2 grams per liter of water",
        applicationMethod: "Foliar spray at early pest detection, rotate with other chemistries",
        safetyWarning: "Harmful to pollinators. Apply in evening hours only.",
      },
    ],
    preventiveMeasures: [
      "Plant CLCuD-resistant or tolerant cotton varieties",
      "Uproot and destroy infected plants early to prevent virus spread",
      "Use seed treatment with systemic insecticides to protect seedlings",
      "Maintain a host-free period between cotton seasons",
    ],
    safetyNotes: [
      "Viral diseases cannot be cured — focus on prevention and vector control",
      "Avoid continuous use of same insecticide to prevent resistance in whiteflies",
    ],
  },
  {
    id: "maize-fall-armyworm",
    cropName: "Maize",
    diseaseName: "Fall Armyworm",
    shortDescription: "An invasive caterpillar pest that rapidly destroys maize whorls and can devastate entire fields.",
    severity: "High",
    diseaseDescription: "Fall armyworm (Spodoptera frugiperda) is a highly destructive invasive pest that has spread across Africa and Asia. Larvae feed voraciously on maize leaves, particularly in the whorl, and can cause severe defoliation and yield losses of 30–70%.",
    symptoms: [
      "Ragged feeding damage on leaves, especially in the whorl",
      "Large amounts of frass (sawdust-like excrement) in the whorl",
      "Windowpane effect on young leaves (translucent patches)",
      "Larvae (green to brown caterpillars with inverted Y on head) visible in the whorl",
    ],
    causes: [
      "Invasive pest Spodoptera frugiperda migrating from infested regions",
      "Warm climates allowing year-round breeding",
      "Maize monoculture providing continuous food source",
      "Lack of natural predators in newly invaded areas",
    ],
    organicRemedies: [
      {
        name: "Ash + Lime Mixture",
        details: "Traditional method — applying ash into the whorl suffocates small larvae.",
        dosage: "A pinch of wood ash mixed with lime into each plant whorl",
        applicationMethod: "Apply early morning when larvae are small (1st–2nd instar)",
      },
      {
        name: "Bacillus thuringiensis (Bt) Spray",
        details: "A natural bacterial insecticide highly effective against young armyworm larvae.",
        dosage: "2 grams per liter of water",
        applicationMethod: "Spray directly into the whorl during early infestation",
      },
    ],
    chemicalRemedies: [
      {
        name: "Chlorantraniliprole 18.5% SC",
        details: "A modern, reduced-risk insecticide very effective against fall armyworm.",
        dosage: "0.4 ml per liter of water",
        applicationMethod: "Spray into the whorl at early larval stage, one application usually sufficient",
        safetyWarning: "Relatively safe for beneficial insects but follow label precautions.",
      },
    ],
    preventiveMeasures: [
      "Scout fields regularly from germination — check 20 random plants",
      "Intercrop maize with beans or cowpeas to reduce infestation",
      "Encourage natural predators (ants, earwigs, birds)",
      "Destroy crop residues after harvest to break pest cycle",
      "Use pheromone traps to monitor adult moth activity",
    ],
    safetyNotes: [
      "Act early — fall armyworm is much easier to control as small larvae",
      "Rotate insecticides to prevent resistance development",
      "Report new infestations to local agricultural extension officers",
    ],
  },
];

export const cropTypes = ["Rice", "Wheat", "Tomato", "Cotton", "Maize"] as const;
export const treatmentTypes = ["Organic", "Chemical", "Both"] as const;
export const severityLevels = ["Low", "Medium", "High"] as const;
