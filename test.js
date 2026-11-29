const { parseEntry, check } = require("./parser.js");
const cases = [
  "அரவிந்த் 24 மாதம் அம்பத்தி எட்டு புள்ளி ஐந்து கிலோ நூத்தி எழுபத்தி ரெண்டு சென்டிமீட்டர்",
  "ஆரவ் 15 மாதம் 8.7 கிலோ எழுவத்தி ஐந்து சென்டிமீட்டர்.",
  "அருண் பதினான்கு மாதம் எட்டு புள்ளி இரண்டு கிலோ எழுபத்தி ஒன்று சென்டிமீட்டர்",
  "Meena, 20 மாதம், 9 கிலோ, 80 செ.மீ",
  "Arun, 14 months, 8.2 kg, 71 cm",
  "Arun, fourteen months, eight point two kilos, seventy one centimetres",
  "Arun, 14 மாதம், 18.2 கிலோ, 71 சென்டிமீட்டர்",
  "Arun, ௧௪ மாதம், ௮.௨ கிலோ, ௭௧ செ.மீ",
  "Meena, 8 months, 7.4 kg"
];
for (const c of cases) {
  const e = parseEntry(c);
  const complete = ["name", "age", "weight", "height"].every(f => e[f] !== null);
  console.log(JSON.stringify(e), complete ? JSON.stringify(check(e)) : "incomplete");
}
