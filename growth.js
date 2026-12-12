const LEVELS = {
  wfa: ["severely underweight", "underweight"],
  lhfa: ["severely stunted", "stunted"],
  wfh: ["severely wasted", "wasted"]
};

function zScore(value, L, M, S) {
  if (L === 0) return Math.log(value / M) / S;
  return (Math.pow(value / M, L) - 1) / (L * S);
}

function zFrom(table, key, value) {
  const row = table && table[key];
  return row ? zScore(value, row[0], row[1], row[2]) : null;
}

function levelOf(z, names) {
  if (z === null) return "unknown";
  if (z < -3) return names[0];
  if (z < -2) return names[1];
  return "normal";
}

function assess(sex, months, weight, height) {
  if (typeof WHO === "undefined" || !WHO[sex] || months > 60) return null;
  const t = WHO[sex];
  const heightKey = String(Math.round(height * 2) / 2);
  const z = {
    wfa: zFrom(t.wfa, String(months), weight),
    lhfa: zFrom(t.lhfa, String(months), height),
    wfh: zFrom(months < 24 ? t.wfl : t.wfh, heightKey, weight)
  };
  const levels = {};
  for (const k of Object.keys(LEVELS)) levels[k] = levelOf(z[k], LEVELS[k]);
  return { z, levels };
}

function samCheck(whz, muac, oedema) {
  const severe = [];
  const moderate = [];
  const hasMuac = muac !== null && muac !== undefined;
  if (oedema === true) severe.push("oedema");
  if (whz !== null && whz < -3) severe.push("wfh");
  if (hasMuac && muac < 11.5) severe.push("muac");
  if (whz !== null && whz < -2) moderate.push("wfh");
  if (hasMuac && muac < 12.5) moderate.push("muac");
  if (severe.length) return { level: "severe", reasons: severe };
  if (moderate.length) return { level: "moderate", reasons: moderate };
  return { level: "none", reasons: [] };
}

function evaluate(p) {
  const a = assess(p.sex, p.age, p.weight, p.height);
  return { a, sam: samCheck(a ? a.z.wfh : null, p.muac, p.oedema) };
}

if (typeof module !== "undefined") module.exports = { zScore, samCheck, assess };
