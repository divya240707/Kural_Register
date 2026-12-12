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

const { samCheck } = require("./growth.js");
const sam = [[0, 11, false], [0, 12.2, false], [0, 13, true], [-3.5, 13, false], [0, 13, false]];
console.log(sam.map(a => samCheck(...a).level).join(", "));
for (const c of ["Arun boy 14 months 8.2 kg 71 cm", "Meena girl 20 months 9 kg 80 cm muac 12.3 cm", "Kavin 12 months 6.5 kg 70 cm arm red"]) console.log(JSON.stringify(parseEntry(c)));

for (const c of ["Arun boy 14 8.2 71", "Arun weight 8.2 height 71 age 14 months", "Meena 1 year 2 months 9 kg 80 cm", "Ravi 14 months, 8.2 kilos"]) console.log(JSON.stringify(parseEntry(c)));
