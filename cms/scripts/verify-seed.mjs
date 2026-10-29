import assert from 'node:assert/strict';
import Database from 'better-sqlite3';

const filename = process.env.DATABASE_FILENAME ?? '.tmp/data.db';
const database = new Database(filename, { readonly: true, fileMustExist: true });

const expectedCounts = {
  site_settings: 2,
  homepages: 2,
  press_kits: 2,
  tracks: 6,
  gallery_items: 6,
  press_assets: 4,
};

const result = {};
for (const [table, expectedCount] of Object.entries(expectedCounts)) {
  const exists = database
    .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?")
    .get(table);
  assert.ok(exists, 'Missing seeded table: ' + table);

  const row = database.prepare('SELECT COUNT(*) AS count FROM "' + table + '"').get();
  assert.equal(
    row.count,
    expectedCount,
    table + ' has ' + row.count + ' rows; expected exactly ' + expectedCount + ' after an idempotent seed',
  );
  result[table] = row.count;
}

database.close();
console.log(JSON.stringify(result, null, 2));