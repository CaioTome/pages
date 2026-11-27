/* ============================================================================
   ORÁCULO SOLO UNIFICADO — CORE ENGINE
   Suporta: Starforged (SF), Stars Without Number (SWN),
            Cities Without Number (CWN), Worlds Without Number (WWN),
            Ashes Without Number (AWN) via window.ORACLE_PACKS
   ============================================================================ */

const SYS_META = {
  sf:  { id: 'sf',  short: 'SF',  name: 'Starforged',            icon: 'fa-fire-flame-curved', color: '#ef4444' },
  swn: { id: 'swn', short: 'SWN', name: 'SWN (Inúmeras Estrelas)', icon: 'fa-globe',             color: '#38bdf8' },
  cwn: { id: 'cwn', short: 'CWN', name: 'CWN (Cyberpunk)',       icon: 'fa-city',              color: '#fee801' },
  wwn: { id: 'wwn', short: 'WWN', name: 'WWN (Mundos NT0–NT3)',  icon: 'fa-mountain-sun',      color: '#10b981' },
  awn: { id: 'awn', short: 'AWN', name: 'AWN (Pós-Apocalipse)',  icon: 'fa-biohazard',         color: '#a855f7' }
};

const SF_DATA = window.STARFORGED_ORACLES || [];
const SF_TRUTHS = window.STARFORGED_TRUTHS || [];
const SWN_RAW = window.SWN_ORACLES || {};
const SWN_EXTRAS = window.SWN_EXTRAS || {};
const PACKS_LIST = window.ORACLE_PACKS || [];

// ============================================================================
// 1. INDEXAÇÃO UNIFICADA (SF + SWN + CWN + WWN + AWN)
// ============================================================================
function flattenSfOracles(cat, prefix = '') {
  const list = [];
  (cat.oracles || []).forEach(o => {
    if (o.table && o.table.length) {
      list.push({ ...o, path: prefix ? `${prefix} › ${o.name}` : o.name });
    }
    if (o.oracles && o.oracles.length) {
      o.oracles.forEach(sub => {
        if (sub.table && sub.table.length) {
          list.push({ ...sub, path: `${prefix ? prefix + ' › ' : ''}${o.name} › ${sub.name}` });
        }
      });
    }
  });
  (cat.categories || []).forEach(sc => {
    const nextPrefix = prefix ? `${prefix} › ${sc.name}` : sc.name;
    list.push(...flattenSfOracles(sc, nextPrefix));
  });
  return list;
}

const SF_FLAT_BY_CAT = SF_DATA.map(c => ({
  id: c.id,
  name: c.name,
  desc: c.desc || '',
  oracles: flattenSfOracles(c)
}));

const SF_ORACLE_BY_ID = {};
const SF_ORACLE_TO_CAT = {};
SF_FLAT_BY_CAT.forEach((cat, catIdx) => {
  cat.oracles.forEach(o => {
    SF_ORACLE_BY_ID[o.id] = o;
    SF_ORACLE_TO_CAT[o.id] = catIdx;
  });
});

const SF_PATH_TO_TARGET = {};
function indexSfCategories(cat, topCatIdx) {
  SF_PATH_TO_TARGET[cat.id] = { catIdx: topCatIdx, oracleId: (cat.oracles && cat.oracles[0]) ? cat.oracles[0].id : null };
  (cat.oracles || []).forEach(o => {
    SF_PATH_TO_TARGET[o.id] = { catIdx: topCatIdx, oracleId: o.table ? o.id : (o.oracles && o.oracles[0] ? o.oracles[0].id : null) };
    (o.oracles || []).forEach(s => {
      SF_PATH_TO_TARGET[s.id] = { catIdx: topCatIdx, oracleId: s.id };
    });
  });
  (cat.categories || []).forEach(sc => indexSfCategories(sc, topCatIdx));
}
SF_DATA.forEach((c, idx) => indexSfCategories(c, idx));

// Map Move links to corresponding Oracles when available
const SF_MOVE_TO_ORACLE = {
  'Starforged/Moves/Fate/Pay_the_Price': 'Starforged/Oracles/Moves/Pay_the_Price',
  'Starforged/Moves/Fate/Ask_the_Oracle': 'Starforged/Oracles/Moves/Ask_the_Oracle',
  'Starforged/Moves/Suffer/Endure_Harm': 'Starforged/Oracles/Moves/Endure_Harm',
  'Starforged/Moves/Suffer/Endure_Stress': 'Starforged/Oracles/Moves/Endure_Stress',
  'Starforged/Moves/Suffer/Withstand_Damage': 'Starforged/Oracles/Moves/Withstand_Damage',
  'Starforged/Moves/Session/Begin_a_Session': 'Starforged/Oracles/Moves/Begin_a_Session',
  'Starforged/Moves/Exploration/Explore_a_Waypoint': 'Starforged/Oracles/Moves/Make_a_Discovery',
  'Starforged/Moves/Exploration/Undertake_an_Expedition': 'Starforged/Oracles/Space/Sighting/Terminus',
  'Starforged/Moves/Adventure/Gather_Information': 'Starforged/Oracles/Misc/Story_Clue'
};

// Build unified SWN catalog (133 base + extras + 49 sub-tables & World Tags)
const SWN_DATA = {
  ...SWN_RAW,
  spaceTables: SWN_EXTRAS.spaceTables || {},
  psionicTables: SWN_EXTRAS.psionicTables || {},
  polityTables: SWN_EXTRAS.polityTables || {},
  quickCharTables: SWN_EXTRAS.quickCharTables || {},
  quickCharFoci: SWN_EXTRAS.quickCharFoci || []
};

const SWN_ALL_TABLES = [];
function pushSwnGroup(catName, obj) {
  Object.entries(obj || {}).forEach(([k, v]) => {
    SWN_ALL_TABLES.push({
      id: `swn_${catName}_${k}`.replace(/[^a-zA-Z0-9_-]/g, '_'),
      name: k,
      cat: catName,
      dice: v.dice || '',
      rows: v.rows || []
    });
  });
}

pushSwnGroup('Planeta & Sistema', SWN_DATA.planetTables);
pushSwnGroup('Navegação & Combate Espacial', SWN_DATA.spaceTables);
pushSwnGroup('Xenocivilizações', SWN_DATA.xenocivTables);
pushSwnGroup('Fauna & Bestas', SWN_DATA.beastTables);
pushSwnGroup('PNJs (Interação)', SWN_DATA.npcTables);
pushSwnGroup('Locais & Perigos', SWN_DATA.locTables);
pushSwnGroup('Aventuras & Conflitos', SWN_DATA.adventureTables);
pushSwnGroup('Facções', SWN_DATA.factionTables);

Object.entries(SWN_DATA.oneRollTables || {}).forEach(([grp, tbls]) => {
  pushSwnGroup(`Rolagem Única: ${grp.replace(/^Gerador de /, '').replace(/ de Rolagem Única$/, '')}`, tbls);
});
Object.entries(SWN_DATA.societyTables || {}).forEach(([cat, arr]) => {
  (arr || []).forEach(t => {
    SWN_ALL_TABLES.push({
      id: `swn_soc_${cat}_${t.name}`.replace(/[^a-zA-Z0-9_-]/g, '_'),
      name: t.name,
      cat: `Sociedade: ${cat}`,
      dice: t.dice || '',
      rows: t.rows || []
    });
  });
});
Object.entries(SWN_DATA.culturalNames || {}).forEach(([cult, parts]) => {
  [
    ['male', 'Nome Masculino (1d100)'],
    ['female', 'Nome Feminino (1d100)'],
    ['surname', 'Sobrenome (1d100)'],
    ['place', 'Nome de Local (1d100)']
  ].forEach(([pk, label]) => {
    if (parts[pk]) {
      SWN_ALL_TABLES.push({
        id: `swn_name_${cult}_${pk}`.replace(/[^a-zA-Z0-9_-]/g, '_'),
        name: `${cult} — ${label}`,
        cat: 'Nomes Culturais',
        dice: '1d100',
        rows: parts[pk].rows || []
      });
    }
  });
});
pushSwnGroup('Módulos Sci-Fi (IAs, Mechas & Psionismo)', {
  ...(SWN_DATA.scifiTables || {}),
  ...(SWN_DATA.psionicTables || {})
});
pushSwnGroup('Polidades & Missões Trans-humanas', SWN_DATA.polityTables);
pushSwnGroup('Criação Rápida de Personagem', SWN_DATA.quickCharTables);

// Index the 49 previously hidden SWN tables (World Tags + POI + Conflicts + Hazards sub-tables)
if (Array.isArray(SWN_DATA.worldTags) && SWN_DATA.worldTags.length) {
  SWN_ALL_TABLES.push({
    id: 'swn_worldtags_d100',
    name: '100 World Tags (1d100)',
    cat: 'Planeta & Sistema',
    dice: '1d100',
    rows: SWN_DATA.worldTags.map(wt => ({
      f: wt.num,
      c: wt.num,
      r: `${wt.num}. ${wt.name}`,
      s: wt.desc,
      d: `Inimigos: ${wt.enemies.join(', ')} | Amigos: ${wt.friends.join(', ')} | Complicações: ${wt.complications.join(', ')} | Lugares: ${wt.places.join(', ')}`
    }))
  });
}
(SWN_DATA.poiDetails || []).forEach(poi => {
  SWN_ALL_TABLES.push({
    id: `swn_poi_occ_${poi.name}`.replace(/[^a-zA-Z0-9_-]/g, '_'),
    name: `POI: ${poi.name} — Ocupantes (1d10)`,
    cat: 'Subtabelas: Pontos de Interesse',
    dice: '1d10',
    rows: poi.occupants || []
  });
  SWN_ALL_TABLES.push({
    id: `swn_poi_comp_${poi.name}`.replace(/[^a-zA-Z0-9_-]/g, '_'),
    name: `POI: ${poi.name} — Complicações (1d10)`,
    cat: 'Subtabelas: Pontos de Interesse',
    dice: '1d10',
    rows: poi.complications || []
  });
});
(SWN_DATA.conflicts || []).forEach(c => {
  SWN_ALL_TABLES.push({
    id: `swn_conf_sit_${c.type}`.replace(/[^a-zA-Z0-9_-]/g, '_'),
    name: `Conflito (${c.type}) — Situação (1d10)`,
    cat: 'Subtabelas: Conflitos',
    dice: '1d10',
    rows: c.situations || []
  });
  SWN_ALL_TABLES.push({
    id: `swn_conf_foc_${c.type}`.replace(/[^a-zA-Z0-9_-]/g, '_'),
    name: `Conflito (${c.type}) — Foco (1d10)`,
    cat: 'Subtabelas: Conflitos',
    dice: '1d10',
    rows: c.focuses || []
  });
});
(SWN_DATA.hazards || []).forEach(h => {
  SWN_ALL_TABLES.push({
    id: `swn_haz_ex_${h.type}`.replace(/[^a-zA-Z0-9_-]/g, '_'),
    name: `Perigo (${h.type}) — Exemplo (1d10)`,
    cat: 'Subtabelas: Perigos de Local',
    dice: '1d10',
    rows: h.examples || []
  });
  SWN_ALL_TABLES.push({
    id: `swn_haz_dg_${h.type}`.replace(/[^a-zA-Z0-9_-]/g, '_'),
    name: `Perigo (${h.type}) — Ameaça (1d10)`,
    cat: 'Subtabelas: Perigos de Local',
    dice: '1d10',
    rows: h.dangers || []
  });
});

const SWN_TABLE_BY_ID = {};
SWN_ALL_TABLES.forEach(t => { SWN_TABLE_BY_ID[t.id] = t; });

// Index plugin packs (CWN, WWN, AWN)
const PACK_BY_ID = {};
const PACK_TABLE_BY_ID = {};
const PACK_TABLE_TO_SYS = {};
PACKS_LIST.forEach(pack => {
  PACK_BY_ID[pack.id] = pack;
  pack.byKey = {};
  (pack.tables || []).forEach(t => {
    pack.byKey[t.key] = t;
    PACK_TABLE_BY_ID[t.id] = t;
    PACK_TABLE_TO_SYS[t.id] = pack.id;
  });
});

// ============================================================================
// 2. ESTADO & PERSISTÊNCIA SEGURA (MULTI-CAMPANHA + TRILHAS/RELÓGIOS)
// ============================================================================
function safeLoadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (err) {
    console.warn(`Falha ao ler ${key}:`, err);
    return fallback;
  }
}

function safeSaveJson(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch (err) {
    console.warn(`Falha ao salvar ${key}:`, err);
  }
}

function makeId(prefix = 'id') {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

// Migrate legacy journal v1 into multi-campaign format v2
function loadInitialCampaigns() {
  const saved = safeLoadJson('solo_oracle_campaigns_v2', null);
  if (saved && Array.isArray(saved.list) && saved.list.length) return saved;
  const legacyJournal = safeLoadJson('solo_oracle_journal_v1', []);
  const migrated = (legacyJournal || []).map((e, i) => ({
    ...e,
    id: typeof e.id === 'string' ? e.id : `log_mig_${i}_${Date.now()}`
  }));
  return {
    activeId: 'camp_default',
    list: [
      { id: 'camp_default', name: 'Campanha Principal', journal: migrated, tracks: [] }
    ]
  };
}

const nucleoIdx = SF_FLAT_BY_CAT.findIndex(c => c.name === 'Núcleo');

let state = {
  tab: 'sf', // sf | swn | cwn | wwn | awn | search | favs
  sfMode: 'cat',
  sfCatIdx: nucleoIdx >= 0 ? nucleoIdx : 0,
  sfFilter: '',
  sfRegion: 'Terminus',
  swnSection: 'gen-planet',
  swnTagsFilter: '',
  swnAllFilter: '',
  swnTableCat: 'Todas',
  swnBeastRole: 'pred',
  swnBeastIncludeSpecial: true,
  swnNameCulture: 'Aleatória',
  packUI: {
    cwn: { section: 'gen-mission', filter: '', cat: 'Todas' },
    wwn: { section: 'gen-nation', filter: '', cat: 'Todas' },
    awn: { section: 'gen-stigma', filter: '', cat: 'Todas' }
  },
  wwnMundaneOnly: true,
  globalQuery: '',
  globalSysFilter: 'all',
  sfResults: {},
  swnResults: {},
  packResults: {},
  sfGen: {
    planet: null, creature: null, npc: null, settlement: null,
    derelict: null, vault: null, starship: null, faction: null,
    sector: null, loctheme: null, campaign: null
  },
  swnGen: {
    planet: null, xeno: null, beast: null, npc: null, patron: null,
    adventure: null, urban: null, wild: null, faction: null, names: null,
    polity: null, quickchar: null, minisector: null
  },
  packGen: {
    cwn: { mission: null, corp: null, gang: null, contact: null, team: null, npc: null },
    wwn: { nation: null, court: null, settlement: null, ruin: null, wild: null },
    awn: { stigma: null, loot: null }
  },
  sidebarMode: 'journal', // journal | tracks
  journalFilterSys: 'all',
  journalQuery: '',
  editingLogId: null,
  lastToastPlain: '',
  campaigns: loadInitialCampaigns(),
  favs: safeLoadJson('solo_oracle_favs_v1', [])
};

function getActiveCampaign() {
  const c = state.campaigns.list.find(x => x.id === state.campaigns.activeId);
  return c || state.campaigns.list[0];
}

function saveCampaigns() {
  safeSaveJson('solo_oracle_campaigns_v2', state.campaigns);
}

function saveFavs() {
  safeSaveJson('solo_oracle_favs_v1', state.favs);
  updateFavBadge();
}

function updateFavBadge() {
  const b = document.getElementById('favCountBadge');
  if (b) b.textContent = String(state.favs.length);
}

function isFav(favId) {
  return state.favs.includes(favId);
}

function toggleFav(favId) {
  if (isFav(favId)) state.favs = state.favs.filter(x => x !== favId);
  else state.favs.push(favId);
  saveFavs();
  document.querySelectorAll(`[data-fav-id="${CSS.escape(favId)}"]`).forEach(btn => {
    const active = isFav(favId);
    btn.classList.toggle('starred', active);
    btn.innerHTML = `<i class="${active ? 'fa-solid' : 'fa-regular'} fa-star"></i>`;
  });
  if (state.tab === 'favs') renderMain();
}

// ============================================================================
// 3. DADOS, ROLAGEM PONDERADA, REGRAS ESPECIAIS & MARKDOWN
// ============================================================================
function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick(arr) {
  return arr[randInt(0, arr.length - 1)];
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripMarkdownToPlain(str) {
  return String(str || '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/⏵/g, '')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .trim();
}

function copyTextSafe(text) {
  if (!text) return Promise.resolve(false);
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text).then(() => true).catch(() => fallbackCopy(text));
  }
  return Promise.resolve(fallbackCopy(text));
}

function fallbackCopy(text) {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch (e) {
    return false;
  }
}

function isSfMatch(roll, diceStr = '1d100') {
  if (typeof roll !== 'number') return false;
  if (diceStr && diceStr !== '1d100' && diceStr !== 'd100') return false;
  return roll === 100 || (roll >= 11 && roll <= 99 && Math.floor(roll / 10) === (roll % 10));
}

function injectInlineDiceChips(htmlSegment) {
  // Match dice like 1d4 x 100, 2d6+1, 1d6 (avoid matching inside HTML tags or existing buttons)
  return htmlSegment.replace(/\b(\d*d(?:4|6|8|10|12|20|100)(?:\s*[+-]\s*\d+)?(?:\s*[x×]\s*\d+)?)\b/gi, (m) => {
    const expr = m.replace(/\s+/g, '');
    return `<button type="button" class="inline-dice-btn" title="Rolar ${escapeHtml(m)}" onclick="event.stopPropagation();rollDiceExpr('${escapeHtml(expr)}')">${escapeHtml(m)}</button>`;
  });
}

function renderInlineMarkdown(escaped) {
  let s = escaped;
  // Links [label](target)
  s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, target) => {
    if (target.startsWith('Starforged/Oracles/')) {
      return `<button type="button" class="md-oracle-link" onclick="event.stopPropagation();openSfOracleById('${target.replace(/'/g, "\\'")}')">${label}</button>`;
    }
    if (SF_MOVE_TO_ORACLE[target]) {
      const oid = SF_MOVE_TO_ORACLE[target];
      return `<button type="button" class="md-move-link" title="Abrir oráculo relacionado" onclick="event.stopPropagation();openSfOracleById('${oid}')"><i class="fa-solid fa-bolt"></i> ${label}</button>`;
    }
    return `<span class="md-move-ref">${label}</span>`;
  });
  // Inline code `...`
  s = s.replace(/`([^`]+)`/g, (_, inner) => {
    const clean = inner.trim();
    if (/^\d*d\d+/i.test(clean)) {
      return `<button type="button" class="inline-dice-btn" title="Rolar ${clean}" onclick="event.stopPropagation();rollDiceExpr('${clean.replace(/\s+/g, '')}')">${clean}</button>`;
    }
    return `<code class="md-code">${clean}</code>`;
  });
  // Bold **...**
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  // Italic *...*
  s = s.replace(/(^|[\s(])\*([^*\n]+)\*/g, '$1<em>$2</em>');

  // Inject clickable dice chips only in plain text outside HTML tags/buttons
  const parts = s.split(/(<button\b[^>]*>.*?<\/button>|<[^>]+>)/gi);
  return parts.map(part => {
    if (!part || part.startsWith('<')) return part;
    return injectInlineDiceChips(part);
  }).join('');
}

function renderMarkdown(text) {
  if (!text) return '';
  const escaped = escapeHtml(String(text));
  const lines = escaped.split(/\r?\n/);
  const out = [];
  let inList = false;

  for (const line of lines) {
    const lm = line.match(/^\s*(?:\*|-|•)\s+(.+)$/);
    if (lm) {
      if (!inList) { out.push('<ul class="md-list">'); inList = true; }
      out.push(`<li>${renderInlineMarkdown(lm[1])}</li>`);
    } else {
      if (inList) { out.push('</ul>'); inList = false; }
      if (line.trim() === '') {
        if (out.length) out.push('<br>');
      } else {
        out.push(renderInlineMarkdown(line) + '<br>');
      }
    }
  }
  if (inList) out.push('</ul>');
  return out.join('').replace(/(<br>)+$/, '');
}

function rollDiceSpec(diceStr, minF, maxC, rowCount) {
  const m = String(diceStr || '').trim().match(/^(\d+)d(\d+)$/i);
  if (m) {
    const n = parseInt(m[1], 10);
    const s = parseInt(m[2], 10);
    let sum = 0;
    for (let i = 0; i < n; i++) sum += randInt(1, s);
    return sum;
  }
  if (minF === 2 && maxC === 12 && rowCount <= 11) {
    return randInt(1, 6) + randInt(1, 6);
  }
  if (minF === 3 && maxC === 18 && rowCount <= 16) {
    return randInt(1, 6) + randInt(1, 6) + randInt(1, 6);
  }
  return randInt(minF, maxC);
}

// Weighted random selection respecting row range widths (f..c)
function rollFromPool(pool) {
  if (!pool || !pool.length) return { roll: 0, row: { r: '—' } };
  const weights = pool.map(r => Math.max(1, (r.c - r.f) + 1));
  const total = weights.reduce((a, b) => a + b, 0);
  let target = randInt(1, total);
  let chosen = pool[0];
  for (let i = 0; i < pool.length; i++) {
    target -= weights[i];
    if (target <= 0) { chosen = pool[i]; break; }
  }
  const roll = chosen.f === chosen.c ? chosen.f : randInt(chosen.f, chosen.c);
  return { roll, row: chosen };
}

function rollOnRows(rows, diceStr = '') {
  if (!rows || !rows.length) return { roll: 0, row: { r: 'Tabela vazia' } };
  const minF = Math.min(...rows.map(r => r.f));
  const maxC = Math.max(...rows.map(r => r.c));
  const roll = rollDiceSpec(diceStr, minF, maxC, rows.length);
  const match = rows.find(r => roll >= r.f && roll <= r.c);
  if (match) return { roll, row: match };
  // If filtered (e.g. WWN mundane mode) or sparse ranges, do weighted fallback
  return rollFromPool(rows);
}

// Special rules: "Role duas vezes", "Híbrido" (Fauna & Xeno), "Multipolar", and Polity sub-roll
function applySpecialRulesToRes(rows, res, context = {}) {
  if (!res || !res.row) return res;
  const txt = String(res.row.r || '').trim();

  // 1. Starforged / SWN Plano Corporal: "Role duas vezes" / "Roll twice"
  if (/role duas vezes|roll twice|roll again.*combine/i.test(txt)) {
    const pool = rows.filter(r => !/role duas vezes|roll twice|roll again/i.test(r.r || ''));
    if (pool.length >= 2) {
      const r1 = rollFromPool(pool);
      let r2 = rollFromPool(pool);
      let tries = 0;
      while (r2.row === r1.row && tries++ < 8) r2 = rollFromPool(pool);
      res.extra = {
        kind: 'double',
        label: 'Rolagem Dupla Automática (2×)',
        items: [r1, r2]
      };
    }
  }

  // 2. SWN Fauna (9-10 Híbrido) AND SWN Xenocivilizações Traço Corporal (6 Híbrido)
  if (/^híbrido$/i.test(txt)) {
    const pool = rows.filter(r => !/^híbrido$/i.test(String(r.r || '').trim()));
    if (pool.length >= 2) {
      const r1 = rollFromPool(pool);
      let r2 = rollFromPool(pool);
      let tries = 0;
      while (r2.row === r1.row && tries++ < 8) r2 = rollFromPool(pool);
      res.extra = {
        kind: 'hybrid',
        label: 'Híbrido (2 Formas / Temas Combinados)',
        items: [r1, r2]
      };
    }
  }

  // 3. SWN Estrutura Social Alienígena (5-6 Multipolar)
  if (/^multipolar$/i.test(txt)) {
    const pool = rows.filter(r => !/^multipolar$/i.test(String(r.r || '').trim()));
    if (pool.length) {
      const d = randInt(1, 6);
      const count = d <= 2 ? 2 : d <= 4 ? 3 : 4;
      const items = Array.from({ length: count }, () => rollFromPool(pool));
      res.extra = {
        kind: 'multipolar',
        label: `Multipolar (1d6=${d} → ${count} blocos de poder)`,
        items
      };
    }
  }

  // 4. SWN Missão de Polidade (Natureza Básica 7 ou 8: Role 1d6)
  if (/mudança de trabalho|impedir rivais/i.test(txt) && rows.some(r => /reconhecer/i.test(r.r || ''))) {
    const pool = rows.filter(r => r.f >= 1 && r.c <= 6);
    if (pool.length) {
      const sub = rollFromPool(pool);
      res.extra = {
        kind: 'sub1d6',
        label: 'Sub-rolagem 1d6 Automática',
        items: [sub]
      };
    }
  }

  return res;
}

function rollWithSpecials(rows, context = {}, diceStr = '') {
  const res = rollOnRows(rows, diceStr);
  return applySpecialRulesToRes(rows, res, context);
}

function formatResultPlain(res) {
  if (!res || !res.row) return '';
  let txt = stripMarkdownToPlain(res.row.r);
  if (res.row.s) txt += ` (${stripMarkdownToPlain(res.row.s)})`;
  if (res.extra && res.extra.items && res.extra.items.length) {
    const sub = res.extra.items.map(it => `[${it.roll}] ${stripMarkdownToPlain(it.row.r)}`).join(' + ');
    txt += ` → ${sub}`;
  }
  return txt;
}

// ============================================================================
// 4. TOAST, MULTI-CAMPAIGN JOURNAL, BACKUP & TRACKS/CLOCKS
// ============================================================================
function showRollToast(sys, title, rollText, bodyMarkdown, isMatch = false, outcomeBadge = '') {
  const toast = document.getElementById('rollToast');
  const bodyEl = document.getElementById('rollToastBody');
  toast.className = `roll-toast visible ${sys ? 'sys-' + sys : ''}`;
  state.lastToastPlain = `${rollText ? `[${rollText}] ` : ''}${title}: ${stripMarkdownToPlain(bodyMarkdown)}`;
  bodyEl.innerHTML = `
    <div class="toast-head">
      ${rollText ? `<span class="roll-num">${escapeHtml(rollText)}</span>` : ''}
      <strong>${escapeHtml(title)}</strong>
      ${outcomeBadge}
      ${isMatch ? '<span class="match-badge">Match!</span>' : ''}
    </div>
    <div>${renderMarkdown(bodyMarkdown)}</div>
  `;
}

function hideRollToast() {
  document.getElementById('rollToast').classList.remove('visible');
}

function copyLastToast() {
  copyTextSafe(state.lastToastPlain);
}

function logRoll(sys, title, body, pinned = false) {
  const camp = getActiveCampaign();
  const entry = {
    id: makeId('log'),
    ts: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    sys,
    title,
    body: stripMarkdownToPlain(body),
    pinned
  };
  camp.journal.unshift(entry);
  if (camp.journal.length > 400) {
    const unpinnedIdx = camp.journal.findLastIndex(e => !e.pinned);
    if (unpinnedIdx >= 0) camp.journal.splice(unpinnedIdx, 1);
  }
  saveCampaigns();
  if (state.sidebarMode === 'journal') renderSidebar();
}

function addNote() {
  const inp = document.getElementById('noteInput');
  const txt = inp.value.trim();
  if (!txt) return;
  logRoll('note', 'Nota', txt);
  inp.value = '';
}

function togglePinLog(id) {
  const camp = getActiveCampaign();
  const entry = camp.journal.find(e => e.id === id);
  if (!entry) return;
  entry.pinned = !entry.pinned;
  saveCampaigns();
  renderSidebar();
}

function startEditLog(id) {
  state.editingLogId = id;
  renderSidebar();
  const ta = document.getElementById('editLogArea_' + id);
  if (ta) { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }
}

function saveEditLog(id) {
  const ta = document.getElementById('editLogArea_' + id);
  if (!ta) return;
  const camp = getActiveCampaign();
  const entry = camp.journal.find(e => e.id === id);
  if (entry) {
    entry.body = ta.value.trim() || entry.body;
    saveCampaigns();
  }
  state.editingLogId = null;
  renderSidebar();
}

function cancelEditLog() {
  state.editingLogId = null;
  renderSidebar();
}

function deleteLog(id) {
  const camp = getActiveCampaign();
  camp.journal = camp.journal.filter(e => e.id !== id);
  saveCampaigns();
  renderSidebar();
}

function clearJournal() {
  const camp = getActiveCampaign();
  if (!camp.journal.length) return;
  const pinnedCount = camp.journal.filter(e => e.pinned).length;
  const msg = pinnedCount
    ? `Limpar entradas não fixadas de "${camp.name}"? (${pinnedCount} fixada(s) serão mantidas)`
    : `Limpar todo o diário de "${camp.name}"?`;
  if (!confirm(msg)) return;
  camp.journal = camp.journal.filter(e => e.pinned);
  saveCampaigns();
  renderSidebar();
}

function switchCampaign(id) {
  state.campaigns.activeId = id;
  state.editingLogId = null;
  saveCampaigns();
  renderSidebar();
}

function createCampaign() {
  const name = prompt('Nome da nova campanha:', `Campanha ${state.campaigns.list.length + 1}`);
  if (!name || !name.trim()) return;
  const id = makeId('camp');
  state.campaigns.list.push({ id, name: name.trim(), journal: [], tracks: [] });
  state.campaigns.activeId = id;
  saveCampaigns();
  renderSidebar();
}

function renameCampaign() {
  const camp = getActiveCampaign();
  const name = prompt('Renomear campanha:', camp.name);
  if (!name || !name.trim()) return;
  camp.name = name.trim();
  saveCampaigns();
  renderSidebar();
}

function journalToMarkdown() {
  const camp = getActiveCampaign();
  const lines = [`# ${camp.name} — Diário de Sessão Solo\n`];
  const pinned = camp.journal.filter(e => e.pinned).slice().reverse();
  const chronological = camp.journal.filter(e => !e.pinned).slice().reverse();
  const formatLine = (e) => {
    const tag = (SYS_META[e.sys]?.short || 'NOTA');
    const pin = e.pinned ? '📌 ' : '';
    return `- ${pin}**[${e.ts}] [${tag}] ${e.title}:** ${e.body}`;
  };
  if (pinned.length) {
    lines.push('## Fixados\n');
    pinned.forEach(e => lines.push(formatLine(e)));
    lines.push('');
  }
  lines.push('## Registro Cronológico\n');
  chronological.forEach(e => lines.push(formatLine(e)));
  return lines.join('\n');
}

function copyJournal() {
  copyTextSafe(journalToMarkdown()).then(ok => {
    showRollToast('', 'Diário de Sessão', ok ? 'OK' : '!', ok ? 'Copiado em Markdown (ordem cronológica).' : 'Não foi possível acessar a área de transferência.');
  });
}

function exportJournal() {
  const camp = getActiveCampaign();
  const blob = new Blob([journalToMarkdown()], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const slug = camp.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'sessao';
  a.download = `${slug}-${new Date().toISOString().slice(0, 10)}.md`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportBackupJson() {
  const payload = {
    version: 2,
    exportedAt: new Date().toISOString(),
    campaigns: state.campaigns,
    favs: state.favs
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `oraculo-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function triggerImportBackup() {
  const inp = document.getElementById('backupFileInput');
  if (inp) { inp.value = ''; inp.click(); }
}

function handleImportBackup(evt) {
  const file = evt.target.files && evt.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(String(reader.result || ''));
      if (data.campaigns && Array.isArray(data.campaigns.list) && data.campaigns.list.length) {
        state.campaigns = data.campaigns;
        saveCampaigns();
      }
      if (Array.isArray(data.favs)) {
        state.favs = data.favs;
        saveFavs();
      }
      renderSidebar();
      if (state.tab === 'favs') renderMain();
      showRollToast('swn', 'Backup Restaurado', 'JSON', 'Campanhas, diário, trilhas e favoritos restaurados.');
    } catch (e) {
      showRollToast('sf', 'Erro no Backup', '!', 'Arquivo JSON inválido.');
    }
  };
  reader.readAsText(file);
}

// Progress Tracks & Clocks
const TRACK_RANK_TICKS = {
  troublesome: { label: 'Problemático (+3 caixas)', ticks: 12 },
  dangerous:   { label: 'Perigoso (+2 caixas)',     ticks: 8 },
  formidable:  { label: 'Formidável (+1 caixa)',    ticks: 4 },
  extreme:     { label: 'Extremo (+2 traços)',      ticks: 2 },
  epic:        { label: 'Épico (+1 traço)',         ticks: 1 }
};

function addProgressItem() {
  const nameEl = document.getElementById('newTrackName');
  const typeEl = document.getElementById('newTrackType');
  const paramEl = document.getElementById('newTrackParam');
  const name = (nameEl?.value || '').trim();
  if (!name) return;
  const kind = typeEl?.value || 'track';
  const camp = getActiveCampaign();
  camp.tracks = camp.tracks || [];
  if (kind === 'track') {
    camp.tracks.unshift({
      id: makeId('trk'),
      kind: 'track',
      name,
      rank: paramEl?.value || 'dangerous',
      ticks: 0
    });
  } else {
    camp.tracks.unshift({
      id: makeId('clk'),
      kind: 'clock',
      name,
      segments: parseInt(paramEl?.value || '6', 10),
      filled: 0
    });
  }
  saveCampaigns();
  renderSidebar();
}

function onTrackTypeChange(kind) {
  const paramEl = document.getElementById('newTrackParam');
  if (!paramEl) return;
  if (kind === 'track') {
    paramEl.innerHTML = Object.entries(TRACK_RANK_TICKS).map(([k, v]) => `<option value="${k}" ${k === 'dangerous' ? 'selected' : ''}>${v.label}</option>`).join('');
  } else {
    paramEl.innerHTML = [4, 6, 8, 10, 12].map(n => `<option value="${n}" ${n === 6 ? 'selected' : ''}>Relógio ${n} segmentos</option>`).join('');
  }
}

function stepTrack(id, delta) {
  const camp = getActiveCampaign();
  const it = (camp.tracks || []).find(t => t.id === id);
  if (!it) return;
  if (it.kind === 'track') {
    const step = delta > 0 ? TRACK_RANK_TICKS[it.rank]?.ticks || 4 : -1;
    it.ticks = Math.max(0, Math.min(40, it.ticks + step));
  } else {
    it.filled = Math.max(0, Math.min(it.segments, it.filled + delta));
  }
  saveCampaigns();
  renderSidebar();
}

function setClockSegment(id, idx) {
  const camp = getActiveCampaign();
  const it = (camp.tracks || []).find(t => t.id === id);
  if (!it || it.kind !== 'clock') return;
  it.filled = it.filled === idx + 1 ? idx : idx + 1;
  saveCampaigns();
  renderSidebar();
}

function rollProgressTrack(id) {
  const camp = getActiveCampaign();
  const it = (camp.tracks || []).find(t => t.id === id);
  if (!it || it.kind !== 'track') return;
  const score = Math.floor(it.ticks / 4);
  const c1 = randInt(1, 10);
  const c2 = randInt(1, 10);
  const isMatch = c1 === c2;
  const beats = (score > c1 ? 1 : 0) + (score > c2 ? 1 : 0);
  const outcome = beats === 2 ? 'Sucesso Forte' : beats === 1 ? 'Sucesso Fraco' : 'Falha';
  const cls = beats === 2 ? 'outcome-strong' : beats === 1 ? 'outcome-weak' : 'outcome-miss';
  const badge = `<span class="outcome-badge ${cls}">${outcome}</span>`;
  const msg = `Progresso **${score}** vs Dados de Desafio **[${c1}, ${c2}]** → **${outcome}**${isMatch ? ' (Match!)' : ''}`;
  showRollToast('sf', `Rolagem de Progresso: ${it.name}`, `${score} vs ${c1},${c2}`, msg, isMatch, badge);
  logRoll('sf', `Progresso [${it.name}]`, `${score} vs [${c1}, ${c2}] → ${outcome}${isMatch ? ' (Match!)' : ''}`);
}

function deleteTrack(id) {
  const camp = getActiveCampaign();
  camp.tracks = (camp.tracks || []).filter(t => t.id !== id);
  saveCampaigns();
  renderSidebar();
}

function renderSidebar() {
  const container = document.getElementById('sidebarBody');
  if (!container) return;
  document.querySelectorAll('.sidebar-mode-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.mode === state.sidebarMode);
  });

  const camp = getActiveCampaign();
  const campBar = `
    <div class="journal-head">
      <select class="campaign-select" title="Campanha ativa" onchange="switchCampaign(this.value)">
        ${state.campaigns.list.map(c => `<option value="${escapeHtml(c.id)}" ${c.id === camp.id ? 'selected' : ''}>${escapeHtml(c.name)}</option>`).join('')}
      </select>
      <div class="journal-actions">
        <button class="icon-btn" title="Nova campanha" onclick="createCampaign()"><i class="fa-solid fa-folder-plus"></i></button>
        <button class="icon-btn" title="Renomear campanha" onclick="renameCampaign()"><i class="fa-solid fa-pen-to-square"></i></button>
        <button class="icon-btn" title="Exportar Backup (.json)" onclick="exportBackupJson()"><i class="fa-solid fa-file-export"></i></button>
        <button class="icon-btn" title="Importar Backup (.json)" onclick="triggerImportBackup()"><i class="fa-solid fa-file-import"></i></button>
      </div>
    </div>
  `;

  if (state.sidebarMode === 'tracks') {
    const tracks = camp.tracks || [];
    container.innerHTML = `
      ${campBar}
      <div class="tracks-panel">
        <div class="track-form">
          <input id="newTrackName" class="journal-search-input" type="text" placeholder="Nome da trilha ou relógio (ex: Voto, Fuga)..." onkeydown="if(event.key==='Enter') addProgressItem()" />
          <div class="track-form-row">
            <select id="newTrackType" class="gen-select" style="flex:1;" onchange="onTrackTypeChange(this.value)">
              <option value="track">Trilha Starforged (10 caixas)</option>
              <option value="clock">Relógio (4–12 segs)</option>
            </select>
            <select id="newTrackParam" class="gen-select" style="flex:1;">
              ${Object.entries(TRACK_RANK_TICKS).map(([k, v]) => `<option value="${k}" ${k === 'dangerous' ? 'selected' : ''}>${v.label}</option>`).join('')}
            </select>
            <button class="qbtn sys-sf sys" onclick="addProgressItem()"><i class="fa-solid fa-plus"></i></button>
          </div>
        </div>
        ${!tracks.length ? '<div style="color:var(--text-muted);font-size:0.8rem;text-align:center;padding:20px 8px;">Nenhuma trilha ou relógio nesta campanha.</div>' : tracks.map(t => {
          if (t.kind === 'track') {
            const score = Math.floor(t.ticks / 4);
            const boxes = Array.from({ length: 10 }, (_, bi) => {
              const fill = Math.max(0, Math.min(4, t.ticks - bi * 4));
              const sym = fill === 0 ? '' : fill === 1 ? '·' : fill === 2 ? '/' : fill === 3 ? 'X' : '※';
              return `<div class="track-box">${sym}</div>`;
            }).join('');
            return `
              <div class="track-card sys-sf">
                <div class="track-head">
                  <div>
                    <div class="track-name">${escapeHtml(t.name)}</div>
                    <div class="track-sub">${escapeHtml(TRACK_RANK_TICKS[t.rank]?.label || t.rank)} · Progresso: <strong>${score}/10</strong> (${t.ticks}/40)</div>
                  </div>
                  <button class="log-tool-btn del" title="Remover" onclick="deleteTrack('${t.id}')"><i class="fa-solid fa-xmark"></i></button>
                </div>
                <div class="track-boxes">${boxes}</div>
                <div class="track-actions">
                  <button class="qbtn sys-sf sys" onclick="stepTrack('${t.id}', 1)"><i class="fa-solid fa-plus"></i> Marcar</button>
                  <button class="qbtn" onclick="stepTrack('${t.id}', -1)">-1 Traço</button>
                  <button class="qbtn match-btn" onclick="rollProgressTrack('${t.id}')"><i class="fa-solid fa-dice"></i> Rolar (${score})</button>
                </div>
              </div>
            `;
          } else {
            const segs = Array.from({ length: t.segments }, (_, si) => `<div class="clock-seg ${si < t.filled ? 'filled' : ''}" onclick="setClockSegment('${t.id}', ${si})" title="Segmento ${si + 1}"></div>`).join('');
            return `
              <div class="track-card sys-cwn">
                <div class="track-head">
                  <div>
                    <div class="track-name">${escapeHtml(t.name)}</div>
                    <div class="track-sub">Relógio: <strong>${t.filled}/${t.segments}</strong></div>
                  </div>
                  <button class="log-tool-btn del" title="Remover" onclick="deleteTrack('${t.id}')"><i class="fa-solid fa-xmark"></i></button>
                </div>
                <div class="clock-segs">${segs}</div>
                <div class="track-actions">
                  <button class="qbtn sys-cwn sys" onclick="stepTrack('${t.id}', 1)">+1</button>
                  <button class="qbtn" onclick="stepTrack('${t.id}', -1)">-1</button>
                </div>
              </div>
            `;
          }
        }).join('')}
      </div>
    `;
    return;
  }

  // Journal Mode
  const fSys = state.journalFilterSys;
  const fQ = state.journalQuery.trim().toLowerCase();
  const filtered = camp.journal.filter(e => {
    if (fSys === 'pinned' && !e.pinned) return false;
    else if (fSys !== 'all' && fSys !== 'pinned' && e.sys !== fSys) return false;
    if (fQ && !`${e.title} ${e.body}`.toLowerCase().includes(fQ)) return false;
    return true;
  });
  const ordered = [...filtered].sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));

  const chips = [
    ['all', 'Todos'],
    ['pinned', '📌 Fixados'],
    ['sf', 'SF'],
    ['swn', 'SWN'],
    ['cwn', 'CWN'],
    ['wwn', 'WWN'],
    ['awn', 'AWN'],
    ['note', 'Notas']
  ];

  container.innerHTML = `
    ${campBar}
    <div class="journal-head" style="padding:6px 12px;">
      <span style="font-size:0.72rem;color:var(--text-muted);">${camp.journal.length} registros</span>
      <div class="journal-actions">
        <button class="icon-btn" title="Copiar Markdown" onclick="copyJournal()"><i class="fa-regular fa-copy"></i></button>
        <button class="icon-btn" title="Exportar .md (Cronológico)" onclick="exportJournal()"><i class="fa-solid fa-download"></i></button>
        <button class="icon-btn" title="Limpar diário (mantém fixados)" onclick="clearJournal()"><i class="fa-solid fa-trash"></i></button>
      </div>
    </div>
    <div class="journal-note-box">
      <input id="noteInput" type="text" placeholder="Adicionar nota narrativa... (Enter)" onkeydown="if(event.key==='Enter') addNote()" />
      <button class="qbtn" onclick="addNote()"><i class="fa-solid fa-plus"></i></button>
    </div>
    <div class="journal-filters">
      <div class="journal-filter-chips">
        ${chips.map(([k, lbl]) => `<button class="jf-chip ${fSys === k ? 'active' : ''}" onclick="state.journalFilterSys='${k}';renderSidebar()">${lbl}</button>`).join('')}
      </div>
      <input id="journalSearchInp" class="journal-search-input" type="text" placeholder="Filtrar diário..." value="${escapeHtml(state.journalQuery)}" oninput="state.journalQuery=this.value;renderJournalListOnly()" />
    </div>
    <div id="journalList" class="journal-list">${buildJournalListHtml(ordered)}</div>
  `;
}

function renderJournalListOnly() {
  const list = document.getElementById('journalList');
  if (!list) return;
  const camp = getActiveCampaign();
  const fSys = state.journalFilterSys;
  const fQ = state.journalQuery.trim().toLowerCase();
  const filtered = camp.journal.filter(e => {
    if (fSys === 'pinned' && !e.pinned) return false;
    else if (fSys !== 'all' && fSys !== 'pinned' && e.sys !== fSys) return false;
    if (fQ && !`${e.title} ${e.body}`.toLowerCase().includes(fQ)) return false;
    return true;
  });
  const ordered = [...filtered].sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));
  list.innerHTML = buildJournalListHtml(ordered);
}

function buildJournalListHtml(ordered) {
  if (!ordered.length) {
    return '<div style="color:var(--text-muted);font-size:0.8rem;text-align:center;padding:24px 10px;">Nenhuma entrada encontrada.<br>Role qualquer oráculo ou salve um gerador.</div>';
  }
  return ordered.map(e => {
    const isEditing = state.editingLogId === e.id;
    const sysCls = e.sys === 'note' ? 'note' : `sys-${e.sys}`;
    const tag = SYS_META[e.sys]?.short || 'NOTA';
    return `
      <div class="log-entry ${sysCls} ${e.pinned ? 'pinned' : ''}">
        <div class="log-meta">
          <span>${e.pinned ? '📌 ' : ''}<span class="log-tag">${tag}</span> · ${escapeHtml(e.ts)} · ${escapeHtml(e.title)}</span>
          <div class="log-tools">
            <button class="log-tool-btn pin ${e.pinned ? 'active' : ''}" onclick="togglePinLog('${e.id}')" title="${e.pinned ? 'Desafixar' : 'Fixar no topo'}"><i class="fa-solid fa-thumbtack"></i></button>
            <button class="log-tool-btn" onclick="startEditLog('${e.id}')" title="Editar"><i class="fa-solid fa-pen"></i></button>
            <button class="log-tool-btn del" onclick="deleteLog('${e.id}')" title="Remover"><i class="fa-solid fa-xmark"></i></button>
          </div>
        </div>
        ${isEditing ? `
          <textarea id="editLogArea_${e.id}" class="log-edit-area" onkeydown="if(event.key==='Enter' && (event.ctrlKey||event.metaKey)) saveEditLog('${e.id}')">${escapeHtml(e.body)}</textarea>
          <div style="display:flex;gap:6px;margin-top:5px;">
            <button class="qbtn sys-swn sys" onclick="saveEditLog('${e.id}')">Salvar</button>
            <button class="qbtn" onclick="cancelEditLog()">Cancelar</button>
          </div>
        ` : `<div class="log-body">${escapeHtml(e.body)}</div>`}
      </div>
    `;
  }).join('');
}

// ============================================================================
// 5. QUICK BAR ACTIONS, ROLADOR DE AÇÃO SF & DADOS
// ============================================================================
function askYesNo(label, threshold) {
  const r = randInt(1, 100);
  const yes = r >= threshold;
  const isMatch = isSfMatch(r, '1d100');
  const ans = isMatch ? (yes ? 'SIM EXTREMO!' : 'NÃO EXTREMO!') : (yes ? 'Sim' : 'Não');
  showRollToast('sf', `Oráculo (${label})`, `d100=${r}`, ans, isMatch);
  logRoll('sf', `Oráculo [${label}]`, `[d100: ${r}] → ${ans}${isMatch ? ' (Match!)' : ''}`);
}

function rollSfAction() {
  const modEl = document.getElementById('sfActionMod');
  const mod = parseInt(modEl?.value || '1', 10);
  const d6 = randInt(1, 6);
  const score = Math.min(10, d6 + mod);
  const c1 = randInt(1, 10);
  const c2 = randInt(1, 10);
  const isMatch = c1 === c2;
  const beats = (score > c1 ? 1 : 0) + (score > c2 ? 1 : 0);
  const outcome = beats === 2 ? 'Sucesso Forte' : beats === 1 ? 'Sucesso Fraco' : 'Falha';
  const cls = beats === 2 ? 'outcome-strong' : beats === 1 ? 'outcome-weak' : 'outcome-miss';
  const badge = `<span class="outcome-badge ${cls}">${outcome}</span>`;
  const msg = `Ação: **d6(${d6}) + ${mod} = ${score}** vs Desafio **[${c1}, ${c2}]** → **${outcome}**`;
  showRollToast('sf', 'Rolagem de Ação (SF)', `${score} vs ${c1},${c2}`, msg, isMatch, badge);
  logRoll('sf', 'Rolagem de Ação', `d6(${d6})+${mod}=${score} vs [${c1}, ${c2}] → ${outcome}${isMatch ? ' (Match!)' : ''}`);
}

function quickActionTheme() {
  const act = SF_ORACLE_BY_ID['Starforged/Oracles/Core/Action'];
  const thm = SF_ORACLE_BY_ID['Starforged/Oracles/Core/Theme'];
  if (!act || !thm) return;
  const r1 = rollOnRows(act.table, '1d100');
  const r2 = rollOnRows(thm.table, '1d100');
  const txt = `${r1.row.r} + ${r2.row.r}`;
  const isMatch = isSfMatch(r1.roll) || isSfMatch(r2.roll);
  showRollToast('sf', 'Ação + Tema', `${r1.roll} / ${r2.roll}`, txt, isMatch);
  logRoll('sf', 'Ação + Tema (SF)', `[${r1.roll}, ${r2.roll}] → ${txt}`);
}

function quickDescriptorFocus() {
  const d = SF_ORACLE_BY_ID['Starforged/Oracles/Core/Descriptor'];
  const f = SF_ORACLE_BY_ID['Starforged/Oracles/Core/Focus'];
  if (!d || !f) return;
  const r1 = rollOnRows(d.table, '1d100');
  const r2 = rollOnRows(f.table, '1d100');
  const txt = `${r1.row.r} + ${r2.row.r}`;
  const isMatch = isSfMatch(r1.roll) || isSfMatch(r2.roll);
  showRollToast('sf', 'Descritor + Foco', `${r1.roll} / ${r2.roll}`, txt, isMatch);
  logRoll('sf', 'Descritor + Foco (SF)', `[${r1.roll}, ${r2.roll}] → ${txt}`);
}

function quickWorldTags() {
  const tags = SWN_DATA.worldTags || [];
  if (tags.length < 2) return;
  const i1 = randInt(0, tags.length - 1);
  let i2 = randInt(0, tags.length - 1);
  if (i2 === i1) i2 = (i1 + 1) % tags.length;
  const t1 = tags[i1], t2 = tags[i2];
  const txt = `${t1.num}. ${t1.name} + ${t2.num}. ${t2.name}`;
  showRollToast('swn', 'World Tags (SWN)', '2×d100', txt);
  logRoll('swn', 'World Tags (SWN)', txt);
}

function parseDiceExpr(expr) {
  return String(expr).trim().toLowerCase().replace(/×/g, 'x').match(/^(\d*)d(\d+)(?:([+-]\d+)|x(\d+))?$/);
}

function rollDiceExpr(expr) {
  const m = parseDiceExpr(expr);
  if (!m) {
    showRollToast('', 'Dado inválido', '!', 'Use formato ex: 2d6+1, 1d100, 1d4x100');
    return false;
  }
  const count = Math.min(50, Math.max(1, parseInt(m[1] || '1', 10)));
  const sides = Math.min(1000, Math.max(2, parseInt(m[2], 10)));
  const addMod = m[3] ? parseInt(m[3], 10) : 0;
  const mult = m[4] ? parseInt(m[4], 10) : 1;
  const rolls = Array.from({ length: count }, () => randInt(1, sides));
  const sum = rolls.reduce((a, b) => a + b, 0);
  const total = (sum * mult) + addMod;
  let detail = `Dados: [${rolls.join(', ')}]`;
  if (mult !== 1) detail += ` × ${mult}`;
  if (addMod !== 0) detail += (addMod > 0 ? ` + ${addMod}` : ` ${addMod}`);
  if (count === 1 && addMod === 0 && mult === 1) detail = `Resultado direto (d${sides})`;
  showRollToast('', `Rolagem ${expr.trim()}`, String(total), detail);
  logRoll('note', `Dado ${expr.trim()}`, `Total: ${total} (${detail})`);
  return true;
}

// ============================================================================
// 6. PALETA DE COMANDOS INTERATIVA (Ctrl+K COM SETAS + SHIFT+ENTER)
// ============================================================================
let cmdQuery = '';
let cmdMatches = [];
let cmdSelectedIdx = 0;

function getCmdMatches(rawQuery) {
  const q = rawQuery.trim();
  let sysOnly = null;
  let text = q;
  const pm = q.match(/^(sf|swn|cwn|wwn|awn):(.*)$/i);
  if (pm) {
    sysOnly = pm[1].toLowerCase();
    text = pm[2].trim();
  }
  const needle = text.toLowerCase();
  const out = [];

  if (!sysOnly || sysOnly === 'sf') {
    SF_FLAT_BY_CAT.forEach((c, catIdx) => {
      c.oracles.forEach(o => {
        const hay = `${c.name} ${o.path} ${o.name}`.toLowerCase();
        if (!needle || hay.includes(needle)) {
          out.push({ sys: 'sf', id: o.id, catIdx, title: o.name, sub: `Starforged · ${c.name} · ${o.path}`, table: o.table });
        }
      });
    });
  }
  if (!sysOnly || sysOnly === 'swn') {
    SWN_ALL_TABLES.forEach(t => {
      const hay = `${t.cat} ${t.name}`.toLowerCase();
      if (!needle || hay.includes(needle)) {
        out.push({ sys: 'swn', id: t.id, title: t.name, sub: `SWN · ${t.cat}`, rows: t.rows });
      }
    });
  }
  ['cwn', 'wwn', 'awn'].forEach(pid => {
    if (!sysOnly || sysOnly === pid) {
      const pack = PACK_BY_ID[pid];
      if (!pack) return;
      (pack.tables || []).forEach(t => {
        const hay = `${t.cat} ${t.name} ${t.key}`.toLowerCase();
        if (!needle || hay.includes(needle)) {
          out.push({ sys: pid, id: t.id, title: t.name, sub: `${pack.shortName} · ${t.cat}`, rows: t.rows });
        }
      });
    }
  });

  return out.slice(0, 16);
}

function renderCmdPopover() {
  const pop = document.getElementById('cmdPopover');
  const clearBtn = document.getElementById('cmdClearBtn');
  clearBtn.classList.toggle('visible', cmdQuery.length > 0);

  const isDice = !!parseDiceExpr(cmdQuery);
  cmdMatches = isDice ? [] : getCmdMatches(cmdQuery);
  if (cmdSelectedIdx >= cmdMatches.length) cmdSelectedIdx = 0;

  let html = `
    <div class="cmd-hint-bar">
      <span>Prefixos: <code>sf:</code> <code>swn:</code> <code>cwn:</code> <code>wwn:</code> <code>awn:</code> · Dado: <code>2d6+1</code></span>
      <span><code>↑↓</code> navegar · <code>Enter</code> rolar · <code>Shift+Enter</code> abrir</span>
    </div>
  `;

  if (isDice) {
    html += `
      <div class="cmd-item selected sys-swn" style="cursor:pointer" onclick="rollDiceExpr('${escapeHtml(cmdQuery)}');closeCmdPopover()">
        <div class="cmd-item-info">
          <div class="cmd-item-title"><i class="fa-solid fa-dice"></i> Rolar ${escapeHtml(cmdQuery.trim())}</div>
          <div class="cmd-item-sub">Pressione Enter ou clique para rolar imediatamente</div>
        </div>
        <button class="roll-btn">Rolar</button>
      </div>
    `;
  } else if (!cmdMatches.length) {
    html += `<div style="padding:14px;text-align:center;color:var(--text-muted);font-size:0.8rem;">Nenhum oráculo encontrado para "${escapeHtml(cmdQuery)}".</div>`;
  } else {
    html += cmdMatches.map((m, idx) => `
      <div class="cmd-item ${idx === cmdSelectedIdx ? 'selected' : ''} sys-${m.sys}">
        <div class="cmd-item-info">
          <div class="cmd-item-title">
            <span class="sys-pill">${SYS_META[m.sys].short}</span>
            <span>${escapeHtml(m.title)}</span>
          </div>
          <div class="cmd-item-sub">${escapeHtml(m.sub)}</div>
        </div>
        <div class="cmd-item-actions">
          <button class="qbtn sys" onclick="rollCmdMatch(${idx})"><i class="fa-solid fa-dice"></i> Rolar</button>
          <button class="qbtn" onclick="openCmdMatch(${idx})"><i class="fa-solid fa-arrow-up-right-from-square"></i> Abrir</button>
        </div>
      </div>
    `).join('');
  }
  pop.innerHTML = html;
  pop.classList.add('open');
  const selEl = pop.querySelector('.cmd-item.selected');
  if (selEl) selEl.scrollIntoView({ block: 'nearest' });
}

function onCmdInput(val) {
  cmdQuery = val;
  cmdSelectedIdx = 0;
  renderCmdPopover();
}

function onCmdFocus() {
  renderCmdPopover();
}

function closeCmdPopover() {
  document.getElementById('cmdPopover').classList.remove('open');
}

function clearCmdBar() {
  const inp = document.getElementById('cmdBarInput');
  inp.value = '';
  cmdQuery = '';
  cmdSelectedIdx = 0;
  renderCmdPopover();
  inp.focus();
}

function onCmdKeyDown(e) {
  if (e.key === 'Escape') {
    closeCmdPopover();
    e.target.blur();
    return;
  }
  if (e.key === 'ArrowDown') {
    if (cmdMatches.length) {
      e.preventDefault();
      cmdSelectedIdx = (cmdSelectedIdx + 1) % cmdMatches.length;
      renderCmdPopover();
    }
    return;
  }
  if (e.key === 'ArrowUp') {
    if (cmdMatches.length) {
      e.preventDefault();
      cmdSelectedIdx = (cmdSelectedIdx - 1 + cmdMatches.length) % cmdMatches.length;
      renderCmdPopover();
    }
    return;
  }
  if (e.key === 'Enter') {
    e.preventDefault();
    if (parseDiceExpr(cmdQuery)) {
      rollDiceExpr(cmdQuery);
      closeCmdPopover();
      return;
    }
    if (cmdMatches.length) {
      if (e.shiftKey) openCmdMatch(cmdSelectedIdx);
      else rollCmdMatch(cmdSelectedIdx);
    }
  }
}

function rollCmdMatch(idx) {
  const m = cmdMatches[idx];
  if (!m) return;
  if (m.sys === 'sf') rollSfOracle(m.id, m.title, m.table);
  else if (m.sys === 'swn') rollSwnTable(m.id, m.title);
  else rollPackTable(m.sys, m.id, m.title);
}

function openCmdMatch(idx) {
  const m = cmdMatches[idx];
  if (!m) return;
  closeCmdPopover();
  if (m.sys === 'sf') {
    openSfOracleById(m.id);
  } else if (m.sys === 'swn') {
    state.tab = 'swn';
    state.swnSection = 'tbl-all';
    state.swnTableCat = 'Todas';
    state.swnAllFilter = m.title;
    syncNavTabs();
    renderMain();
    scrollToOracleCard(m.id);
  } else {
    state.tab = m.sys;
    state.packUI[m.sys].section = 'tbl-all';
    state.packUI[m.sys].cat = 'Todas';
    state.packUI[m.sys].filter = m.title;
    syncNavTabs();
    renderMain();
    scrollToOracleCard(m.id);
  }
}

document.addEventListener('click', (e) => {
  const wrap = document.getElementById('cmdBarWrap');
  if (wrap && !wrap.contains(e.target)) closeCmdPopover();
});

window.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    const inp = document.getElementById('cmdBarInput');
    if (inp) {
      inp.focus();
      inp.select();
      renderCmdPopover();
    }
  }
});

// ============================================================================
// 7. NAVEGAÇÃO & RENDERIZAÇÃO DE CARDS DE ORÁCULO
// ============================================================================
function syncNavTabs() {
  document.querySelectorAll('.nav-tab').forEach(btn => {
    btn.classList.remove('active-sys', 'active-all', 'active-fav');
    if (btn.dataset.tab === state.tab) {
      if (SYS_META[state.tab]) btn.classList.add('active-sys');
      else if (state.tab === 'favs') btn.classList.add('active-fav');
      else btn.classList.add('active-all');
    }
  });
}

function switchTab(tab) {
  state.tab = tab;
  syncNavTabs();
  renderMain();
}

function openSfOracleById(oracleOrCatId) {
  const target = SF_PATH_TO_TARGET[oracleOrCatId];
  if (!target) return;
  state.tab = 'sf';
  state.sfMode = 'cat';
  state.sfCatIdx = target.catIdx;
  state.sfFilter = '';
  syncNavTabs();
  renderMain();
  if (target.oracleId) scrollToOracleCard(target.oracleId);
}

function scrollToOracleCard(rawId) {
  const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, '_');
  setTimeout(() => {
    const el = document.getElementById('card_' + safeId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.classList.add('highlight-pulse');
      setTimeout(() => el.classList.remove('highlight-pulse'), 1800);
    }
  }, 40);
}

function getEffectiveRows(sys, rawRows) {
  if (sys === 'wwn' && state.wwnMundaneOnly) {
    const filtered = (rawRows || []).filter(r => !r.magic);
    return filtered.length ? filtered : rawRows;
  }
  return rawRows || [];
}

function renderExtraResultHtml(resObj, rerollExtraFn) {
  if (!resObj || !resObj.extra) return '';
  const ex = resObj.extra;
  const itemsHtml = ex.items.map(it =>
    `<div><span class="res-roll">[${escapeHtml(it.roll)}]</span><strong>${renderMarkdown(it.row.r)}</strong>${it.row.d ? ` — <span style="color:var(--text-soft)">${renderMarkdown(it.row.d)}</span>` : ''}</div>`
  ).join('');
  return `
    <div class="res-extra-box">
      <div class="res-extra-head">
        <span><i class="fa-solid fa-wand-magic-sparkles"></i> ${escapeHtml(ex.label)}</span>
        ${rerollExtraFn ? `<button class="reroll-mini" title="Re-rolar sub-itens" onclick="${rerollExtraFn}"><i class="fa-solid fa-rotate"></i></button>` : ''}
      </div>
      ${itemsHtml}
    </div>
  `;
}

function renderOracleCard(sys, rawId, title, subtitle, table, resObj, rollFn, toggleFn, favId, descText = '', rerollExtraFn = '') {
  const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, '_');
  const openKey = 'open_' + safeId;
  const isOpen = !!state[openKey];
  const starred = isFav(favId);
  const shownRows = getEffectiveRows(sys, table);

  return `
    <div class="oracle-card sys-${sys}" id="card_${safeId}">
      <div class="card-head">
        <div>
          <div class="card-title">${escapeHtml(title)}</div>
          ${subtitle ? `<div class="card-sub">${escapeHtml(subtitle)}</div>` : ''}
        </div>
        <div class="card-head-actions">
          <button class="star-btn ${starred ? 'starred' : ''}" data-fav-id="${escapeHtml(favId)}" title="${starred ? 'Remover dos Favoritos' : 'Fixar nos Favoritos'}" onclick="toggleFav('${favId.replace(/'/g, "\\'")}')">
            <i class="${starred ? 'fa-solid' : 'fa-regular'} fa-star"></i>
          </button>
          <button class="roll-btn" onclick="${rollFn}">
            <i class="fa-solid fa-dice"></i> Rolar
          </button>
        </div>
      </div>
      ${descText ? `<div class="card-desc">${renderMarkdown(descText)}</div>` : ''}
      <div class="card-result" id="res_${safeId}">
        ${resObj
          ? `<span class="res-roll">[${escapeHtml(resObj.roll)}]</span>${resObj.isMatch ? '<span class="match-badge" style="margin-right:6px">Match!</span>' : ''}<strong>${renderMarkdown(resObj.row.r)}</strong>${resObj.row.s ? `<span class="res-detail">${renderMarkdown(resObj.row.s)}</span>` : ''}${resObj.row.d ? `<span class="res-detail">${renderMarkdown(resObj.row.d)}</span>` : ''}${renderExtraResultHtml(resObj, rerollExtraFn)}`
          : `<span style="color:var(--text-muted)">Clique em Rolar ou escolha na tabela...</span>`}
      </div>
      <button class="table-toggle" onclick="${toggleFn}">
        <i class="fa-solid fa-chevron-${isOpen ? 'up' : 'down'}"></i> ${isOpen ? 'Ocultar' : 'Ver'} tabela (${shownRows.length} linhas)
      </button>
      ${isOpen ? `
        <div class="oracle-table-wrap">
          <table class="oracle-table">
            ${shownRows.map((row) => {
              const origIdx = table.indexOf(row);
              const hi = resObj && resObj.row === row ? 'highlighted' : '';
              const rng = row.f === row.c ? `${row.f}` : `${row.f}-${row.c}`;
              return `<tr class="${hi}" onclick="selectManualRow('${sys}', '${rawId.replace(/'/g, "\\'")}', ${origIdx})">
                <td class="col-range">${rng}</td>
                <td>${renderMarkdown(row.r)}${row.s ? `<div style="color:var(--cwn);font-size:0.71rem">${renderMarkdown(row.s)}</div>` : ''}${row.d ? `<div style="color:var(--text-muted);font-size:0.71rem">${renderMarkdown(row.d)}</div>` : ''}</td>
              </tr>`;
            }).join('')}
          </table>
        </div>
      ` : ''}
    </div>
  `;
}

function rollSfOracle(oracleId, title, table) {
  const o = SF_ORACLE_BY_ID[oracleId];
  const rows = table || (o ? o.table : []);
  const dice = o?.dice || '1d100';
  const res = rollWithSpecials(rows, {}, dice);
  res.isMatch = isSfMatch(res.roll, dice);
  state.sfResults[oracleId] = res;
  const body = formatResultPlain(res);
  showRollToast('sf', title || (o ? o.name : 'Starforged'), `#${res.roll}`, body, res.isMatch);
  logRoll('sf', title || (o ? o.name : 'Starforged'), `[${res.roll}]${res.isMatch ? ' [MATCH!]' : ''} ${body}`);
  refreshActiveViewAfterRoll();
}

function rerollSfExtra(oracleId) {
  const o = SF_ORACLE_BY_ID[oracleId];
  if (!o) return;
  const prev = state.sfResults[oracleId];
  if (!prev) return;
  const pool = o.table.filter(r => !/role duas vezes|roll twice/i.test(r.r || ''));
  if (pool.length < 2) return;
  const r1 = rollFromPool(pool);
  let r2 = rollFromPool(pool);
  let tries = 0;
  while (r2.row === r1.row && tries++ < 8) r2 = rollFromPool(pool);
  prev.extra = { kind: 'double', label: 'Rolagem Dupla Automática (2×)', items: [r1, r2] };
  const body = formatResultPlain(prev);
  showRollToast('sf', `${o.name} (2×)`, `#${prev.roll}`, body, prev.isMatch);
  logRoll('sf', `${o.name} (2×)`, `[${prev.roll}] ${body}`);
  refreshActiveViewAfterRoll();
}

function rollSwnTable(tableId, titleOverride) {
  const tbl = SWN_TABLE_BY_ID[tableId];
  if (!tbl) return;
  const res = rollWithSpecials(tbl.rows, {}, tbl.dice);
  state.swnResults[tableId] = res;
  const title = titleOverride || tbl.name;
  const body = formatResultPlain(res) + (res.row.d ? ` — ${res.row.d}` : '');
  showRollToast('swn', title, `#${res.roll}`, body);
  logRoll('swn', title, `[${res.roll}] ${body}`);
  refreshActiveViewAfterRoll();
}

function rerollSwnExtra(tableId) {
  const tbl = SWN_TABLE_BY_ID[tableId];
  const prev = state.swnResults[tableId];
  if (!tbl || !prev) return rollSwnTable(tableId);
  applySpecialRulesToRes(tbl.rows, prev, {});
  const body = formatResultPlain(prev) + (prev.row.d ? ` — ${prev.row.d}` : '');
  showRollToast('swn', `${tbl.name} (Sub-rolagem)`, `#${prev.roll}`, body);
  logRoll('swn', `${tbl.name} (Sub-rolagem)`, `[${prev.roll}] ${body}`);
  refreshActiveViewAfterRoll();
}

function rollPackTable(sys, tableId, titleOverride) {
  const tbl = PACK_TABLE_BY_ID[tableId];
  if (!tbl) return;
  const rows = getEffectiveRows(sys, tbl.rows);
  const res = rollWithSpecials(rows, {}, tbl.dice);
  state.packResults[tableId] = res;
  const title = titleOverride || tbl.name;
  const body = formatResultPlain(res) + (res.row.d ? ` — ${res.row.d}` : '');
  showRollToast(sys, title, `#${res.roll}`, body);
  logRoll(sys, title, `[${res.roll}] ${body}`);
  refreshActiveViewAfterRoll();
}

function rerollPackExtra(sys, tableId) {
  const tbl = PACK_TABLE_BY_ID[tableId];
  const prev = state.packResults[tableId];
  if (!tbl || !prev) return rollPackTable(sys, tableId);
  const rows = getEffectiveRows(sys, tbl.rows);
  applySpecialRulesToRes(rows, prev, {});
  const body = formatResultPlain(prev) + (prev.row.d ? ` — ${prev.row.d}` : '');
  showRollToast(sys, `${tbl.name} (Sub-rolagem)`, `#${prev.roll}`, body);
  logRoll(sys, `${tbl.name} (Sub-rolagem)`, `[${prev.roll}] ${body}`);
  refreshActiveViewAfterRoll();
}

function selectManualRow(sys, rawId, rIdx) {
  if (sys === 'sf') {
    const o = SF_ORACLE_BY_ID[rawId];
    if (!o || !o.table[rIdx]) return;
    const row = o.table[rIdx];
    const rng = row.f === row.c ? `${row.f}` : `${row.f}-${row.c}`;
    const obj = applySpecialRulesToRes(o.table, { roll: rng, row }, {});
    state.sfResults[rawId] = obj;
    const body = formatResultPlain(obj);
    showRollToast('sf', o.name, `Manual ${rng}`, body);
    logRoll('sf', o.name, `[Manual ${rng}] ${body}`);
  } else if (sys === 'swn') {
    const tbl = SWN_TABLE_BY_ID[rawId];
    if (!tbl || !tbl.rows[rIdx]) return;
    const row = tbl.rows[rIdx];
    const rng = row.f === row.c ? `${row.f}` : `${row.f}-${row.c}`;
    const obj = applySpecialRulesToRes(tbl.rows, { roll: rng, row }, {});
    state.swnResults[rawId] = obj;
    const body = formatResultPlain(obj) + (row.d ? ` — ${row.d}` : '');
    showRollToast('swn', tbl.name, `Manual ${rng}`, body);
    logRoll('swn', tbl.name, `[Manual ${rng}] ${body}`);
  } else {
    const tbl = PACK_TABLE_BY_ID[rawId];
    if (!tbl || !tbl.rows[rIdx]) return;
    const row = tbl.rows[rIdx];
    const rng = row.f === row.c ? `${row.f}` : `${row.f}-${row.c}`;
    const rows = getEffectiveRows(sys, tbl.rows);
    const obj = applySpecialRulesToRes(rows, { roll: rng, row }, {});
    state.packResults[rawId] = obj;
    const body = formatResultPlain(obj) + (row.d ? ` — ${row.d}` : '');
    showRollToast(sys, tbl.name, `Manual ${rng}`, body);
    logRoll(sys, tbl.name, `[Manual ${rng}] ${body}`);
  }
  refreshActiveViewAfterRoll();
}

function toggleCardTable(rawId) {
  const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, '_');
  state['open_' + safeId] = !state['open_' + safeId];
  refreshActiveViewAfterRoll();
}

function refreshActiveViewAfterRoll() {
  if (state.tab === 'sf' && state.sfMode === 'cat') updateStarforgedGrid();
  else if (state.tab === 'swn' && state.swnSection === 'tbl-all') updateSwnAllTablesGrid();
  else if (PACK_BY_ID[state.tab] && state.packUI[state.tab].section === 'tbl-all') updatePackAllTablesGrid(state.tab);
  else if (state.tab === 'search') updateGlobalSearchGrid();
  else renderMain();
}

// ============================================================================
// 8. BUSCA GLOBAL & FAVORITOS (5 SISTEMAS)
// ============================================================================
function totalAllOraclesCount() {
  const sfCnt = SF_FLAT_BY_CAT.reduce((a, c) => a + c.oracles.length, 0);
  const packCnt = PACKS_LIST.reduce((a, p) => a + p.tables.length, 0);
  return sfCnt + SWN_ALL_TABLES.length + packCnt;
}

function renderGlobalSearchShell() {
  const filters = [
    ['all', 'Todos os Sistemas', 'active-all'],
    ['sf', 'Starforged', 'sys-sf active-sys'],
    ['swn', 'SWN', 'sys-swn active-sys'],
    ['cwn', 'CWN (Cyberpunk)', 'sys-cwn active-sys'],
    ['wwn', 'WWN (NT0–NT3)', 'sys-wwn active-sys'],
    ['awn', 'AWN (Pós-Apoc)', 'sys-awn active-sys']
  ];
  return `
    <div style="max-width:1250px;">
      <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:10px;">
        <input id="globalSearchInput" class="search-box" style="flex:1;min-width:260px;margin:0;" type="text"
               placeholder="Buscar em todos os ${totalAllOraclesCount()} oráculos (SF + SWN + CWN + WWN + AWN)... ex: megacorp, gang, court, planeta, veneno"
               value="${escapeHtml(state.globalQuery)}"
               oninput="state.globalQuery=this.value;updateGlobalSearchGrid()" />
      </div>
      <div class="chip-bar" id="globalSysChips">
        ${filters.map(([k, lbl, activeCls]) => `
          <button class="chip-btn ${state.globalSysFilter === k ? activeCls : ''}" data-sys="${k}" onclick="state.globalSysFilter='${k}';updateGlobalSearchGrid()">${lbl}</button>
        `).join('')}
      </div>
      <div id="globalSearchResults"></div>
    </div>
  `;
}

function updateGlobalSearchGrid() {
  document.querySelectorAll('#globalSysChips .chip-btn').forEach(btn => {
    const k = btn.dataset.sys;
    btn.classList.remove('active-all', 'active-sys', 'sys-sf', 'sys-swn', 'sys-cwn', 'sys-wwn', 'sys-awn');
    if (state.globalSysFilter === k) {
      if (k === 'all') btn.classList.add('active-all');
      else btn.classList.add(`sys-${k}`, 'active-sys');
    }
  });

  const el = document.getElementById('globalSearchResults');
  if (!el) return;

  const q = state.globalQuery.trim().toLowerCase();
  const f = state.globalSysFilter;
  const counts = { sf: 0, swn: 0, cwn: 0, wwn: 0, awn: 0 };
  const cards = [];

  if (f === 'all' || f === 'sf') {
    const matches = [];
    SF_FLAT_BY_CAT.forEach(c => {
      c.oracles.forEach(o => {
        if (!q || (c.name + ' ' + o.path + ' ' + (o.desc || '')).toLowerCase().includes(q)) {
          matches.push({ cat: c.name, o });
        }
      });
    });
    counts.sf = matches.length;
    matches.slice(0, 24).forEach(m => cards.push(renderOracleCard(
      'sf', m.o.id, m.o.name, `Starforged · ${m.cat}`, m.o.table, state.sfResults[m.o.id],
      `rollSfOracle('${m.o.id.replace(/'/g, "\\'")}')`, `toggleCardTable('${m.o.id.replace(/'/g, "\\'")}')`,
      `sf:${m.o.id}`, m.o.desc || '', `rerollSfExtra('${m.o.id.replace(/'/g, "\\'")}')`
    )));
  }

  if (f === 'all' || f === 'swn') {
    const matches = SWN_ALL_TABLES.filter(t => !q || (t.name + ' ' + t.cat).toLowerCase().includes(q));
    counts.swn = matches.length;
    matches.slice(0, 24).forEach(t => cards.push(renderOracleCard(
      'swn', t.id, t.name, `SWN · ${t.cat}`, t.rows, state.swnResults[t.id],
      `rollSwnTable('${t.id.replace(/'/g, "\\'")}')`, `toggleCardTable('${t.id.replace(/'/g, "\\'")}')`,
      `swn:${t.id}`, '', `rerollSwnExtra('${t.id.replace(/'/g, "\\'")}')`
    )));
  }

  ['cwn', 'wwn', 'awn'].forEach(pid => {
    if (f === 'all' || f === pid) {
      const pack = PACK_BY_ID[pid];
      if (!pack) return;
      const matches = (pack.tables || []).filter(t => !q || (t.name + ' ' + t.cat + ' ' + t.key).toLowerCase().includes(q));
      counts[pid] = matches.length;
      matches.slice(0, 24).forEach(t => cards.push(renderOracleCard(
        pid, t.id, t.name, `${pack.shortName} · ${t.cat}`, t.rows, state.packResults[t.id],
        `rollPackTable('${pid}', '${t.id}')`, `toggleCardTable('${t.id}')`,
        `${pid}:${t.id}`, t.desc || '', `rerollPackExtra('${pid}', '${t.id}')`
      )));
    }
  });

  const summary = Object.entries(counts)
    .filter(([k]) => f === 'all' || f === k)
    .map(([k, v]) => `<strong style="color:var(--${k})">${SYS_META[k].short}: ${v}</strong>`)
    .join(' · ');

  el.innerHTML = `
    <p style="font-size:0.8rem;color:var(--text-muted);margin-bottom:14px;">
      Encontrados: ${summary} ${!q ? '(mostrando até 24 de cada sistema)' : ''}
    </p>
    <div class="cards-grid">${cards.join('')}</div>
  `;
}

function addStarterFavs() {
  const starters = [
    'sf:Starforged/Oracles/Core/Action',
    'sf:Starforged/Oracles/Core/Theme',
    'sf:Starforged/Oracles/Core/Descriptor',
    'sf:Starforged/Oracles/Core/Focus',
    'swn:swn_Fauna___Bestas_Rolagem_de_Rea__o__2d6_',
    'swn:swn_Aventuras___Conflitos_A_Reviravolta__1d20_',
    'cwn:cwn_mission_mission_types',
    'wwn:wwn_tags_community',
    'awn:awn_mutated_body_part'
  ];
  starters.forEach(id => {
    if (!state.favs.includes(id)) state.favs.push(id);
  });
  saveFavs();
  renderMain();
}

function renderFavorites() {
  const cards = [];
  state.favs.forEach(fid => {
    if (fid.startsWith('sf:')) {
      const oid = fid.slice(3);
      const o = SF_ORACLE_BY_ID[oid];
      if (o) {
        const cat = SF_FLAT_BY_CAT[SF_ORACLE_TO_CAT[oid]];
        cards.push(renderOracleCard(
          'sf', o.id, o.name, `Starforged · ${cat ? cat.name : ''}`, o.table, state.sfResults[o.id],
          `rollSfOracle('${o.id.replace(/'/g, "\\'")}')`, `toggleCardTable('${o.id.replace(/'/g, "\\'")}')`,
          fid, o.desc || '', `rerollSfExtra('${o.id.replace(/'/g, "\\'")}')`
        ));
      }
    } else if (fid.startsWith('swn:')) {
      const tid = fid.slice(4);
      const t = SWN_TABLE_BY_ID[tid];
      if (t) {
        cards.push(renderOracleCard(
          'swn', t.id, t.name, `SWN · ${t.cat}`, t.rows, state.swnResults[t.id],
          `rollSwnTable('${t.id.replace(/'/g, "\\'")}')`, `toggleCardTable('${t.id.replace(/'/g, "\\'")}')`,
          fid, '', `rerollSwnExtra('${t.id.replace(/'/g, "\\'")}')`
        ));
      }
    } else if (fid.includes(':')) {
      const [pid, tid] = fid.split(':');
      const t = PACK_TABLE_BY_ID[tid];
      const pack = PACK_BY_ID[pid];
      if (t && pack) {
        cards.push(renderOracleCard(
          pid, t.id, t.name, `${pack.shortName} · ${t.cat}`, t.rows, state.packResults[t.id],
          `rollPackTable('${pid}', '${t.id}')`, `toggleCardTable('${t.id}')`,
          fid, t.desc || '', `rerollPackExtra('${pid}', '${t.id}')`
        ));
      }
    }
  });

  if (!cards.length) {
    return `
      <div class="gen-panel sys-fav" style="max-width:720px;">
        <div class="gen-header">
          <div class="gen-title" style="color:var(--fav)"><i class="fa-solid fa-star"></i> Oráculos Favoritos</div>
        </div>
        <p style="color:var(--text-soft);font-size:0.86rem;line-height:1.5;margin-bottom:14px;">
          Clique no ícone <strong>☆</strong> em qualquer tabela de Starforged, SWN, CWN, WWN ou AWN para fixá-la aqui e montar seu painel pessoal.
        </p>
        <button class="qbtn match-btn" onclick="addStarterFavs()"><i class="fa-solid fa-wand-magic-sparkles"></i> Fixar Pacote Inicial (SF + SWN + CWN + WWN + AWN)</button>
      </div>
    `;
  }

  return `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
      <h2 style="font-family:'Orbitron',sans-serif;font-size:1.03rem;color:var(--fav)"><i class="fa-solid fa-star"></i> Oráculos Favoritos (${cards.length})</h2>
    </div>
    <div class="cards-grid">${cards.join('')}</div>
  `;
}

// ============================================================================
// 9. RENDERIZADOR PRINCIPAL
// ============================================================================
function renderMain() {
  const pane = document.getElementById('mainPane');
  if (!pane) return;

  if (state.tab === 'sf') {
    pane.innerHTML = renderStarforgedShell();
    updateStarforgedGrid();
  } else if (state.tab === 'swn') {
    pane.innerHTML = renderSwnShell();
    if (state.swnSection === 'tbl-all') updateSwnAllTablesGrid();
  } else if (PACK_BY_ID[state.tab]) {
    pane.innerHTML = renderPackShell(state.tab);
    if (state.packUI[state.tab].section === 'tbl-all') updatePackAllTablesGrid(state.tab);
  } else if (state.tab === 'search') {
    pane.innerHTML = renderGlobalSearchShell();
    updateGlobalSearchGrid();
    const inp = document.getElementById('globalSearchInput');
    if (inp) inp.focus();
  } else {
    pane.innerHTML = renderFavorites();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  updateFavBadge();
  syncNavTabs();
  renderMain();
  renderSidebar();
});

