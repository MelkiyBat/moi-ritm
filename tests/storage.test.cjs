const test = require('node:test');
const assert = require('node:assert/strict');
const { create } = require('../js/storage.js');

function memoryStore(initial = null, failWrites = false) {
  let value = initial;
  return {
    getItem() { return value; },
    setItem(key, next) { if (failWrites) throw new Error('quota'); value = next; },
    raw() { return value; }
  };
}
const defaults = () => ({ rate: 450, work: [], journal: [] });

test('loads saved data and preserves defaults for newer fields', () => {
  const store = memoryStore(JSON.stringify({ rate: 500, work: [{ hours: 8 }] }));
  const db = create(store, 'moi-ritm-v1', defaults);
  assert.deepEqual(db.state, { rate: 500, work: [{ hours: 8 }], journal: [] });
  assert.equal(db.loadError, null);
});

test('corrupt JSON locks writes and leaves original bytes untouched', () => {
  const damaged = '{"work":';
  const store = memoryStore(damaged);
  const db = create(store, 'moi-ritm-v1', defaults);
  assert.ok(db.loadError);
  const result = db.save({ rate: 450, work: [{ hours: 7 }], journal: [] });
  assert.equal(result.ok, false);
  assert.equal(result.reason, 'load');
  assert.equal(store.raw(), damaged);
});

test('failed write returns last committed state for rollback', () => {
  const original = JSON.stringify({ rate: 450, work: [], journal: [] });
  const store = memoryStore(original, true);
  const db = create(store, 'moi-ritm-v1', defaults);
  const result = db.save({ rate: 700, work: [{ hours: 10 }], journal: [] });
  assert.equal(result.ok, false);
  assert.equal(result.reason, 'write');
  assert.deepEqual(result.state, JSON.parse(original));
  assert.equal(store.raw(), original);
});

test('successful write commits the new snapshot', () => {
  const store = memoryStore();
  const db = create(store, 'moi-ritm-v1', defaults);
  const next = { rate: 600, work: [{ hours: 9 }], journal: [] };
  assert.deepEqual(db.save(next), { ok: true });
  assert.deepEqual(JSON.parse(store.raw()), next);
});

test('validated restore replaces corrupt data and unlocks writes', () => {
  const store = memoryStore('broken');
  const db = create(store, 'moi-ritm-v1', defaults);
  assert.ok(db.loadError);
  const restored = { rate: 450, work: [{ hours: 8 }], journal: [] };
  assert.equal(db.replace(restored), true);
  assert.equal(db.loadError, null);
  assert.deepEqual(db.state, restored);
  assert.deepEqual(db.save({ ...restored, rate: 500 }), { ok: true });
});

const fs = require('node:fs');
const path = require('node:path');
test('new storage helper loads before core and is precached offline', () => {
  const root = path.join(__dirname, '..');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
  assert.ok(html.indexOf('./js/storage.js') < html.indexOf('./js/core.js'));
  assert.match(sw, /moi-ritm-shell-v13/);
  assert.match(sw, /'\.\/js\/storage\.js'/);
});
