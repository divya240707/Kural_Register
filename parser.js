const TAMIL_DIGITS = "௦௧௨௩௪௫௬௭௮௯";
const WORDS = {
  zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90,
  "பூஜ்ஜியம்":0,"சுழியம்":0,
  "ஒன்று":1,"ஒன்னு":1,"ஒண்ணு":1,
  "இரண்டு":2,"ரெண்டு":2,
  "மூன்று":3,"மூணு":3,
  "நான்கு":4,"நாலு":4,
  "ஐந்து":5,"அஞ்சு":5,
  "ஆறு":6,
  "ஏழு":7,
  "எட்டு":8,
  "ஒன்பது":9,"ஒம்பது":9,
  "பத்து":10,
  "பதினொன்று":11,
  "பன்னிரண்டு":12,"பன்னிரெண்டு":12,
  "பதிமூன்று":13,"பதின்மூன்று":13,
  "பதினான்கு":14,"பதிநான்கு":14,
  "பதினைந்து":15,"பதினஞ்சு":15,
  "பதினாறு":16,
  "பதினேழு":17,
  "பதினெட்டு":18,
  "பத்தொன்பது":19,
  "இருபது":20,"இருபத்தி":20,"இருபத்து":20,"இருவது":20,"இருவத்தி":20,
  "முப்பது":30,"முப்பத்தி":30,"முப்பத்து":30,
  "நாற்பது":40,"நாற்பத்தி":40,"நாற்பத்து":40,"நாப்பது":40,"நாப்பத்தி":40,
  "ஐம்பது":50,"ஐம்பத்தி":50,"ஐம்பத்து":50,"அம்பது":50,"அம்பத்தி":50,"அம்பத்து":50,
  "அறுபது":60,"அறுபத்தி":60,"அறுபத்து":60,"அறுவது":60,"அறுவத்தி":60,
  "எழுபது":70,"எழுபத்தி":70,"எழுபத்து":70,"எழுவது":70,"எழுவத்தி":70,
  "எண்பது":80,"எண்பத்தி":80,"எண்பத்து":80,"எம்பது":80,"எம்பத்தி":80,
  "தொண்ணூறு":90,"தொண்ணூற்றி":90,"தொண்ணூத்தி":90,"தொன்னூறு":90,"தொன்னூத்தி":90,
  "நூறு":100,"நூற்றி":100,"நூற்று":100,"நூத்தி":100,"நூத்து":100
};
const NUM = "(\\d+(?:\\.\\d+)?)";
const UNITS = {
  weight: "kgs?|kilos?|kilograms?|கிலோகிராம்|கிலோ",
  height: "cm|centimet(?:er|re)s?|செ\\.?மீ|சென்டி\\s?மீட்டர்|செண்டி\\s?மீட்டர்",
  age: "months?|mos?|மாதங்கள்|மாதம்|மாசம்|மாத"
};

const isWord = token => token !== undefined && Object.hasOwn(WORDS, token);

function readNumber(tokens, start) {
  let n = WORDS[tokens[start]];
  let last = start;
  if (n === 100 && isWord(tokens[last + 1]) && WORDS[tokens[last + 1]] < 100) n += WORDS[tokens[++last]];
  if (n % 100 >= 20 && n % 10 === 0 && isWord(tokens[last + 1]) && WORDS[tokens[last + 1]] < 10) n += WORDS[tokens[++last]];
  return [n, last];
}

function toDigits(text) {
  const t = text.toLowerCase()
    .replace(/[௦-௯]/g, c => TAMIL_DIGITS.indexOf(c))
    .replace(/[-,;!?]/g, " ")
    .replace(/\.(?=\s|$)/g, " ")
    .replace(/புள்ளி|\bpoint\b/g, " . ")
    .replace(/\s+/g, " ")
    .trim();
  const tokens = t.split(" ");
  const out = [];
  for (let i = 0; i < tokens.length; i++) {
    if (isWord(tokens[i])) {
      const [n, last] = readNumber(tokens, i);
      out.push(String(n));
      i = last;
    } else out.push(tokens[i]);
  }
  return out.join(" ").replace(/(\d+) \. (\d+)/g, "$1.$2");
}

function find(s, units) {
  const m = s.match(new RegExp(NUM + "\\s*(?:" + units + ")", "i"));
  return m ? parseFloat(m[1]) : null;
}

function parseEntry(text) {
  const s = toDigits(text);
  const name = s.split(/\d/)[0].replace(/[,.]/g, " ").trim().split(/\s+/).slice(0, 2).join(" ");
  return {
    name: name ? name.replace(/^./, c => c.toUpperCase()) : null,
    age: find(s, UNITS.age),
    weight: find(s, UNITS.weight),
    height: find(s, UNITS.height)
  };
}

function plausibleRanges(ageMonths) {
  const r = Math.sqrt(ageMonths / 12);
  const q = Math.sqrt(ageMonths);
  return {
    weight: [2.5 + 3.2 * r, 6 + 7 * r],
    height: [45 + 4.5 * q, 55 + 8 * q]
  };
}

function suggest(value, [lo, hi]) {
  const guesses = [value - 10, value / 10, value + 10, value * 10, value - 100].map(x => +x.toFixed(1));
  const hit = guesses.find(x => x >= lo && x <= hi);
  return hit === undefined ? null : hit;
}

function check(entry) {
  const ranges = plausibleRanges(entry.age);
  return ["weight", "height"]
    .filter(f => entry[f] < ranges[f][0] || entry[f] > ranges[f][1])
    .map(f => ({ field: f, value: entry[f], guess: suggest(entry[f], ranges[f]) }));
}

if (typeof module !== "undefined") module.exports = { toDigits, parseEntry, check };
