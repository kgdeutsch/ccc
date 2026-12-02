// Scoring and response-code logic, mirroring the workbook's Compatibility sheet.
//
// Item compatibility = max(0, 1 - 0.25 * |A - B|)  (0 pts → 100%, 1 → 75%, 2 → 50%, 3 → 25%, 4 → 0%)
// Overall           = Σ(item compatibility × domain weight) / Σ(domain weight)
// Domain            = simple mean of item compatibility within the domain
// Review status     = "Priority discussion" if critical and |A - B| ≥ 2
//                     "Discuss difference"  if |A - B| ≥ 2
//                     "Review nuance"       if |A - B| = 1
//                     "Aligned"             otherwise
(function (root) {
  // In the browser, questions.js is loaded first and its top-level consts are visible here.
  const data = typeof ITEMS !== 'undefined' ? { ITEMS, DOMAINS } : require('./questions.js');
  const ITEMS_ = data.ITEMS;
  const DOMAINS_ = data.DOMAINS;

  const STATUS = {
    PRIORITY: 'Priority discussion',
    DISCUSS: 'Discuss difference',
    NUANCE: 'Review nuance',
    ALIGNED: 'Aligned',
  };

  const BANDS = [
    { min: 0.85, label: 'Strong alignment', range: '85–100%', key: 'strong', short: 'Review critical mismatches and one-point nuances.',
      text: 'Strong overall alignment. Review critical mismatches and the one-point differences that add nuance.' },
    { min: 0.70, label: 'Meaningful differences', range: '70–84%', key: 'workable', short: 'Workable, but differences need explicit agreements.',
      text: 'A workable partnership, but there are real differences that need explicit, written agreements.' },
    { min: 0, label: 'Substantial misalignment', range: 'Below 70%', key: 'low', short: 'Use facilitated discussion before formal commitment.',
      text: 'Substantial misalignment. Use a facilitated discussion before making any formal commitment.' },
  ];

  function itemCompat(a, b) {
    return Math.max(0, 1 - 0.25 * Math.abs(a - b));
  }

  function itemStatus(a, b, critical) {
    const d = Math.abs(a - b);
    if (critical && d >= 2) return STATUS.PRIORITY;
    if (d >= 2) return STATUS.DISCUSS;
    if (d === 1) return STATUS.NUANCE;
    return STATUS.ALIGNED;
  }

  function band(score) {
    return BANDS.find((b) => score >= b.min);
  }

  const mean = (xs) => xs.reduce((s, x) => s + x, 0) / xs.length;

  function compare(answersA, answersB) {
    if (answersA.length !== ITEMS_.length || answersB.length !== ITEMS_.length) {
      throw new Error('Both founders must answer every statement.');
    }
    const items = ITEMS_.map((q, i) => {
      const a = answersA[i];
      const b = answersB[i];
      return { ...q, a, b, diff: Math.abs(a - b), compat: itemCompat(a, b), status: itemStatus(a, b, q.critical) };
    });

    const sumW = items.reduce((s, it) => s + it.weight, 0);
    const overall = items.reduce((s, it) => s + it.compat * it.weight, 0) / sumW;

    const domains = DOMAINS_.map((d) => {
      const its = items.filter((it) => it.domain === d.name);
      return {
        name: d.name,
        weight: d.weight,
        meanA: mean(its.map((it) => it.a)),
        meanB: mean(its.map((it) => it.b)),
        compat: mean(its.map((it) => it.compat)),
        priority: its.filter((it) => it.status === STATUS.PRIORITY).length,
        items: its,
      };
    });

    const count = (st) => items.filter((it) => it.status === st).length;
    return {
      overall,
      band: band(overall),
      items,
      domains,
      criticalMismatches: count(STATUS.PRIORITY),
      largestDiff: Math.max(...items.map((it) => it.diff)),
      counts: {
        [STATUS.PRIORITY]: count(STATUS.PRIORITY),
        [STATUS.DISCUSS]: count(STATUS.DISCUSS),
        [STATUS.NUANCE]: count(STATUS.NUANCE),
        [STATUS.ALIGNED]: count(STATUS.ALIGNED),
      },
    };
  }

  // ---- Response codes ---------------------------------------------------
  // Format: PC1.<name, base64url>.<answers, base-5 packed into base-36><2-char checksum>
  // The code carries only a first name and 60 digits; nothing is sent to a server.
  const B36_LEN = 28; // 5^60 < 36^28

  function b64urlEncode(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    bytes.forEach((b) => (bin += String.fromCharCode(b)));
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function b64urlDecode(s) {
    const pad = s.length % 4 ? '='.repeat(4 - (s.length % 4)) : '';
    const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/') + pad);
    return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
  }

  function checksum(str) {
    let h = 7;
    for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % 1296;
    return h.toString(36).padStart(2, '0');
  }

  function encodeCode(name, answers) {
    if (answers.length !== ITEMS_.length || answers.some((v) => !(v >= 1 && v <= 5))) {
      throw new Error('All 60 statements must be answered before a code can be created.');
    }
    let n = 0n;
    for (const v of answers) n = n * 5n + BigInt(v - 1);
    const packed = n.toString(36).padStart(B36_LEN, '0');
    const nm = b64urlEncode((name || '').trim().slice(0, 40));
    const body = `PC1.${nm}.${packed}`;
    return body + checksum(body);
  }

  function decodeCode(code) {
    const clean = String(code || '').trim().replace(/\s+/g, '');
    const m = /^PC1\.([A-Za-z0-9_-]*)\.([0-9a-z]{28})([0-9a-z]{2})$/i.exec(clean);
    if (!m) throw new Error('That doesn’t look like a complete response code. Codes start with “PC1.”');
    const body = `PC1.${m[1]}.${m[2].toLowerCase()}`;
    if (checksum(body) !== m[3].toLowerCase()) {
      throw new Error('That code appears to have a typo — the checksum doesn’t match. Try copying it again.');
    }
    let n = 0n;
    for (const ch of m[2].toLowerCase()) n = n * 36n + BigInt(parseInt(ch, 36));
    const answers = new Array(ITEMS_.length);
    for (let i = ITEMS_.length - 1; i >= 0; i--) {
      answers[i] = Number(n % 5n) + 1;
      n /= 5n;
    }
    if (n !== 0n) throw new Error('That code is not valid.');
    let name = '';
    try { name = b64urlDecode(m[1]); } catch (e) { /* keep blank */ }
    return { name, answers };
  }

  const api = { STATUS, BANDS, itemCompat, itemStatus, band, compare, encodeCode, decodeCode };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Scoring = api;
})(typeof window !== 'undefined' ? window : globalThis);
