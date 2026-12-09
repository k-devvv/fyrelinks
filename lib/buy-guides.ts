export type GuideGroup =
  | "Home Appliances"
  | "WFH & Computing"
  | "Kitchen & Daily Gear";

export interface GuideFieldOption {
  value: string;
  label: string;
}

export interface GuideField {
  id: string;
  label: string;
  defaultValue: string;
  options: GuideFieldOption[];
}

export interface GuideTier {
  label: string;
  priceBand: string;
  note: string;
  goSlug: string;
}

export interface GuideFaq {
  question: string;
  answer: string;
}

export interface BuyGuide {
  slug: string;
  title: string;
  shortTitle: string;
  group: GuideGroup;
  summary: string;
  fields: GuideField[];
  tiers: GuideTier[];
  avoidMistakes: string[];
  faqs: GuideFaq[];
}

export interface GuideRecommendation {
  headline: string;
  summary: string;
  specs: Array<{ label: string; value: string }>;
  goSlug: string;
  ctaLabel: string;
}

export const BUY_GUIDES: BuyGuide[] = [
  {
    slug: "ac-tonnage",
    title: "Air Conditioner Tonnage & Star Rating Matcher (India)",
    shortTitle: "Air Conditioners",
    group: "Home Appliances",
    summary:
      "Calculate the right inverter split AC tonnage (1T, 1.5T, or 2T) and BEE star rating for Indian room sizes, top-floor heat, and daily runtime.",
    fields: [
      {
        id: "roomSize",
        label: "Room size (sq ft)",
        defaultValue: "150",
        options: [
          { value: "100", label: "Up to 110 sq ft (small bedroom)" },
          { value: "150", label: "110–170 sq ft (standard bedroom)" },
          { value: "220", label: "170–260 sq ft (living room / master)" },
        ],
      },
      {
        id: "sunlight",
        label: "Floor & sunlight exposure",
        defaultValue: "normal",
        options: [
          { value: "normal", label: "Shaded / middle floor" },
          { value: "hot", label: "Top floor or harsh west-facing sun" },
        ],
      },
      {
        id: "hours",
        label: "Daily usage",
        defaultValue: "8plus",
        options: [
          { value: "short", label: "Under 4 hours/day" },
          { value: "8plus", label: "6–10+ hours/day (night + WFH)" },
        ],
      },
    ],
    tiers: [
      {
        label: "1 Ton Inverter Split",
        priceBand: "Compact bedrooms",
        note: "Sufficient for shaded rooms up to 110 sq ft; avoids oversizing short-cycling.",
        goSlug: "amazon-in-ac-1t",
      },
      {
        label: "1.5 Ton 5-Star Inverter",
        priceBand: "Most Indian bedrooms",
        note: "Best balance of cooling reserve and lower electricity bills for 6+ hrs/day.",
        goSlug: "amazon-in-ac-15t-5star",
      },
      {
        label: "2 Ton Inverter Split",
        priceBand: "Living rooms & top floors",
        note: "Needed above 170 sq ft or hot top-floor rooms with direct roof heat.",
        goSlug: "amazon-in-ac-2t",
      },
    ],
    avoidMistakes: [
      "Buying a 1 Ton unit for a sun-facing 150 sq ft room forces the compressor to stay at 100% load.",
      "Paying extra for 5-Star rarely pays back if the AC runs under 3 hours a day.",
      "Check copper condenser coils and stabilizer-free operating voltage range (e.g., 145V–290V).",
    ],
    faqs: [
      {
        question: "Is 1.5 Ton enough for a 150 sq ft top-floor room?",
        answer:
          "A 1.5 Ton unit handles 150 sq ft on middle floors, but direct roof heat and west-facing windows often push peak load into 1.8–2.0 Ton territory.",
      },
      {
        question: "3-Star vs 5-Star inverter AC: which saves more money?",
        answer:
          "For 8+ hours of daily cooling across Indian summers, 5-Star ISEER efficiency typically pays back the upfront difference within 2 to 3 seasons.",
      },
      {
        question: "Do inverter ACs still need an external voltage stabilizer?",
        answer:
          "Check the product's rated stabilizer-free range. Areas with frequent dips below 140V or surges still benefit from a dedicated AC voltage stabilizer.",
      },
    ],
  },
  {
    slug: "inverter-ups",
    title: "Home Inverter & Wi-Fi UPS Sizing Calculator (India)",
    shortTitle: "Inverters & UPS",
    group: "Home Appliances",
    summary:
      "Size your pure sine-wave inverter VA rating and battery Ah (or mini router UPS) based on fans, LED lights, laptops, and local power-cut duration.",
    fields: [
      {
        id: "load",
        label: "What must stay on during a cut?",
        defaultValue: "wfh",
        options: [
          { value: "wifi", label: "Wi-Fi router & ONT modem only" },
          { value: "wfh", label: "2 fans + 4 LEDs + Wi-Fi + 1 laptop" },
          { value: "heavy", label: "4+ fans + TV/desktop + fridge/lights" },
        ],
      },
      {
        id: "hours",
        label: "Typical power-cut duration",
        defaultValue: "medium",
        options: [
          { value: "short", label: "Under 2 hours" },
          { value: "medium", label: "2–5 hours" },
        ],
      },
    ],
    tiers: [
      {
        label: "12V Mini Router UPS",
        priceBand: "Under ₹2,500",
        note: "Keeps dual-band routers & fiber ONTs online seamlessly without switching lag.",
        goSlug: "amazon-in-ups-router",
      },
      {
        label: "900VA–1100VA Pure Sine Wave + 150Ah",
        priceBand: "1BHK / 2BHK WFH",
        note: "Clean sine-wave output protects laptop chargers, fans, and routers.",
        goSlug: "amazon-in-inverter-900va",
      },
      {
        label: "1500VA+ Double-Battery Setup",
        priceBand: "3BHK / heavy WFH",
        note: "Required for desktop PCs, multiple rooms, or 4+ hour outages.",
        goSlug: "amazon-in-inverter-1500va",
      },
    ],
    avoidMistakes: [
      "Avoid square-wave inverters for laptops or BLDC fans—they cause humming and heat.",
      "Switching an inverter from 'Appliance/Normal' to 'UPS mode' prevents desktop/router reboots during grid drops.",
      "Do not plug geysers, irons, or ACs into standard single-battery home inverters.",
    ],
    faqs: [
      {
        question: "Why does my Wi-Fi router still restart when the inverter kicks in?",
        answer:
          "Standard 'Eco/Normal' mode takes ~20–40ms to switch. Switching the inverter to UPS mode or adding a DC mini router UPS eliminates the drop.",
      },
      {
        question: "Is 150Ah tubular battery enough for 2 fans and a laptop?",
        answer:
          "A ~200W load on a healthy 150Ah 12V tubular battery typically runs around 4 to 5 hours depending on battery age and inverter efficiency.",
      },
      {
        question: "Can a single-battery inverter run a 1.5 Ton AC?",
        answer:
          "No. Running an AC requires dedicated high-capacity 24V/48V/96V systems well beyond standard 900VA–1100VA home inverters.",
      },
    ],
  },
  {
    slug: "water-purifier",
    title: "RO vs UV Water Purifier Matcher by TDS (India)",
    shortTitle: "Water Purifiers",
    group: "Home Appliances",
    summary:
      "Match your municipal or borewell TDS level and water source to UV+UF or RO+UV+UF purification without wasting water unnecessarily.",
    fields: [
      {
        id: "source",
        label: "Primary water source",
        defaultValue: "mixed",
        options: [
          { value: "municipal", label: "Municipal supply (low TDS under 250 ppm)" },
          { value: "mixed", label: "Mixed municipal + tanker/borewell" },
          { value: "borewell", label: "Borewell / hard water (TDS 400+ ppm)" },
        ],
      },
      {
        id: "family",
        label: "Household size",
        defaultValue: "3to5",
        options: [
          { value: "1to2", label: "1–2 people" },
          { value: "3to5", label: "3–5+ people" },
        ],
      },
    ],
    tiers: [
      {
        label: "UV + UF Purifier (Non-RO)",
        priceBand: "Low-TDS municipal",
        note: "Zero RO reject water waste and retains natural minerals when TDS is under 250 ppm.",
        goSlug: "amazon-in-ro-uv",
      },
      {
        label: "RO + UV + UF (7L–10L Tank)",
        priceBand: "Borewell & mixed supply",
        note: "Essential when TDS exceeds 300–500 ppm or heavy metals/hardness are present.",
        goSlug: "amazon-in-ro-full",
      },
    ],
    avoidMistakes: [
      "Installing an RO purifier on soft 100 ppm municipal water wastes 2–3 litres per litre purified and strips minerals.",
      "Always check annual filter/AMC replacement cost before picking a proprietary cartridge brand.",
      "Pick at least a 7-litre storage tank if power cuts or low tap pressure happen daily.",
    ],
    faqs: [
      {
        question: "When is RO actually necessary?",
        answer:
          "RO membranes are needed when incoming TDS is high (generally above 300–500 ppm) or water comes from borewells/tankers with dissolved salts.",
      },
      {
        question: "Does UV+UF work without electricity?",
        answer:
          "UV lamps require electricity, while gravity-based UF works without power. Choose a tanked model if outages occur.",
      },
      {
        question: "What does TDS controller / mineralizer do?",
        answer:
          "It blends a small stream of UF-treated water or passes RO output through a mineral cartridge to restore taste and basic pH balance.",
      },
    ],
  },
  {
    slug: "geyser-size",
    title: "Water Heater & Geyser Capacity Finder (India)",
    shortTitle: "Geysers & Heaters",
    group: "Home Appliances",
    summary:
      "Pick the right geyser litre capacity (3L instant, 15L, or 25L) and 8-bar pressure rating for high-rise apartments and winter showers.",
    fields: [
      {
        id: "useCase",
        label: "Where is it installed?",
        defaultValue: "bath2",
        options: [
          { value: "kitchen", label: "Kitchen sink / quick handwash" },
          { value: "bath1", label: "Single bathroom (bucket bath / 1–2 users)" },
          { value: "bath2", label: "Bathroom with shower / 3+ back-to-back users" },
        ],
      },
      {
        id: "building",
        label: "Building height",
        defaultValue: "highrise",
        options: [
          { value: "low", label: "Independent house / 1–4 floors" },
          { value: "highrise", label: "High-rise apartment (5+ floors / pressure pump)" },
        ],
      },
    ],
    tiers: [
      {
        label: "3L Instant Water Heater",
        priceBand: "Kitchen / washbasin",
        note: "Fast heating for dishwashing; check 3kW plug wiring.",
        goSlug: "amazon-in-geyser-instant",
      },
      {
        label: "15L 5-Star Storage (8-Bar)",
        priceBand: "Standard bathroom",
        note: "Fits 1–2 showers or bucket baths comfortably with lower standby heat loss.",
        goSlug: "amazon-in-geyser-15l",
      },
      {
        label: "25L 5-Star Storage (8-Bar)",
        priceBand: "Family / cold winters",
        note: "Ideal for back-to-back showers or North Indian winter water temperatures.",
        goSlug: "amazon-in-geyser-25l",
      },
    ],
    avoidMistakes: [
      "High-rise apartments with booster pumps need at least an 8-bar pressure-rated tank—6.5-bar models can leak.",
      "Glass-lined / enamel-coated tanks resist corrosion far better in hard borewell water.",
      "Verify whether your bathroom wall needs a vertical or horizontal mounting form factor.",
    ],
    faqs: [
      {
        question: "Is 15L enough for a shower in winter?",
        answer:
          "One 15L tank mixed with cold water comfortably covers 1 long shower or 2 quick bucket baths; 25L is safer for back-to-back showers.",
      },
      {
        question: "Why does high-rise water pressure matter?",
        answer:
          "Upper floors fed by roof tanks or pressure pumps exert higher static bar pressure, so 8-bar rated tanks prevent valve leaks.",
      },
      {
        question: "Does a 3L instant geyser work for showers?",
        answer:
          "Usually no—in winter, incoming water cools too fast at full shower flow for a 3L tank to stay hot.",
      },
    ],
  },
  {
    slug: "washing-machine",
    title: "Washing Machine Load & Capacity Matcher (India)",
    shortTitle: "Washing Machines",
    group: "Home Appliances",
    summary:
      "Decide between Front-Load and Top-Load machines and the right kg drum capacity for your family size and water pressure.",
    fields: [
      {
        id: "members",
        label: "People in household",
        defaultValue: "3to4",
        options: [
          { value: "1to2", label: "1–2 people (bachelor / couple)" },
          { value: "3to4", label: "3–4 people" },
          { value: "5plus", label: "5+ people / heavy bedsheets" },
        ],
      },
      {
        id: "priority",
        label: "Top priority",
        defaultValue: "wash",
        options: [
          { value: "budget", label: "Lower budget / mid-cycle add-clothes ease" },
          { value: "wash", label: "Best wash quality + low water usage (Front-Load)" },
        ],
      },
    ],
    tiers: [
      {
        label: "6.5–7 kg Top-Load Automatic",
        priceBand: "Value & convenience",
        note: "Easy standing loading, forgiving of low tap pressure, lower upfront price.",
        goSlug: "amazon-in-washer-top",
      },
      {
        label: "7–8 kg Inverter Front-Load",
        priceBand: "Best fabric care",
        note: "Uses less water/detergent, gentler on clothes, and supports built-in hot wash.",
        goSlug: "amazon-in-washer-front",
      },
    ],
    avoidMistakes: [
      "Front-load machines require steady incoming tap pressure (check minimum bar spec) and front-load specific detergent.",
      "A 6kg drum feels tight once you wash double bedsheets or winter blankets—7kg+ is safer for families.",
      "Look for an inbuilt heater if you want hygienic hot washes for towels and baby clothes.",
    ],
    faqs: [
      {
        question: "Front-load vs Top-load: which lasts longer?",
        answer:
          "Both last well with clean water, though direct-drive inverter motors in front-loaders run quieter and use roughly half the water per cycle.",
      },
      {
        question: "What capacity fits a family of 4?",
        answer:
          "A 7 kg to 8 kg drum handles daily family loads plus occasional double bedsheets without straining the motor.",
      },
      {
        question: "Should I buy a built-in dryer combo?",
        answer:
          "High-RPM spin (1200–1400 RPM) on standard front-loaders already removes most moisture; full heated washer-dryers consume much more power.",
      },
    ],
  },
  {
    slug: "air-purifier",
    title: "Air Purifier Room Coverage & CADR Calculator (India)",
    shortTitle: "Air Purifiers",
    group: "Home Appliances",
    summary:
      "Calculate the minimum CADR (m³/hr) and True HEPA H13 filter spec needed to clean Indian bedroom or living room air at 4–5 air changes/hour.",
    fields: [
      {
        id: "room",
        label: "Room size",
        defaultValue: "bedroom",
        options: [
          { value: "bedroom", label: "Bedroom (120–200 sq ft)" },
          { value: "living", label: "Living room / hall (250–450 sq ft)" },
        ],
      },
      {
        id: "aqi",
        label: "City winter AQI level",
        defaultValue: "severe",
        options: [
          { value: "moderate", label: "Moderate (100–200 AQI)" },
          { value: "severe", label: "High / Severe (250–500+ AQI — Delhi/NCR/North)" },
        ],
      },
    ],
    tiers: [
      {
        label: "Bedroom True HEPA H13 (250+ CADR)",
        priceBand: "Up to 220 sq ft",
        note: "Quiet night mode with affordable replacement HEPA filters.",
        goSlug: "amazon-in-air-purifier-std",
      },
      {
        label: "High-CADR Living Room (400+ CADR)",
        priceBand: "250–450 sq ft",
        note: "Delivers 4+ air changes per hour even during severe winter smog.",
        goSlug: "amazon-in-air-purifier-large",
      },
    ],
    avoidMistakes: [
      "Always verify replacement HEPA filter price and availability—cheap purifiers often have expensive or out-of-stock filters.",
      "Avoid 'ionizer-only' gadgets; insist on mechanical True HEPA (H13) + activated carbon pre-filter.",
      "Closing windows and doors in the room is required for CADR ratings to actually lower indoor PM2.5.",
    ],
    faqs: [
      {
        question: "What CADR do I need for Delhi/NCR winter AQI?",
        answer:
          "Target at least 250–300 m³/hr for a closed bedroom and 400+ m³/hr for a living room so you get rapid air turnover on medium fan speed.",
      },
      {
        question: "How often do HEPA filters need changing in India?",
        answer:
          "In heavy smog cities, expect 6 to 12 months per filter depending on daily hours and whether you vacuum the outer pre-filter weekly.",
      },
      {
        question: "Do I need a separate purifier for each bedroom?",
        answer:
          "Yes, air purifiers only clean air in the room they sit in; walls and doorways block airflow from reaching other bedrooms.",
      },
    ],
  },
  {
    slug: "tv-size",
    title: "4K Smart TV Viewing Distance & Panel Matcher (India)",
    shortTitle: "4K Smart TVs",
    group: "WFH & Computing",
    summary:
      "Match your sofa-to-wall viewing distance and room brightness to the ideal 43-inch, 55-inch, or 65-inch 4K TV and panel type.",
    fields: [
      {
        id: "distance",
        label: "Sofa-to-TV distance",
        defaultValue: "7to9",
        options: [
          { value: "4to6", label: "4 to 6 feet (bedroom / compact room)" },
          { value: "7to9", label: "7 to 9 feet (standard living room)" },
          { value: "10plus", label: "10+ feet (large hall)" },
        ],
      },
      {
        id: "lighting",
        label: "Room brightness & usage",
        defaultValue: "bright",
        options: [
          { value: "dim", label: "Mostly evening movies / OTT" },
          { value: "bright", label: "Bright daytime room / sports / console" },
        ],
      },
    ],
    tiers: [
      {
        label: "43-inch 4K Google/Fire TV",
        priceBand: "4–6 ft distance",
        note: "Sharp pixel density for bedrooms and compact apartments.",
        goSlug: "amazon-in-tv-43",
      },
      {
        label: "55-inch 4K QLED Smart TV",
        priceBand: "7–9 ft sweet spot",
        note: "Better peak brightness and colour volume for living rooms.",
        goSlug: "amazon-in-tv-55",
      },
      {
        label: "65-inch 4K Smart TV",
        priceBand: "10+ ft halls",
        note: "Maintains cinema immersion across wide Indian living rooms.",
        goSlug: "amazon-in-tv-65",
      },
    ],
    avoidMistakes: [
      "Do not buy a 32-inch HD-ready TV if you sit 7+ feet away and watch 4K OTT streams.",
      "Check HDMI 2.1 / eARC ports if you plan to connect a soundbar or PS5/Xbox.",
      "Software lags on low-RAM budget TVs—a ₹2,000–₹4,000 Fire TV Stick fixes UI sluggishness anytime, so buy for panel quality first.",
    ],
    faqs: [
      {
        question: "Is 55-inch too big for an 8-foot viewing distance?",
        answer:
          "No—for 4K content, 7 to 9 feet is the ideal distance for a 55-inch screen without seeing individual pixels.",
      },
      {
        question: "QLED vs standard LED: is the upgrade noticeable?",
        answer:
          "In bright living rooms with daytime windows, QLED panels generally offer higher brightness and richer colours than entry-level LED sets.",
      },
      {
        question: "Do built-in TV speakers need a soundbar?",
        answer:
          "Slim 4K TVs have small downward-firing speakers; pairing an eARC soundbar improves dialogue clarity much more than upgrading TV tiers.",
      },
    ],
  },
  {
    slug: "laptop-finder",
    title: "Laptop Spec & Budget Matcher (India)",
    shortTitle: "Laptops (India)",
    group: "WFH & Computing",
    summary:
      "Avoid 8GB RAM traps and sluggish storage—match your student, coding, or heavy creative workload to the right India laptop spec.",
    fields: [
      {
        id: "workload",
        label: "Primary workload",
        defaultValue: "coding",
        options: [
          { value: "student", label: "Classes, browsing, Office & docs" },
          { value: "coding", label: "Coding, Docker, multitasking & analytics" },
          { value: "gpu", label: "Video editing, 3D, gaming or local AI" },
        ],
      },
      {
        id: "budget",
        label: "Target budget",
        defaultValue: "mid",
        options: [
          { value: "entry", label: "Under ₹45,000" },
          { value: "mid", label: "₹50,000–₹80,000" },
          { value: "pro", label: "₹85,000+" },
        ],
      },
    ],
    tiers: [
      {
        label: "16GB RAM + 512GB NVMe Thin & Light",
        priceBand: "Under ₹45,000",
        note: "Insist on 16GB RAM (or upgradeable slot) + IPS FHD display.",
        goSlug: "amazon-in-laptop-student",
      },
      {
        label: "16GB+ Core i5 / Ryzen 5 Productivity",
        priceBand: "₹50k–₹80k",
        note: "USB-C PD charging, metal chassis, and smooth IDE/browser performance.",
        goSlug: "amazon-in-laptop-coding",
      },
      {
        label: "RTX 4060 / 50-Series Creator Laptop",
        priceBand: "₹85k+",
        note: "8GB+ VRAM for Blender, Premiere, gaming, and local LLMs.",
        goSlug: "amazon-in-laptop-8gb",
      },
    ],
    avoidMistakes: [
      "Never buy a new laptop with soldered 8GB RAM—Windows 11 + Chrome alone will max it out.",
      "Avoid TN panels; verify IPS or OLED in the display specs for proper viewing angles.",
      "If buying a gaming/creator laptop for local AI, VRAM capacity (8GB+ vs 6GB) matters more than CPU clock speed.",
    ],
    faqs: [
      {
        question: "Is 8GB RAM still okay for students in 2026?",
        answer:
          "Only if the laptop has a free SO-DIMM slot so you can upgrade to 16GB immediately; soldered 8GB models slow down quickly.",
      },
      {
        question: "Should I check the dedicated local AI laptop guide too?",
        answer:
          "Yes—for RTX 4050/4060/5070 Ti laptops and local LLM speeds, see our dedicated Best Laptop for AI India guide under Hardware.",
      },
      {
        question: "Is Ryzen 5 or Intel Core i5 better for coding?",
        answer:
          "Both perform similarly for coding; prioritize 16GB+ RAM, NVMe Gen4 SSD, keyboard quality, and battery life.",
      },
    ],
  },
  {
    slug: "ergonomic-chair",
    title: "Ergonomic Office Chair Fit Matcher (India)",
    shortTitle: "Office Chairs",
    group: "WFH & Computing",
    summary:
      "Match your daily desk hours and height to the right breathable mesh chair, lumbar support, and adjustable armrest spec.",
    fields: [
      {
        id: "hours",
        label: "Daily sitting hours",
        defaultValue: "8plus",
        options: [
          { value: "short", label: "2–4 hours/day" },
          { value: "8plus", label: "6–10+ hours/day (full-time WFH)" },
        ],
      },
      {
        id: "climate",
        label: "Room cooling",
        defaultValue: "nonac",
        options: [
          { value: "nonac", label: "Fan / warm room (breathable mesh)" },
          { value: "ac", label: "AC room (mesh or cushioned seat)" },
        ],
      },
    ],
    tiers: [
      {
        label: "Breathable Mesh Task Chair",
        priceBand: "Under ₹8,000",
        note: "Look for Class-3/4 gas lift, nylon/metal base, and breathable back.",
        goSlug: "amazon-in-chair-mesh",
      },
      {
        label: "Heavy-Duty Synchro-Tilt + 3D Armrests",
        priceBand: "₹9,000–₹20,000+",
        note: "Adjustable lumbar height, multi-lock recline, and seat-depth or thick moulded foam.",
        goSlug: "amazon-in-chair-heavy",
      },
    ],
    avoidMistakes: [
      "PU leatherette 'gaming chairs' peel and trap sweat quickly in humid Indian summers.",
      "Fixed armrests that hit your desk edge prevent you from pulling close enough to type ergonomically.",
      "Verify weight capacity and metal/heavy-duty nylon star base rather than thin plastic bases.",
    ],
    faqs: [
      {
        question: "Mesh seat vs foam seat: which lasts longer?",
        answer:
          "High-density moulded foam cushions hold shape better on budget chairs, whereas cheap tension mesh can sag after a year unless well-built.",
      },
      {
        question: "Do I really need adjustable armrests?",
        answer:
          "Yes—height-adjustable armrests align your elbows with your desk height and prevent shoulder strain during 8-hour workdays.",
      },
      {
        question: "What gas lift class should I look for?",
        answer:
          "Look for BIFMA-tested Class 3 or Class 4 hydraulic gas lifts for durability and smooth height locking.",
      },
    ],
  },
  {
    slug: "wifi-router",
    title: "Wi-Fi 6 Router vs Mesh System Matcher (India)",
    shortTitle: "Wi-Fi & Mesh",
    group: "WFH & Computing",
    summary:
      "Fix dead zones through Indian concrete walls—pick between a single AX3000 Wi-Fi 6 router and a 2-pack/3-pack Mesh system.",
    fields: [
      {
        id: "home",
        label: "Home layout & walls",
        defaultValue: "2bhk",
        options: [
          { value: "1bhk", label: "1BHK / single room (under 800 sq ft)" },
          { value: "2bhk", label: "2BHK–3BHK flat with concrete walls" },
          { value: "duplex", label: "Large 3BHK+ or multi-floor house" },
        ],
      },
      {
        id: "plan",
        label: "Fiber broadband plan",
        defaultValue: "fast",
        options: [
          { value: "basic", label: "Up to 100 Mbps" },
          { value: "fast", label: "150–300+ Mbps" },
        ],
      },
    ],
    tiers: [
      {
        label: "AX3000 Dual-Band Wi-Fi 6 Router",
        priceBand: "1BHK / compact 2BHK",
        note: "Gigabit WAN/LAN ports required for 150+ Mbps fiber plans.",
        goSlug: "amazon-in-wifi-ax3000",
      },
      {
        label: "Dual-Band Mesh Wi-Fi (2-Pack / 3-Pack)",
        priceBand: "Concrete 3BHK / duplex",
        note: "Single Wi-Fi name across rooms; wire nodes via Ethernet if available.",
        goSlug: "amazon-in-wifi-mesh",
      },
    ],
    avoidMistakes: [
      "Cheap 100 Mbps Fast Ethernet routers cap your 200/300 Mbps Jio/Airtel fiber plan at ~95 Mbps.",
      "2–3 concrete brick walls cut 5 GHz Wi-Fi drastically; a 2-pack Mesh beats one giant 'high-gain' antenna router.",
      "Remember to put your ISP ONT modem in Bridge Mode (or disable its Wi-Fi) to avoid double-NAT lag.",
    ],
    faqs: [
      {
        question: "Can one Wi-Fi 6 router cover a 1,500 sq ft Indian flat?",
        answer:
          "Usually only if placed centrally with open doors. Reinforced concrete walls in 2BHK/3BHK layouts often drop 5 GHz speeds in back bedrooms, where a 2-pack mesh helps.",
      },
      {
        question: "Do I need Ethernet cables for Mesh nodes?",
        answer:
          "Wireless mesh works without cables, though connecting the second node via Ethernet (wired backhaul) delivers full fiber speed.",
      },
      {
        question: "Are wall-plug Wi-Fi repeaters good enough?",
        answer:
          "Single-band plug repeaters halve bandwidth and create separate SSIDs; a true Mesh kit handles roaming much more smoothly.",
      },
    ],
  },
  {
    slug: "kitchen-appliances",
    title: "Mixer Grinder Wattage & Air Fryer Size Matcher (India)",
    shortTitle: "Mixer & Air Fryer",
    group: "Kitchen & Daily Gear",
    summary:
      "Pick the right copper-motor wattage (750W+) for Indian masala/idli batter or the right air fryer litre basket for your household.",
    fields: [
      {
        id: "appliance",
        label: "What are you shopping for?",
        defaultValue: "mixer",
        options: [
          { value: "mixer", label: "Mixer Grinder (spices, chutney, batter)" },
          { value: "airfryer", label: "Digital Air Fryer (snacks & meals)" },
        ],
      },
      {
        id: "family",
        label: "Household size",
        defaultValue: "family",
        options: [
          { value: "small", label: "1–2 people" },
          { value: "family", label: "3–5+ people" },
        ],
      },
    ],
    tiers: [
      {
        label: "750W Copper-Motor Mixer Grinder (3–4 Jars)",
        priceBand: "Everyday Indian cooking",
        note: "Handles turmeric, dry masalas, and dosa batter without overheating.",
        goSlug: "amazon-in-mixer-750w",
      },
      {
        label: "4.5L–6L Digital Air Fryer",
        priceBand: "Families & meal prep",
        note: "Fits full batches of snacks, paneer, or roasted veggies in one round.",
        goSlug: "amazon-in-air-fryer",
      },
    ],
    avoidMistakes: [
      "500W mixers struggle and trip overload protectors on thick idli/dosa batter or whole spices—750W pure copper motor is the sweet spot.",
      "2L–3L air fryers are too cramped for 3+ people and force double-batching.",
      "Check jar coupler durability and whether spare gaskets/blades are easily available.",
    ],
    faqs: [
      {
        question: "Is 750W loud or too strong for a small kitchen?",
        answer:
          "All Indian mixer grinders are noisy at full speed, but a 750W copper motor finishes tough grinding faster with less motor strain than 500W units.",
      },
      {
        question: "What air fryer size fits a family of 4?",
        answer:
          "Look for at least a 4.5-litre to 6-litre square basket so food spreads out in a single layer for crisp results.",
      },
      {
        question: "Do air fryers use a lot of electricity?",
        answer:
          "Most run around 1400W–1700W for 15–20 minutes (~0.4–0.5 units per cook), often less than preheating a full OTG oven.",
      },
    ],
  },
  {
    slug: "chargers-power-banks",
    title: "GaN Fast Charger & Power Bank Matcher (India)",
    shortTitle: "Chargers & Power Banks",
    group: "Kitchen & Daily Gear",
    summary:
      "Match your phone, tablet, or USB-C laptop charging profile to the right GaN PD wattage (65W+) and airline-safe mAh power bank.",
    fields: [
      {
        id: "devices",
        label: "What do you need to charge?",
        defaultValue: "laptop",
        options: [
          { value: "phone", label: "Phone + earbuds only (travel backup)" },
          { value: "laptop", label: "USB-C Laptop + phone together" },
        ],
      },
      {
        id: "priority",
        label: "Priority",
        defaultValue: "wall",
        options: [
          { value: "wall", label: "Compact multi-port wall GaN charger" },
          { value: "battery", label: "Portable power bank for travel/commute" },
        ],
      },
    ],
    tiers: [
      {
        label: "65W Multi-Port GaN Charger (BIS Certified)",
        priceBand: "Laptop + phone one-brick",
        note: "Replaces bulky laptop bricks; verify PPS support for Samsung/Pixel fast charging.",
        goSlug: "amazon-in-gan-65w",
      },
      {
        label: "20,000mAh 22.5W+ PD Power Bank",
        priceBand: "Flights & long travel",
        note: "Under the 100Wh (~27,000mAh) airline cabin limit; charges phones 3–4 times.",
        goSlug: "amazon-in-powerbank-20k",
      },
    ],
    avoidMistakes: [
      "Always check for BIS certification and genuine USB-C PD 3.0 / PPS support—cheap non-PD chargers overheat or crawl at 10W.",
      "Note that 65W multi-port GaN chargers split power (e.g., 45W + 20W) when two cables are plugged in.",
      "Pack power banks in cabin carry-on baggage only—never in checked airline luggage.",
    ],
    faqs: [
      {
        question: "Can a 65W GaN charger power a MacBook or ThinkPad?",
        answer:
          "Yes—most ultrabooks and 13–14 inch USB-C laptops charge at 45W–65W via USB-C Power Delivery using a 100W-rated E-marker cable.",
      },
      {
        question: "Is 20,000mAh allowed on domestic flights in India?",
        answer:
          "Yes—20,000mAh at 3.7V is ~74Wh, well below the 100Wh DGCA/airline cabin limit (must stay in hand luggage).",
      },
      {
        question: "Why does my phone charge slowly from a 65W charger?",
        answer:
          "Some phones (like OnePlus/Realme/Xiaomi) use proprietary protocols instead of standard USB-C PD, while Samsung/Pixel need PD + PPS.",
      },
    ],
  },
];

export const GUIDE_GROUPS: GuideGroup[] = [
  "Home Appliances",
  "WFH & Computing",
  "Kitchen & Daily Gear",
];

export function getBuyGuide(slug: string): BuyGuide | undefined {
  return BUY_GUIDES.find((g) => g.slug === slug);
}

export function recommendGuide(
  slug: string,
  values: Record<string, string>
): GuideRecommendation {
  switch (slug) {
    case "ac-tonnage": {
      const room = values.roomSize || "150";
      const hot = values.sunlight === "hot";
      const longHours = values.hours === "8plus";
      if (room === "220" || (room === "150" && hot)) {
        return {
          headline: "2 Ton Inverter Split AC (Copper Condenser)",
          summary:
            "Recommended because larger rooms or direct roof/west sunlight push cooling load past 1.5 Ton capacity.",
          specs: [
            { label: "Capacity", value: "2.0 Ton (~6.0–6.4 kW)" },
            { label: "Efficiency", value: longHours ? "5-Star ISEER" : "3-Star Inverter" },
            { label: "Coil", value: "100% Copper Condenser" },
          ],
          goSlug: "amazon-in-ac-2t",
          ctaLabel: "Check 2 Ton Inverter ACs on Amazon.in",
        };
      }
      if (room === "100" && !hot) {
        return {
          headline: "1 Ton Inverter Split AC",
          summary:
            "Ideal for shaded bedrooms up to 110 sq ft—cools quickly without wasting power on oversizing.",
          specs: [
            { label: "Capacity", value: "1.0 Ton" },
            { label: "Efficiency", value: longHours ? "5-Star or 3-Star Inverter" : "3-Star Inverter" },
            { label: "Coil", value: "100% Copper Condenser" },
          ],
          goSlug: "amazon-in-ac-1t",
          ctaLabel: "Check 1 Ton Inverter ACs on Amazon.in",
        };
      }
      return {
        headline: longHours
          ? "1.5 Ton 5-Star Inverter Split AC"
          : "1.5 Ton 3-Star / 5-Star Inverter Split AC",
        summary:
          "Best all-round fit for standard Indian bedrooms (110–170 sq ft) with steady daily summer use.",
        specs: [
          { label: "Capacity", value: "1.5 Ton (~5.0 kW)" },
          { label: "Efficiency", value: longHours ? "5-Star (lower monthly bill)" : "3-Star (lower upfront)" },
          { label: "Coil", value: "100% Copper + Stabilizer-Free" },
        ],
        goSlug: "amazon-in-ac-15t-5star",
        ctaLabel: "Check 1.5 Ton 5-Star ACs on Amazon.in",
      };
    }

    case "inverter-ups": {
      if (values.load === "wifi") {
        return {
          headline: "12V DC Mini UPS for Wi-Fi Router & ONT",
          summary:
            "Cheapest, zero-lag way to keep broadband alive for 3–5 hours without wiring an inverter.",
          specs: [
            { label: "Output", value: "12V DC (check 9V/12V router plug)" },
            { label: "Battery", value: "8,000–10,000mAh Li-ion" },
            { label: "Switchover", value: "0ms (no router reboot)" },
          ],
          goSlug: "amazon-in-ups-router",
          ctaLabel: "Check Mini Router UPS on Amazon.in",
        };
      }
      if (values.load === "heavy") {
        return {
          headline: "1500VA+ Pure Sine Wave Inverter (Double Battery)",
          summary:
            "Needed when running multiple rooms, a desktop PC, or 4+ fans simultaneously.",
          specs: [
            { label: "Rating", value: "1500VA–2000VA Pure Sine Wave" },
            { label: "Batteries", value: "2 × 150Ah Tall Tubular (24V)" },
            { label: "Mode", value: "UPS Mode for PC/Router" },
          ],
          goSlug: "amazon-in-inverter-1500va",
          ctaLabel: "Check 1500VA Inverter Combos on Amazon.in",
        };
      }
      return {
        headline: "900VA–1100VA Pure Sine Wave + 150Ah Battery",
        summary:
          "Cleanly supports 2 ceiling fans, LEDs, Wi-Fi router, and laptop charging through 2–5 hour power cuts.",
        specs: [
          { label: "Rating", value: "900VA–1100VA Pure Sine Wave" },
          { label: "Battery", value: "150Ah Tall Tubular (12V)" },
          { label: "Mode", value: "UPS Mode enabled" },
        ],
        goSlug: "amazon-in-inverter-900va",
        ctaLabel: "Check 900VA–1100VA Inverters on Amazon.in",
      };
    }

    case "water-purifier": {
      if (values.source === "municipal") {
        return {
          headline: "UV + UF Water Purifier (Non-RO)",
          summary:
            "For low-TDS municipal water (< 250 ppm), UV+UF removes microbes without wasting reject water or stripping minerals.",
          specs: [
            { label: "Stages", value: "Sediment + Carbon + UV + UF" },
            { label: "Tank", value: values.family === "3to5" ? "7L–10L Storage" : "5L–7L" },
            { label: "Water Waste", value: "Zero RO reject waste" },
          ],
          goSlug: "amazon-in-ro-uv",
          ctaLabel: "Check UV+UF Purifiers on Amazon.in",
        };
      }
      return {
        headline: "RO + UV + UF Water Purifier (7L–10L Tank)",
        summary:
          "Borewell or mixed tanker supplies require an RO membrane to bring high TDS down safely.",
        specs: [
          { label: "Stages", value: "RO + UV + UF + TDS/Mineral control" },
          { label: "Tank", value: values.family === "3to5" ? "8L–10L" : "7L" },
          { label: "TDS Support", value: "Up to 1500–2000 ppm" },
        ],
        goSlug: "amazon-in-ro-full",
        ctaLabel: "Check RO+UV+UF Purifiers on Amazon.in",
      };
    }

    case "geyser-size": {
      if (values.useCase === "kitchen") {
        return {
          headline: "3 Litre Instant Water Heater (8-Bar)",
          summary:
            "Heats water on demand for kitchen sinks and basins without taking wall space.",
          specs: [
            { label: "Capacity", value: "3 Litres" },
            { label: "Power", value: "3000W (needs 16A power socket)" },
            { label: "Pressure", value: values.building === "highrise" ? "8-Bar High-Rise Rated" : "6.5–8 Bar" },
          ],
          goSlug: "amazon-in-geyser-instant",
          ctaLabel: "Check 3L Instant Geysers on Amazon.in",
        };
      }
      if (values.useCase === "bath2") {
        return {
          headline: "25 Litre 5-Star Storage Geyser (8-Bar)",
          summary:
            "Gives ample hot water reserve for rain showers and back-to-back family winter baths.",
          specs: [
            { label: "Capacity", value: "25 Litres (5-Star)" },
            { label: "Pressure", value: "8-Bar (safe for high-rises)" },
            { label: "Tank", value: "Glass-lined / Titanium Enamel" },
          ],
          goSlug: "amazon-in-geyser-25l",
          ctaLabel: "Check 25L Storage Geysers on Amazon.in",
        };
      }
      return {
        headline: "15 Litre 5-Star Storage Geyser (8-Bar)",
        summary:
          "Ideal capacity for single bathrooms—heats quickly with minimal standby electricity loss.",
        specs: [
          { label: "Capacity", value: "15 Litres (5-Star)" },
          { label: "Pressure", value: values.building === "highrise" ? "8-Bar High-Rise Rated" : "6.5–8 Bar" },
          { label: "Tank", value: "Corrosion-resistant Enamel" },
        ],
        goSlug: "amazon-in-geyser-15l",
        ctaLabel: "Check 15L Storage Geysers on Amazon.in",
      };
    }

    case "washing-machine": {
      const cap =
        values.members === "1to2"
          ? "6.5–7 kg"
          : values.members === "5plus"
            ? "8–9 kg"
            : "7–8 kg";
      if (values.priority === "budget") {
        return {
          headline: `${cap} Fully Automatic Top-Load`,
          summary:
            "Best value with easy standing loading and tolerance for moderate tap pressure.",
          specs: [
            { label: "Capacity", value: cap },
            { label: "Type", value: "Top-Load Fully Automatic" },
            { label: "Star Rating", value: "5-Star Energy" },
          ],
          goSlug: "amazon-in-washer-top",
          ctaLabel: "Check Top-Load Machines on Amazon.in",
        };
      }
      return {
        headline: `${cap} Inverter Front-Load (Inbuilt Heater)`,
        summary:
          "Uses ~50% less water than top-loaders and removes stubborn stains far better on cottons and bedsheets.",
        specs: [
          { label: "Capacity", value: cap },
          { label: "Type", value: "Front-Load Direct/Inverter Drive" },
          { label: "Spin", value: "1200–1400 RPM + Hot Wash" },
        ],
        goSlug: "amazon-in-washer-front",
        ctaLabel: "Check Front-Load Machines on Amazon.in",
      };
    }

    case "air-purifier": {
      if (values.room === "living" || values.aqi === "severe") {
        return {
          headline: "High-CADR True HEPA H13 Purifier (380–450+ m³/hr)",
          summary:
            "Essential for Indian living rooms or 300+ AQI winter smog so indoor PM2.5 drops within 20 minutes.",
          specs: [
            { label: "CADR", value: "380–500 m³/hr" },
            { label: "Filter", value: "True HEPA H13 + Activated Carbon" },
            { label: "Coverage", value: "300–500 sq ft" },
          ],
          goSlug: "amazon-in-air-purifier-large",
          ctaLabel: "Check High-CADR Purifiers on Amazon.in",
        };
      }
      return {
        headline: "Bedroom True HEPA H13 Purifier (250+ m³/hr CADR)",
        summary:
          "Sufficient for closed bedrooms up to 200 sq ft with quiet sleep-mode fan operation.",
        specs: [
          { label: "CADR", value: "250–320 m³/hr" },
          { label: "Filter", value: "True HEPA H13 + Carbon" },
          { label: "Noise", value: "Sleep mode < 30 dB" },
        ],
        goSlug: "amazon-in-air-purifier-std",
        ctaLabel: "Check Bedroom Purifiers on Amazon.in",
      };
    }

    case "tv-size": {
      if (values.distance === "4to6") {
        return {
          headline: "43-inch 4K Smart TV",
          summary:
            "Ideal pixel density and eye comfort at 4–6 feet in bedrooms without overwhelming the wall.",
          specs: [
            { label: "Size", value: "43-inch 4K UHD (3840×2160)" },
            { label: "Panel", value: values.lighting === "bright" ? "High-brightness LED / QLED" : "VA / IPS 4K" },
            { label: "Ports", value: "HDMI eARC + Dual-band Wi-Fi" },
          ],
          goSlug: "amazon-in-tv-43",
          ctaLabel: "Check 43-inch 4K TVs on Amazon.in",
        };
      }
      if (values.distance === "10plus") {
        return {
          headline: "65-inch 4K Smart TV",
          summary:
            "Keeps text crisp and cinema scenes immersive at 10+ feet across large living halls.",
          specs: [
            { label: "Size", value: "65-inch 4K UHD" },
            { label: "Panel", value: "QLED or Mini-LED preferred" },
            { label: "Audio", value: "Pair with HDMI eARC Soundbar" },
          ],
          goSlug: "amazon-in-tv-65",
          ctaLabel: "Check 65-inch 4K TVs on Amazon.in",
        };
      }
      return {
        headline: "55-inch 4K QLED Smart TV",
        summary:
          "Sweet spot for 7–9 foot Indian living rooms—bright enough for daytime viewing and crisp for 4K OTT.",
        specs: [
          { label: "Size", value: "55-inch 4K UHD" },
          { label: "Panel", value: "QLED (brighter highlights)" },
          { label: "Ports", value: "HDMI eARC + 3+ HDMI" },
        ],
        goSlug: "amazon-in-tv-55",
        ctaLabel: "Check 55-inch 4K QLED TVs on Amazon.in",
      };
    }

    case "laptop-finder": {
      if (values.workload === "gpu" || values.budget === "pro") {
        const budgetNote =
          values.workload === "gpu" && values.budget !== "pro"
            ? " Note: genuine 8GB+ RTX laptops in India typically start around ₹75k–₹85k+."
            : "";
        return {
          headline: "RTX 4060 / 50-Series Laptop (16GB+ RAM, 8GB+ VRAM)",
          summary:
            `Built for video editing, 3D rendering, gaming, and running 7B–14B local AI models smoothly.${budgetNote}`,
          specs: [
            { label: "GPU", value: "NVIDIA RTX 4060 / 5060+ (8GB VRAM)" },
            { label: "RAM / SSD", value: "16GB–32GB DDR5 + 1TB NVMe" },
            { label: "Display", value: "100% sRGB IPS 120Hz+" },
          ],
          goSlug: "amazon-in-laptop-8gb",
          ctaLabel: "Check RTX 8GB+ Laptops on Amazon.in",
        };
      }
      if (values.workload === "student" && values.budget === "entry") {
        return {
          headline: "16GB RAM + 512GB NVMe Student Laptop",
          summary:
            "Avoid 8GB soldered models—16GB RAM keeps browsers, docs, and video calls smooth for years.",
          specs: [
            { label: "RAM", value: "16GB (or upgradeable SO-DIMM)" },
            { label: "Storage", value: "512GB NVMe SSD" },
            { label: "Screen", value: "FHD IPS Anti-Glare" },
          ],
          goSlug: "amazon-in-laptop-student",
          ctaLabel: "Check 16GB Laptops Under ₹45k on Amazon.in",
        };
      }
      return {
        headline: "16GB+ Core i5 / Ryzen 5 Productivity Laptop",
        summary:
          "Handles VS Code, Docker, large spreadsheets, and multi-tab research with solid battery life.",
        specs: [
          { label: "CPU", value: "Core i5 (13th/14th Gen / Ultra) or Ryzen 5 7000+" },
          { label: "RAM / SSD", value: "16GB+ RAM + 512GB/1TB NVMe" },
          { label: "Charging", value: "USB-C PD supported" },
        ],
        goSlug: "amazon-in-laptop-coding",
        ctaLabel: "Check Productivity Laptops on Amazon.in",
      };
    }

    case "ergonomic-chair": {
      if (values.hours === "8plus") {
        return {
          headline: "Synchro-Tilt Mesh Chair with Adjustable Lumbar & 3D Armrests",
          summary:
            "Full-time WFH posture needs adjustable armrests (to clear your desk) and reliable lumbar support.",
          specs: [
            { label: "Back", value: "Breathable Mesh + Adjustable Lumbar" },
            { label: "Arms", value: "Height-adjustable (2D/3D)" },
            { label: "Base", value: "Class-4 Gas Lift + Metal/Heavy Base" },
          ],
          goSlug: "amazon-in-chair-heavy",
          ctaLabel: "Check Heavy-Duty Ergonomic Chairs on Amazon.in",
        };
      }
      return {
        headline: "Breathable Mesh Task Chair (Class-3/4 Lift)",
        summary:
          "Great airflow for warm rooms and occasional 2–4 hour desk sessions without PU leather peeling.",
        specs: [
          { label: "Material", value: "Mesh back + moulded foam seat" },
          { label: "Tilt", value: "Center-tilt lock" },
          { label: "Gas Lift", value: "BIFMA Class 3 or 4" },
        ],
        goSlug: "amazon-in-chair-mesh",
        ctaLabel: "Check Mesh Office Chairs on Amazon.in",
      };
    }

    case "wifi-router": {
      if (values.home === "1bhk") {
        return {
          headline: "AX3000 Dual-Band Wi-Fi 6 Gigabit Router",
          summary:
            "One centrally placed Gigabit Wi-Fi 6 router covers 1BHK flats at full 300+ Mbps fiber speeds.",
          specs: [
            { label: "Standard", value: "Wi-Fi 6 (AX1800 / AX3000)" },
            { label: "Ports", value: "Full Gigabit WAN + LAN" },
            { label: "ISP Setup", value: "Set ISP ONT to Bridge Mode" },
          ],
          goSlug: "amazon-in-wifi-ax3000",
          ctaLabel: "Check AX3000 Wi-Fi 6 Routers on Amazon.in",
        };
      }
      return {
        headline: "Dual-Band Mesh Wi-Fi System (2-Pack or 3-Pack)",
        summary:
          "Eliminates concrete-wall dead zones across 2BHK/3BHK flats and duplex homes under one seamless Wi-Fi name.",
        specs: [
          { label: "Nodes", value: values.home === "duplex" ? "3-Pack Mesh" : "2-Pack Mesh" },
          { label: "Ports", value: "Gigabit Ethernet on every node" },
          { label: "Tip", value: "Use wired Ethernet backhaul if possible" },
        ],
        goSlug: "amazon-in-wifi-mesh",
        ctaLabel: "Check Mesh Wi-Fi Kits on Amazon.in",
      };
    }

    case "kitchen-appliances": {
      if (values.appliance === "airfryer") {
        return {
          headline:
            values.family === "family"
              ? "5L–6L Digital Air Fryer (1500W+)"
              : "4L–4.5L Compact Digital Air Fryer",
          summary:
            "Square 5L+ baskets fit single-layer batches cleanly for 3–5 people without crowding food.",
          specs: [
            { label: "Capacity", value: values.family === "family" ? "5.0–6.0 Litres" : "4.0–4.5 Litres" },
            { label: "Basket", value: "Square non-stick / ceramic coated" },
            { label: "Plug", value: "16A socket check recommended" },
          ],
          goSlug: "amazon-in-air-fryer",
          ctaLabel: "Check 5L+ Air Fryers on Amazon.in",
        };
      }
      return {
        headline: "750W Pure Copper-Motor Mixer Grinder (3–4 Jars)",
        summary:
          "Handles turmeric, garam masala, and thick idli/dosa batter without overheating or tripping.",
        specs: [
          { label: "Motor", value: "750W 100% Copper Winding" },
          { label: "Jars", value: "1.5L Liquidizing + 1L Dry + 0.4L Chutney" },
          { label: "Safety", value: "Overload protector + Vacuum feet" },
        ],
        goSlug: "amazon-in-mixer-750w",
        ctaLabel: "Check 750W Mixer Grinders on Amazon.in",
      };
    }

    case "chargers-power-banks": {
      if (values.priority === "battery") {
        const isLaptop = values.devices === "laptop";
        return {
          headline: isLaptop
            ? "20,000mAh 65W USB-C PD Power Bank (Laptop-Ready)"
            : "20,000mAh 22.5W+ USB-C PD Power Bank",
          summary: isLaptop
            ? "Airline cabin-safe (~74Wh) 65W PD power bank that tops up USB-C laptops as well as phones on trips."
            : "Airline cabin-safe capacity (~74Wh) that recharges modern phones 3–4 times on trips.",
          specs: [
            { label: "Capacity", value: "20,000mAh (BIS Certified)" },
            { label: "Output", value: isLaptop ? "45W–65W PD" : "22.5W PD/QC" },
            { label: "Flight Safe", value: "Yes (<100Wh, carry-on only)" },
          ],
          goSlug: isLaptop ? "amazon-in-powerbank-65w" : "amazon-in-powerbank-20k",
          ctaLabel: isLaptop
            ? "Check 65W Laptop Power Banks on Amazon.in"
            : "Check 20,000mAh PD Power Banks on Amazon.in",
        };
      }
      return {
        headline: "65W Multi-Port GaN Charger (USB-C PD + PPS)",
        summary:
          "Replaces bulky laptop bricks and charges your USB-C laptop + phone from one compact BIS-certified brick.",
        specs: [
          { label: "Output", value: "65W Total (45W+20W split)" },
          { label: "Protocols", value: "USB-C PD 3.0 + PPS" },
          { label: "Safety", value: "BIS Certified + 100W E-marker cable" },
        ],
        goSlug: "amazon-in-gan-65w",
        ctaLabel: "Check 65W GaN Chargers on Amazon.in",
      };
    }

    default:
      return {
        headline: "Verified Spec Match",
        summary: "Select your options above to see the recommended India spec.",
        specs: [],
        goSlug: "amazon-in-laptop-coding",
        ctaLabel: "Check on Amazon.in",
      };
  }
}
