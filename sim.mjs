// THERMAL POST balance simulation.
// Extracts the exact core simulation code embedded in game/index.html
// (between CORE_START / CORE_END markers) and plays it with three policies,
// 10,000 seeded runs each. No re-implementation: the numbers below are the
// shipped game's own physics/energy economy.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const html = readFileSync(join(here, "game", "index.html"), "utf8");
const coreSrc = html.split("/*CORE_START*/")[1].split("/*CORE_END*/")[0];
const TP = new Function(coreSrc + "\nreturn TP_CORE;")();

const DT = 1 / 60, MAX_T = 90;

/* --- policies: each returns {pitch, dive} for the current state --- */
function pitchToward(s, targetY) {
  if (s.y > targetY + 14) return 1;    // below target -> pitch up
  if (s.y < targetY - 14) return -1;   // above target -> pitch down
  return 0;
}
function strategyBot(s) {
  const gate = s.gates[Math.min(s.gateIdx, 11)];
  let targetY = gate.y;
  // Energy management: when low, detour to the next thermal ahead.
  if (s.energy < 44) {
    const th = s.thermals.find(t => t.x > s.x - 40 && t.x < s.x + 560);
    if (th && gate.x - s.x > 240) targetY = th.y;
  }
  // Dodge: if an obstacle is dead ahead at our altitude, offset target.
  const ob = s.obstacles.find(o => !o.hit && o.x > s.x && o.x < s.x + 190 && Math.abs(o.y - s.y) < 62);
  if (ob) targetY = ob.y + (s.y >= ob.y ? 105 : -105);
  const aligned = Math.abs(s.y - gate.y) < 78 && gate.x - s.x < 400;
  const dive = (s.energy > 58 && aligned) || s.energy > 80;
  return { pitch: pitchToward(s, targetY), dive };
}
function allDive(s) {
  const gate = s.gates[Math.min(s.gateIdx, 11)];
  return { pitch: pitchToward(s, gate.y), dive: true };
}
function makeRandom(rng) {
  let cur = { pitch: 0, dive: false }, until = 0;
  return (s) => {
    if (s.t >= until) {
      cur = { pitch: [-1, 0, 1][(rng() * 3) | 0], dive: rng() < 0.4 };
      until = s.t + 0.35;
    }
    return cur;
  };
}

function playRun(seed, policy) {
  const s = TP.newRun(seed);
  while (!s.done && s.t < MAX_T) TP.step(s, policy(s), DT);
  return s;
}

const N = 10000;
const results = {};
for (const [name, make] of [
  ["strategyBot", () => strategyBot],
  ["allDive", () => allDive],
  ["random", (seed) => makeRandom(TP.rng(seed ^ 0x9e3779b9))],
]) {
  let wins = 0, scoreSum = 0, gatesSum = 0, energySum = 0;
  for (let i = 0; i < N; i++) {
    const seed = 1000003 + i * 7919;           // same seed set for every policy
    const s = playRun(seed, make(seed));
    if (s.won) wins++;
    scoreSum += s.score; gatesSum += s.gatesHit; energySum += s.energy;
  }
  results[name] = {
    runs: N,
    clearRatePct: +(wins / N * 100).toFixed(1),
    avgScore: Math.round(scoreSum / N),
    avgGatesHit: +(gatesSum / N).toFixed(2),
    avgEnergyLeft: +(energySum / N).toFixed(1),
  };
  console.log(name, results[name]);
}

const out = {
  game: "THERMAL POST",
  method: "Core sim extracted verbatim from game/index.html; fixed dt=1/60; identical 10,000 seeds per policy (1000003 + i*7919).",
  config: TP.CONFIG,
  policies: {
    strategyBot: "Targets next gate; detours to a thermal when energy<44; dodges obstacles; dives only when energy>58 and aligned (or >80).",
    allDive: "Pitches at the next gate and holds dive the entire run.",
    random: "New random pitch/dive choice every 0.35s.",
  },
  results,
};
writeFileSync(join(here, "sim-results.json"), JSON.stringify(out, null, 2) + "\n");
console.log("wrote sim-results.json");
