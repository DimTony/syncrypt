// One-time import of the TAC CSV (Brand,TAC,SPECS) into MongoDB.
//
//   node scripts/import-tacs.mjs data/tac.csv [--dry-run] [--once]
//
// Env: MONGODB_URI  required, e.g. mongodb+srv://user:pass@host/starter
//      DB_NAME      optional, overrides the database name in the URI
//      COLLECTION   optional, default "tacs"
//
// Also creates one DevicePrice per unique manufacturer + model, at DEFAULT_PRICE.
// Existing prices are never changed.
//
// --dry-run  parse the CSV and print stats, write nothing
// --once     skip if a previous import already completed (recorded in `_imports`)
//
// Safe to re-run: documents are upserted by `tac`, and createdAt is preserved.

import { createReadStream } from "node:fs";
import { parse } from "csv-parse";
import { MongoClient } from "mongodb";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const file = args.find((a) => !a.startsWith("--"));
const once = args.includes("--once");
const uri = process.env.MONGODB_URI;
// Database name from the URI path: mongodb+srv://user:pass@host/starter?x=y -> "starter"
const uriDbName = uri?.match(/^mongodb(?:\+srv)?:\/\/[^/]+\/([^?]+)/)?.[1];
const dbName = process.env.DB_NAME || (uriDbName && decodeURIComponent(uriDbName));
const collectionName = process.env.COLLECTION ?? "tacs";
const pricesCollectionName = "deviceprices"; // Mongoose's default name for the DevicePrice model
const DEFAULT_PRICE = 42500;
const BATCH_SIZE = 5000;

if (!file) {
  console.error("Usage: node import-tacs.mjs <file.csv> [--dry-run] [--once]");
  process.exit(1);
}
if (!dryRun && (!uri || !dbName)) {
  console.error("Set MONGODB_URI with a database name in it, e.g. mongodb+srv://user:pass@host/starter");
  process.exit(1);
}

// "XIAOMI REDMI NOTE 14S, Xiaomi 2502FRA65G, Global Model, 2025" -> "REDMI NOTE 14S"
// "APPLE, APPLE IPAD 2"                                         -> "IPAD 2"
// To keep the whole SPECS text instead, make this function `return specs;`
function toModel(brand, specs) {
  const prefix = brand.toUpperCase() + " ";
  for (const part of specs.split(",")) {
    const text = part.trim();
    const name = text.toUpperCase().startsWith(prefix)
      ? text.slice(prefix.length).trim()
      : text;
    if (name && name !== "N/A" && name.toUpperCase() !== brand.toUpperCase()) {
      return name;
    }
  }
  return ""; // the CSV only has the brand
}

const client = dryRun ? null : new MongoClient(uri);
const stats = { read: 0, skippedInvalid: 0, skippedDuplicate: 0, emptyModel: 0, inserted: 0, updated: 0, uniqueDevices: 0, pricesCreated: 0 };

async function main() {
  let collection;
  let prices;
  let imports;
  if (client) {
    await client.connect();
    imports = client.db(dbName).collection("_imports");
    if (once && (await imports.findOne({ _id: collectionName }))) {
      console.log(`${dbName}.${collectionName} was already imported, skipping.`);
      return;
    }
    collection = client.db(dbName).collection(collectionName);
    await collection.createIndex({ tac: 1 }, { unique: true });
    prices = client.db(dbName).collection(pricesCollectionName);
    await prices.createIndex({ manufacturer: 1, model: 1 }, { unique: true });
  }

  const now = new Date();
  const seen = new Set();
  const seenDevices = new Set();
  let batch = [];
  let priceBatch = [];

  const flush = async () => {
    if (collection && batch.length) {
      const result = await collection.bulkWrite(
        batch.map(({ tac, manufacturer, model }) => ({
          updateOne: {
            filter: { tac },
            update: {
              $set: { manufacturer, model, updatedAt: now },
              $setOnInsert: { createdAt: now },
            },
            upsert: true,
          },
        })),
        { ordered: false },
      );
      stats.inserted += result.upsertedCount;
      stats.updated += result.matchedCount;

      // Only reached if the TAC writes above succeeded
      if (priceBatch.length) {
        const priceResult = await prices.bulkWrite(
          priceBatch.map(({ manufacturer, model }) => ({
            updateOne: {
              filter: { manufacturer, model },
              // $setOnInsert only: a price you have edited is left alone
              update: {
                $setOnInsert: {
                  price: DEFAULT_PRICE,
                  currency: "USD",
                  isActive: true,
                  createdAt: now,
                  updatedAt: now,
                  __v: 0,
                },
              },
              upsert: true,
            },
          })),
          { ordered: false },
        );
        stats.pricesCreated += priceResult.upsertedCount;
      }
      console.log(`${stats.inserted + stats.updated} written...`);
    }
    batch = [];
    priceBatch = [];
  };

  const rows = createReadStream(file).pipe(parse({ columns: true, bom: true, trim: true }));

  for await (const row of rows) {
    stats.read++;

    // TACs are 8 digits; the CSV lost leading zeros on some (1293100 -> 01293100)
    if (!/^\d{6,8}$/.test(row.TAC)) {
      stats.skippedInvalid++;
      continue;
    }
    const tac = row.TAC.padStart(8, "0");

    // First row wins when a TAC is repeated
    if (seen.has(tac)) {
      stats.skippedDuplicate++;
      continue;
    }
    seen.add(tac);

    const doc = { tac, manufacturer: row.Brand, model: toModel(row.Brand, row.SPECS) };
    if (!doc.model) stats.emptyModel++;
    if (dryRun && seen.size <= 5) console.log(doc);

    batch.push(doc);

    // DevicePrice requires a model, so brand-only rows get no price
    const deviceKey = JSON.stringify([doc.manufacturer, doc.model]);
    if (doc.model && !seenDevices.has(deviceKey)) {
      seenDevices.add(deviceKey);
      stats.uniqueDevices++;
      priceBatch.push(doc);
    }
    if (batch.length >= BATCH_SIZE) await flush();
  }
  await flush();

  // Only recorded after everything succeeded, so a failed import is retried
  await imports?.updateOne({ _id: collectionName }, { $set: { completedAt: new Date() } }, { upsert: true });

  console.log(dryRun ? "Dry run, nothing written:" : `Done -> ${dbName}.${collectionName}:`, stats);
}

try {
  await main();
} finally {
  await client?.close();
}
