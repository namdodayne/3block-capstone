// VirusTotal keys come from a gitignored secrets.json (see secrets.example.json at the repo root).
const fs = require("fs");
const path = require("path");
function loadVirusTotalKeys(defaultFile) {
    const file = process.env.SECRETS_FILE || defaultFile;
    try {
        const keys = JSON.parse(fs.readFileSync(file, "utf8")).virusTotalKeys;
        if (Array.isArray(keys) && keys.length) return keys;
    } catch (e) {
        console.warn(`VirusTotal keys not loaded from ${file}: ${e.message}`);
    }
    return [""]; // lookups will fail gracefully at VirusTotal
}
global.API_KEY_VIRUSTOTAL = loadVirusTotalKeys(path.resolve(__dirname, "../../../../../secrets.json"));
