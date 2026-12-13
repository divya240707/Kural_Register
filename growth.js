const LEVELS = {
  wfa: ["severely underweight", "underweight"],
  lhfa: ["severely stunted", "stunted"],
  wfh: ["severely wasted", "wasted"]
};

const positive = x => Number.isFinite(x) && x > 0;

const validAge = age =>
  Number.isInteger(age) && age >= 0 && age <= 60;

function zScore(value, L, M, S) {
  if (!positive(value) || !positive(M) ||
      !positive(S) || !Number.isFinite(L)) {
    return null;
  }

  const z = L === 0
    ? Math.log(value / M) / S
    : Math.expm1(L * Math.log(value / M)) / (L * S);

  if (!Number.isFinite(z)) return null;

  const sd = n => L === 0
    ? M * Math.exp(S * n)
    : M * Math.pow(1 + L * S * n, 1 / L);

  if (z < -3) {
    return -3 + (value - sd(-3)) / (sd(-2) - sd(-3));
  }

  if (z > 3) {
    return 3 + (value - sd(3)) / (sd(3) - sd(2));
  }

  return z;
}

function zFrom(table, key, value) {
  const row = table && table[String(key)];

  if (!row) return null;

  const z = zScore(value, ...row);

  return Number.isFinite(z) ? z : null;
}

function sizeZ(table, size, weight) {
  if (!table || !positive(size)) return null;

  const lo = Math.floor(size * 2) / 2;
  const hi = Math.ceil(size * 2) / 2;

  if (lo === hi) return zFrom(table, lo, weight);

  const a = table[String(lo)];
  const b = table[String(hi)];

  if (!a || !b) return null;

  const ratio = (size - lo) / (hi - lo);

  const params = a.map(
    (x, i) => x + ratio * (b[i] - x)
  );

  const z = zScore(weight, ...params);

  return Number.isFinite(z) ? z : null;
}

function levelOf(z, names) {
  if (!Number.isFinite(z)) return "unknown";
  if (z < -3) return names[0];
  if (z < -2) return names[1];
  if (z > 2) return "above reference range";

  return "normal";
}

function adjustedSize(months, height, measurement) {
  if (!validAge(months) || !positive(height)) {
    return null;
  }

  if (measurement !== "length" &&
      measurement !== "height") {
    return null;
  }

  const expected = months < 24 ? "length" : "height";

  const adjustment = expected === measurement
    ? 0
    : expected === "length" ? 0.7 : -0.7;

  const value = Number(
    (height + adjustment).toFixed(2)
  );

  const min = expected === "length" ? 45 : 65;
  const max = expected === "length" ? 110 : 120;

  return value >= min && value <= max
    ? value
    : null;
}

function assess(
  sex, months, weight, height, measurement, oedema
) {
  if (typeof WHO === "undefined" ||
      !WHO[sex] || !validAge(months)) {
    return null;
  }

  const t = WHO[sex];

  const size = adjustedSize(
    months, height, measurement
  );

  const weightUsable =
    oedema !== true && positive(weight);

  const z = {
    wfa: weightUsable
      ? zFrom(t.wfa, months, weight)
      : null,

    lhfa: size === null
      ? null
      : zFrom(t.lhfa, months, size),

    wfh: weightUsable && size !== null
      ? sizeZ(
          months < 24 ? t.wfl : t.wfh,
          size,
          weight
        )
      : null
  };

  const levels = {};

  for (const k of Object.keys(LEVELS)) {
    levels[k] = levelOf(z[k], LEVELS[k]);
  }

  return {
    z,
    levels,
    adjusted: size,
    measurement: months < 24 ? "length" : "height"
  };
}

function samCheck(whz, muac, oedema, months) {
  if (!Number.isInteger(months) ||
      months < 6 || months > 59) {
    return {
      level: "review",
      reasons: oedema === true
        ? ["oedema", "age"]
        : ["age"]
    };
  }

  const severe = [];
  const moderate = [];
  const missing = [];

  const hasMuac = positive(muac);
  const hasWhz = Number.isFinite(whz);

  if (oedema === true) severe.push("oedema");

  if (hasWhz && whz < -3) severe.push("wfh");

  if (hasMuac && muac < 11.5) {
    severe.push("muac");
  }

  if (hasWhz && whz < -2) {
    moderate.push("wfh");
  }

  if (hasMuac && muac < 12.5) {
    moderate.push("muac");
  }

  if (!hasMuac) missing.push("muac");

  if (!hasWhz) missing.push("wfh");

  if (oedema !== true && oedema !== false) {
    missing.push("oedema");
  }

  if (severe.length) {
    return {
      level: "severe",
      reasons: severe,
      missing
    };
  }

  if (moderate.length) {
    return {
      level: "moderate",
      reasons: moderate,
      missing
    };
  }

  if (missing.length) {
    return {
      level: "incomplete",
      reasons: missing
    };
  }

  return {
    level: "none",
    reasons: []
  };
}

function evaluate(p) {
  const a = assess(
    p.sex,
    p.age,
    p.weight,
    p.height,
    p.measurement,
    p.oedema
  );

  const measuredMuac = p.tape ? null : p.muac;

  return {
    a,
    sam: samCheck(
      a ? a.z.wfh : null,
      measuredMuac,
      p.oedema,
      p.age
    )
  };
}

if (typeof module !== "undefined") {
  module.exports = {
    zScore,
    samCheck,
    assess,
    adjustedSize,
    evaluate
  };
}