// Map page: tab navigation, subsector hex map, context menu, hex journal, system scan.
// Everything lives inside CepheusMap so no helpers leak into the global scope.
const CepheusMap = (() => {
  const STORAGE = {
    map: 'cepheus:map',
    activeHex: 'cepheus:activehex',
    page: 'cepheus:page',
  };

  // ── Tab navigation ─────────────────────────────────────────────────────────
  function showPage(id) {
    const target = document.getElementById(id);
    if (!target) return false;
    document.querySelectorAll('.top-nav-btn').forEach(b =>
      b.classList.toggle('active', b.dataset.page === id));
    document.querySelectorAll('.page').forEach(p =>
      p.classList.toggle('active', p.id === id));
    return true;
  }

  document.querySelectorAll('.top-nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (showPage(btn.dataset.page)) {
        try { localStorage.setItem(STORAGE.page, btn.dataset.page); } catch {}
      }
    });
  });

  try {
    const saved = localStorage.getItem(STORAGE.page);
    if (saved) showPage(saved);
  } catch {}

  // ── Grid geometry (Traveller subsector: 8 columns x 10 rows, flat-top hexes) ─
  const COLS = 8, ROWS = 10;
  const R = 30, PAD = 24;
  const W = R * 2;
  const H = Math.sqrt(3) * R;
  const CANVAS_W = Math.ceil(PAD + COLS * (W * 0.75) + W * 0.25 + PAD);
  const CANVAS_H = Math.ceil(PAD + ROWS * H + H * 0.5 + PAD);
  const LABEL_MAX = 10;

  // Colors taken from the parchment palette in style.css.
  const COLORS = [
    { label: 'Starport / Station', hex: '#b8860b' },
    { label: 'Hostile / Danger',   hex: '#8b1a1a' },
    { label: 'Wreck / Derelict',   hex: '#a0522d' },
    { label: 'Anomaly / Signal',   hex: '#6b3e75' },
    { label: 'Trade Route',        hex: '#2f5d62' },
    { label: 'Explored / Safe',    hex: '#556b2f' },
  ];
  const INK = '#2c1a0e', INK_LIGHT = '#5a3e28', BORDER = '#8b7355';
  const HEX_FILL = '#fdf6e3', ACTIVE_STROKE = '#b8860b';

  // Hex IDs are Traveller style: column then row, two digits each ("0101".."0810").
  const hexId = (col, row) =>
    String(col + 1).padStart(2, '0') + String(row + 1).padStart(2, '0');
  const parseId = id => [parseInt(id.slice(0, 2), 10) - 1, parseInt(id.slice(2), 10) - 1];
  const isValidId = id => {
    if (typeof id !== 'string' || !/^\d{4}$/.test(id)) return false;
    const [c, r] = parseId(id);
    return c >= 0 && c < COLS && r >= 0 && r < ROWS;
  };

  // ── State and persistence ────────────────────────────────────────────────────
  // cepheus:map = { hexes: { "0101": { color, label, events: [{ ts, text }] } } }
  function loadMap() {
    try {
      const m = JSON.parse(localStorage.getItem(STORAGE.map));
      if (m && typeof m.hexes === 'object' && m.hexes) return m;
    } catch {}
    return { hexes: {} };
  }
  function loadActive() {
    try {
      const id = JSON.parse(localStorage.getItem(STORAGE.activeHex));
      return isValidId(id) ? id : null;
    } catch { return null; }
  }

  let map = loadMap();
  let activeHex = loadActive();

  function saveMap() {
    try { localStorage.setItem(STORAGE.map, JSON.stringify(map)); } catch {}
  }

  function hexData(id) { return map.hexes[id]; }

  function ensureHex(id) {
    if (!map.hexes[id]) map.hexes[id] = { events: [] };
    if (!Array.isArray(map.hexes[id].events)) map.hexes[id].events = [];
    return map.hexes[id];
  }

  // Remove a hex record once it holds nothing worth keeping.
  function pruneHex(id) {
    const d = map.hexes[id];
    if (d && !d.color && !d.label && !(d.events && d.events.length)) delete map.hexes[id];
  }

  function addEvent(id, text) {
    ensureHex(id).events.push({ ts: new Date().toLocaleString(), text });
  }

  function setColor(id, color) {
    const d = ensureHex(id);
    d.color = color;
    const name = COLORS.find(c => c.hex === color)?.label || color;
    addEvent(id, `Tagged: ${name}`);
    commit(id);
  }

  function setLabel(id, label) {
    const d = ensureHex(id);
    const old = d.label || '';
    if (label === old) return;
    if (label) { d.label = label; addEvent(id, `Label: ${label}`); }
    else { delete d.label; addEvent(id, `Label removed (was ${old})`); }
    commit(id);
  }

  function clearHex(id) {
    delete map.hexes[id];
    commit(id);
  }

  function clearAll() {
    map = { hexes: {} };
    saveMap();
    render();
    renderJournal();
  }

  function setActive(id) {
    activeHex = id;
    try {
      if (id) localStorage.setItem(STORAGE.activeHex, JSON.stringify(id));
      else localStorage.removeItem(STORAGE.activeHex);
    } catch {}
    const lbl = document.getElementById('hex-active-label');
    if (lbl) lbl.textContent = id ? `Hex ${id}` : '';
  }

  function commit(id) {
    pruneHex(id);
    saveMap();
    render();
    if (id === activeHex) renderJournal();
  }

  // ── Drawing and hit-testing ──────────────────────────────────────────────────
  let canvas, ctx;

  // Odd 0-based columns (02, 04, ...) sit half a hex lower, as on Traveller maps.
  function center(col, row) {
    const x = PAD + R + col * (W * 0.75);
    const y = PAD + H / 2 + row * H + (col % 2 === 1 ? H / 2 : 0);
    return [x, y];
  }

  function hexPath(cx, cy) {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 180) * (60 * i);
      ctx.lineTo(cx + R * Math.cos(a), cy + R * Math.sin(a));
    }
    ctx.closePath();
  }

  function hexAt(mx, my) {
    let best = null, bestDist = Infinity;
    for (let col = 0; col < COLS; col++) {
      for (let row = 0; row < ROWS; row++) {
        const [cx, cy] = center(col, row);
        const d = Math.hypot(mx - cx, my - cy);
        if (d < bestDist) { bestDist = d; best = hexId(col, row); }
      }
    }
    return bestDist <= R ? best : null;
  }

  function render() {
    if (!ctx) return;
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.textAlign = 'center';

    for (let col = 0; col < COLS; col++) {
      for (let row = 0; row < ROWS; row++) {
        const id = hexId(col, row);
        const [cx, cy] = center(col, row);
        const d = hexData(id);

        hexPath(cx, cy);
        ctx.fillStyle = HEX_FILL;
        ctx.fill();
        if (d?.color) { ctx.fillStyle = d.color + '33'; ctx.fill(); }
        ctx.strokeStyle = BORDER;
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.fillStyle = INK_LIGHT;
        ctx.font = "9px 'Courier New', monospace";
        ctx.fillText(id, cx, cy - R * 0.5);

        if (d?.color) {
          ctx.beginPath();
          ctx.arc(cx, cy - R * 0.08, 4.5, 0, Math.PI * 2);
          ctx.fillStyle = d.color;
          ctx.fill();
        }
        if (d?.label) {
          ctx.fillStyle = INK;
          ctx.font = "bold 9px Georgia, serif";
          ctx.fillText(d.label, cx, cy + R * 0.42, W * 0.8);
        }
        if (d?.events?.length && !d.color && !d.label) {
          // Small mark so hexes that only have journal entries are visible.
          ctx.fillStyle = INK_LIGHT;
          ctx.fillText('•', cx, cy + 3);
        }
      }
    }

    // Draw the active outline last so neighbours don't paint over it.
    if (activeHex) {
      const [cx, cy] = center(...parseId(activeHex));
      hexPath(cx, cy);
      ctx.strokeStyle = ACTIVE_STROKE;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }

  function canvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    return [
      (e.clientX - rect.left) * (canvas.width / rect.width),
      (e.clientY - rect.top) * (canvas.height / rect.height),
    ];
  }

  // ── Journal (DOM built with textContent, so user text is never parsed as HTML) ─
  function renderJournal() {
    const box = document.getElementById('hex-journal');
    const title = document.getElementById('hex-journal-title');
    const list = document.getElementById('hex-journal-entries');
    if (!box || !title || !list) return;

    if (!activeHex) { box.style.display = 'none'; return; }
    const d = hexData(activeHex);
    box.style.display = 'block';
    title.textContent = `Hex ${activeHex}${d?.label ? ' · ' + d.label : ''}`;
    list.replaceChildren();

    const events = d?.events || [];
    if (!events.length) {
      const empty = document.createElement('div');
      empty.className = 'log-empty';
      empty.textContent = 'No entries for this hex.';
      list.appendChild(empty);
      return;
    }
    [...events].reverse().forEach(ev => {
      const row = document.createElement('div');
      row.className = 'log-entry';
      const ts = document.createElement('span');
      ts.className = 'log-time';
      ts.textContent = ev.ts;
      const tx = document.createElement('span');
      tx.className = 'log-text';
      tx.textContent = ev.text;
      row.append(ts, tx);
      list.appendChild(row);
    });
  }

  // ── Context menu and label input ─────────────────────────────────────────────
  let menu, menuHex, labelInput, labelHex;

  function showMenu(x, y, id) {
    menuHex = id;
    menu.style.display = 'block';
    // Keep the menu on screen near the right and bottom edges.
    const mw = menu.offsetWidth, mh = menu.offsetHeight;
    menu.style.left = Math.min(x, window.innerWidth - mw - 4) + 'px';
    menu.style.top = Math.min(y, window.innerHeight - mh - 4) + 'px';
  }
  function hideMenu() { if (menu) menu.style.display = 'none'; }

  function openLabelInput(id) {
    hideMenu();
    const rect = canvas.getBoundingClientRect();
    const [cx, cy] = center(...parseId(id));
    const sx = rect.width / canvas.width, sy = rect.height / canvas.height;
    labelHex = id;
    labelInput.value = hexData(id)?.label || '';
    labelInput.style.display = 'block';
    labelInput.style.left = (rect.left + cx * sx - labelInput.offsetWidth / 2) + 'px';
    labelInput.style.top = (rect.top + cy * sy - labelInput.offsetHeight / 2) + 'px';
    labelInput.focus();
    labelInput.select();
  }

  function commitLabelInput(save) {
    if (!labelHex) return;
    const id = labelHex;
    labelHex = null;
    labelInput.style.display = 'none';
    if (save) setLabel(id, labelInput.value.trim().slice(0, LABEL_MAX));
  }

  // ── System scan (D66, adapted from FTJ Sector Scan) ──────────────────────────
  // An event roll for the active hex. It records what the ship runs into there.
  // It does not decide what world the hex contains (that is the Phase 4 generator).
  const d6 = () => Math.ceil(Math.random() * 6);
  const d66 = () => d6() * 10 + d6();

  const SCAN = [
    [11, 24, 'Empty Space',      'Void, debris, or faint background radiation. Nothing of note.'],
    [25, 34, 'Signal / Contact', 'Distress beacon, encrypted transmission, or unknown transponder.'],
    [35, 44, 'Hazard',           'Asteroid cluster, ion storm, gravity well, or sensor ghost.'],
    [45, 54, 'Encounter',        'Patrol, pirate, merchant, or refugee vessel.'],
    [55, 66, 'Discovery',        'Derelict ship, uncharted station, alien artifact, or jump point.'],
  ];
  const SIGNAL_TYPE = [
    ['Distress Beacon',        'Life signs detected. Crew or passengers in danger.'],
    ['Encrypted Transmission', 'Unknown cipher. Military, corporate, or criminal origin.'],
    ['Ghost Transponder',      'ID matches a ship listed as destroyed years ago.'],
    ['Pirate Lure',            'Fake distress signal. Ambush likely if you approach.'],
    ['Nav Beacon',             'Automated waypoint marker. May indicate a hidden route.'],
    ['Alien Origin',           'Non-human signal pattern. Source and intent unknown.'],
  ];
  const SIGNAL_URGENCY = [
    'Ancient: broadcasting for years, source may be long dead.',
    'Old: weeks or months old, situation may have resolved.',
    'Recent: days old, still active.',
    'Fresh: hours old, situation is ongoing.',
    'Live: real-time transmission, someone is broadcasting now.',
    'Looping: automated repeat, no response to hails.',
  ];
  const HAZARD_TYPE = [
    'Debris Field: wreckage of a ship or station.',
    'Ion Storm: sensors and comms disrupted.',
    'Gravity Anomaly: unexpected mass shadow, jump unsafe until clear.',
    'Sensor Ghost: false contact, possibly a hidden vessel or a sensor fault.',
    'Mine Cluster: old military ordnance, still active.',
    'Radiation Burst: stellar origin, hull and crew exposure risk.',
  ];
  const HAZARD_SEVERITY = [
    'Avoidable: extra time to navigate around.',
    'Avoidable: extra time to navigate around.',
    'Threatening: Pilot check or take damage.',
    'Threatening: Pilot check or take damage.',
    'Severe: damage likely, cargo may be lost.',
    'Critical: immediate danger, all hands to stations.',
  ];
  const VESSEL_TYPE = [
    ['System Patrol',    'Armed government or corporate enforcement vessel.'],
    ['Pirate Raider',    'Opportunistic attacker looking for easy cargo.'],
    ['Free Trader',      'Independent merchant, may have goods or news to sell.'],
    ['Refugee Ship',     'Overcrowded, low on fuel and supplies, desperate.'],
    ['Bounty Hunter',    'Hunting a specific target, maybe you.'],
    ['Military Warship', 'Heavily armed, demands identification and compliance.'],
  ];
  const VESSEL_MOTIVE = [
    'Fleeing from something behind them.',
    'Hunting, actively searching for a target.',
    'Lost after a navigation failure, looking for a fix.',
    'Trading, seeking buyers or sellers.',
    'Patrolling, will inspect if suspicious.',
    'Stranded by a drive or fuel failure, needs help.',
  ];
  const DISCOVERY_TYPE = [
    ['Derelict Ship',      'Adrift and silent. Cause of abandonment unknown.'],
    ['Uncharted Station',  'No registry, no beacon. Someone wants it hidden.'],
    ['Alien Artifact',     'Non-human construction, age and purpose unclear.'],
    ['Jump Point',         'Uncharted jump route. Destination unknown.'],
    ['Abandoned Colony',   'Settlement gone dark. Supplies may remain, so may dangers.'],
    ['Black Site',         'Classified installation, heavily encrypted, no markings.'],
  ];

  // Returns { roll, result, detail, parts: [{ name, roll, value, detail }] }.
  function rollScan() {
    const roll = d66();
    const [, , result, detail] = SCAN.find(([lo, hi]) => roll >= lo && roll <= hi);
    const parts = [];
    const sub = (name, table) => {
      const r = d6();
      const entry = table[r - 1];
      const [value, det] = Array.isArray(entry) ? entry : [entry, ''];
      parts.push({ name, roll: r, value, detail: det });
    };
    if (result === 'Signal / Contact') { sub('Signal', SIGNAL_TYPE); sub('Urgency', SIGNAL_URGENCY); }
    if (result === 'Hazard')           { sub('Hazard', HAZARD_TYPE); sub('Severity', HAZARD_SEVERITY); }
    if (result === 'Encounter')        { sub('Vessel', VESSEL_TYPE); sub('Motive', VESSEL_MOTIVE); }
    if (result === 'Discovery')        { sub('Discovery', DISCOVERY_TYPE); }
    return { roll, result, detail, parts };
  }

  function scanHex(id) {
    const out = document.getElementById('hex-scan-result');
    if (!id) {
      if (out) { out.textContent = 'Select a hex first (click or right-click it).'; out.style.display = 'block'; }
      return;
    }
    const s = rollScan();
    const summary = s.parts.length
      ? s.parts.map(p => `${p.name}: ${p.value}`).join('; ')
      : s.detail;
    addEvent(id, `Scan [${s.roll}] ${s.result}. ${summary}`);
    commit(id);
    if (out) renderScan(out, id, s);
  }

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function renderScan(out, id, s) {
    out.replaceChildren();
    const head = el('div');
    head.append(el('span', 'roll-badge', `D66=${s.roll}`), el('strong', null, `Hex ${id}: ${s.result}`));
    out.append(head, el('div', 'sub', s.detail));
    s.parts.forEach(p => {
      const card = el('div', 'scan-part');
      const lbl = el('div', 'label');
      lbl.append(document.createTextNode(p.name + ' '), el('span', 'roll-badge', `d6=${p.roll}`));
      card.append(lbl, el('div', 'value', p.value));
      if (p.detail) card.append(el('div', 'sub', p.detail));
      out.append(card);
    });
    out.style.display = 'block';
  }

  // ── Init ─────────────────────────────────────────────────────────────────────
  function init() {
    canvas = document.getElementById('hex-canvas');
    menu = document.getElementById('ctx-menu');
    labelInput = document.getElementById('hex-label-input');
    if (!canvas || !menu || !labelInput) return;

    canvas.width = CANVAS_W;
    canvas.height = CANVAS_H;
    ctx = canvas.getContext('2d');
    labelInput.maxLength = LABEL_MAX;

    canvas.addEventListener('click', e => {
      hideMenu();
      const id = hexAt(...canvasPos(e));
      if (!id) return;
      setActive(id);
      render();
      renderJournal();
    });

    canvas.addEventListener('contextmenu', e => {
      e.preventDefault();
      const id = hexAt(...canvasPos(e));
      if (!id) { hideMenu(); return; }
      setActive(id);
      render();
      renderJournal();
      showMenu(e.clientX, e.clientY, id);
    });

    document.addEventListener('click', e => { if (!menu.contains(e.target)) hideMenu(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') hideMenu(); });
    window.addEventListener('scroll', hideMenu, { passive: true });

    const colorList = document.getElementById('ctx-colors');
    const legend = document.getElementById('hex-legend');
    COLORS.forEach(({ label, hex }) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const dot = el('span', 'hex-dot');
      dot.style.background = hex;
      btn.append(dot, document.createTextNode(label));
      btn.addEventListener('click', () => { setColor(menuHex, hex); hideMenu(); });
      colorList.appendChild(btn);

      const item = el('div', 'hex-legend-item');
      const ldot = el('span', 'hex-dot');
      ldot.style.background = hex;
      item.append(ldot, el('span', null, label));
      legend.appendChild(item);
    });

    document.getElementById('ctx-scan').addEventListener('click', () => { hideMenu(); scanHex(menuHex); });
    document.getElementById('ctx-label').addEventListener('click', () => openLabelInput(menuHex));
    document.getElementById('ctx-clear').addEventListener('click', () => {
      hideMenu();
      if (confirm(`Clear hex ${menuHex}? Its tag, label and journal will be deleted.`)) clearHex(menuHex);
    });

    labelInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') commitLabelInput(true);
      if (e.key === 'Escape') commitLabelInput(false);
    });
    labelInput.addEventListener('blur', () => commitLabelInput(true));

    document.getElementById('btn-hex-scan')?.addEventListener('click', () => scanHex(activeHex));
    document.getElementById('btn-hex-clear-all')?.addEventListener('click', () => {
      if (confirm('Clear the whole map? All tags, labels and journals will be deleted.')) clearAll();
    });
    document.getElementById('hex-journal-close')?.addEventListener('click', () => {
      setActive(null);
      render();
      renderJournal();
    });

    setActive(activeHex);
    render();
    renderJournal();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  return { STORAGE, showPage, rollScan };
})();
