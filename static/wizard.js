// ── Cepheus Engine Career Wizard ─────────────────────────────────────────────

// Global totals — accumulate across all careers
let wizGlobal = {
  totalTerms:   0,
  totalCredits: 0,
  allBenefits:  [],   // strings
  careerHistory: [],  // { name, terms, rank }
  finalized:    false,
};

// Per-career state — reset each new career
let wiz = {};

function wizInitCareer() {
  wiz = {
    careerKey:      null,
    career:         null,
    term:           0,
    commissioned:   false,
    rankIdx:        0,
    skillRollsLeft: 0,
    musterRolls:    0,
    musterDone:     0,
  };
}

// ── Init ──────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  wizInitCareer();
  wizRenderCareerList();
});

function wizFullReset() {
  wizGlobal = {
    totalTerms: 0, totalCredits: 0,
    allBenefits: [], careerHistory: [], finalized: false,
  };
  wizInitCareer();
  wizShowStep('pick');
  document.getElementById('wiz-career-badge').style.display = 'none';
  document.getElementById('wiz-reset-btn').style.display = 'none';
  const log = document.getElementById('wiz-log');
  log.style.display = 'none';
  log.innerHTML = '';
  wizRenderCareerList();
}

// alias used by reset button in HTML
function wizReset() { wizFullReset(); }

// ── Step visibility ───────────────────────────────────────────────────────────
function wizShowStep(name) {
  ['pick','qualify','term','skill','muster','done','final'].forEach(s => {
    const el = document.getElementById('wiz-step-' + s);
    if (el) el.style.display = s === name ? '' : 'none';
  });
}

// ── Log ───────────────────────────────────────────────────────────────────────
function wizLog(msg, type) {
  const log = document.getElementById('wiz-log');
  log.style.display = '';
  const entry = document.createElement('div');
  entry.className = 'wiz-log-entry wiz-log-' + (type || 'info');
  entry.textContent = msg;
  log.appendChild(entry);
  log.scrollTop = log.scrollHeight;
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function roll1d6() { return Math.ceil(Math.random() * 6); }
function roll2d6() { return Math.ceil(Math.random() * 6) + Math.ceil(Math.random() * 6); }

function getStat(stat) {
  const el = document.getElementById('stat-' + stat);
  return el ? (parseInt(el.value) || 0) : 0;
}

function modifyStat(stat, delta) {
  const el = document.getElementById('stat-' + stat);
  if (!el) return;
  el.value = Math.max(1, (parseInt(el.value) || 0) + delta);
  updateDM(stat);
}

function checkRoll(target, stat) {
  const dm  = calcDM(getStat(stat));
  const roll = roll2d6();
  const total = roll + dm;
  return { roll, dm, total, success: total >= target };
}

function wizSetBadge(text) {
  const b = document.getElementById('wiz-career-badge');
  b.textContent = text;
  b.style.display = '';
}

function wizFinalizeBtn() {
  return wizGlobal.careerHistory.length > 0
    ? `<button class="btn btn-finalize" onclick="wizShowFinalize()">★ Finalize Character</button>`
    : '';
}

// ── Step 1: Pick career ───────────────────────────────────────────────────────
function wizRenderCareerList() {
  const container = document.getElementById('wiz-career-list');
  container.innerHTML = '';

  // Show finalize button if at least one career done
  if (wizGlobal.careerHistory.length > 0) {
    const fin = document.createElement('div');
    fin.className = 'wiz-finalize-bar';
    fin.innerHTML = `
      <span class="text-muted">${wizGlobal.careerHistory.length} career(s) completed — pick another or finalize.</span>
      <button class="btn btn-finalize" onclick="wizShowFinalize()">★ Finalize Character</button>
    `;
    container.appendChild(fin);
  }

  Object.entries(CAREERS).forEach(([key, career]) => {
    const q = career.qualify;
    const card = document.createElement('div');
    card.className = 'wiz-career-card';
    card.innerHTML = `
      <div class="wiz-career-name">${career.name}</div>
      <div class="wiz-career-desc">${career.description}</div>
      <div class="wiz-career-meta">
        Qualify: ${q.stat.toUpperCase()} ${q.target}+
        &nbsp;·&nbsp; Survival: ${career.survival.stat.toUpperCase()} ${career.survival.target}+
        &nbsp;·&nbsp; Re-enlist: ${career.reenlist}+
      </div>
    `;
    card.addEventListener('click', () => wizPickCareer(key));
    container.appendChild(card);
  });
}

function wizPickCareer(key) {
  wizInitCareer();
  wiz.careerKey = key;
  wiz.career    = CAREERS[key];
  document.getElementById('wiz-reset-btn').style.display = '';
  wizSetBadge(wiz.career.name);
  wizLog(`── Career: ${wiz.career.name} ──`, 'info');
  wizShowQualify();
}

// ── Step 2: Qualify ───────────────────────────────────────────────────────────
function wizShowQualify() {
  wizShowStep('qualify');
  const q  = wiz.career.qualify;
  const dm = calcDM(getStat(q.stat));
  document.getElementById('wiz-qualify-content').innerHTML = `
    <div class="wiz-card">
      <div class="wiz-card-title">Qualification Roll</div>
      <p class="text-muted">Roll 2d6 + ${q.stat.toUpperCase()} DM (${fmtDM(dm)}) vs ${q.target}+</p>
      <div class="wiz-btn-row">
        <button class="btn" onclick="wizRollQualify()">🎲 Roll to Qualify</button>
        <button class="btn" onclick="wizAutoQualify()">✓ Auto-qualify</button>
        ${wizFinalizeBtn()}
      </div>
    </div>
  `;
}

function wizRollQualify() {
  const q = wiz.career.qualify;
  const { roll, dm, total, success } = checkRoll(q.target, q.stat);
  wizLog(`Qualify: ${roll} + DM${fmtDM(dm)} = ${total} vs ${q.target}+ → ${success ? 'SUCCESS' : 'FAILED'}`, success ? 'success' : 'fail');
  if (success) { wizStartTerm(); } else { wizShowDraft(); }
}

function wizAutoQualify() {
  wizLog(`Auto-qualified for ${wiz.career.name}.`, 'info');
  wizStartTerm();
}

function wizShowDraft() {
  const draftKey    = DRAFT_TABLE[roll1d6() - 1];
  const draftCareer = CAREERS[draftKey];
  document.getElementById('wiz-qualify-content').innerHTML = `
    <div class="wiz-card wiz-card-fail">
      <div class="wiz-card-title">Qualification Failed — Drafted!</div>
      <p>Drafted into: <strong>${draftCareer.name}</strong></p>
      <div class="wiz-btn-row">
        <button class="btn" onclick="wizAcceptDraft('${draftKey}')">Accept Draft</button>
        ${wizFinalizeBtn()}
      </div>
    </div>
  `;
}

function wizAcceptDraft(key) {
  wiz.careerKey = key;
  wiz.career    = CAREERS[key];
  wizSetBadge(wiz.career.name + ' (Drafted)');
  wizLog(`Drafted into: ${wiz.career.name}`, 'warn');
  wizStartTerm();
}

// ── Step 3: Term ──────────────────────────────────────────────────────────────
function wizStartTerm() {
  wiz.term++;
  wizGlobal.totalTerms++;
  const age = 18 + (wizGlobal.totalTerms * 4);
  document.getElementById('char-age').value = age;
  wizLog(`── Term ${wiz.term} (Age ${age}) ──`, 'info');
  wizShowTermStep();
}

function wizShowTermStep() {
  const sv    = wiz.career.survival;
  const svDM  = fmtDM(calcDM(getStat(sv.stat)));
  document.getElementById('wiz-term-content').innerHTML = `
    <div class="wiz-card">
      <div class="wiz-card-title">Term ${wiz.term} — Survival</div>
      <p class="text-muted">Roll 2d6 + ${sv.stat.toUpperCase()} DM (${svDM}) vs ${sv.target}+</p>
      <div class="wiz-btn-row">
        <button class="btn" onclick="wizRollSurvival()">🎲 Roll Survival</button>
      </div>
    </div>
  `;
  wizShowStep('term');
}

function wizRollSurvival() {
  const sv = wiz.career.survival;
  const { roll, dm, total, success } = checkRoll(sv.target, sv.stat);
  wizLog(`Survival: ${roll} + DM${fmtDM(dm)} = ${total} vs ${sv.target}+ → ${success ? 'SURVIVED' : 'MISHAP'}`, success ? 'success' : 'fail');
  if (!success) { wizShowMishap(); return; }
  if (!wiz.commissioned && wiz.career.commission) {
    wizShowCommission();
  } else {
    wizShowPromotion();
  }
}

function wizShowMishap() {
  document.getElementById('wiz-term-content').innerHTML = `
    <div class="wiz-card wiz-card-fail">
      <div class="wiz-card-title">Mishap! Career Ended</div>
      <p class="text-muted">You must leave this career but still receive muster-out benefits.</p>
      <div class="wiz-btn-row">
        <button class="btn" onclick="wizBeginMusterOut()">Muster Out</button>
      </div>
    </div>
  `;
}

function wizShowCommission() {
  const cm   = wiz.career.commission;
  const cmDM = fmtDM(calcDM(getStat(cm.stat)));
  document.getElementById('wiz-term-content').innerHTML = `
    <div class="wiz-card">
      <div class="wiz-card-title">Commission Roll</div>
      <p class="text-muted">Roll 2d6 + ${cm.stat.toUpperCase()} DM (${cmDM}) vs ${cm.target}+</p>
      <div class="wiz-btn-row">
        <button class="btn" onclick="wizRollCommission()">🎲 Roll Commission</button>
        <button class="btn" onclick="wizShowPromotion()">Skip</button>
      </div>
    </div>
  `;
}

function wizRollCommission() {
  const cm = wiz.career.commission;
  const { roll, dm, total, success } = checkRoll(cm.target, cm.stat);
  wizLog(`Commission: ${roll} + DM${fmtDM(dm)} = ${total} vs ${cm.target}+ → ${success ? 'COMMISSIONED' : 'not this term'}`, success ? 'success' : 'info');
  if (success) {
    wiz.commissioned = true;
    wiz.rankIdx = 1;
    const rankName = wiz.career.ranks[1] || wiz.career.ranks[0];
    wizLog(`Rank: ${rankName}`, 'success');
    document.getElementById('char-rank').value = rankName;
    const rs = wiz.career.rankSkills[1];
    if (rs) {
      addOrIncrementSkill(rs.skill, rs.spec || '', rs.level || 1);
      wizLog(`Rank skill: ${rs.skill}`, 'skill');
    }
    wiz.skillRollsLeft = 3;
  }
  wizShowPromotion();
}

function wizShowPromotion() {
  if (!wiz.commissioned || !wiz.career.promotion) {
    wizBeginSkillRolls(wiz.skillRollsLeft || 2);
    return;
  }
  const pr   = wiz.career.promotion;
  const prDM = fmtDM(calcDM(getStat(pr.stat)));
  document.getElementById('wiz-term-content').innerHTML = `
    <div class="wiz-card">
      <div class="wiz-card-title">Promotion Roll</div>
      <p class="text-muted">Roll 2d6 + ${pr.stat.toUpperCase()} DM (${prDM}) vs ${pr.target}+</p>
      <div class="wiz-btn-row">
        <button class="btn" onclick="wizRollPromotion()">🎲 Roll Promotion</button>
        <button class="btn" onclick="wizBeginSkillRolls(wiz.skillRollsLeft || 2)">Skip</button>
      </div>
    </div>
  `;
}

function wizRollPromotion() {
  const pr = wiz.career.promotion;
  const { roll, dm, total, success } = checkRoll(pr.target, pr.stat);
  wizLog(`Promotion: ${roll} + DM${fmtDM(dm)} = ${total} vs ${pr.target}+ → ${success ? 'PROMOTED' : 'not this term'}`, success ? 'success' : 'info');
  if (success && wiz.rankIdx < wiz.career.ranks.length - 1) {
    wiz.rankIdx++;
    const rankName = wiz.career.ranks[wiz.rankIdx];
    wizLog(`New rank: ${rankName}`, 'success');
    document.getElementById('char-rank').value = rankName;
    const rs = wiz.career.rankSkills[2];
    if (rs && wiz.rankIdx === 2) {
      addOrIncrementSkill(rs.skill, rs.spec || '', rs.level || 1);
      wizLog(`Rank skill: ${rs.skill}`, 'skill');
    }
    wiz.skillRollsLeft = (wiz.skillRollsLeft || 2) + 1;
  }
  wizBeginSkillRolls(wiz.skillRollsLeft || 2);
}

// ── Skill rolls ───────────────────────────────────────────────────────────────
function wizBeginSkillRolls(count) {
  wiz.skillRollsLeft = count;
  wizShowSkillRoll();
}

function wizShowSkillRoll() {
  if (wiz.skillRollsLeft <= 0) { wizAfterSkills(); return; }
  const hasAdvanced = getStat('edu') >= 8;
  const tables = [
    { key: 'personalDev', label: 'Personal Development' },
    { key: 'service',     label: 'Service Skills' },
    { key: 'specialist',  label: 'Specialist Skills' },
    ...(hasAdvanced ? [{ key: 'advanced', label: 'Advanced Education (EDU 8+)' }] : []),
  ];
  const btns = tables.map(t =>
    `<button class="btn" onclick="wizRollSkillTable('${t.key}')">${t.label}</button>`
  ).join('');
  document.getElementById('wiz-skill-content').innerHTML = `
    <div class="wiz-card">
      <div class="wiz-card-title">Skill Roll (${wiz.skillRollsLeft} remaining)</div>
      <p class="text-muted">Choose a table:</p>
      <div class="wiz-btn-col">${btns}</div>
    </div>
  `;
  wizShowStep('skill');
}

function wizRollSkillTable(tableKey) {
  const table = wiz.career.tables[tableKey];
  const roll  = roll1d6();
  const entry = table[roll - 1];
  wiz.skillRollsLeft--;
  if (entry.stat) {
    modifyStat(entry.stat, entry.delta);
    wizLog(`Skill (${tableKey}): ${roll} → ${entry.stat.toUpperCase()} ${entry.delta > 0 ? '+' : ''}${entry.delta}`, 'skill');
    wizShowSkillRoll();
  } else if (entry.skill) {
    if (entry.spec === 'any' && SPECIALIZATIONS[entry.skill]) {
      wizShowSpecPick(entry.skill, tableKey, roll);
    } else {
      addOrIncrementSkill(entry.skill, entry.spec || '', 1);
      wizLog(`Skill (${tableKey}): ${roll} → ${entry.skill} +1`, 'skill');
      wizShowSkillRoll();
    }
  }
}

function wizShowSpecPick(skillName, tableKey, roll) {
  const specs = SPECIALIZATIONS[skillName] || [];
  const opts  = specs.map(s => `<option value="${s}">${s}</option>`).join('');
  document.getElementById('wiz-skill-content').innerHTML = `
    <div class="wiz-card">
      <div class="wiz-card-title">Specialization: ${skillName}</div>
      <p class="text-muted">Rolled ${roll} on ${tableKey}.</p>
      <select class="cs-input" id="wiz-spec-select" style="margin:8px 0;">
        <option value="">— no specialization —</option>
        ${opts}
      </select>
      <div class="wiz-btn-row">
        <button class="btn" onclick="wizConfirmSpec('${skillName}')">Confirm</button>
      </div>
    </div>
  `;
}

function wizConfirmSpec(skillName) {
  const spec = document.getElementById('wiz-spec-select').value;
  addOrIncrementSkill(skillName, spec, 1);
  wizLog(`Skill: ${skillName}${spec ? ' (' + spec + ')' : ''} +1`, 'skill');
  wizShowSkillRoll();
}

// ── Aging ─────────────────────────────────────────────────────────────────────
function wizAfterSkills() {
  wiz.skillRollsLeft = 0;
  if (wizGlobal.totalTerms >= 4) { wizShowAging(); } else { wizShowReenlist(); }
}

function wizShowAging() {
  const penalty = wizGlobal.totalTerms - 3;
  document.getElementById('wiz-term-content').innerHTML = `
    <div class="wiz-card">
      <div class="wiz-card-title">Aging Roll</div>
      <p class="text-muted">Roll 2d6 − ${penalty}. Low results reduce physical stats.</p>
      <div class="wiz-btn-row">
        <button class="btn" onclick="wizRollAging()">🎲 Roll Aging</button>
      </div>
    </div>
  `;
  wizShowStep('term');
}

function wizRollAging() {
  const penalty  = wizGlobal.totalTerms - 3;
  const roll     = roll2d6();
  const modified = roll - penalty;
  wizLog(`Aging: ${roll} − ${penalty} = ${modified}`, 'info');
  const row = AGING_TABLE.slice().reverse().find(r => modified <= r.roll);
  if (row) {
    row.effects.forEach(e => {
      modifyStat(e.stat, e.delta);
      wizLog(`Aging: ${e.stat.toUpperCase()} ${e.delta}`, 'fail');
    });
  } else {
    wizLog('No aging effects.', 'info');
  }
  wizShowReenlist();
}

// ── Re-enlist — THREE choices ─────────────────────────────────────────────────
function wizShowReenlist() {
  document.getElementById('wiz-term-content').innerHTML = `
    <div class="wiz-card">
      <div class="wiz-card-title">End of Term ${wiz.term}</div>
      <p class="text-muted">Re-enlist target: ${wiz.career.reenlist}+</p>
      <div class="wiz-btn-col">
        <button class="btn" onclick="wizRollReenlist()">🎲 Roll Re-enlist (continue this career)</button>
        <button class="btn" onclick="wizBeginMusterOut(false)">Muster Out — done with careers</button>
        <button class="btn" onclick="wizBeginMusterOut(true)">Muster Out — start a new career</button>
      </div>
    </div>
  `;
  wizShowStep('term');
}

function wizRollReenlist() {
  const roll    = roll2d6();
  const success = roll >= wiz.career.reenlist;
  wizLog(`Re-enlist: ${roll} vs ${wiz.career.reenlist}+ → ${success ? 'CONTINUE' : 'MUST LEAVE'}`, success ? 'success' : 'warn');
  if (success) {
    wiz.skillRollsLeft = 2;
    wizStartTerm();
  } else {
    // forced out — ask finalize or new career
    wizShowForcedOut();
  }
}

function wizShowForcedOut() {
  document.getElementById('wiz-term-content').innerHTML = `
    <div class="wiz-card wiz-card-fail">
      <div class="wiz-card-title">Forced Out</div>
      <p class="text-muted">Failed re-enlistment. Muster out then choose what's next.</p>
      <div class="wiz-btn-col">
        <button class="btn" onclick="wizBeginMusterOut(false)">Muster Out — done with careers</button>
        <button class="btn" onclick="wizBeginMusterOut(true)">Muster Out — start a new career</button>
      </div>
    </div>
  `;
}

// ── Muster out ────────────────────────────────────────────────────────────────
// newCareerAfter: true = go to pick screen after; false = go to finalize
function wizBeginMusterOut(newCareerAfter) {
  wiz._newCareerAfter = newCareerAfter;
  wiz.musterRolls = wiz.term + (wiz.commissioned ? wiz.rankIdx : 0);
  wiz.musterDone  = 0;
  document.getElementById('char-career').value = wiz.career.name;
  document.getElementById('char-terms').value  = wizGlobal.totalTerms;
  wizLog(`── Muster Out: ${wiz.musterRolls} roll(s) ──`, 'info');
  wizShowMusterStep();
}

function wizShowMusterStep() {
  if (wiz.musterDone >= wiz.musterRolls) { wizFinishMuster(); return; }
  const remaining = wiz.musterRolls - wiz.musterDone;
  document.getElementById('wiz-muster-content').innerHTML = `
    <div class="wiz-card">
      <div class="wiz-card-title">Muster Out (${remaining} roll${remaining !== 1 ? 's' : ''} left)</div>
      <p class="text-muted">Choose a table:</p>
      <div class="wiz-btn-row">
        <button class="btn" onclick="wizRollMuster('cash')">💰 Cash Table</button>
        <button class="btn" onclick="wizRollMuster('benefit')">🎁 Benefits Table</button>
      </div>
    </div>
  `;
  wizShowStep('muster');
}

function wizRollMuster(type) {
  const roll = roll1d6();
  wiz.musterDone++;
  if (type === 'cash') {
    const cr = wiz.career.musterCash[roll - 1];
    wizGlobal.totalCredits += cr;
    wizLog(`Cash: roll ${roll} → Cr${cr.toLocaleString()} (total Cr${wizGlobal.totalCredits.toLocaleString()})`, 'success');
  } else {
    const benefit = wiz.career.musterBenefit[roll - 1];
    wizGlobal.allBenefits.push(benefit);
    wizLog(`Benefit: roll ${roll} → ${benefit}`, 'success');
    wizApplyBenefit(benefit);
  }
  wizShowMusterStep();
}

function wizApplyBenefit(benefit) {
  if      (benefit === 'INT +1') modifyStat('int', 1);
  else if (benefit === 'INT +2') modifyStat('int', 2);
  else if (benefit === 'EDU +1') modifyStat('edu', 1);
  else if (benefit === 'EDU +2') modifyStat('edu', 2);
  else if (benefit === 'SOC +2') modifyStat('soc', 2);
}

function wizFinishMuster() {
  // Record this career in history
  wizGlobal.careerHistory.push({
    name:  wiz.career.name,
    terms: wiz.term,
    rank:  wiz.career.ranks[wiz.rankIdx],
  });
  wizLog(`── ${wiz.career.name} complete (${wiz.term} term${wiz.term !== 1 ? 's' : ''}) ──`, 'info');

  if (wiz._newCareerAfter) {
    wizInitCareer();
    wizShowStep('pick');
    wizRenderCareerList();
  } else {
    wizShowFinalize();
  }
}

// ── Finalize ──────────────────────────────────────────────────────────────────
function wizShowFinalize() {
  wizGlobal.finalized = true;
  document.getElementById('char-terms').value = wizGlobal.totalTerms;

  // Hide the wizard panel, show career summary panel
  document.getElementById('career-wizard-panel').style.display = 'none';
  document.getElementById('career-summary-panel').style.display = '';

  // Populate career history table
  const tbody = document.getElementById('career-history-body');
  tbody.innerHTML = '';
  wizGlobal.careerHistory.forEach(c => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${c.name}</td><td>${c.terms}</td><td>${c.rank}</td>`;
    tbody.appendChild(tr);
  });
  document.getElementById('career-total-terms').textContent   = wizGlobal.totalTerms + ' terms';
  document.getElementById('career-total-credits').textContent = 'Cr ' + wizGlobal.totalCredits.toLocaleString();

  // Populate benefits table
  const btbody = document.getElementById('benefits-body');
  btbody.innerHTML = '';
  if (wizGlobal.allBenefits.length === 0) {
    btbody.innerHTML = '<tr><td colspan="2" style="color:var(--muted);font-style:italic;">None</td></tr>';
  } else {
    wizGlobal.allBenefits.forEach((b, i) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${i + 1}</td><td>${b}</td>`;
      btbody.appendChild(tr);
    });
  }

  // Set credits on inventory panel
  setCredits(wizGlobal.totalCredits);

  wizLog(`★ Finalized. ${wizGlobal.totalTerms} terms, Cr${wizGlobal.totalCredits.toLocaleString()}.`, 'success');
}
