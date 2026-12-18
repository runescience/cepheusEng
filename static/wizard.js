// ── Cepheus Engine Career Wizard ─────────────────────────────────────────────

// Wizard state
let wiz = {
  careerKey:    null,   // key into CAREERS
  career:       null,   // CAREERS[key]
  term:         0,      // terms completed
  commissioned: false,
  rankIdx:      0,      // index into career.ranks
  skillRollsLeft: 0,    // skill rolls remaining this term
  pendingSkills: [],    // queue of { table, entry } to resolve (for spec picks)
  musterRolls:  0,      // benefit rolls available at muster
  musterDone:   0,      // rolls taken so far
  benefits:     [],     // collected benefit strings
  credits:      0,      // cash collected
  log:          [],     // array of strings
  agingApplied: false,
};

// ── Init ──────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  wizRenderCareerList();
});

function wizReset() {
  wiz = {
    careerKey: null, career: null, term: 0,
    commissioned: false, rankIdx: 0,
    skillRollsLeft: 0, pendingSkills: [],
    musterRolls: 0, musterDone: 0,
    benefits: [], credits: 0, log: [], agingApplied: false,
  };
  wizShowStep('pick');
  document.getElementById('wiz-career-badge').style.display = 'none';
  document.getElementById('wiz-reset-btn').style.display = 'none';
  document.getElementById('wiz-log').style.display = 'none';
  document.getElementById('wiz-log').innerHTML = '';
  wizRenderCareerList();
}

// ── Step visibility ───────────────────────────────────────────────────────────
function wizShowStep(name) {
  ['pick','qualify','term','skill','muster','done'].forEach(s => {
    document.getElementById('wiz-step-' + s).style.display = s === name ? '' : 'none';
  });
}

// ── Log ───────────────────────────────────────────────────────────────────────
function wizLog(msg, type) {
  wiz.log.push({ msg, type: type || 'info' });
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
  const cur = parseInt(el.value) || 0;
  el.value = Math.max(1, cur + delta);
  updateDM(stat);
}

function checkRoll(target, stat) {
  const dm = calcDM(getStat(stat));
  const roll = roll2d6();
  const total = roll + dm;
  return { roll, dm, total, success: total >= target };
}

function wizSetBadge(text) {
  const b = document.getElementById('wiz-career-badge');
  b.textContent = text;
  b.style.display = '';
}

// ── Step 1: Pick career ───────────────────────────────────────────────────────
function wizRenderCareerList() {
  const container = document.getElementById('wiz-career-list');
  container.innerHTML = '';
  Object.entries(CAREERS).forEach(([key, career]) => {
    const card = document.createElement('div');
    card.className = 'wiz-career-card';
    const q = career.qualify;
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
  wiz.careerKey = key;
  wiz.career    = CAREERS[key];
  document.getElementById('wiz-reset-btn').style.display = '';
  wizSetBadge(wiz.career.name);
  wizLog(`Career selected: ${wiz.career.name}`, 'info');
  wizShowQualify();
}

// ── Step 2: Qualify ───────────────────────────────────────────────────────────
function wizShowQualify() {
  wizShowStep('qualify');
  const c = wiz.career;
  const q = c.qualify;
  const statVal = getStat(q.stat);
  const dm = calcDM(statVal);
  document.getElementById('wiz-qualify-content').innerHTML = `
    <div class="wiz-card">
      <div class="wiz-card-title">Qualification Roll</div>
      <p class="text-muted">Roll 2d6 + ${q.stat.toUpperCase()} DM (currently ${fmtDM(dm)}) vs ${q.target}+</p>
      <div class="wiz-btn-row">
        <button class="btn" onclick="wizRollQualify()">🎲 Roll to Qualify</button>
        <button class="btn" onclick="wizAutoQualify()">✓ Auto-qualify (skip roll)</button>
      </div>
    </div>
  `;
}

function wizRollQualify() {
  const q = wiz.career.qualify;
  const { roll, dm, total, success } = checkRoll(q.target, q.stat);
  wizLog(`Qualify roll: ${roll} + DM${fmtDM(dm)} = ${total} vs ${q.target}+ → ${success ? 'SUCCESS' : 'FAILED'}`, success ? 'success' : 'fail');
  if (success) {
    wizStartTerm();
  } else {
    wizShowDraft();
  }
}

function wizAutoQualify() {
  wizLog(`Auto-qualified for ${wiz.career.name}.`, 'info');
  wizStartTerm();
}

function wizShowDraft() {
  const draftKey = DRAFT_TABLE[roll1d6() - 1];
  const draftCareer = CAREERS[draftKey];
  document.getElementById('wiz-qualify-content').innerHTML = `
    <div class="wiz-card wiz-card-fail">
      <div class="wiz-card-title">Qualification Failed — Drafted!</div>
      <p>You have been drafted into: <strong>${draftCareer.name}</strong></p>
      <div class="wiz-btn-row">
        <button class="btn" onclick="wizAcceptDraft('${draftKey}')">Accept Draft</button>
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
  const age = 18 + (wiz.term * 4);
  document.getElementById('char-age').value = age;
  wizLog(`── Term ${wiz.term} begins (Age ${age}) ──`, 'info');
  wizShowTermStep();
}

function wizShowTermStep() {
  const c = wiz.career;
  const sv = c.survival;
  const svDM = fmtDM(calcDM(getStat(sv.stat)));
  const termEl = document.getElementById('wiz-term-content');

  termEl.innerHTML = `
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
  if (!success) {
    wizShowMishap();
    return;
  }
  // Survived — check commission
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
      <p class="text-muted">You suffered a mishap and must leave this career. You still receive muster-out benefits for terms served.</p>
      <div class="wiz-btn-row">
        <button class="btn" onclick="wizBeginMusterOut()">Muster Out</button>
      </div>
    </div>
  `;
}

function wizShowCommission() {
  const cm = wiz.career.commission;
  const cmDM = fmtDM(calcDM(getStat(cm.stat)));
  document.getElementById('wiz-term-content').innerHTML = `
    <div class="wiz-card">
      <div class="wiz-card-title">Commission Roll</div>
      <p class="text-muted">Roll 2d6 + ${cm.stat.toUpperCase()} DM (${cmDM}) vs ${cm.target}+</p>
      <div class="wiz-btn-row">
        <button class="btn" onclick="wizRollCommission()">🎲 Roll Commission</button>
        <button class="btn" onclick="wizSkipCommission()">Skip</button>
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
    const rankName = wiz.career.ranks[wiz.rankIdx] || wiz.career.ranks[0];
    wizLog(`Rank: ${rankName}`, 'success');
    document.getElementById('char-rank').value = rankName;
    // rank 1 skill bonus
    const rs = wiz.career.rankSkills[1];
    if (rs) {
      addOrIncrementSkill(rs.skill, rs.spec || '', rs.level || 1);
      wizLog(`Rank skill: ${rs.skill}${rs.spec && rs.spec !== 'any' ? ' (' + rs.spec + ')' : ''}`, 'skill');
    }
    // commissioned this term = +1 skill roll
    wiz.skillRollsLeft = 3;
  }
  wizShowPromotion();
}

function wizSkipCommission() {
  wizShowPromotion();
}

function wizShowPromotion() {
  if (!wiz.commissioned || !wiz.career.promotion) {
    wizBeginSkillRolls(wiz.skillRollsLeft || 2);
    return;
  }
  const pr = wiz.career.promotion;
  const prDM = fmtDM(calcDM(getStat(pr.stat)));
  document.getElementById('wiz-term-content').innerHTML = `
    <div class="wiz-card">
      <div class="wiz-card-title">Promotion Roll</div>
      <p class="text-muted">Roll 2d6 + ${pr.stat.toUpperCase()} DM (${prDM}) vs ${pr.target}+</p>
      <div class="wiz-btn-row">
        <button class="btn" onclick="wizRollPromotion()">🎲 Roll Promotion</button>
        <button class="btn" onclick="wizSkipPromotion()">Skip</button>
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
    // rank 2 skill bonus
    const rs = wiz.career.rankSkills[2];
    if (rs && wiz.rankIdx === 2) {
      addOrIncrementSkill(rs.skill, rs.spec || '', rs.level || 1);
      wizLog(`Rank skill: ${rs.skill}`, 'skill');
    }
    wiz.skillRollsLeft = (wiz.skillRollsLeft || 2) + 1;
  }
  wizBeginSkillRolls(wiz.skillRollsLeft || 2);
}

function wizSkipPromotion() {
  wizBeginSkillRolls(wiz.skillRollsLeft || 2);
}

// ── Step 4: Skill rolls ───────────────────────────────────────────────────────
function wizBeginSkillRolls(count) {
  wiz.skillRollsLeft = count;
  wizShowSkillRoll();
}

function wizShowSkillRoll() {
  if (wiz.skillRollsLeft <= 0) {
    wizAfterSkills();
    return;
  }
  const c = wiz.career;
  const eduVal = getStat('edu');
  const hasAdvanced = eduVal >= 8;
  const tables = [
    { key: 'personalDev', label: 'Personal Development' },
    { key: 'service',     label: 'Service Skills' },
    { key: 'specialist',  label: 'Specialist Skills' },
    ...(hasAdvanced ? [{ key: 'advanced', label: 'Advanced Education (EDU 8+)' }] : []),
  ];

  const tableButtons = tables.map(t =>
    `<button class="btn" onclick="wizRollSkillTable('${t.key}')">${t.label}</button>`
  ).join('');

  document.getElementById('wiz-skill-content').innerHTML = `
    <div class="wiz-card">
      <div class="wiz-card-title">Skill Roll (${wiz.skillRollsLeft} remaining)</div>
      <p class="text-muted">Choose a table to roll on:</p>
      <div class="wiz-btn-col">${tableButtons}</div>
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
    wizLog(`Skill roll (${tableKey}): ${roll} → ${entry.stat.toUpperCase()} ${entry.delta > 0 ? '+' : ''}${entry.delta}`, 'skill');
    wizShowSkillRoll();
  } else if (entry.skill) {
    const needsSpec = entry.spec === 'any' && SPECIALIZATIONS[entry.skill];
    if (needsSpec) {
      wizShowSpecPick(entry.skill, tableKey, roll);
    } else {
      addOrIncrementSkill(entry.skill, entry.spec || '', 1);
      wizLog(`Skill roll (${tableKey}): ${roll} → ${entry.skill}${entry.spec && entry.spec !== 'any' ? ' (' + entry.spec + ')' : ''} +1`, 'skill');
      wizShowSkillRoll();
    }
  }
}

function wizShowSpecPick(skillName, tableKey, roll) {
  const specs = SPECIALIZATIONS[skillName] || [];
  const opts = specs.map(s => `<option value="${s}">${s}</option>`).join('');
  document.getElementById('wiz-skill-content').innerHTML = `
    <div class="wiz-card">
      <div class="wiz-card-title">Choose Specialization: ${skillName}</div>
      <p class="text-muted">Rolled ${roll} on ${tableKey} table.</p>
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

// ── After skills: aging then re-enlist ───────────────────────────────────────
function wizAfterSkills() {
  wiz.skillRollsLeft = 0;
  if (wiz.term >= 4) {
    wizShowAging();
  } else {
    wizShowReenlist();
  }
}

function wizShowAging() {
  document.getElementById('wiz-term-content').innerHTML = `
    <div class="wiz-card">
      <div class="wiz-card-title">Aging Roll (Term ${wiz.term})</div>
      <p class="text-muted">Roll 2d6 − ${wiz.term - 3} (terms beyond 3). Low results reduce physical stats.</p>
      <div class="wiz-btn-row">
        <button class="btn" onclick="wizRollAging()">🎲 Roll Aging</button>
      </div>
    </div>
  `;
  wizShowStep('term');
}

function wizRollAging() {
  const roll = roll2d6();
  const modified = roll - (wiz.term - 3);
  wizLog(`Aging roll: ${roll} − ${wiz.term - 3} = ${modified}`, 'info');

  const row = AGING_TABLE.find(r => r.roll >= modified);
  if (row) {
    row.effects.forEach(e => {
      modifyStat(e.stat, e.delta);
      wizLog(`Aging: ${e.stat.toUpperCase()} ${e.delta}`, 'fail');
    });
  } else {
    wizLog('No aging effects this term.', 'info');
  }
  wizShowReenlist();
}

// ── Re-enlist ─────────────────────────────────────────────────────────────────
function wizShowReenlist() {
  document.getElementById('wiz-term-content').innerHTML = `
    <div class="wiz-card">
      <div class="wiz-card-title">Re-enlistment (Term ${wiz.term} complete)</div>
      <p class="text-muted">Roll 2d6 vs ${wiz.career.reenlist}+ to continue. Or muster out voluntarily.</p>
      <div class="wiz-btn-row">
        <button class="btn" onclick="wizRollReenlist()">🎲 Roll Re-enlist</button>
        <button class="btn" onclick="wizBeginMusterOut()">Muster Out (voluntary)</button>
      </div>
    </div>
  `;
  wizShowStep('term');
}

function wizRollReenlist() {
  const roll = roll2d6();
  const success = roll >= wiz.career.reenlist;
  wizLog(`Re-enlist: ${roll} vs ${wiz.career.reenlist}+ → ${success ? 'CONTINUE' : 'MUST LEAVE'}`, success ? 'success' : 'warn');
  if (success) {
    wiz.skillRollsLeft = 2;
    wizStartTerm();
  } else {
    wizBeginMusterOut();
  }
}

// ── Muster out ────────────────────────────────────────────────────────────────
function wizBeginMusterOut() {
  // 1 roll per term + 1 per rank above 0 (commissioned)
  wiz.musterRolls = wiz.term + (wiz.commissioned ? wiz.rankIdx : 0);
  wiz.musterDone  = 0;
  wiz.credits     = 0;
  wiz.benefits    = [];
  document.getElementById('char-career').value = wiz.career.name;
  document.getElementById('char-terms').value  = wiz.term;
  wizLog(`── Muster Out: ${wiz.musterRolls} benefit roll(s) ──`, 'info');
  wizShowMusterStep();
}

function wizShowMusterStep() {
  if (wiz.musterDone >= wiz.musterRolls) {
    wizFinishMuster();
    return;
  }
  const remaining = wiz.musterRolls - wiz.musterDone;
  document.getElementById('wiz-muster-content').innerHTML = `
    <div class="wiz-card">
      <div class="wiz-card-title">Muster Out (${remaining} roll${remaining !== 1 ? 's' : ''} remaining)</div>
      <p class="text-muted">Choose Cash or Benefits table:</p>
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
    wiz.credits += cr;
    wizLog(`Muster cash: roll ${roll} → Cr${cr.toLocaleString()} (total: Cr${wiz.credits.toLocaleString()})`, 'success');
  } else {
    const benefit = wiz.career.musterBenefit[roll - 1];
    wiz.benefits.push(benefit);
    wizLog(`Muster benefit: roll ${roll} → ${benefit}`, 'success');
    wizApplyBenefit(benefit);
  }
  wizShowMusterStep();
}

function wizApplyBenefit(benefit) {
  if (benefit === 'INT +1') modifyStat('int', 1);
  else if (benefit === 'INT +2') modifyStat('int', 2);
  else if (benefit === 'EDU +1') modifyStat('edu', 1);
  else if (benefit === 'EDU +2') modifyStat('edu', 2);
  else if (benefit === 'SOC +2') modifyStat('soc', 2);
  // Ship shares, passages, weapons — recorded in benefits list only
}

function wizFinishMuster() {
  const benefitList = wiz.benefits.length
    ? wiz.benefits.join(', ')
    : 'None';
  document.getElementById('wiz-done-content').innerHTML = `
    <div class="wiz-card wiz-card-success">
      <div class="wiz-card-title">Character Generation Complete!</div>
      <div class="wiz-summary">
        <div class="wiz-summary-row"><span>Career</span><strong>${wiz.career.name}</strong></div>
        <div class="wiz-summary-row"><span>Terms</span><strong>${wiz.term}</strong></div>
        <div class="wiz-summary-row"><span>Rank</span><strong>${wiz.career.ranks[wiz.rankIdx]}</strong></div>
        <div class="wiz-summary-row"><span>Credits</span><strong>Cr${wiz.credits.toLocaleString()}</strong></div>
        <div class="wiz-summary-row"><span>Benefits</span><strong>${benefitList}</strong></div>
      </div>
      <p class="text-muted" style="margin-top:10px;">Stats, skills and rank have been applied to your sheet above.</p>
      <div class="wiz-btn-row" style="margin-top:10px;">
        <button class="btn" onclick="wizReset()">↺ New Career</button>
      </div>
    </div>
  `;
  wizShowStep('done');
  wizLog(`── Generation complete. Cr${wiz.credits.toLocaleString()} cash. ──`, 'success');
}
