// ── Cepheus Engine Character Sheet ──────────────────────────────────────────

const STATS = ['str', 'dex', 'end', 'int', 'edu', 'soc'];

// Cepheus DM table: 0→-3, 1→-2, 2→-2, 3→-1, 4→-1, 5→-1,
// 6→0, 7→0, 8→0, 9→+1, 10→+1, 11→+1, 12→+2, 13→+2, 14→+2, 15→+3
function calcDM(val) {
  if (val === '' || val === null || isNaN(val)) return null;
  val = parseInt(val);
  if (val <= 0)  return -3;
  if (val <= 2)  return -2;
  if (val <= 5)  return -1;
  if (val <= 8)  return 0;
  if (val <= 11) return +1;
  if (val <= 14) return +2;
  return +3;
}

function fmtDM(dm) {
  if (dm === null) return '—';
  return dm >= 0 ? '+' + dm : String(dm);
}

// Cepheus UPP uses hex digit: 10=A, 11=B, 12=C, 13=D, 14=E, 15=F
function toUPPDigit(val) {
  if (val === '' || val === null || isNaN(val)) return '?';
  val = parseInt(val);
  if (val >= 10) return String.fromCharCode(55 + val); // A=65, 10+55=65
  return String(val);
}

// ── DM update ────────────────────────────────────────────────────────────────
function updateDM(stat) {
  const val = document.getElementById('stat-' + stat).value;
  const dm = calcDM(val);
  document.getElementById('dm-' + stat).textContent = fmtDM(dm);
  updateUPP();
}

function updateUPP() {
  const digits = STATS.map(s => {
    const v = document.getElementById('stat-' + s).value;
    return toUPPDigit(v);
  });
  document.getElementById('upp-display').textContent = digits.join('');
}

// ── Roll mode ────────────────────────────────────────────────────────────────
let statMode = 'roll';

function setStatMode(mode) {
  statMode = mode;
  const poolDiv = document.getElementById('choose-pool');
  const rollAllBtn = document.getElementById('roll-all-btn');
  const rollBtns = document.querySelectorAll('.roll-btn');

  if (mode === 'choose') {
    poolDiv.style.display = 'block';
    rollAllBtn.textContent = '🎲 Generate Pool';
    rollBtns.forEach(b => b.style.display = 'none');
    generatePool();
  } else {
    poolDiv.style.display = 'none';
    rollAllBtn.textContent = '🎲 Roll All';
    rollBtns.forEach(b => b.style.display = '');
    clearPoolSelection();
  }
}

function roll2d6() {
  return Math.ceil(Math.random() * 6) + Math.ceil(Math.random() * 6);
}

function rollStat(stat) {
  const val = roll2d6();
  const input = document.getElementById('stat-' + stat);
  input.value = val;
  updateDM(stat);
  flashInput(input);
}

function rollAllStats() {
  if (statMode === 'choose') {
    generatePool();
    return;
  }
  STATS.forEach(s => rollStat(s));
}

function flashInput(el) {
  el.style.transition = 'background 0.1s';
  el.style.background = '#fde68a';
  setTimeout(() => { el.style.background = ''; }, 400);
}

// ── Choose / pool mode ───────────────────────────────────────────────────────
let poolValues = [];
let selectedChip = null;   // index into poolValues currently selected
let assignedTo = {};       // stat → pool index

function generatePool() {
  // Roll 6 values, allow re-roll of whole pool
  poolValues = Array.from({ length: 6 }, () => roll2d6());
  selectedChip = null;
  assignedTo = {};
  // Clear stat inputs
  STATS.forEach(s => {
    document.getElementById('stat-' + s).value = '';
    updateDM(s);
  });
  renderPool();
}

function renderPool() {
  const container = document.getElementById('pool-values');
  container.innerHTML = '';
  poolValues.forEach((v, i) => {
    const chip = document.createElement('span');
    chip.className = 'pool-chip';
    chip.textContent = v;
    chip.dataset.idx = i;

    const isUsed = Object.values(assignedTo).includes(i);
    if (isUsed) {
      chip.classList.add('used');
    } else if (selectedChip === i) {
      chip.classList.add('selected');
    } else {
      chip.addEventListener('click', () => selectChip(i));
    }
    container.appendChild(chip);
  });
}

function selectChip(idx) {
  selectedChip = idx;
  renderPool();
  // Highlight stat blocks to invite click
  document.querySelectorAll('.stat-block').forEach(b => {
    b.classList.add('stat-awaiting');
  });
}

function clearPoolSelection() {
  selectedChip = null;
  document.querySelectorAll('.stat-block').forEach(b => b.classList.remove('stat-awaiting'));
}

// Attach stat-block click for pool assignment
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.stat-block').forEach(block => {
    block.addEventListener('click', (e) => {
      if (statMode !== 'choose' || selectedChip === null) return;
      // Don't trigger if clicking the input directly
      if (e.target.tagName === 'INPUT') return;
      const stat = block.dataset.stat;
      // Unassign previous chip for this stat if any
      if (assignedTo[stat] !== undefined) {
        // free that chip
      }
      assignedTo[stat] = selectedChip;
      const val = poolValues[selectedChip];
      const input = document.getElementById('stat-' + stat);
      input.value = val;
      updateDM(stat);
      flashInput(input);
      selectedChip = null;
      document.querySelectorAll('.stat-block').forEach(b => b.classList.remove('stat-awaiting'));
      renderPool();
    });
  });

  updateUPP();
});

// ── Save / Load / Clear ──────────────────────────────────────────────────────
function gatherData() {
  const data = {
    identity: {
      name:      document.getElementById('char-name').value,
      race:      document.getElementById('char-race').value,
      age:       document.getElementById('char-age').value,
      gender:    document.getElementById('char-gender').value,
      homeworld: document.getElementById('char-homeworld').value,
      career:    document.getElementById('char-career').value,
      rank:      document.getElementById('char-rank').value,
      terms:     document.getElementById('char-terms').value,
      notes:     document.getElementById('char-notes').value,
    },
    stats: {}
  };
  STATS.forEach(s => {
    data.stats[s] = document.getElementById('stat-' + s).value;
  });
  return data;
}

function applyData(data) {
  if (data.identity) {
    const id = data.identity;
    document.getElementById('char-name').value      = id.name      || '';
    document.getElementById('char-race').value      = id.race      || '';
    document.getElementById('char-age').value       = id.age       || '';
    document.getElementById('char-gender').value    = id.gender    || '';
    document.getElementById('char-homeworld').value = id.homeworld || '';
    document.getElementById('char-career').value    = id.career    || '';
    document.getElementById('char-rank').value      = id.rank      || '';
    document.getElementById('char-terms').value     = id.terms     || '';
    document.getElementById('char-notes').value     = id.notes     || '';
  }
  if (data.stats) {
    STATS.forEach(s => {
      document.getElementById('stat-' + s).value = data.stats[s] || '';
      updateDM(s);
    });
  }
}

function saveJSON() {
  const data = gatherData();
  const name = (data.identity.name || 'character').trim()
    .replace(/[^a-z0-9_\-]/gi, '-')
    .replace(/-+/g, '-')
    .toLowerCase();
  const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const filename = `${name}-cepheus-${ts}.json`;
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

function loadJSON() {
  document.getElementById('file-input').click();
}

function handleFileLoad(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const data = JSON.parse(e.target.result);
      applyData(data);
    } catch {
      alert('Could not parse JSON file.');
    }
  };
  reader.readAsText(file);
  event.target.value = '';
}

function clearSheet() {
  if (!confirm('Clear all character data?')) return;
  document.querySelectorAll('.cs-input').forEach(el => {
    if (el.tagName === 'SELECT') el.selectedIndex = 0;
    else el.value = '';
  });
  STATS.forEach(s => {
    document.getElementById('dm-' + s).textContent = '—';
  });
  updateUPP();
  poolValues = [];
  assignedTo = {};
  selectedChip = null;
  if (statMode === 'choose') renderPool();
}

// ── Skills ───────────────────────────────────────────────────────────────────
// charSkills: array of { name, spec, rank }
let charSkills = [];

const SKILL_GROUPS = {
  'Combat':    ['Athletics', 'Battle Dress', 'Gun Combat', 'Heavy Weapons', 'Melee Combat', 'Zero-G'],
  'Spacer':    ['Astrogation', 'Comms', 'Engineering', 'Gunnery', 'Navigation', 'Pilot', 'Sensors', 'Vacc Suit'],
  'Technical': ['Computers', 'Demolitions', 'Electronics', 'Gravitics', 'Medic', 'Sciences'],
  'Social':    ['Admin', 'Advocate', 'Broker', 'Carousing', 'Deception', 'Diplomat', 'Gambling', 'Investigate', 'Linguistics', 'Streetwise'],
  'Wilderness':['Animals', 'Recon', 'Stealth', 'Survival'],
  'Vehicle':   ['Vehicle'],
  'Other':     ['Jack-of-all-Trades', 'Leadership', 'Medicine', 'Prospecting', 'Steward', 'Tactics'],
};

function renderSkills() {
  const tbody = document.getElementById('skill-list');
  const empty = document.getElementById('skill-empty-msg');
  if (charSkills.length === 0) {
    tbody.innerHTML = '';
    empty.style.display = '';
    return;
  }
  empty.style.display = 'none';
  tbody.innerHTML = '';
  charSkills.forEach((sk, idx) => {
    const dm = calcDM(sk.rank);
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="skill-row-name">${sk.name}</td>
      <td class="skill-row-spec">${sk.spec || ''}</td>
      <td style="text-align:center">
        <div class="skill-rank-ctrl">
          <button class="skill-rank-btn" onclick="changeRank(${idx}, -1)">−</button>
          <span class="skill-rank-val">${sk.rank}</span>
          <button class="skill-rank-btn" onclick="changeRank(${idx}, +1)">+</button>
        </div>
      </td>
      <td style="text-align:center;font-weight:bold;color:var(--gold)">${fmtDM(dm)}</td>
      <td><button class="skill-remove" onclick="removeSkill(${idx})">✕</button></td>
    `;
    tbody.appendChild(tr);
  });
}

function changeRank(idx, delta) {
  charSkills[idx].rank = Math.max(0, Math.min(4, charSkills[idx].rank + delta));
  renderSkills();
}

function removeSkill(idx) {
  charSkills.splice(idx, 1);
  renderSkills();
}

// Add a skill programmatically (used by career wizard later)
function addOrIncrementSkill(name, spec, levels = 1) {
  spec = spec === 'any' ? '' : (spec || '');
  const existing = charSkills.find(s => s.name === name && s.spec === spec);
  if (existing) {
    existing.rank = Math.min(4, existing.rank + levels);
  } else {
    charSkills.push({ name, spec, rank: levels });
  }
  renderSkills();
}

// ── Skill picker modal ────────────────────────────────────────────────────────
let pickerPendingSkill = null; // name of skill awaiting spec selection

function openSkillPicker() {
  pickerPendingSkill = null;
  document.getElementById('skill-search').value = '';
  renderPickerList('');
  document.getElementById('skill-modal').style.display = 'flex';
  document.getElementById('skill-search').focus();
}

function closeSkillPicker(e) {
  if (e && e.target !== document.getElementById('skill-modal')) return;
  document.getElementById('skill-modal').style.display = 'none';
  pickerPendingSkill = null;
}

function filterSkillPicker() {
  renderPickerList(document.getElementById('skill-search').value.trim().toLowerCase());
}

function renderPickerList(filter) {
  const container = document.getElementById('skill-picker-list');
  container.innerHTML = '';

  // If awaiting spec selection, show spec picker
  if (pickerPendingSkill) {
    const specs = SPECIALIZATIONS[pickerPendingSkill] || [];
    const row = document.createElement('div');
    row.className = 'spec-picker-row';
    row.innerHTML = `
      <span style="flex:1;font-weight:bold;">${pickerPendingSkill}</span>
      <select id="spec-select">
        <option value="">— no specialization —</option>
        ${specs.map(s => `<option value="${s}">${s}</option>`).join('')}
      </select>
      <button class="btn btn-sm" onclick="confirmSpecPick()">Add</button>
      <button class="btn btn-sm" onclick="cancelSpecPick()">Cancel</button>
    `;
    container.appendChild(row);
    return;
  }

  Object.entries(SKILL_GROUPS).forEach(([group, skills]) => {
    const filtered = skills.filter(s => !filter || s.toLowerCase().includes(filter));
    if (filtered.length === 0) return;

    const label = document.createElement('div');
    label.className = 'skill-picker-group-label';
    label.textContent = group;
    container.appendChild(label);

    filtered.forEach(skillName => {
      const existing = charSkills.find(s => s.name === skillName);
      const item = document.createElement('div');
      item.className = 'skill-picker-item' + (existing ? ' has-skill' : '');
      item.innerHTML = `
        <span>${skillName}</span>
        <span class="skill-picker-badge">${existing ? 'Rank ' + existing.rank : 'Add'}</span>
      `;
      item.addEventListener('click', () => pickSkill(skillName));
      container.appendChild(item);
    });
  });
}

function pickSkill(name) {
  if (SPECIALIZATIONS[name]) {
    // needs spec — show spec picker
    pickerPendingSkill = name;
    renderPickerList('');
  } else {
    addOrIncrementSkill(name, '', 1);
    document.getElementById('skill-modal').style.display = 'none';
  }
}

function confirmSpecPick() {
  const spec = document.getElementById('spec-select').value;
  addOrIncrementSkill(pickerPendingSkill, spec, 1);
  pickerPendingSkill = null;
  document.getElementById('skill-modal').style.display = 'none';
}

function cancelSpecPick() {
  pickerPendingSkill = null;
  renderPickerList('');
}

// ── Patch gatherData / applyData for skills ───────────────────────────────────
const _origGather = gatherData;
gatherData = function() {
  const data = _origGather();
  data.skills = charSkills.map(s => ({ ...s }));
  return data;
};

const _origApply = applyData;
applyData = function(data) {
  _origApply(data);
  charSkills = (data.skills || []).map(s => ({ ...s }));
  renderSkills();
};

const _origClear = clearSheet;
clearSheet = function() {
  _origClear();
  charSkills = [];
  renderSkills();
};

// ── Inventory ─────────────────────────────────────────────────────────────────
let charInventory = [];   // [{ name, qty, mass, notes }]
let charCredits   = 0;

function setCredits(val) {
  charCredits = val || 0;
  const el = document.getElementById('inv-credits-display');
  if (el) el.textContent = 'Cr ' + charCredits.toLocaleString();
}

function addInventoryRow(name, qty, mass, notes) {
  charInventory.push({
    name:  name  || '',
    qty:   qty   || 1,
    mass:  mass  || 0,
    notes: notes || '',
  });
  renderInventory();
}

function removeInventoryRow(idx) {
  charInventory.splice(idx, 1);
  renderInventory();
}

function renderInventory() {
  const tbody = document.getElementById('inv-body');
  const empty = document.getElementById('inv-empty-msg');
  if (charInventory.length === 0) {
    tbody.innerHTML = '';
    empty.style.display = '';
    document.getElementById('inv-total-mass').textContent = '0 kg';
    return;
  }
  empty.style.display = 'none';
  tbody.innerHTML = '';
  let totalMass = 0;
  charInventory.forEach((item, idx) => {
    totalMass += (parseFloat(item.mass) || 0) * (parseInt(item.qty) || 1);
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><input class="sheet-input" value="${item.name}" oninput="charInventory[${idx}].name=this.value" placeholder="Item name"></td>
      <td><input class="sheet-input sheet-input-sm" type="number" min="1" value="${item.qty}" oninput="charInventory[${idx}].qty=+this.value;renderInventory()"></td>
      <td><input class="sheet-input sheet-input-sm" type="number" min="0" step="0.1" value="${item.mass}" oninput="charInventory[${idx}].mass=+this.value;renderInventory()"></td>
      <td><input class="sheet-input" value="${item.notes}" oninput="charInventory[${idx}].notes=this.value" placeholder="—"></td>
      <td><button class="skill-remove" onclick="removeInventoryRow(${idx})">✕</button></td>
    `;
    tbody.appendChild(tr);
  });
  document.getElementById('inv-total-mass').textContent = totalMass.toFixed(1) + ' kg';
}

// ── Patch gatherData / applyData / clearSheet for inventory + notes ───────────
const _origGather2 = gatherData;
gatherData = function() {
  const data = _origGather2();
  data.inventory = charInventory.map(i => ({ ...i }));
  data.credits   = charCredits;
  data.noteMain  = document.getElementById('char-notes-main').value;
  return data;
};

const _origApply2 = applyData;
applyData = function(data) {
  _origApply2(data);
  charInventory = (data.inventory || []).map(i => ({ ...i }));
  renderInventory();
  setCredits(data.credits || 0);
  document.getElementById('char-notes-main').value = data.noteMain || '';
};

const _origClear2 = clearSheet;
clearSheet = function() {
  _origClear2();
  charInventory = [];
  renderInventory();
  setCredits(0);
  document.getElementById('char-notes-main').value = '';
};
