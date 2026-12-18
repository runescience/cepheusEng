// ── Cepheus Engine SRD Careers ───────────────────────────────────────────────
// Source: Cepheus Engine System Reference Document (Samardan Press, OGL)
// Each skill table entry is indexed 1-6 (d6 roll result)

const CAREERS = {

  aerospace: {
    name: 'Aerospace Defense',
    description: 'Ground-based and atmospheric military forces.',
    qualify:    { stat: 'end', target: 5 },
    survival:   { stat: 'end', target: 5 },
    commission: { stat: 'edu', target: 6 },
    promotion:  { stat: 'edu', target: 7 },
    reenlist: 5,
    ranks: [
      'Private', 'Lance Corporal', 'Corporal',
      'Lance Sergeant', 'Sergeant', 'Gunnery Sergeant', 'Sergeant Major'
    ],
    rankSkills: {
      1: { skill: 'Gun Combat', spec: 'any', level: 1 },
      2: { skill: 'Leadership', spec: null, level: 1 }
    },
    tables: {
      personal: [
        { 1: { stat: 'str', delta: 1 } },
        null, // placeholder — array form below
      ],
      // Using array index 0-5 = roll 1-6
      personalDev:  [
        { stat: 'str', delta: 1 },
        { stat: 'dex', delta: 1 },
        { stat: 'end', delta: 1 },
        { skill: 'Gambling' },
        { skill: 'Athletics' },
        { skill: 'Melee Combat', spec: 'any' }
      ],
      service: [
        { skill: 'Gun Combat', spec: 'any' },
        { skill: 'Melee Combat', spec: 'any' },
        { skill: 'Athletics' },
        { skill: 'Survival' },
        { skill: 'Recon' },
        { skill: 'Vehicle', spec: 'any' }
      ],
      specialist: [
        { skill: 'Comms' },
        { skill: 'Demolitions' },
        { skill: 'Gun Combat', spec: 'any' },
        { skill: 'Medic' },
        { skill: 'Heavy Weapons', spec: 'any' },
        { skill: 'Recon' }
      ],
      advanced: [
        { skill: 'Advocate' },
        { skill: 'Computers' },
        { skill: 'Jack-of-all-Trades' },
        { skill: 'Medicine' },
        { skill: 'Leadership' },
        { skill: 'Tactics' }
      ]
    },
    musterCash:    [1000, 5000, 10000, 10000, 10000, 25000, 50000],
    musterBenefit: [
      'Low Passage', 'INT +1', 'EDU +2', 'Weapon', 'Weapon',
      'High Passage', 'SOC +2'
    ]
  },

  maritime: {
    name: 'Maritime Defense',
    description: 'Naval and space-based military forces.',
    qualify:    { stat: 'int', target: 6 },
    survival:   { stat: 'end', target: 5 },
    commission: { stat: 'soc', target: 7 },
    promotion:  { stat: 'edu', target: 6 },
    reenlist: 5,
    ranks: [
      'Crewman', 'Able Spacehand', 'Petty Officer 3rd Class',
      'Petty Officer 2nd Class', 'Petty Officer 1st Class',
      'Chief Petty Officer', 'Master Chief Petty Officer'
    ],
    rankSkills: {
      1: { skill: 'Vacc Suit', spec: null, level: 1 },
      2: { skill: 'Leadership', spec: null, level: 1 }
    },
    tables: {
      personalDev: [
        { stat: 'str', delta: 1 },
        { stat: 'dex', delta: 1 },
        { stat: 'end', delta: 1 },
        { skill: 'Gambling' },
        { stat: 'int', delta: 1 },
        { skill: 'Melee Combat', spec: 'any' }
      ],
      service: [
        { skill: 'Comms' },
        { skill: 'Engineering' },
        { skill: 'Gun Combat', spec: 'any' },
        { skill: 'Gunnery', spec: 'any' },
        { skill: 'Melee Combat', spec: 'any' },
        { skill: 'Vacc Suit' }
      ],
      specialist: [
        { skill: 'Athletics' },
        { skill: 'Computers' },
        { skill: 'Gun Combat', spec: 'any' },
        { skill: 'Gunnery', spec: 'any' },
        { skill: 'Melee Combat', spec: 'any' },
        { skill: 'Tactics' }
      ],
      advanced: [
        { skill: 'Advocate' },
        { skill: 'Computers' },
        { skill: 'Jack-of-all-Trades' },
        { skill: 'Medicine' },
        { skill: 'Leadership' },
        { skill: 'Tactics' }
      ]
    },
    musterCash:    [1000, 5000, 5000, 10000, 20000, 50000, 50000],
    musterBenefit: [
      'Low Passage', 'INT +1', 'EDU +1', 'Weapon', 'High Passage',
      'SOC +2', 'Ship Share'
    ]
  },

  merchant: {
    name: 'Merchant Marine',
    description: 'Free traders and commercial starship crews.',
    qualify:    { stat: 'int', target: 4 },
    survival:   { stat: 'int', target: 5 },
    commission: { stat: 'int', target: 7 },
    promotion:  { stat: 'edu', target: 6 },
    reenlist: 4,
    ranks: [
      'Crewman', 'Senior Crewman', '4th Officer',
      '3rd Officer', '2nd Officer', '1st Officer', 'Captain'
    ],
    rankSkills: {
      1: { skill: 'Steward', spec: null, level: 1 },
      2: { skill: 'Pilot', spec: null, level: 1 }
    },
    tables: {
      personalDev: [
        { stat: 'str', delta: 1 },
        { stat: 'dex', delta: 1 },
        { stat: 'end', delta: 1 },
        { stat: 'int', delta: 1 },
        { skill: 'Carousing' },
        { skill: 'Melee Combat', spec: 'any' }
      ],
      service: [
        { skill: 'Comms' },
        { skill: 'Engineering' },
        { skill: 'Gun Combat', spec: 'any' },
        { skill: 'Medic' },
        { skill: 'Pilot' },
        { skill: 'Steward' }
      ],
      specialist: [
        { skill: 'Broker' },
        { skill: 'Computers' },
        { skill: 'Gunnery', spec: 'any' },
        { skill: 'Jack-of-all-Trades' },
        { skill: 'Navigation' },
        { skill: 'Streetwise' }
      ],
      advanced: [
        { skill: 'Advocate' },
        { skill: 'Broker' },
        { skill: 'Engineering' },
        { skill: 'Medicine' },
        { skill: 'Navigation' },
        { skill: 'Pilot' }
      ]
    },
    musterCash:    [1000, 5000, 10000, 20000, 20000, 40000, 40000],
    musterBenefit: [
      'Low Passage', 'INT +1', 'EDU +1', 'Weapon', 'High Passage',
      'Ship Share', 'Ship Share'
    ]
  },

  exploration: {
    name: 'Exploration',
    description: 'Independent scouts mapping the frontier.',
    qualify:    { stat: 'int', target: 6 },
    survival:   { stat: 'end', target: 7 },
    commission: null,
    promotion:  null,
    reenlist: 6,
    ranks: ['Scout'],
    rankSkills: {},
    tables: {
      personalDev: [
        { stat: 'str', delta: 1 },
        { stat: 'dex', delta: 1 },
        { stat: 'end', delta: 1 },
        { skill: 'Jack-of-all-Trades' },
        { stat: 'int', delta: 1 },
        { skill: 'Gun Combat', spec: 'any' }
      ],
      service: [
        { skill: 'Comms' },
        { skill: 'Engineering' },
        { skill: 'Gun Combat', spec: 'any' },
        { skill: 'Medic' },
        { skill: 'Pilot' },
        { skill: 'Navigation' }
      ],
      specialist: [
        { skill: 'Athletics' },
        { skill: 'Computers' },
        { skill: 'Electronics' },
        { skill: 'Jack-of-all-Trades' },
        { skill: 'Recon' },
        { skill: 'Survival' }
      ],
      advanced: [
        { skill: 'Advocate' },
        { skill: 'Computers' },
        { skill: 'Jack-of-all-Trades' },
        { skill: 'Medicine' },
        { skill: 'Navigation' },
        { skill: 'Tactics' }
      ]
    },
    musterCash:    [20000, 20000, 30000, 30000, 50000, 50000, 50000],
    musterBenefit: [
      'Low Passage', 'INT +2', 'EDU +2', 'Weapon', 'High Passage',
      'Scout Ship', 'Scout Ship'
    ]
  },

  lawEnforcement: {
    name: 'Law Enforcement',
    description: 'Police, investigators, and security forces.',
    qualify:    { stat: 'str', target: 6 },
    survival:   { stat: 'end', target: 5 },
    commission: { stat: 'int', target: 6 },
    promotion:  { stat: 'edu', target: 7 },
    reenlist: 5,
    ranks: [
      'Rookie', 'Patrol Officer', 'Corporal',
      'Sergeant', 'Lieutenant', 'Captain', 'Commissioner'
    ],
    rankSkills: {
      1: { skill: 'Streetwise', spec: null, level: 1 },
      2: { skill: 'Recon', spec: null, level: 1 }
    },
    tables: {
      personalDev: [
        { stat: 'str', delta: 1 },
        { stat: 'dex', delta: 1 },
        { stat: 'end', delta: 1 },
        { skill: 'Melee Combat', spec: 'any' },
        { skill: 'Carousing' },
        { skill: 'Athletics' }
      ],
      service: [
        { skill: 'Advocate' },
        { skill: 'Comms' },
        { skill: 'Gun Combat', spec: 'any' },
        { skill: 'Melee Combat', spec: 'any' },
        { skill: 'Recon' },
        { skill: 'Streetwise' }
      ],
      specialist: [
        { skill: 'Athletics' },
        { skill: 'Computers' },
        { skill: 'Carousing' },
        { skill: 'Investigate' },
        { skill: 'Recon' },
        { skill: 'Streetwise' }
      ],
      advanced: [
        { skill: 'Advocate' },
        { skill: 'Computers' },
        { skill: 'Jack-of-all-Trades' },
        { skill: 'Medicine' },
        { skill: 'Leadership' },
        { skill: 'Tactics' }
      ]
    },
    musterCash:    [1000, 5000, 10000, 10000, 10000, 25000, 50000],
    musterBenefit: [
      'Low Passage', 'INT +1', 'EDU +1', 'Weapon', 'Weapon',
      'High Passage', 'SOC +2'
    ]
  },

  belter: {
    name: 'Belter',
    description: 'Asteroid miners and independent prospectors.',
    qualify:    { stat: 'end', target: 4 },
    survival:   { stat: 'dex', target: 5 },
    commission: null,
    promotion:  null,
    reenlist: 5,
    ranks: ['Belter'],
    rankSkills: {},
    tables: {
      personalDev: [
        { stat: 'str', delta: 1 },
        { stat: 'dex', delta: 1 },
        { stat: 'end', delta: 1 },
        { skill: 'Zero-G' },
        { stat: 'int', delta: 1 },
        { skill: 'Melee Combat', spec: 'any' }
      ],
      service: [
        { skill: 'Comms' },
        { skill: 'Demolitions' },
        { skill: 'Gun Combat', spec: 'any' },
        { skill: 'Prospecting' },
        { skill: 'Vacc Suit' },
        { skill: 'Zero-G' }
      ],
      specialist: [
        { skill: 'Athletics' },
        { skill: 'Computers' },
        { skill: 'Electronics' },
        { skill: 'Jack-of-all-Trades' },
        { skill: 'Prospecting' },
        { skill: 'Vacc Suit' }
      ],
      advanced: [
        { skill: 'Advocate' },
        { skill: 'Broker' },
        { skill: 'Engineering' },
        { skill: 'Medicine' },
        { skill: 'Navigation' },
        { skill: 'Pilot' }
      ]
    },
    musterCash:    [1000, 5000, 10000, 10000, 10000, 25000, 50000],
    musterBenefit: [
      'Low Passage', 'INT +1', 'EDU +1', 'Weapon', 'High Passage',
      'Ship Share', 'Ship Share'
    ]
  },

  // ── Mongoose Traveller 1e SRD — Agent ────────────────────────────────────
  // Source: Mongoose Traveller 1e SRD (OGL). Two specializations: Law Enforcement & Intelligence.
  // Ported to Cepheus stat/table format. Deception and Stealth added as new skills.
  agent_mongoose: {
    name: 'Agent (Mongoose)',
    description: 'Law enforcement operative or intelligence field agent. [Mongoose Traveller 1e SRD]',
    source: 'Mongoose Traveller 1e SRD',
    qualify:    { stat: 'int', target: 6 },
    survival:   { stat: 'int', target: 6 },
    commission: { stat: 'int', target: 7 },
    promotion:  { stat: 'edu', target: 6 },
    reenlist: 5,
    ranks: [
      'Agent', 'Field Agent', 'Special Agent',
      'Analyst', 'Field Director', 'Deputy Director', 'Director'
    ],
    rankSkills: {
      1: { skill: 'Investigate', spec: null, level: 1 },
      2: { skill: 'Gun Combat',  spec: 'any', level: 1 }
    },
    tables: {
      personalDev: [
        { stat: 'str', delta: 1 },
        { stat: 'dex', delta: 1 },
        { stat: 'end', delta: 1 },
        { skill: 'Melee Combat', spec: 'any' },
        { stat: 'int', delta: 1 },
        { skill: 'Athletics' }
      ],
      service: [
        { skill: 'Streetwise' },
        { skill: 'Deception' },
        { skill: 'Investigate' },
        { skill: 'Comms' },
        { skill: 'Stealth' },
        { skill: 'Gun Combat', spec: 'any' }
      ],
      specialist: [
        { skill: 'Investigate' },
        { skill: 'Recon' },
        { skill: 'Computers' },
        { skill: 'Deception' },
        { skill: 'Streetwise' },
        { skill: 'Stealth' }
      ],
      advanced: [
        { skill: 'Advocate' },
        { skill: 'Computers' },
        { skill: 'Deception' },
        { skill: 'Linguistics' },
        { skill: 'Medicine' },
        { skill: 'Leadership' }
      ]
    },
    musterCash:    [1000, 2000, 5000, 7500, 10000, 25000, 50000],
    musterBenefit: [
      'Scientific Equipment', 'INT +1', 'EDU +1', 'Weapon',
      'Combat Implant', 'High Passage', 'SOC +2'
    ]
  },

  // ── TSAO (These Stars Are Ours) — Agent ──────────────────────────────────
  // Source: These Stars Are Ours! (Samardan Press, Cepheus Engine compatible).
  // The TSAO Agent is a covert operative of the Terran Confederation or its
  // rivals. Emphasizes social manipulation, field craft, and wet work.
  agent_tsao: {
    name: 'Agent (TSAO)',
    description: 'Covert operative of a stellar government or megacorp. [These Stars Are Ours]',
    source: 'These Stars Are Ours (Samardan Press)',
    qualify:    { stat: 'soc', target: 6 },
    survival:   { stat: 'int', target: 7 },
    commission: { stat: 'soc', target: 7 },
    promotion:  { stat: 'int', target: 6 },
    reenlist: 5,
    ranks: [
      'Operative', 'Field Operative', 'Senior Operative',
      'Case Officer', 'Station Chief', 'Deputy Director', 'Director'
    ],
    rankSkills: {
      1: { skill: 'Deception',  spec: null, level: 1 },
      2: { skill: 'Streetwise', spec: null, level: 1 }
    },
    tables: {
      personalDev: [
        { stat: 'dex', delta: 1 },
        { stat: 'int', delta: 1 },
        { stat: 'soc', delta: 1 },
        { skill: 'Carousing' },
        { skill: 'Melee Combat', spec: 'any' },
        { skill: 'Jack-of-all-Trades' }
      ],
      service: [
        { skill: 'Deception' },
        { skill: 'Stealth' },
        { skill: 'Streetwise' },
        { skill: 'Recon' },
        { skill: 'Gun Combat', spec: 'any' },
        { skill: 'Comms' }
      ],
      specialist: [
        { skill: 'Deception' },
        { skill: 'Computers' },
        { skill: 'Investigate' },
        { skill: 'Stealth' },
        { skill: 'Advocate' },
        { skill: 'Linguistics' }
      ],
      advanced: [
        { skill: 'Advocate' },
        { skill: 'Admin' },
        { skill: 'Computers' },
        { skill: 'Deception' },
        { skill: 'Leadership' },
        { skill: 'Medicine' }
      ]
    },
    musterCash:    [2000, 5000, 5000, 10000, 10000, 25000, 50000],
    musterBenefit: [
      'Low Passage', 'INT +1', 'EDU +1', 'Weapon',
      'High Passage', 'SOC +2', 'Ship Share'
    ]
  },

};

// ── Aging table (applied after term 4+) ──────────────────────────────────────
// Roll 2d6, subtract terms served beyond 3. On failure reduce stat.
const AGING_TABLE = [
  { roll: -6, effects: [{ stat: 'str', delta: -2 }, { stat: 'dex', delta: -2 }, { stat: 'end', delta: -2 }] },
  { roll: -5, effects: [{ stat: 'str', delta: -2 }, { stat: 'dex', delta: -2 }, { stat: 'end', delta: -2 }] },
  { roll: -4, effects: [{ stat: 'str', delta: -2 }, { stat: 'dex', delta: -2 }, { stat: 'end', delta: -2 }] },
  { roll: -3, effects: [{ stat: 'str', delta: -2 }, { stat: 'dex', delta: -2 }, { stat: 'end', delta: -2 }] },
  { roll: -2, effects: [{ stat: 'str', delta: -1 }, { stat: 'dex', delta: -1 }, { stat: 'end', delta: -1 }] },
  { roll: -1, effects: [{ stat: 'str', delta: -1 }, { stat: 'dex', delta: -1 }, { stat: 'end', delta: -1 }] },
  { roll:  0, effects: [{ stat: 'str', delta: -1 }, { stat: 'dex', delta: -1 }, { stat: 'end', delta: -1 }] },
  { roll:  1, effects: [{ stat: 'str', delta: -1 }, { stat: 'dex', delta: -1 }] },
  { roll:  2, effects: [{ stat: 'str', delta: -1 }] },
  { roll:  3, effects: [{ stat: 'dex', delta: -1 }] },
  { roll:  4, effects: [{ stat: 'end', delta: -1 }] },
  // 5+ no effect
];

// ── Draft table (failed qualification) ───────────────────────────────────────
const DRAFT_TABLE = [
  'aerospace', 'maritime', 'maritime', 'aerospace',
  'lawEnforcement', 'belter'
];

// ── Skill specializations ─────────────────────────────────────────────────────
const SPECIALIZATIONS = {
  'Deception':     ['Bluff', 'Disguise', 'Forgery', 'Fast Talk'],
  'Gun Combat':    ['Slug Pistol', 'Slug Rifle', 'Energy Pistol', 'Energy Rifle', 'Shotgun', 'Archaic'],
  'Melee Combat':  ['Unarmed', 'Blade', 'Bludgeon', 'Natural Weapons'],
  'Gunnery':       ['Turrets', 'Ortillery', 'Screens', 'Capital'],
  'Heavy Weapons': ['Man Portable Artillery', 'Launchers', 'Plasma Weapons'],
  'Vehicle':       ['Ground Vehicle', 'Watercraft', 'Hovercraft', 'Rotor Aircraft', 'Winged Aircraft'],
  'Engineering':   ['Jump Drive', 'Maneuver Drive', 'Power Plant', 'Life Support', 'Sensors'],
};

// ── All skills list (for skill sheet) ────────────────────────────────────────
const ALL_SKILLS = [
  'Admin', 'Advocate', 'Animals', 'Athletics', 'Battle Dress',
  'Broker', 'Carousing', 'Comms', 'Computers', 'Deception',
  'Demolitions', 'Electronics', 'Engineering', 'Gambling', 'Gravitics',
  'Gun Combat', 'Gunnery', 'Heavy Weapons', 'Investigate', 'Jack-of-all-Trades',
  'Leadership', 'Linguistics', 'Medic', 'Medicine', 'Melee Combat',
  'Navigation', 'Pilot', 'Prospecting', 'Recon', 'Sciences',
  'Stealth', 'Steward', 'Streetwise', 'Survival', 'Tactics',
  'Vacc Suit', 'Vehicle', 'Zero-G'
];
