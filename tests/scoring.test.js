// Checks the app's scoring against values computed by the original Excel workbook
// (fixtures produced by filling the workbook with answers and recalculating it).
const test = require('node:test');
const assert = require('node:assert/strict');
const { ITEMS } = require('../questions.js');
const S = require('../scoring.js');
const cases = require('./workbook-fixtures.json');

const close = (a, b) => Math.abs(a - b) < 1e-9;

cases.forEach((c, k) => {
  test(`matches workbook results, case ${k}`, () => {
    const r = S.compare(c.a, c.b);
    const e = c.expected;
    assert.ok(close(r.overall, e.overall), `overall ${r.overall} vs ${e.overall}`);
    assert.equal(r.band.label, e.status);
    assert.equal(r.criticalMismatches, e.criticalMismatches);
    // The workbook's "Largest response difference" cell is =MAX(E12:E71), which is Founder B's
    // highest answer rather than the largest gap — a workbook bug. The app reports the true gap.
    assert.equal(r.largestDiff, Math.max(...c.a.map((v, i) => Math.abs(v - c.b[i]))));
    r.items.forEach((it, i) => {
      assert.ok(close(it.compat, e.itemCompat[i]), `item ${i} compat`);
      assert.equal(it.status, e.itemStatus[i], `item ${i} status`);
    });
    r.domains.forEach((d) => {
      assert.ok(close(d.compat, e.domainCompat[d.name]), `domain ${d.name}`);
      assert.equal(d.priority, e.domainPriority[d.name]);
    });
  });
});

test('response codes round-trip', () => {
  for (let k = 0; k < 50; k++) {
    const a = ITEMS.map(() => 1 + Math.floor(Math.random() * 5));
    const code = S.encodeCode('Zoë', a);
    const d = S.decodeCode(code);
    assert.deepEqual(d.answers, a);
    assert.equal(d.name, 'Zoë');
  }
  const edge = S.encodeCode('', ITEMS.map(() => 5));
  assert.deepEqual(S.decodeCode(edge).answers, ITEMS.map(() => 5));
});

test('response codes reject typos and incomplete answers', () => {
  const code = S.encodeCode('Sam', ITEMS.map(() => 3));
  const bad = code.slice(0, 12) + (code[12] === 'a' ? 'b' : 'a') + code.slice(13);
  assert.throws(() => S.decodeCode(bad));
  assert.throws(() => S.decodeCode('hello'));
  assert.throws(() => S.encodeCode('Sam', ITEMS.map(() => 0)));
});
