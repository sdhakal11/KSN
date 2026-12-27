import type { Locale } from "./config";

const en = {
  site: {
    name: "Krishi Sansar Nepal",
    shortName: "KSN",
    description:
      "Eicher tractors, harvesters, rice transplanters, threshers, rotavators and other farm machinery, sold and serviced at our shops across Nepal.",
  },
  nav: {
    home: "Home",
    products: "Products",
    branches: "Branches",
    switchTo: "नेपाली",
    switchLabel: "नेपालीमा हेर्नुहोस्",
    back: "Back",
  },
  home: {
    location: "Based in Birtamod, Jhapa",
    heroTitle: "Farm machinery you can rely on",
    heroText:
      "Tractors, harvesters, rice transplanters, threshers and more. See prices and check which branch has it in stock before you travel.",
    browseProducts: "Browse products",
    findBranch: "Find a branch",
    categoriesTitle: "What we sell",
    featuredTitle: "Popular machines",
    viewAll: "View all products",
    whyTitle: "Why buy from Krishi Sansar Nepal",
    why: [
      { title: "Wide range", text: "From tractors and harvesters to brush cutters, in one place." },
      { title: "Repair and service", text: "Our mechanics service what we sell." },
      { title: "Branches across Nepal", text: "Buy and get service close to home." },
      { title: "Trusted brands", text: "Eicher tractors, Maschio rotavators, Rabindra threshers and Dasmesh harvesters." },
    ],
    statBranches: (n: number) => (n === 1 ? "1 branch" : `${n} branches`),
    statProducts: (n: number) => (n === 1 ? "1 machine listed" : `${n} machines listed`),
    statService: "Repair and service",
    branchesTitle: "Our branches",
    branchesText: "Call the branch nearest to you to ask about a machine or book a visit.",
    allBranches: (n: number) => `See all ${n} branches`,
  },
  product: {
    startingFrom: "Starting from",
    callForPrice: "Call for price",
    currency: "Rs.",
    availableAt: (n: number) => (n === 1 ? "At 1 branch" : `At ${n} branches`),
    notAvailable: "Ask a branch about availability",
    specs: "Specifications",
    availability: "Where to buy",
    availabilityNote: "Stock changes quickly. Call the branch to confirm before you visit.",
    notSoldAnywhere: "Not listed at any branch right now. Call us and we will check.",
    call: "Call",
    whatsapp: "WhatsApp",
    whatsappMessage: (product: string) => `Hello, I'm interested in ${product}. Is it available?`,
    backToProducts: "All products",
    brand: "Brand",
    category: "Category",
    noPhoto: "Photo coming soon",
    priceNote: "Final price depends on model and options. Call a branch for an exact quote.",
  },
  stock: {
    in: "In stock",
    low: "Low stock",
    out: "Out of stock",
  },
  catalog: {
    title: "Products",
    intro: "Prices shown are starting prices. Filter by branch to see what is available near you.",
    search: "Search by name or brand",
    category: "Category",
    brand: "Brand",
    branch: "Branch",
    allCategories: "All categories",
    allBrands: "All brands",
    allBranches: "All branches",
    inStockOnly: "In stock only",
    results: (n: number) => (n === 1 ? "1 product" : `${n} products`),
    resultsOne: "1 product",
    resultsOther: "{n} products",
    noResults: "No products match these filters.",
    clearFilters: "Clear filters",
  },
  branches: {
    title: "Our branches",
    intro: "Visit or call any branch. Each one sells and services farm equipment.",
    phone: "Phone",
    hours: "Opening hours",
    address: "Address",
    openMap: "Open in Google Maps",
    seeProducts: "See products at this branch",
    inStock: (n: number) => `${n} in stock`,
    whatsapp: "WhatsApp",
  },
  footer: {
    contact: "Contact",
    email: "Email",
    rights: "All rights reserved.",
  },
  notFound: {
    title: "Page not found",
    text: "This page doesn't exist or the product was removed.",
    back: "Go to home page",
  },
  error: {
    title: "Something went wrong",
    text: "We couldn't load this page. Please try again in a moment.",
    retry: "Try again",
  },
};

export type Dictionary = typeof en;

const ne: Dictionary = {
  site: {
    name: "कृषि संसार नेपाल",
    shortName: "KSN",
    description:
      "आइसर ट्र्याक्टर, हार्भेस्टर, धान रोपाइँ मेसिन, थ्रेसर, रोटाभेटर र अन्य कृषि यन्त्र, नेपालभरका हाम्रा पसलहरूमा बिक्री र मर्मत।",
  },
  nav: {
    home: "गृहपृष्ठ",
    products: "उत्पादनहरू",
    branches: "शाखाहरू",
    switchTo: "English",
    switchLabel: "View in English",
    back: "पछाडि",
  },
  home: {
    location: "बिर्तामोड, झापा",
    heroTitle: "भरपर्दो कृषि यन्त्र",
    heroText:
      "ट्र्याक्टर, हार्भेस्टर, धान रोपाइँ मेसिन, थ्रेसर र अरू धेरै। मूल्य हेर्नुहोस् र जानुअघि कुन शाखामा उपलब्ध छ जाँच गर्नुहोस्।",
    browseProducts: "उत्पादनहरू हेर्नुहोस्",
    findBranch: "शाखा खोज्नुहोस्",
    categoriesTitle: "हामी के बेच्छौं",
    featuredTitle: "लोकप्रिय यन्त्रहरू",
    viewAll: "सबै उत्पादन हेर्नुहोस्",
    whyTitle: "कृषि संसार नेपालबाटै किन किन्ने",
    why: [
      { title: "धेरै विकल्प", text: "ट्र्याक्टर र हार्भेस्टरदेखि ब्रस कटरसम्म, एकै ठाउँमा।" },
      { title: "मर्मत र सर्भिस", text: "हामीले बेचेका यन्त्र हाम्रै मिस्त्रीले सर्भिस गर्छन्।" },
      { title: "नेपालभर शाखा", text: "घर नजिकै किन्नुहोस् र सर्भिस पाउनुहोस्।" },
      { title: "भरपर्दो ब्रान्ड", text: "आइसर ट्र्याक्टर, मास्चियो रोटाभेटर, रवीन्द्र थ्रेसर र दशमेश हार्भेस्टर।" },
    ],
    statBranches: (n: number) => `${toNepaliDigits(n)} शाखा`,
    statProducts: (n: number) => `${toNepaliDigits(n)} यन्त्र सूचीमा`,
    statService: "मर्मत र सर्भिस",
    branchesTitle: "हाम्रा शाखाहरू",
    branchesText: "कुनै यन्त्रबारे सोध्न वा भेट्न आउन नजिकको शाखामा फोन गर्नुहोस्।",
    allBranches: (n: number) => `सबै ${toNepaliDigits(n)} शाखा हेर्नुहोस्`,
  },
  product: {
    startingFrom: "सुरुवाती मूल्य",
    callForPrice: "मूल्यका लागि फोन गर्नुहोस्",
    currency: "रु.",
    availableAt: (n: number) => `${toNepaliDigits(n)} शाखामा`,
    notAvailable: "उपलब्धताबारे शाखामा सोध्नुहोस्",
    specs: "विवरण",
    availability: "कहाँ किन्ने",
    availabilityNote: "स्टक छिटो परिवर्तन हुन्छ। आउनुअघि शाखामा फोन गरेर पक्का गर्नुहोस्।",
    notSoldAnywhere: "अहिले कुनै शाखामा सूचीकृत छैन। फोन गर्नुहोस्, हामी जाँच गर्छौं।",
    call: "फोन",
    whatsapp: "WhatsApp",
    whatsappMessage: (product: string) => `नमस्ते, मलाई ${product} मा रुचि छ। उपलब्ध छ?`,
    backToProducts: "सबै उत्पादन",
    brand: "ब्रान्ड",
    category: "प्रकार",
    noPhoto: "फोटो छिट्टै आउँदैछ",
    priceNote: "अन्तिम मूल्य मोडेल र विकल्पमा भर पर्छ। ठ्याक्कै मूल्यका लागि शाखामा फोन गर्नुहोस्।",
  },
  stock: {
    in: "स्टकमा छ",
    low: "थोरै बाँकी",
    out: "स्टकमा छैन",
  },
  catalog: {
    title: "उत्पादनहरू",
    intro: "देखाइएका मूल्य सुरुवाती मूल्य हुन्। नजिकै के उपलब्ध छ हेर्न शाखा छान्नुहोस्।",
    search: "नाम वा ब्रान्डले खोज्नुहोस्",
    category: "प्रकार",
    brand: "ब्रान्ड",
    branch: "शाखा",
    allCategories: "सबै प्रकार",
    allBrands: "सबै ब्रान्ड",
    allBranches: "सबै शाखा",
    inStockOnly: "स्टकमा भएका मात्र",
    results: (n: number) => `${toNepaliDigits(n)} उत्पादन`,
    resultsOne: "{n} उत्पादन",
    resultsOther: "{n} उत्पादन",
    noResults: "यी फिल्टरसँग मिल्ने उत्पादन छैन।",
    clearFilters: "फिल्टर हटाउनुहोस्",
  },
  branches: {
    title: "हाम्रा शाखाहरू",
    intro: "जुनसुकै शाखामा आउनुहोस् वा फोन गर्नुहोस्। हरेक शाखामा कृषि उपकरण बिक्री र मर्मत हुन्छ।",
    phone: "फोन",
    hours: "खुल्ने समय",
    address: "ठेगाना",
    openMap: "गुगल म्यापमा हेर्नुहोस्",
    seeProducts: "यो शाखाका उत्पादन हेर्नुहोस्",
    inStock: (n: number) => `${toNepaliDigits(n)} स्टकमा`,
    whatsapp: "WhatsApp",
  },
  footer: {
    contact: "सम्पर्क",
    email: "इमेल",
    rights: "सर्वाधिकार सुरक्षित।",
  },
  notFound: {
    title: "पृष्ठ भेटिएन",
    text: "यो पृष्ठ छैन वा उत्पादन हटाइएको छ।",
    back: "गृहपृष्ठमा जानुहोस्",
  },
  error: {
    title: "केही गडबड भयो",
    text: "यो पृष्ठ खोल्न सकिएन। केही बेरमा फेरि प्रयास गर्नुहोस्।",
    retry: "फेरि प्रयास गर्नुहोस्",
  },
};

function toNepaliDigits(n: number): string {
  return new Intl.NumberFormat("ne-NP", { useGrouping: false }).format(n);
}

const dictionaries: Record<Locale, Dictionary> = { en, ne };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}
