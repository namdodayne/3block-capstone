// Regenerates src/components/iconify-bundle.json. Run in a scratch dir with @iconify/json@2 and @iconify/utils@2 installed,
// with /w/icons.txt = one "prefix:name" per line (grep of icon names in src). Not part of the app build.
const fs = require("fs");
const { getIcons } = require("@iconify/utils");
const names = fs.readFileSync("/w/icons.txt", "utf8").split("\n").filter(Boolean);
const byPrefix = {};
for (const n of names) { const [p, i] = n.split(":"); (byPrefix[p] ||= []).push(i); }
const out = []; const missing = [];
for (const [p, icons] of Object.entries(byPrefix)) {
  let set; try { set = require(`@iconify/json/json/${p}.json`); } catch { missing.push(p + ":*"); continue; }
  const sub = getIcons(set, icons);
  if (!sub) { missing.push(...icons.map((i) => p + ":" + i)); continue; }
  for (const i of icons) if (!sub.icons[i] && !(sub.aliases || {})[i]) missing.push(p + ":" + i);
  out.push(sub);
}
fs.writeFileSync("/w/iconify-bundle.json", JSON.stringify(out));
console.log("sets", out.length, "missing", missing.length, missing.join(" "));
