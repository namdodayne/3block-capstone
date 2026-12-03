// Seeds a small local demo dataset. Never fetches any URL from the data.
const assert = require("assert");
const path = require("path");
const bcrypt = require("bcryptjs");
const { MongoClient } = require("mongodb");

const DATA_DIR = process.env.SEED_DATA_DIR || path.resolve(__dirname, "../Back-End/function/virusTotal/ResultCaseMalicious");
const N = 30;

function pick(records, level) {
    return records.filter((r) => r.level === level).slice(0, N);
}

async function upsertMany(col, docs, key = "url") {
    const now = new Date();
    for (const d of docs) {
        await col.updateOne(
            { [key]: d[key] },
            { $set: { ...d, deleted: false, updatedAt: now }, $setOnInsert: { createdAt: now } },
            { upsert: true }
        );
    }
}

async function main() {
    const all = require(path.join(DATA_DIR, "AllResult.json"));
    const high = pick(all, "high");
    const clean = pick(all, "none");
    assert(high.length === N && clean.length === N, "unexpected AllResult.json content");

    const pub = await MongoClient.connect(process.env.DB_LIST_PUBLIC);
    const db = pub.db();
    await upsertMany(db.collection("blacklistpublics"), high);
    await upsertMany(db.collection("scanvirustotalresults"), [...high, ...clean]);
    // Whitelist only reserved example domains (whitelist stores bare domains).
    await upsertMany(db.collection("whitelistpublics"), ["example.com", "example.org", "example.net"].map((url) => ({ url })));
    await pub.close();

    const auth = await MongoClient.connect(process.env.MONGO_URI);
    const username = process.env.SEED_ADMIN_USER || "admin";
    const password = process.env.SEED_ADMIN_PASSWORD || "admin123";
    await auth.db().collection("users").updateOne(
        { username },
        { $set: { username, email: "admin@example.com", password: await bcrypt.hash(password, 10) } },
        { upsert: true }
    );
    await auth.close();

    console.log(`Seeded ${high.length} blacklist, ${clean.length} clean scan results, 3 whitelist domains, admin user "${username}".`);
}

main().catch((e) => {
    console.error(e);
    process.exit(1);
});
