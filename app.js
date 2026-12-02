/* Founder Pre-Cana — single-page app. No server: answers live in this browser's
   localStorage, and founders exchange compact response codes to compare. */
(function () {
  'use strict';

  const { STATUS, BANDS, compare, encodeCode, decodeCode } = window.Scoring;
  const SCALE = [
    { v: 1, label: 'Strongly disagree', short: 'Strongly\ndisagree' },
    { v: 2, label: 'Disagree', short: 'Disagree' },
    { v: 3, label: 'Neither / unsure', short: 'Neither /\nunsure' },
    { v: 4, label: 'Agree', short: 'Agree' },
    { v: 5, label: 'Strongly agree', short: 'Strongly\nagree' },
  ];
  const PER_PAGE = 5;
  const STORE_KEY = 'founder-precana.v1';
  const app = document.getElementById('app');

  // ---------- state ----------
  const blank = () => ({ name: '', answers: new Array(ITEMS.length).fill(0), step: 0, partnerCode: '', started: false });
  let state = load();

  function load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const s = Object.assign(blank(), JSON.parse(raw));
        if (Array.isArray(s.answers) && s.answers.length === ITEMS.length) return s;
      }
    } catch (e) { /* storage unavailable */ }
    return blank();
  }
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }

  const answeredCount = () => state.answers.filter((v) => v > 0).length;
  const isComplete = () => answeredCount() === ITEMS.length;
  const myCode = () => (isComplete() ? encodeCode(state.name, state.answers) : '');

  // ---------- helpers ----------
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pct = (x) => `${Math.round(x * 100)}%`;
  const initial = (n, fallback) => esc((n || fallback).trim().charAt(0).toUpperCase());
  const baseUrl = () => location.href.split('#')[0];

  function toast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove('show'), 2200);
  }

  async function copy(text, msg) {
    try {
      await navigator.clipboard.writeText(text);
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (e2) { /* ignore */ }
      ta.remove();
    }
    toast(msg || 'Copied');
  }

  function setView(html, focus = true) {
    app.innerHTML = html;
    window.scrollTo(0, 0);
    if (focus) app.focus({ preventScroll: true });
  }

  // ---------- routing ----------
  // #            home
  // #assess      questionnaire (resumes where you left off)
  // #done        your code
  // #compare     paste codes
  // #p=<code>    invite link from a cofounder (stores their code)
  // #r=<a>~<b>   results for two codes (shareable)
  function route() {
    const h = decodeURIComponent(location.hash.slice(1));
    if (h.startsWith('p=')) {
      const code = h.slice(2);
      try {
        const p = decodeCode(code);
        state.partnerCode = code;
        save();
        history.replaceState(null, '', '#');
        return renderHome({ invitedBy: p.name || 'Your cofounder' });
      } catch (e) {
        history.replaceState(null, '', '#');
        return renderHome({ error: 'That invite link is incomplete or damaged. Ask your cofounder to send it again.' });
      }
    }
    if (h.startsWith('r=')) {
      const [a, b] = h.slice(2).split('~');
      return renderResults(a, b);
    }
    if (h === 'assess') return state.name || state.started ? renderAssess() : renderStart();
    if (h === 'start') return renderStart();
    if (h === 'done') return isComplete() ? renderDone() : renderAssess();
    if (h === 'compare') return renderCompare();
    return renderHome();
  }
  const go = (hash) => {
    if (location.hash === '#' + hash || (hash === '' && !location.hash)) route();
    else location.hash = hash;
  };
  window.addEventListener('hashchange', route);

  // ---------- views ----------
  function renderHome(opts = {}) {
    const n = answeredCount();
    const partner = state.partnerCode ? safeDecode(state.partnerCode) : null;
    let cta;
    if (isComplete()) {
      cta = `<a class="btn primary" href="#done">View my response code</a>
             <a class="btn" href="#compare">Compare results</a>`;
    } else if (n > 0) {
      cta = `<a class="btn primary" href="#assess">Continue my assessment <span class="muted-inline">(${n} of 60)</span></a>
             <a class="btn" href="#compare">Compare results</a>`;
    } else {
      cta = `<a class="btn primary" href="#start">Start my assessment</a>
             <a class="btn" href="#compare">I have two codes — compare</a>`;
    }

    const banner = opts.error
      ? `<div class="banner warn">${esc(opts.error)}</div>`
      : partner
        ? `<div class="banner invite">
             <strong>${esc(opts.invitedBy || partner.name || 'Your cofounder')} has finished their assessment.</strong>
             ${isComplete()
               ? 'You’ve finished too — your results are ready.'
               : 'Their answers are sealed until you complete your own. Answer honestly and independently, then your results will appear.'}
             ${isComplete() ? `<a class="btn primary small" href="#${resultsHash(myCode(), state.partnerCode)}">See our results</a>` : ''}
           </div>`
        : '';

    setView(`
      <section class="hero">
        ${banner}
        <p class="eyebrow">Before you commit to building together</p>
        <h1>Founder Pre-Cana</h1>
        <p class="lede">A 30-minute compatibility check for prospective cofounders. Inspired by Pre-Cana — the preparation couples complete before marriage — it surfaces the expectations that most often break founding teams, while there’s still time to talk them through.</p>
        <div class="cta-row">${cta}</div>
        <p class="fine">60 statements · 12 domains · about 20–30 minutes each · no account needed</p>
      </section>

      <section class="steps" aria-label="How it works">
        <h2 class="section-title">How it works</h2>
        <ol class="step-list">
          <li><span class="step-n">1</span><div><h3>Answer on your own</h3><p>Each founder completes the assessment separately, on their own device. Don’t compare notes until you’re both done.</p></div></li>
          <li><span class="step-n">2</span><div><h3>Swap response codes</h3><p>When you finish, you get a short code and an invite link. Send it to your cofounder — it carries only your first name and answers.</p></div></li>
          <li><span class="step-n">3</span><div><h3>Read your results together</h3><p>See your overall compatibility, how you align across 12 domains, and exactly which topics to discuss first.</p></div></li>
        </ol>
      </section>

      <section class="explain">
        <div class="card">
          <h2 class="section-title">What the score means</h2>
          <p>Compatibility measures how <em>similar</em> your expectations are — not whether either answer is right. Each statement is scored on the gap between your two responses:</p>
          <div class="gap-scale" role="list">
            ${[0, 1, 2, 3, 4].map((d) => `<div role="listitem"><span class="gap-pts">${d === 0 ? 'Same' : `${d} pt${d > 1 ? 's' : ''} apart`}</span><span class="gap-val">${100 - d * 25}%</span></div>`).join('')}
          </div>
          <p>Domains that matter most — like equity, ethics and money — carry more weight. Critical statements where you’re two or more points apart are flagged for <strong>priority discussion</strong>.</p>
        </div>
        <div class="card">
          <h2 class="section-title">Score bands</h2>
          <ul class="bands">
            ${BANDS.map((b) => `<li class="band band-${b.key}"><span class="band-range">${b.range}</span><span><strong>${b.label}.</strong> ${esc(b.short)}</span></li>`).join('')}
          </ul>
          <p class="fine">A developmental screening instrument, not a validated psychometric test or a pass/fail decision.</p>
        </div>
      </section>

      <section class="domains-preview">
        <h2 class="section-title">The 12 domains</h2>
        <ul class="chip-cloud">${DOMAINS.map((d) => `<li>${esc(d.name)}</li>`).join('')}</ul>
        <p class="center"><a class="link" href="#" data-demo>See a sample report →</a></p>
      </section>
    `);
  }

  function renderStart() {
    setView(`
      <section class="narrow card intro">
        <p class="eyebrow">Before you begin</p>
        <h1>Your assessment</h1>
        <ul class="ground-rules">
          <li><strong>Answer for yourself</strong>, not for what you think your cofounder wants to hear.</li>
          <li><strong>Go with your honest first instinct.</strong> “Neither / unsure” is a valid answer.</li>
          <li><strong>Work alone.</strong> You’ll compare only after you’ve both finished.</li>
          <li>Your progress saves automatically in this browser — you can stop and come back.</li>
        </ul>
        <form id="start-form" class="stack">
          <label for="name">Your first name <span class="muted-inline">(shown on your shared results)</span></label>
          <input id="name" name="name" type="text" autocomplete="given-name" maxlength="40" required value="${esc(state.name)}" placeholder="e.g. Jordan">
          <button class="btn primary" type="submit">Begin →</button>
        </form>
      </section>
    `);
    document.getElementById('name').focus();
  }

  function renderAssess() {
    const pages = DOMAINS.length;
    state.step = Math.min(Math.max(0, state.step), pages - 1);
    const domain = DOMAINS[state.step];
    const items = ITEMS.map((q, i) => ({ ...q, i })).filter((q) => q.domain === domain.name);
    const n = answeredCount();

    const stepper = DOMAINS.map((d, di) => {
      const idx = ITEMS.map((q, i) => (q.domain === d.name ? i : -1)).filter((i) => i >= 0);
      const done = idx.every((i) => state.answers[i] > 0);
      const cls = di === state.step ? 'current' : done ? 'done' : idx.some((i) => state.answers[i] > 0) ? 'partial' : '';
      return `<li><button type="button" class="dot ${cls}" data-step="${di}" title="${esc(d.name)}" aria-label="Section ${di + 1}: ${esc(d.name)}${done ? ' (complete)' : ''}" ${di === state.step ? 'aria-current="step"' : ''}></button></li>`;
    }).join('');

    setView(`
      <section class="assess">
        <div class="assess-head">
          <div class="progress-meta">
            <span>Section ${state.step + 1} of ${pages}</span>
            <span><strong id="count">${n}</strong> of 60 answered</span>
          </div>
          <div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="60" aria-valuenow="${n}" aria-label="Questions answered"><span id="bar" style="width:${(n / 60) * 100}%"></span></div>
          <ol class="stepper" aria-label="Sections">${stepper}</ol>
          <h1 class="domain-title">${esc(domain.name)}</h1>
          <p class="muted">How much do you agree with each statement?</p>
        </div>

        <form id="page-form" class="questions" novalidate>
          ${items.map((q) => questionHtml(q)).join('')}
          <div class="pager">
            <button type="button" class="btn" data-prev ${state.step === 0 ? 'disabled' : ''}>← Back</button>
            ${state.step < pages - 1
              ? `<button type="submit" class="btn primary">Next section →</button>`
              : `<button type="submit" class="btn primary">Finish &amp; get my code</button>`}
          </div>
        </form>
      </section>
    `, false);
  }

  function questionHtml(q) {
    const val = state.answers[q.i];
    return `
      <fieldset class="q ${val ? 'answered' : ''}" id="q-${q.i}">
        <legend>
          <span class="q-n">${q.n}</span>
          <span class="q-text">${esc(q.text)}</span>
          ${q.critical ? `<span class="tag critical" title="A key topic: a gap of 2+ points here is flagged for priority discussion.">Key topic</span>` : ''}
        </legend>
        <div class="likert">
          ${SCALE.map((s) => `
            <label class="opt">
              <input type="radio" name="q${q.i}" value="${s.v}" ${val === s.v ? 'checked' : ''} data-i="${q.i}">
              <span class="opt-box"><span class="opt-v">${s.v}</span><span class="opt-l">${esc(s.label)}</span></span>
            </label>`).join('')}
        </div>
      </fieldset>`;
  }

  function renderDone() {
    const code = myCode();
    const invite = `${baseUrl()}#p=${encodeURIComponent(code)}`;
    const partner = state.partnerCode ? safeDecode(state.partnerCode) : null;

    setView(`
      <section class="narrow">
        <div class="card done">
          <div class="seal" aria-hidden="true">✓</div>
          <p class="eyebrow">All 60 statements answered</p>
          <h1>Nicely done, ${esc(state.name || 'founder')}.</h1>
          ${partner
            ? `<p class="lede small">${esc(partner.name || 'Your cofounder')} has already finished. Your results are ready.</p>
               <a class="btn primary big" href="#${resultsHash(code, state.partnerCode)}">See our results →</a>`
            : `<p class="lede small">Now send your invite link to your cofounder. When they finish their own assessment, the app will match your answers and show your results.</p>`}
        </div>

        <div class="card">
          <h2 class="section-title">Share with your cofounder</h2>
          <p class="muted">The link opens the assessment for them with your answers sealed until they finish.</p>
          <div class="copy-row">
            <input class="code-field" readonly value="${esc(invite)}" aria-label="Invite link">
            <button class="btn primary" data-copy="${esc(invite)}" data-msg="Invite link copied">Copy invite link</button>
          </div>
          <details class="code-details">
            <summary>Or share just your response code</summary>
            <div class="copy-row">
              <input class="code-field mono" readonly value="${esc(code)}" aria-label="Your response code">
              <button class="btn" data-copy="${esc(code)}" data-msg="Response code copied">Copy code</button>
            </div>
          </details>
          <p class="fine">Your code contains only your first name and your 60 answers. Nothing is stored on a server.</p>
        </div>

        ${partner ? '' : `
        <div class="card">
          <h2 class="section-title">Already have your cofounder’s code?</h2>
          <form id="quick-compare" class="copy-row">
            <input class="code-field mono" name="partner" placeholder="Paste their code (starts with PC1.)" aria-label="Cofounder's response code" required>
            <button class="btn primary" type="submit">Compare</button>
          </form>
          <p class="form-error" id="qc-error" role="alert"></p>
        </div>`}

        <div class="card">
          <h2 class="section-title">Your profile at a glance</h2>
          <p class="muted">Your average agreement in each domain (1 = strongly disagree, 5 = strongly agree).</p>
          <ul class="profile">
            ${DOMAINS.map((d) => {
              const vals = ITEMS.map((q, i) => (q.domain === d.name ? state.answers[i] : null)).filter((v) => v);
              const m = vals.reduce((s, v) => s + v, 0) / vals.length;
              return `<li><span>${esc(d.name)}</span><span class="mini-track"><span style="width:${((m - 1) / 4) * 100}%"></span></span><span class="num">${m.toFixed(1)}</span></li>`;
            }).join('')}
          </ul>
          <div class="row-actions">
            <a class="link" href="#assess" data-edit>Review or change my answers</a>
            <button class="link danger" data-reset>Start over</button>
          </div>
        </div>
      </section>
    `);
  }

  function renderCompare(err) {
    const mine = myCode();
    setView(`
      <section class="narrow">
        <div class="card">
          <p class="eyebrow">Match your answers</p>
          <h1>Compare results</h1>
          <p class="muted">Paste both founders’ response codes. Each code is created at the end of the assessment.</p>
          <form id="compare-form" class="stack">
            <label for="codeA">Founder 1 ${mine ? '<span class="muted-inline">(your code, filled in)</span>' : ''}</label>
            <textarea id="codeA" class="mono" rows="2" placeholder="PC1.…" required>${esc(mine)}</textarea>
            <label for="codeB">Founder 2</label>
            <textarea id="codeB" class="mono" rows="2" placeholder="PC1.…" required>${esc(state.partnerCode || '')}</textarea>
            <p class="form-error" role="alert">${err ? esc(err) : ''}</p>
            <button class="btn primary" type="submit">See compatibility results →</button>
          </form>
          ${!mine ? `<p class="fine">Haven’t taken it yet? <a class="link" href="#${answeredCount() ? 'assess' : 'start'}">${answeredCount() ? 'Finish' : 'Start'} your assessment</a> first.</p>` : ''}
          <p class="fine"><a class="link" href="#" data-demo>Or see a sample report with example answers</a></p>
        </div>
      </section>
    `);
  }

  function resultsHash(a, b) {
    return `r=${a}~${b}`;
  }

  function safeDecode(code) {
    try { return decodeCode(code); } catch (e) { return null; }
  }

  function renderResults(codeA, codeB) {
    let A, B;
    try {
      A = decodeCode(codeA);
      B = decodeCode(codeB);
    } catch (e) {
      return renderCompare(e.message);
    }
    const nameA = A.name || 'Founder 1';
    const nameB = B.name || 'Founder 2';
    const r = compare(A.answers, B.answers);
    const lowest = [...r.domains].sort((x, y) => x.compat - y.compat || y.priority - x.priority).slice(0, 3);
    const strongest = [...r.domains].sort((x, y) => y.compat - x.compat).slice(0, 3);
    const order = [STATUS.PRIORITY, STATUS.DISCUSS, STATUS.NUANCE, STATUS.ALIGNED];
    const firstTab = order.find((s) => r.counts[s] > 0);

    const ring = scoreRing(r.overall, r.band.key);

    setView(`
      <section class="results">
        <div class="result-hero card band-${r.band.key}">
          <div class="hero-text">
            <p class="eyebrow">Cofounder compatibility</p>
            <h1>${esc(nameA)} <span class="amp">&amp;</span> ${esc(nameB)}</h1>
            <p class="band-pill band-${r.band.key}">${r.band.label}</p>
            <p class="lede small">${esc(r.band.text)}</p>
            <p class="fine">A high score means similar expectations — not that either answer is objectively correct.</p>
          </div>
          ${ring}
        </div>

        <div class="tiles">
          ${tile(r.counts[STATUS.PRIORITY], 'Priority discussions', 'Critical topics 2+ points apart', 'priority')}
          ${tile(r.counts[STATUS.DISCUSS], 'Differences to discuss', 'Other topics 2+ points apart', 'discuss')}
          ${tile(r.counts[STATUS.NUANCE], 'Nuances to review', 'One point apart', 'nuance')}
          ${tile(r.counts[STATUS.ALIGNED], 'Fully aligned', 'Identical answers', 'aligned')}
          ${tile(r.largestDiff, 'Largest gap', 'Points apart on one statement', 'gap')}
        </div>

        <div class="two-col">
          <div class="card">
            <h2 class="section-title">Start your conversation here</h2>
            <p class="muted">Your three least-aligned domains.</p>
            <ol class="focus-list">
              ${lowest.map((d) => `<li><a href="#" data-jump="${esc(d.name)}">${esc(d.name)}</a><span class="num">${pct(d.compat)}</span>${d.priority ? `<span class="tag priority">${d.priority} priority</span>` : ''}</li>`).join('')}
            </ol>
          </div>
          <div class="card">
            <h2 class="section-title">Where you’re strongest</h2>
            <p class="muted">Your three most-aligned domains.</p>
            <ol class="focus-list">
              ${strongest.map((d) => `<li><span>${esc(d.name)}</span><span class="num">${pct(d.compat)}</span></li>`).join('')}
            </ol>
          </div>
        </div>

        <div class="card">
          <div class="section-head">
            <h2 class="section-title">By domain</h2>
            <div class="legend">
              <span><i class="mk a">${initial(nameA, 'A')}</i>${esc(nameA)}’s average</span>
              <span><i class="mk b">${initial(nameB, 'B')}</i>${esc(nameB)}’s average</span>
            </div>
          </div>
          <p class="muted">Select a domain to see each statement. Weight shows how much the domain counts toward the overall score.</p>
          <div class="domain-list">
            ${r.domains.map((d) => domainRow(d, nameA, nameB)).join('')}
          </div>
        </div>

        <div class="card" id="items">
          <h2 class="section-title">Statement by statement</h2>
          <div class="tabs" role="tablist">
            ${order.map((s) => `<button role="tab" class="tab tab-${statusKey(s)}" data-tab="${statusKey(s)}" aria-selected="${s === firstTab}">${s} <span class="count">${r.counts[s]}</span></button>`).join('')}
          </div>
          ${order.map((s) => `
            <div class="tabpanel" data-panel="${statusKey(s)}" ${s === firstTab ? '' : 'hidden'} role="tabpanel">
              <p class="prompt">${promptFor(s)}</p>
              ${r.items.filter((it) => it.status === s).map((it) => itemCard(it, nameA, nameB)).join('') || '<p class="muted">None — nothing to show here.</p>'}
            </div>`).join('')}
        </div>

        <div class="card next-steps">
          <h2 class="section-title">Suggested next steps</h2>
          ${nextSteps(r)}
        </div>

        <div class="actions no-print">
          <button class="btn" data-print>Print or save as PDF</button>
          <button class="btn" data-csv>Download CSV</button>
          <button class="btn" data-copy="${esc(location.href)}" data-msg="Results link copied">Copy results link</button>
        </div>
      </section>
    `);

    app.__results = { r, nameA, nameB };
  }

  function scoreRing(score, key) {
    const R = 54, C = 2 * Math.PI * R;
    return `
      <div class="ring band-${key}" role="img" aria-label="Overall weighted compatibility ${pct(score)}">
        <svg viewBox="0 0 128 128" aria-hidden="true">
          <circle class="ring-bg" cx="64" cy="64" r="${R}"/>
          <circle class="ring-fg" cx="64" cy="64" r="${R}" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - score)}" transform="rotate(-90 64 64)"/>
        </svg>
        <div class="ring-label"><span class="ring-num">${Math.round(score * 100)}<small>%</small></span><span class="ring-sub">weighted<br>compatibility</span></div>
      </div>`;
  }

  function tile(n, label, sub, key) {
    return `<div class="tile tile-${key}"><span class="tile-n">${n}</span><span class="tile-l">${label}</span><span class="tile-s">${sub}</span></div>`;
  }

  function statusKey(s) {
    return { [STATUS.PRIORITY]: 'priority', [STATUS.DISCUSS]: 'discuss', [STATUS.NUANCE]: 'nuance', [STATUS.ALIGNED]: 'aligned' }[s];
  }

  function domainRow(d, nameA, nameB) {
    const pos = (m) => ((m - 1) / 4) * 100;
    // Nudge markers apart when the two averages (nearly) coincide so both stay visible.
    const close = Math.abs(d.meanA - d.meanB) < 0.3;
    const nudgeA = close ? (d.meanA <= d.meanB ? ' margin-left:-9px' : ' margin-left:9px') : '';
    const nudgeB = close ? (d.meanA <= d.meanB ? ' margin-left:9px' : ' margin-left:-9px') : '';
    return `
      <details class="domain" data-domain="${esc(d.name)}">
        <summary>
          <span class="d-name">${esc(d.name)} <span class="d-weight">×${d.weight.toFixed(2)}</span></span>
          <span class="d-bar" aria-hidden="true"><span class="fill ${d.compat >= 0.85 ? 'hi' : d.compat >= 0.7 ? 'mid' : 'lo'}" style="width:${d.compat * 100}%"></span></span>
          <span class="d-pct num">${pct(d.compat)}</span>
          <span class="d-means" aria-label="${esc(nameA)} averages ${d.meanA.toFixed(1)}, ${esc(nameB)} averages ${d.meanB.toFixed(1)}">
            <span class="means-track"><i class="mk a" style="left:${pos(d.meanA)}%;${nudgeA}">${initial(nameA, 'A')}</i><i class="mk b" style="left:${pos(d.meanB)}%;${nudgeB}">${initial(nameB, 'B')}</i></span>
          </span>
          <span class="d-flag">${d.priority ? `<span class="tag priority">${d.priority} priority</span>` : ''}</span>
        </summary>
        <div class="d-items">${d.items.map((it) => itemCard(it, nameA, nameB, true)).join('')}</div>
      </details>`;
  }

  function itemCard(it, nameA, nameB, compact) {
    const ia = initial(nameA, 'A'), ib = initial(nameB, 'B');
    const cell = (v) => {
      const hasA = it.a === v, hasB = it.b === v;
      return `<span class="cell ${hasA || hasB ? 'on' : ''}">${hasA ? `<i class="mk a">${ia}</i>` : ''}${hasB ? `<i class="mk b">${ib}</i>` : ''}</span>`;
    };
    return `
      <article class="item status-${statusKey(it.status)}">
        <div class="item-top">
          <span class="q-n">${it.n}</span>
          <p class="item-text">${esc(it.text)}</p>
          ${compact ? `<span class="tag ${statusKey(it.status)}">${it.status}</span>` : `<span class="item-domain">${esc(it.domain)}</span>`}
        </div>
        <div class="item-scale" aria-label="${esc(nameA)} answered ${SCALE[it.a - 1].label}; ${esc(nameB)} answered ${SCALE[it.b - 1].label}">
          <span class="end">Disagree</span>
          <span class="cells">${[1, 2, 3, 4, 5].map(cell).join('')}</span>
          <span class="end">Agree</span>
          <span class="item-compat num">${pct(it.compat)}</span>
        </div>
        <p class="item-answers"><span class="who a">${esc(nameA)}:</span> ${SCALE[it.a - 1].label} · <span class="who b">${esc(nameB)}:</span> ${SCALE[it.b - 1].label}${it.critical ? ' · <span class="tag critical">Key topic</span>' : ''}</p>
      </article>`;
  }

  function promptFor(s) {
    switch (s) {
      case STATUS.PRIORITY:
        return '<strong>Discuss these before any formal commitment.</strong> For each: explain what drove your answer, describe a concrete scenario where it would matter, and agree on what you’ll put in writing (founder agreement, vesting terms, decision rights).';
      case STATUS.DISCUSS:
        return '<strong>Real differences on less critical topics.</strong> Talk through each one and decide whether you need an explicit agreement or can simply accommodate each other’s style.';
      case STATUS.NUANCE:
        return '<strong>One point apart.</strong> Usually fine — but ask each other “what would move you one step?” to catch hidden differences in intensity.';
      default:
        return '<strong>You answered identically.</strong> Briefly confirm you mean the same thing by the words — shared answers can still hide different assumptions.';
    }
  }

  function nextSteps(r) {
    const steps = [];
    if (r.counts[STATUS.PRIORITY] > 0) steps.push(`Schedule a dedicated session for your <strong>${r.counts[STATUS.PRIORITY]} priority discussion${r.counts[STATUS.PRIORITY] > 1 ? 's' : ''}</strong>. Take them one domain at a time.`);
    if (r.band.key === 'low') steps.push('Bring in a neutral facilitator — an experienced founder, advisor, or coach — before signing anything.');
    if (r.band.key === 'workable') steps.push('Turn each meaningful difference into an explicit written agreement, and revisit them in 90 days.');
    if (r.band.key === 'strong') steps.push('Use your alignment as a foundation: write down the shared expectations you just confirmed so they survive future pressure.');
    steps.push('Cover the high-weight domains — Ethics & Reputation, Equity & Founder Departure, Money & Compensation, Commitment — in your founder agreement.');
    steps.push('Retake the assessment in 6–12 months, or after a major change (fundraise, pivot, new cofounder), to see how you’ve shifted.');
    return `<ol class="steps-ol">${steps.map((s) => `<li>${s}</li>`).join('')}</ol>`;
  }

  function downloadCsv() {
    const { r, nameA, nameB } = app.__results || {};
    if (!r) return;
    const q = (s) => `"${String(s).replace(/"/g, '""')}"`;
    const rows = [['Item ID', '#', 'Domain', 'Statement', 'Critical', 'Domain Weight', nameA, nameB, 'Compatibility', 'Review Status']];
    r.items.forEach((it) => rows.push([it.id, it.n, it.domain, it.text, it.critical ? 'Yes' : 'No', it.weight, it.a, it.b, it.compat, it.status]));
    rows.push([]);
    rows.push(['Overall weighted compatibility', '', '', '', '', '', '', '', r.overall.toFixed(4), r.band.label]);
    const csv = rows.map((row) => row.map(q).join(',')).join('\r\n');
    const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `founder-precana-${(nameA + '-' + nameB).toLowerCase().replace(/[^a-z0-9]+/g, '-')}.csv`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  // Deterministic sample answers for the demo report.
  function demoCodes() {
    let seed = 20261202;
    const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
    const a = ITEMS.map(() => 2 + Math.floor(rnd() * 4));
    const b = a.map((v) => {
      const x = rnd();
      const d = x < 0.45 ? 0 : x < 0.8 ? 1 : x < 0.95 ? 2 : 3;
      const s = rnd() < 0.5 ? -1 : 1;
      return Math.min(5, Math.max(1, v + s * d));
    });
    return [encodeCode('Avery', a), encodeCode('Sam', b)];
  }

  // ---------- events ----------
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-nav],[data-demo],[data-copy],[data-step],[data-prev],[data-tab],[data-jump],[data-print],[data-csv],[data-reset],[data-edit]');
    if (!t) return;

    if (t.dataset.nav !== undefined) {
      e.preventDefault();
      const v = t.dataset.nav;
      if (v === 'home') go('');
      else if (v === 'assess') go(isComplete() ? 'done' : answeredCount() || state.name ? 'assess' : 'start');
      else go(v);
    } else if (t.hasAttribute('data-demo')) {
      e.preventDefault();
      const [a, b] = demoCodes();
      go(resultsHash(a, b));
    } else if (t.dataset.copy !== undefined) {
      copy(t.dataset.copy, t.dataset.msg);
    } else if (t.dataset.step !== undefined) {
      state.step = +t.dataset.step; save(); renderAssess();
    } else if (t.hasAttribute('data-prev')) {
      state.step = Math.max(0, state.step - 1); save(); renderAssess();
    } else if (t.dataset.tab) {
      document.querySelectorAll('.tab').forEach((b) => b.setAttribute('aria-selected', b === t));
      document.querySelectorAll('.tabpanel').forEach((p) => (p.hidden = p.dataset.panel !== t.dataset.tab));
    } else if (t.dataset.jump) {
      e.preventDefault();
      const d = document.querySelector(`details.domain[data-domain="${CSS.escape(t.dataset.jump)}"]`);
      if (d) { d.open = true; d.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    } else if (t.hasAttribute('data-print')) {
      document.querySelectorAll('details.domain').forEach((d) => (d.open = false));
      document.querySelectorAll('.tabpanel').forEach((p) => (p.hidden = false));
      window.print();
    } else if (t.hasAttribute('data-csv')) {
      downloadCsv();
    } else if (t.hasAttribute('data-edit')) {
      state.step = 0; save();
    } else if (t.hasAttribute('data-reset')) {
      if (confirm('Erase all your answers and start over? Your cofounder’s saved code (if any) will be kept.')) {
        const partnerCode = state.partnerCode;
        state = blank(); state.partnerCode = partnerCode; save(); go('');
      }
    }
  });

  window.addEventListener('afterprint', () => {
    const sel = document.querySelector('.tab[aria-selected="true"]');
    if (sel) document.querySelectorAll('.tabpanel').forEach((p) => (p.hidden = p.dataset.panel !== sel.dataset.tab));
  });

  document.addEventListener('change', (e) => {
    const inp = e.target;
    if (inp.matches('input[type=radio][data-i]')) {
      const i = +inp.dataset.i;
      state.answers[i] = +inp.value;
      state.started = true;
      save();
      const fs = document.getElementById('q-' + i);
      fs.classList.add('answered');
      fs.classList.remove('missing');
      const n = answeredCount();
      document.getElementById('count').textContent = n;
      document.getElementById('bar').style.width = `${(n / 60) * 100}%`;
      document.querySelector('.progress').setAttribute('aria-valuenow', n);
    }
  });

  document.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target;
    if (f.id === 'start-form') {
      const name = f.elements.name.value.trim();
      if (!name) return f.elements.name.focus();
      state.name = name; state.started = true; save();
      go('assess');
    } else if (f.id === 'page-form') {
      const missing = [...f.querySelectorAll('fieldset.q')].filter((fs) => !fs.querySelector('input:checked'));
      if (missing.length) {
        missing.forEach((fs) => fs.classList.add('missing'));
        missing[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
        toast(`Please answer ${missing.length === 1 ? 'the highlighted statement' : `the ${missing.length} highlighted statements`}`);
        return;
      }
      if (state.step < DOMAINS.length - 1) {
        state.step += 1; save(); renderAssess();
      } else if (!isComplete()) {
        const first = state.answers.findIndex((v) => !v);
        state.step = DOMAINS.findIndex((d) => d.name === ITEMS[first].domain);
        save(); renderAssess();
        toast('A few statements in earlier sections still need answers');
        setTimeout(() => document.getElementById('q-' + first)?.classList.add('missing'), 0);
      } else {
        go('done');
      }
    } else if (f.id === 'compare-form') {
      const a = f.elements.codeA.value.trim(), b = f.elements.codeB.value.trim();
      try { decodeCode(a); } catch (err) { return (f.querySelector('.form-error').textContent = 'Founder 1: ' + err.message); }
      try { decodeCode(b); } catch (err) { return (f.querySelector('.form-error').textContent = 'Founder 2: ' + err.message); }
      if (a === myCode() && b !== a) { state.partnerCode = b; save(); }
      go(resultsHash(a, b));
    } else if (f.id === 'quick-compare') {
      const b = f.elements.partner.value.trim();
      try { decodeCode(b); } catch (err) { return (document.getElementById('qc-error').textContent = err.message); }
      state.partnerCode = b; save();
      go(resultsHash(myCode(), b));
    }
  });

  route();
})();
