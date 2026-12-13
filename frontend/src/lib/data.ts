// Generated from data/curated_interactions.json and data/common_foods.json. Edit those, not this file.
export type Severity = "severe" | "moderate";
export type Item = { name: string; group: string; aliases: string[] };
export type Interaction = { drugs: string[]; foods: string[]; severity: Severity; summary: string; mechanism: string; effects: string[]; advice: string[] };

export const FOODS: Item[] = [
 {
  "name": "Grapefruit",
  "aliases": [
   "grapefruit juice",
   "pomelo"
  ],
  "group": "Fruit"
 },
 {
  "name": "Orange",
  "aliases": [
   "orange juice",
   "oranges",
   "citrus"
  ],
  "group": "Fruit"
 },
 {
  "name": "Apple",
  "aliases": [
   "apples",
   "apple juice"
  ],
  "group": "Fruit"
 },
 {
  "name": "Banana",
  "aliases": [
   "bananas"
  ],
  "group": "Fruit"
 },
 {
  "name": "Spinach",
  "aliases": [
   "leafy greens"
  ],
  "group": "Vegetable"
 },
 {
  "name": "Kale",
  "aliases": [
   "collard greens"
  ],
  "group": "Vegetable"
 },
 {
  "name": "Broccoli",
  "aliases": [
   "cabbage",
   "brussels sprouts"
  ],
  "group": "Vegetable"
 },
 {
  "name": "Garlic",
  "aliases": [],
  "group": "Vegetable"
 },
 {
  "name": "Ginger",
  "aliases": [
   "ginger tea"
  ],
  "group": "Herb and spice"
 },
 {
  "name": "Turmeric",
  "aliases": [
   "curcumin"
  ],
  "group": "Herb and spice"
 },
 {
  "name": "Green tea",
  "aliases": [
   "tea",
   "black tea"
  ],
  "group": "Drink"
 },
 {
  "name": "Coffee",
  "aliases": [
   "espresso",
   "caffeine"
  ],
  "group": "Drink"
 },
 {
  "name": "Chocolate",
  "aliases": [
   "cocoa",
   "dark chocolate"
  ],
  "group": "Pantry"
 },
 {
  "name": "Milk",
  "aliases": [
   "dairy",
   "skim milk"
  ],
  "group": "Drink"
 },
 {
  "name": "Cheese",
  "aliases": [
   "aged cheese",
   "cheddar",
   "parmesan"
  ],
  "group": "Dairy and protein"
 },
 {
  "name": "Yogurt",
  "aliases": [
   "curd",
   "yoghurt"
  ],
  "group": "Dairy and protein"
 },
 {
  "name": "Red wine",
  "aliases": [
   "wine"
  ],
  "group": "Drink"
 },
 {
  "name": "Beer",
  "aliases": [
   "tap beer",
   "lager"
  ],
  "group": "Drink"
 },
 {
  "name": "Alcohol",
  "aliases": [
   "liquor",
   "whisky",
   "vodka"
  ],
  "group": "Drink"
 },
 {
  "name": "Soy",
  "aliases": [
   "soy milk",
   "tofu",
   "soybeans"
  ],
  "group": "Dairy and protein"
 },
 {
  "name": "Cranberry",
  "aliases": [
   "cranberry juice"
  ],
  "group": "Fruit"
 },
 {
  "name": "Tomato",
  "aliases": [
   "tomatoes",
   "ketchup"
  ],
  "group": "Fruit"
 },
 {
  "name": "Carrot",
  "aliases": [
   "carrots"
  ],
  "group": "Vegetable"
 },
 {
  "name": "Onion",
  "aliases": [
   "onions"
  ],
  "group": "Vegetable"
 },
 {
  "name": "Potato",
  "aliases": [
   "potatoes"
  ],
  "group": "Vegetable"
 },
 {
  "name": "Honey",
  "aliases": [],
  "group": "Pantry"
 },
 {
  "name": "Sugar",
  "aliases": [
   "sugary foods",
   "candy",
   "sweets"
  ],
  "group": "Pantry"
 },
 {
  "name": "Pomegranate",
  "aliases": [
   "pomegranate juice"
  ],
  "group": "Fruit"
 },
 {
  "name": "Blueberry",
  "aliases": [
   "blueberries",
   "berries"
  ],
  "group": "Fruit"
 },
 {
  "name": "Grapes",
  "aliases": [
   "grape juice",
   "raisins"
  ],
  "group": "Fruit"
 },
 {
  "name": "Licorice",
  "aliases": [
   "black licorice"
  ],
  "group": "Herb and spice"
 },
 {
  "name": "St John's wort",
  "aliases": [
   "hypericum"
  ],
  "group": "Herb and spice"
 },
 {
  "name": "Peppermint",
  "aliases": [
   "mint"
  ],
  "group": "Drink"
 },
 {
  "name": "Cinnamon",
  "aliases": [],
  "group": "Herb and spice"
 },
 {
  "name": "Black pepper",
  "aliases": [
   "pepper"
  ],
  "group": "Herb and spice"
 },
 {
  "name": "Chili pepper",
  "aliases": [
   "chilli",
   "hot peppers"
  ],
  "group": "Herb and spice"
 },
 {
  "name": "Mushroom",
  "aliases": [
   "mushrooms"
  ],
  "group": "Vegetable"
 },
 {
  "name": "Fish",
  "aliases": [
   "salmon",
   "fish oil",
   "tuna"
  ],
  "group": "Dairy and protein"
 },
 {
  "name": "Egg",
  "aliases": [
   "eggs"
  ],
  "group": "Dairy and protein"
 },
 {
  "name": "Walnuts",
  "aliases": [
   "nuts"
  ],
  "group": "Pantry"
 },
 {
  "name": "Almonds",
  "aliases": [],
  "group": "Pantry"
 },
 {
  "name": "Avocado",
  "aliases": [],
  "group": "Fruit"
 },
 {
  "name": "Olive oil",
  "aliases": [],
  "group": "Pantry"
 },
 {
  "name": "Coconut",
  "aliases": [
   "coconut oil"
  ],
  "group": "Fruit"
 },
 {
  "name": "Chamomile",
  "aliases": [
   "chamomile tea"
  ],
  "group": "Drink"
 },
 {
  "name": "Ginseng",
  "aliases": [],
  "group": "Herb and spice"
 },
 {
  "name": "Vitamin K",
  "aliases": [],
  "group": "Supplement"
 },
 {
  "name": "Vitamin C",
  "aliases": [
   "ascorbic acid"
  ],
  "group": "Supplement"
 },
 {
  "name": "Vitamin D",
  "aliases": [],
  "group": "Supplement"
 },
 {
  "name": "Vitamin E",
  "aliases": [],
  "group": "Supplement"
 },
 {
  "name": "Papaya",
  "aliases": [],
  "group": "Fruit"
 },
 {
  "name": "Pineapple",
  "aliases": [],
  "group": "Fruit"
 },
 {
  "name": "Mango",
  "aliases": [],
  "group": "Fruit"
 },
 {
  "name": "Lemon",
  "aliases": [
   "lemon juice",
   "lime"
  ],
  "group": "Fruit"
 },
 {
  "name": "Oats",
  "aliases": [
   "oatmeal"
  ],
  "group": "Pantry"
 },
 {
  "name": "Rice",
  "aliases": [],
  "group": "Pantry"
 },
 {
  "name": "Sauerkraut",
  "aliases": [
   "fermented foods",
   "kimchi",
   "soy sauce"
  ],
  "group": "Vegetable"
 },
 {
  "name": "Salt",
  "aliases": [],
  "group": "Pantry"
 },
 {
  "name": "Calcium",
  "aliases": [
   "calcium supplements"
  ],
  "group": "Supplement"
 },
 {
  "name": "Iron",
  "aliases": [
   "iron supplements"
  ],
  "group": "Supplement"
 },
 {
  "name": "Potassium",
  "aliases": [],
  "group": "Supplement"
 },
 {
  "name": "Fiber",
  "aliases": [
   "bran",
   "psyllium",
   "high fiber"
  ],
  "group": "Supplement"
 },
 {
  "name": "Antacids",
  "aliases": [
   "milk of magnesia"
  ],
  "group": "Supplement"
 }
];

export const DRUGS: Item[] = [
 {
  "name": "Warfarin",
  "group": "Blood thinner",
  "aliases": [
   "Coumadin",
   "Jantoven"
  ]
 },
 {
  "name": "Atorvastatin",
  "group": "Cholesterol (statin)",
  "aliases": [
   "Lipitor"
  ]
 },
 {
  "name": "Simvastatin",
  "group": "Cholesterol (statin)",
  "aliases": [
   "Zocor"
  ]
 },
 {
  "name": "Rosuvastatin",
  "group": "Cholesterol (statin)",
  "aliases": [
   "Crestor"
  ]
 },
 {
  "name": "Metformin",
  "group": "Diabetes",
  "aliases": [
   "Glucophage"
  ]
 },
 {
  "name": "Insulin",
  "group": "Diabetes",
  "aliases": []
 },
 {
  "name": "Glipizide",
  "group": "Diabetes",
  "aliases": [
   "Glucotrol"
  ]
 },
 {
  "name": "Glyburide",
  "group": "Diabetes",
  "aliases": [
   "Diabeta"
  ]
 },
 {
  "name": "Lisinopril",
  "group": "Blood pressure",
  "aliases": [
   "Zestril",
   "Prinivil"
  ]
 },
 {
  "name": "Enalapril",
  "group": "Blood pressure",
  "aliases": [
   "Vasotec"
  ]
 },
 {
  "name": "Ramipril",
  "group": "Blood pressure",
  "aliases": [
   "Altace"
  ]
 },
 {
  "name": "Amlodipine",
  "group": "Blood pressure",
  "aliases": [
   "Norvasc"
  ]
 },
 {
  "name": "Felodipine",
  "group": "Blood pressure",
  "aliases": [
   "Plendil"
  ]
 },
 {
  "name": "Losartan",
  "group": "Blood pressure",
  "aliases": [
   "Cozaar"
  ]
 },
 {
  "name": "Atenolol",
  "group": "Blood pressure",
  "aliases": [
   "Tenormin"
  ]
 },
 {
  "name": "Metoprolol",
  "group": "Blood pressure",
  "aliases": [
   "Lopressor"
  ]
 },
 {
  "name": "Spironolactone",
  "group": "Diuretic",
  "aliases": [
   "Aldactone"
  ]
 },
 {
  "name": "Furosemide",
  "group": "Diuretic",
  "aliases": [
   "Lasix"
  ]
 },
 {
  "name": "Hydrochlorothiazide",
  "group": "Diuretic",
  "aliases": [
   "HCTZ"
  ]
 },
 {
  "name": "Sertraline",
  "group": "Antidepressant",
  "aliases": [
   "Zoloft"
  ]
 },
 {
  "name": "Fluoxetine",
  "group": "Antidepressant",
  "aliases": [
   "Prozac"
  ]
 },
 {
  "name": "Escitalopram",
  "group": "Antidepressant",
  "aliases": [
   "Lexapro"
  ]
 },
 {
  "name": "Phenelzine",
  "group": "Antidepressant (MAOI)",
  "aliases": [
   "Nardil"
  ]
 },
 {
  "name": "Tranylcypromine",
  "group": "Antidepressant (MAOI)",
  "aliases": [
   "Parnate"
  ]
 },
 {
  "name": "Lithium",
  "group": "Mood stabiliser",
  "aliases": [
   "Lithobid"
  ]
 },
 {
  "name": "Tetracycline",
  "group": "Antibiotic",
  "aliases": []
 },
 {
  "name": "Doxycycline",
  "group": "Antibiotic",
  "aliases": [
   "Vibramycin"
  ]
 },
 {
  "name": "Minocycline",
  "group": "Antibiotic",
  "aliases": [
   "Minocin"
  ]
 },
 {
  "name": "Ciprofloxacin",
  "group": "Antibiotic",
  "aliases": [
   "Cipro"
  ]
 },
 {
  "name": "Levofloxacin",
  "group": "Antibiotic",
  "aliases": [
   "Levaquin"
  ]
 },
 {
  "name": "Metronidazole",
  "group": "Antibiotic",
  "aliases": [
   "Flagyl"
  ]
 },
 {
  "name": "Amoxicillin",
  "group": "Antibiotic",
  "aliases": [
   "Amoxil"
  ]
 },
 {
  "name": "Azithromycin",
  "group": "Antibiotic",
  "aliases": [
   "Zithromax"
  ]
 },
 {
  "name": "Levothyroxine",
  "group": "Thyroid",
  "aliases": [
   "Synthroid",
   "Levoxyl"
  ]
 },
 {
  "name": "Digoxin",
  "group": "Heart",
  "aliases": [
   "Lanoxin"
  ]
 },
 {
  "name": "Clopidogrel",
  "group": "Blood thinner",
  "aliases": [
   "Plavix"
  ]
 },
 {
  "name": "Aspirin",
  "group": "Pain and blood thinner",
  "aliases": [
   "Ecosprin"
  ]
 },
 {
  "name": "Ibuprofen",
  "group": "Pain relief",
  "aliases": [
   "Advil",
   "Motrin"
  ]
 },
 {
  "name": "Naproxen",
  "group": "Pain relief",
  "aliases": [
   "Aleve"
  ]
 },
 {
  "name": "Acetaminophen",
  "group": "Pain relief",
  "aliases": [
   "Tylenol",
   "Paracetamol"
  ]
 },
 {
  "name": "Diphenhydramine",
  "group": "Allergy",
  "aliases": [
   "Benadryl"
  ]
 },
 {
  "name": "Cetirizine",
  "group": "Allergy",
  "aliases": [
   "Zyrtec"
  ]
 },
 {
  "name": "Loratadine",
  "group": "Allergy",
  "aliases": [
   "Claritin"
  ]
 },
 {
  "name": "Ketoconazole",
  "group": "Antifungal",
  "aliases": [
   "Nizoral"
  ]
 },
 {
  "name": "Itraconazole",
  "group": "Antifungal",
  "aliases": [
   "Sporanox"
  ]
 },
 {
  "name": "Omeprazole",
  "group": "Acid reflux",
  "aliases": [
   "Prilosec"
  ]
 },
 {
  "name": "Prednisone",
  "group": "Steroid",
  "aliases": []
 },
 {
  "name": "Alprazolam",
  "group": "Anxiety",
  "aliases": [
   "Xanax"
  ]
 },
 {
  "name": "Sildenafil",
  "group": "Erectile dysfunction",
  "aliases": [
   "Viagra"
  ]
 },
 {"name":"Lovastatin","group":"Cholesterol (statin)","aliases":["Mevacor"]},
 {"name":"Captopril","group":"Blood pressure","aliases":["Capoten"]},
 {"name":"Benazepril","group":"Blood pressure","aliases":["Lotensin"]},
 {"name":"Isocarboxazid","group":"Antidepressant (MAOI)","aliases":["Marplan"]},
 {"name":"Selegiline","group":"Parkinson's (MAOI)","aliases":["Eldepryl"]}
];

export const INTERACTIONS: Interaction[] = [
 {
  "drugs": [
   "warfarin",
   "coumadin",
   "jantoven"
  ],
  "foods": [
   "grapefruit",
   "grapefruit juice"
  ],
  "severity": "severe",
  "summary": "Grapefruit inhibits CYP3A4 enzymes, potentially increasing warfarin levels and the risk of severe bleeding.",
  "mechanism": "CYP3A4 enzyme inhibition in the intestine and liver, leading to elevated plasma drug concentrations.",
  "effects": [
   "Increased risk of uncontrolled bleeding",
   "Elevated INR levels",
   "Potential hemorrhage"
  ],
  "advice": [
   "Avoid grapefruit and grapefruit juice entirely while on warfarin",
   "Monitor INR closely if accidental consumption occurs",
   "Consult your physician immediately if you notice unusual bruising or bleeding"
  ]
 },
 {
  "drugs": [
   "warfarin",
   "coumadin",
   "jantoven"
  ],
  "foods": [
   "spinach",
   "kale",
   "broccoli",
   "brussels sprouts",
   "collard greens",
   "turnip greens",
   "swiss chard",
   "green leafy vegetables"
  ],
  "severity": "severe",
  "summary": "Vitamin K-rich green leafy vegetables can counteract warfarin's anticoagulant effect, reducing its efficacy.",
  "mechanism": "Vitamin K is essential for blood clotting factor synthesis. High vitamin K intake opposes warfarin's mechanism of action.",
  "effects": [
   "Reduced anticoagulant effectiveness",
   "Increased risk of blood clots",
   "Unstable INR readings"
  ],
  "advice": [
   "Maintain consistent vitamin K intake \u2014 don't fluctuate drastically",
   "Do not eliminate green vegetables entirely; keep portions consistent",
   "Inform your doctor about your typical diet so they can adjust dosing"
  ]
 },
 {
  "drugs": [
   "warfarin",
   "coumadin",
   "jantoven"
  ],
  "foods": [
   "cranberry",
   "cranberry juice"
  ],
  "severity": "moderate",
  "summary": "Cranberries may potentiate warfarin's effect, increasing bleeding risk.",
  "mechanism": "Cranberry flavonoids may inhibit CYP2C9\u2014an enzyme involved in warfarin metabolism.",
  "effects": [
   "Elevated INR",
   "Increased bleeding tendency"
  ],
  "advice": [
   "Limit cranberry juice to small amounts",
   "Monitor INR regularly",
   "Report any signs of unusual bleeding to your doctor"
  ]
 },
 {
  "drugs": [
   "warfarin",
   "coumadin",
   "jantoven"
  ],
  "foods": [
   "alcohol",
   "beer",
   "wine",
   "liquor"
  ],
  "severity": "severe",
  "summary": "Alcohol significantly affects warfarin metabolism, causing unpredictable changes in anticoagulation.",
  "mechanism": "Acute alcohol consumption inhibits warfarin metabolism (increased effect), while chronic use induces enzymes (decreased effect).",
  "effects": [
   "Unstable INR",
   "Increased bleeding risk with binge drinking",
   "Liver damage compounding warfarin toxicity"
  ],
  "advice": [
   "Avoid alcohol or limit to minimal amounts",
   "Never binge drink while on warfarin",
   "Have INR checked more frequently if you consume any alcohol"
  ]
 },
 {
  "drugs": [
   "atorvastatin",
   "lipitor",
   "simvastatin",
   "zocor",
   "lovastatin",
   "mevacor",
   "statin"
  ],
  "foods": [
   "grapefruit",
   "grapefruit juice"
  ],
  "severity": "severe",
  "summary": "Grapefruit can substantially increase levels of CYP3A4-metabolized statins, raising the risk of severe muscle damage (rhabdomyolysis).",
  "mechanism": "Furanocoumarins in grapefruit irreversibly inhibit intestinal CYP3A4, increasing bioavailability of affected statins such as simvastatin, lovastatin, and atorvastatin.",
  "effects": [
   "Severe muscle pain and weakness (myopathy)",
   "Rhabdomyolysis (muscle breakdown)",
   "Kidney damage from myoglobin release"
  ],
  "advice": [
   "Avoid grapefruit and grapefruit products unless your prescriber says your specific statin is safe with them",
   "Seek emergency care for severe muscle pain or dark urine",
   "Ask your clinician whether an alternative statin such as pravastatin or rosuvastatin is appropriate"
  ]
 },
 {
  "drugs": [
   "metformin",
   "glucophage",
   "fortamet"
  ],
  "foods": [
   "alcohol",
   "beer",
   "wine",
   "liquor"
  ],
  "severity": "severe",
  "summary": "Alcohol combined with metformin significantly increases the risk of a life-threatening condition called lactic acidosis.",
  "mechanism": "Both metformin and alcohol impair hepatic lactate clearance, causing dangerous lactate accumulation.",
  "effects": [
   "Lactic acidosis (potentially fatal)",
   "Severe hypoglycemia",
   "Nausea, vomiting, abdominal pain"
  ],
  "advice": [
   "Avoid alcohol entirely or drink very sparingly",
   "Seek emergency help for symptoms: rapid breathing, muscle pain, dizziness",
   "Never drink on an empty stomach while taking metformin"
  ]
 },
 {
  "drugs": [
   "metformin",
   "glucophage",
   "fortamet"
  ],
  "foods": [
   "sugar",
   "sugary foods",
   "candy",
   "soda",
   "sweets"
  ],
  "severity": "moderate",
  "summary": "High-sugar foods counteract metformin's glucose-lowering effect, reducing its therapeutic benefit.",
  "mechanism": "Rapid sugar absorption spikes blood glucose, working against metformin's mechanism of reducing hepatic glucose production.",
  "effects": [
   "Poor blood sugar control",
   "Reduced drug effectiveness",
   "Higher HbA1c levels over time"
  ],
  "advice": [
   "Follow a balanced, low-glycemic diet",
   "Monitor blood sugar levels regularly",
   "Consult a dietitian for meal planning"
  ]
 },
 {
  "drugs": [
   "lisinopril",
   "enalapril",
   "ramipril",
   "captopril",
   "benazepril",
   "ace inhibitor"
  ],
  "foods": [
   "banana",
   "bananas",
   "oranges",
   "potatoes",
   "tomatoes",
   "potassium-rich foods"
  ],
  "severity": "moderate",
  "summary": "ACE inhibitors increase potassium retention. High-potassium foods can push levels to dangerous heights (hyperkalemia).",
  "mechanism": "ACE inhibitors reduce aldosterone secretion, decreasing renal potassium excretion. Additional dietary potassium compounds the effect.",
  "effects": [
   "Hyperkalemia (dangerously high potassium)",
   "Cardiac arrhythmias",
   "Muscle weakness",
   "Potentially fatal heart rhythm disturbances"
  ],
  "advice": [
   "Moderate your intake of high-potassium foods",
   "Have blood potassium levels checked regularly",
   "Avoid potassium-based salt substitutes",
   "Report muscle weakness or heart palpitations immediately"
  ]
 },
 {
  "drugs": [
   "phenelzine",
   "nardil",
   "tranylcypromine",
   "parnate",
   "isocarboxazid",
   "marplan",
   "selegiline",
   "maoi",
   "mao inhibitor"
  ],
  "foods": [
   "cheese",
   "aged cheese",
   "cheddar",
   "parmesan",
   "brie",
   "camembert",
   "blue cheese",
   "tyramine-rich foods"
  ],
  "severity": "severe",
  "summary": "Tyramine-rich aged cheeses with MAOIs can trigger a hypertensive crisis \u2014 a medical emergency.",
  "mechanism": "MAOIs block tyramine breakdown. Accumulated tyramine causes massive norepinephrine release, leading to dangerous blood pressure spikes.",
  "effects": [
   "Hypertensive crisis",
   "Severe headache",
   "Risk of stroke",
   "Cardiac complications",
   "Potentially fatal"
  ],
  "advice": [
   "Strictly avoid aged cheeses and all tyramine-rich foods",
   "Carry emergency information about MAOI use",
   "Seek emergency care for sudden severe headache or chest pain",
   "Follow your pharmacist's complete list of foods to avoid"
  ]
 },
 {
  "drugs": [
   "phenelzine",
   "nardil",
   "tranylcypromine",
   "parnate",
   "isocarboxazid",
   "marplan",
   "selegiline",
   "maoi",
   "mao inhibitor"
  ],
  "foods": [
   "soy sauce",
   "fermented foods",
   "sauerkraut",
   "kimchi",
   "miso",
   "tofu",
   "pickled foods"
  ],
  "severity": "severe",
  "summary": "Fermented and pickled foods contain high tyramine levels, posing severe hypertensive crisis risk with MAOIs.",
  "mechanism": "Fermentation increases tyramine concentration. MAOIs prevent its breakdown, causing catecholamine surge.",
  "effects": [
   "Hypertensive crisis",
   "Stroke risk",
   "Severe headache and nausea"
  ],
  "advice": [
   "Avoid all fermented and pickled foods",
   "Read labels carefully for fermented ingredients",
   "Seek immediate medical attention for sudden severe headache"
  ]
 },
 {
  "drugs": [
   "phenelzine",
   "nardil",
   "tranylcypromine",
   "parnate",
   "isocarboxazid",
   "marplan",
   "selegiline",
   "maoi",
   "mao inhibitor"
  ],
  "foods": [
   "red wine",
   "beer",
   "tap beer",
   "alcohol"
  ],
  "severity": "severe",
  "summary": "Alcoholic beverages, especially red wine and tap beer, contain tyramine which causes dangerous interactions with MAOIs.",
  "mechanism": "Tyramine in fermented alcoholic beverages triggers norepinephrine release that cannot be regulated due to MAO inhibition.",
  "effects": [
   "Hypertensive crisis",
   "Severe headache",
   "Risk of stroke or cardiac event"
  ],
  "advice": [
   "Avoid red wine and tap/draft beer completely",
   "If alcohol is consumed, only drink small amounts of clear spirits",
   "Carry MAOI warning card at all times"
  ]
 },
 {
  "drugs": [
   "tetracycline",
   "doxycycline",
   "minocycline"
  ],
  "foods": [
   "milk",
   "dairy",
   "cheese",
   "yogurt",
   "calcium"
  ],
  "severity": "severe",
  "summary": "Dairy products bind to tetracycline antibiotics, preventing absorption and rendering the medication ineffective.",
  "mechanism": "Calcium in dairy forms insoluble chelation complexes with tetracyclines in the GI tract, blocking absorption.",
  "effects": [
   "Drastically reduced drug absorption (up to 50-80%)",
   "Treatment failure",
   "Potential antibiotic resistance"
  ],
  "advice": [
   "Take tetracyclines 1 hour before or 2 hours after dairy",
   "Avoid calcium supplements near dosing times",
   "Use water to take the medication, never milk"
  ]
 },
 {
  "drugs": [
   "ciprofloxacin",
   "cipro",
   "levofloxacin",
   "levaquin",
   "moxifloxacin",
   "fluoroquinolone"
  ],
  "foods": [
   "milk",
   "dairy",
   "yogurt",
   "calcium",
   "cheese"
  ],
  "severity": "severe",
  "summary": "Dairy calcium chelates fluoroquinolone antibiotics, severely reducing their absorption and effectiveness.",
  "mechanism": "Divalent cations (Ca\u00b2\u207a, Mg\u00b2\u207a, Fe\u00b2\u207a) form non-absorbable complexes with fluoroquinolones.",
  "effects": [
   "Reduced drug absorption by 30-50%",
   "Subtherapeutic drug levels",
   "Risk of treatment failure"
  ],
  "advice": [
   "Take fluoroquinolones 2 hours before or 6 hours after dairy products",
   "Avoid calcium-fortified juices near dosing times",
   "Separate from antacids containing calcium or magnesium"
  ]
 },
 {
  "drugs": [
   "ciprofloxacin",
   "cipro",
   "levofloxacin",
   "levaquin",
   "moxifloxacin",
   "fluoroquinolone"
  ],
  "foods": [
   "caffeine",
   "coffee",
   "tea",
   "energy drinks"
  ],
  "severity": "moderate",
  "summary": "Ciprofloxacin inhibits caffeine metabolism, leading to amplified caffeine effects.",
  "mechanism": "Ciprofloxacin inhibits CYP1A2, the primary enzyme responsible for caffeine metabolism.",
  "effects": [
   "Increased jitteriness and anxiety",
   "Insomnia",
   "Heart palpitations",
   "Elevated blood pressure"
  ],
  "advice": [
   "Reduce caffeine intake significantly while on ciprofloxacin",
   "Switch to decaffeinated beverages",
   "Monitor for signs of caffeine excess"
  ]
 },
 {
  "drugs": [
   "metronidazole",
   "flagyl",
   "tinidazole"
  ],
  "foods": [
   "alcohol",
   "beer",
   "wine",
   "liquor"
  ],
  "severity": "severe",
  "summary": "Alcohol with metronidazole causes a severe disulfiram-like reaction with violent nausea and vomiting.",
  "mechanism": "Metronidazole inhibits aldehyde dehydrogenase, causing toxic acetaldehyde accumulation when alcohol is consumed.",
  "effects": [
   "Severe nausea and vomiting",
   "Abdominal cramps",
   "Flushing and headache",
   "Rapid heartbeat"
  ],
  "advice": [
   "Avoid ALL alcohol during treatment and for 48-72 hours after",
   "Check for hidden alcohol in mouthwash, sauces, and desserts",
   "Read food labels carefully for alcohol-containing ingredients"
  ]
 },
 {
  "drugs": [
   "levothyroxine",
   "synthroid",
   "levoxyl",
   "thyroid medication"
  ],
  "foods": [
   "coffee",
   "espresso",
   "caffeine"
  ],
  "severity": "moderate",
  "summary": "Coffee significantly reduces levothyroxine absorption, compromising thyroid hormone replacement.",
  "mechanism": "Coffee increases gastric motility and alters GI pH, reducing the time available for levothyroxine dissolution and absorption.",
  "effects": [
   "Reduced drug absorption by up to 30%",
   "Inadequate thyroid hormone levels",
   "Persistent hypothyroid symptoms"
  ],
  "advice": [
   "Wait at least 60 minutes after taking levothyroxine before drinking coffee",
   "Take medication with a full glass of water on an empty stomach",
   "Maintain consistent timing for best results"
  ]
 },
 {
  "drugs": [
   "levothyroxine",
   "synthroid",
   "levoxyl",
   "thyroid medication"
  ],
  "foods": [
   "soy",
   "soy milk",
   "tofu",
   "edamame",
   "soy products"
  ],
  "severity": "moderate",
  "summary": "Soy products can interfere with levothyroxine absorption and thyroid hormone production.",
  "mechanism": "Soy isoflavones may inhibit thyroid peroxidase and reduce intestinal absorption of levothyroxine.",
  "effects": [
   "Reduced medication effectiveness",
   "Fluctuating TSH levels",
   "Need for dose adjustment"
  ],
  "advice": [
   "Separate soy consumption from medication by at least 4 hours",
   "Maintain consistent soy intake",
   "Monitor thyroid levels regularly if consuming soy daily"
  ]
 },
 {
  "drugs": [
   "levothyroxine",
   "synthroid",
   "levoxyl",
   "thyroid medication"
  ],
  "foods": [
   "calcium",
   "iron",
   "iron supplements",
   "calcium supplements",
   "antacids"
  ],
  "severity": "severe",
  "summary": "Calcium and iron form insoluble complexes with levothyroxine, severely reducing its absorption.",
  "mechanism": "Divalent and trivalent metal cations chelate levothyroxine in the GI tract, preventing absorption.",
  "effects": [
   "Markedly reduced drug absorption",
   "Inadequate thyroid replacement",
   "Potential hypothyroid crisis"
  ],
  "advice": [
   "Separate levothyroxine from calcium/iron by at least 4 hours",
   "Take thyroid medication first thing in the morning on an empty stomach",
   "Discuss supplement timing with your pharmacist"
  ]
 },
 {
  "drugs": [
   "sertraline",
   "zoloft",
   "fluoxetine",
   "prozac",
   "paroxetine",
   "paxil",
   "citalopram",
   "celexa",
   "escitalopram",
   "lexapro",
   "ssri"
  ],
  "foods": [
   "alcohol",
   "beer",
   "wine",
   "liquor"
  ],
  "severity": "moderate",
  "summary": "Alcohol enhances the sedative and CNS-depressant effects of SSRIs.",
  "mechanism": "Both SSRIs and alcohol affect serotonin and GABA neurotransmission, producing additive CNS depression.",
  "effects": [
   "Increased drowsiness and impaired judgment",
   "Worsened depression and anxiety",
   "Impaired motor coordination",
   "Risk of serotonin syndrome in extreme cases"
  ],
  "advice": [
   "Avoid or strictly limit alcohol consumption",
   "Never drive after combining alcohol with SSRIs",
   "Discuss alcohol use honestly with your prescriber"
  ]
 },
 {
  "drugs": [
   "sertraline",
   "zoloft",
   "fluoxetine",
   "prozac",
   "paroxetine",
   "paxil",
   "ssri"
  ],
  "foods": [
   "st john's wort",
   "st. john's wort",
   "hypericum"
  ],
  "severity": "severe",
  "summary": "St. John's Wort with SSRIs can cause life-threatening serotonin syndrome.",
  "mechanism": "St. John's Wort inhibits serotonin reuptake, and combining with SSRIs causes excessive serotonin accumulation.",
  "effects": [
   "Serotonin syndrome (agitation, confusion, rapid heartbeat, high temperature)",
   "Muscle rigidity",
   "Potentially fatal if untreated"
  ],
  "advice": [
   "NEVER combine St. John's Wort with any SSRI",
   "Discontinue St. John's Wort before starting an SSRI (allow washout period)",
   "Seek emergency care for agitation, confusion, rapid heartbeat, or fever"
  ]
 },
 {
  "drugs": [
   "amlodipine",
   "norvasc",
   "felodipine",
   "nifedipine",
   "calcium channel blocker"
  ],
  "foods": [
   "grapefruit",
   "grapefruit juice"
  ],
  "severity": "severe",
  "summary": "Grapefruit markedly increases calcium channel blocker levels, risking dangerously low blood pressure.",
  "mechanism": "Furanocoumarins in grapefruit inhibit intestinal CYP3A4, dramatically increasing drug bioavailability.",
  "effects": [
   "Excessive blood pressure drop (hypotension)",
   "Dizziness and fainting",
   "Swelling (edema)",
   "Heart palpitations"
  ],
  "advice": [
   "Avoid grapefruit and grapefruit juice completely",
   "Be cautious with Seville oranges and pomelos (similar compounds)",
   "Report dizziness or fainting to your healthcare provider"
  ]
 },
 {
  "drugs": [
   "spironolactone",
   "aldactone",
   "potassium-sparing diuretic"
  ],
  "foods": [
   "banana",
   "bananas",
   "oranges",
   "potatoes",
   "tomatoes",
   "potassium-rich foods",
   "salt substitute"
  ],
  "severity": "severe",
  "summary": "Spironolactone retains potassium. Combined with potassium-rich foods, this can cause life-threatening hyperkalemia.",
  "mechanism": "Spironolactone blocks aldosterone receptors, reducing potassium excretion. Additional dietary potassium can push levels to dangerous heights.",
  "effects": [
   "Severe hyperkalemia",
   "Cardiac arrhythmias",
   "Muscle weakness or paralysis",
   "Potentially fatal cardiac arrest"
  ],
  "advice": [
   "Limit high-potassium foods",
   "Never use potassium-based salt substitutes",
   "Regular blood testing for potassium levels",
   "Report any muscle weakness or irregular heartbeat immediately"
  ]
 },
 {
  "drugs": [
   "ibuprofen",
   "advil",
   "motrin",
   "naproxen",
   "aleve",
   "aspirin",
   "nsaid",
   "celecoxib",
   "celebrex"
  ],
  "foods": [
   "alcohol",
   "beer",
   "wine",
   "liquor"
  ],
  "severity": "severe",
  "summary": "Combining NSAIDs with alcohol significantly increases the risk of stomach bleeding and ulcers.",
  "mechanism": "Both NSAIDs and alcohol damage the gastric mucosa and impair platelet function, synergistically increasing bleeding risk.",
  "effects": [
   "Gastrointestinal bleeding",
   "Stomach ulcers",
   "Increased risk of kidney damage",
   "Liver toxicity"
  ],
  "advice": [
   "Avoid alcohol while taking NSAIDs",
   "Take NSAIDs with food to reduce stomach irritation",
   "Watch for signs of GI bleeding: black stools, vomiting blood",
   "Consider acetaminophen as an alternative (but also avoid with alcohol)"
  ]
 },
 {
  "drugs": [
   "acetaminophen",
   "tylenol",
   "paracetamol"
  ],
  "foods": [
   "alcohol",
   "beer",
   "wine",
   "liquor"
  ],
  "severity": "severe",
  "summary": "Alcohol with acetaminophen dramatically increases the risk of severe, potentially fatal liver damage.",
  "mechanism": "Alcohol induces CYP2E1, which converts more acetaminophen to the toxic metabolite NAPQI, overwhelming liver detoxification.",
  "effects": [
   "Acute liver failure",
   "Liver necrosis",
   "Potentially fatal hepatotoxicity"
  ],
  "advice": [
   "Never exceed 2g/day of acetaminophen if you drink alcohol regularly",
   "Ideally avoid alcohol entirely when taking acetaminophen",
   "Seek emergency care for right upper abdominal pain, yellowing skin, or dark urine"
  ]
 },
 {
  "drugs": [
   "lithium",
   "lithobid",
   "eskalith"
  ],
  "foods": [
   "caffeine",
   "coffee",
   "tea",
   "energy drinks"
  ],
  "severity": "moderate",
  "summary": "Changes in caffeine intake can alter lithium levels, potentially causing toxicity or reduced effectiveness.",
  "mechanism": "Caffeine affects renal lithium clearance. Sudden reduction increases lithium levels; increased intake decreases them.",
  "effects": [
   "Lithium toxicity (tremor, nausea, confusion) if caffeine is reduced",
   "Reduced drug effectiveness if caffeine is increased"
  ],
  "advice": [
   "Maintain consistent caffeine intake",
   "Don't suddenly start or stop caffeine consumption",
   "Report tremors, nausea, or confusion to your doctor",
   "Regular lithium level monitoring"
  ]
 },
 {
  "drugs": [
   "clopidogrel",
   "plavix"
  ],
  "foods": [
   "grapefruit",
   "grapefruit juice"
  ],
  "severity": "moderate",
  "summary": "Grapefruit may reduce the activation of clopidogrel, decreasing its antiplatelet effectiveness.",
  "mechanism": "Clopidogrel is a prodrug requiring CYP3A4 activation. Grapefruit's CYP3A4 inhibition may reduce active metabolite formation.",
  "effects": [
   "Reduced antiplatelet activity",
   "Increased risk of blood clots",
   "Potential cardiovascular events"
  ],
  "advice": [
   "Avoid or minimize grapefruit consumption",
   "Inform your doctor about your diet",
   "Do not stop clopidogrel without medical advice"
  ]
 },
 {
  "drugs": [
   "ketoconazole",
   "itraconazole",
   "sporanox"
  ],
  "foods": [
   "antacids",
   "alkaline foods",
   "milk of magnesia"
  ],
  "severity": "moderate",
  "summary": "Alkaline conditions drastically reduce antifungal absorption, rendering treatment less effective.",
  "mechanism": "These antifungals require an acidic stomach environment for proper dissolution and absorption.",
  "effects": [
   "Reduced drug absorption",
   "Treatment failure",
   "Persistent fungal infection"
  ],
  "advice": [
   "Take on an empty stomach or with an acidic beverage (cola)",
   "Separate from antacids by at least 2 hours",
   "Take with food to enhance absorption for itraconazole"
  ]
 },
 {
  "drugs": [
   "insulin",
   "glipizide",
   "glyburide",
   "glimepiride",
   "sulfonylurea"
  ],
  "foods": [
   "alcohol",
   "beer",
   "wine",
   "liquor"
  ],
  "severity": "severe",
  "summary": "Alcohol can cause severe, prolonged hypoglycemia in patients taking insulin or sulfonylureas.",
  "mechanism": "Alcohol inhibits hepatic gluconeogenesis while diabetes medications lower blood sugar, creating dangerous synergy.",
  "effects": [
   "Severe hypoglycemia",
   "Loss of consciousness",
   "Seizures",
   "Potentially fatal"
  ],
  "advice": [
   "If drinking, always eat food simultaneously",
   "Monitor blood sugar more frequently",
   "Carry glucose tablets or snacks",
   "Never drink on an empty stomach",
   "Inform friends/family about hypoglycemia symptoms"
  ]
 },
 {
  "drugs": [
   "diphenhydramine",
   "benadryl",
   "cetirizine",
   "zyrtec",
   "loratadine",
   "claritin",
   "antihistamine"
  ],
  "foods": [
   "alcohol",
   "beer",
   "wine",
   "liquor"
  ],
  "severity": "moderate",
  "summary": "Alcohol intensifies the sedative effects of antihistamines, causing dangerous drowsiness.",
  "mechanism": "Both substances depress the central nervous system through different mechanisms, with additive effects.",
  "effects": [
   "Extreme drowsiness",
   "Impaired motor coordination",
   "Impaired judgment and reaction time",
   "Risk of accidents"
  ],
  "advice": [
   "Avoid alcohol while taking sedating antihistamines",
   "Do not drive or operate machinery",
   "Use non-sedating antihistamines (loratadine, fexofenadine) if alcohol is anticipated"
  ]
 },
 {
  "drugs": [
   "digoxin",
   "lanoxin"
  ],
  "foods": [
   "licorice",
   "black licorice",
   "natural licorice"
  ],
  "severity": "severe",
  "summary": "Natural licorice causes potassium depletion, which greatly enhances digoxin toxicity risk.",
  "mechanism": "Glycyrrhizin in licorice mimics aldosterone, causing potassium loss. Hypokalemia sensitizes the heart to digoxin's effects.",
  "effects": [
   "Digoxin toxicity",
   "Life-threatening cardiac arrhythmias",
   "Nausea, vomiting, visual disturbances"
  ],
  "advice": [
   "Avoid all products containing natural licorice (glycyrrhizin)",
   "Artificial licorice flavoring is generally safe",
   "Monitor potassium levels regularly",
   "Report any new nausea, vision changes, or irregular heartbeat"
  ]
 },
 {
  "drugs": [
   "digoxin",
   "lanoxin"
  ],
  "foods": [
   "high fiber",
   "bran",
   "psyllium",
   "fiber supplement"
  ],
  "severity": "moderate",
  "summary": "High-fiber foods can bind to digoxin in the GI tract, reducing its absorption.",
  "mechanism": "Dietary fiber physically adsorbs digoxin, reducing the amount available for systemic absorption.",
  "effects": [
   "Reduced drug levels",
   "Potential loss of rhythm control",
   "Need for dose adjustment"
  ],
  "advice": [
   "Separate high-fiber meals from digoxin by at least 2 hours",
   "Maintain consistent fiber intake",
   "Monitor digoxin levels if making dietary changes"
  ]
 }
];
