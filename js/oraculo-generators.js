/* ============================================================================
   ORÁCULO SOLO UNIFICADO — GERADORES COMPOSTOS & VISUALIZADORES DE SISTEMA
   Cobre: Starforged (11), SWN (10), CWN (6), WWN (5), AWN (2)
   ============================================================================ */

function genBox(label, res, rerollJs, subOverride = null) {
  if (!res) return '';
  const valHtml = renderMarkdown(res.row.r);
  const subParts = [];
  if (res.row.s) subParts.push(renderMarkdown(res.row.s));
  if (res.row.d) subParts.push(renderMarkdown(res.row.d));
  if (subOverride) subParts.push(escapeHtml(subOverride));
  if (res.extra && res.extra.items) {
    subParts.push(`<strong style="color:var(--sys-color)">${escapeHtml(res.extra.label)}:</strong> ` +
      res.extra.items.map(it => `[${it.roll}] ${renderMarkdown(it.row.r)}`).join(' + '));
  }
  return `
    <div class="gen-box">
      <div class="gen-box-head">
        <span class="gen-box-label">${escapeHtml(label)} (${escapeHtml(res.roll)})</span>
        ${rerollJs ? `<button class="reroll-mini" title="Re-rolar este campo" onclick="${rerollJs}"><i class="fa-solid fa-rotate"></i></button>` : ''}
      </div>
      <div class="gen-box-val">${valHtml}</div>
      ${subParts.length ? `<div class="gen-box-sub">${subParts.join('<br>')}</div>` : ''}
    </div>
  `;
}

function saveGenBtns(sys, fnCall) {
  return `
    <button class="qbtn sys" onclick="${fnCall}(false)"><i class="fa-solid fa-bookmark"></i> Salvar no Diário</button>
    <button class="qbtn match-btn" onclick="${fnCall}(true)"><i class="fa-solid fa-thumbtack"></i> Fixar</button>
  `;
}

// ============================================================================
// 1. STARFORGED — 11 GERADORES COMPOSTOS + VERDADES DO CENÁRIO
// ============================================================================
const SF_GENS_META = [
  { id: 'gen-planet',   label: 'Planeta (SF)',            icon: 'fa-earth-americas' },
  { id: 'gen-creature', label: 'Criatura / Fauna (SF)',   icon: 'fa-paw' },
  { id: 'gen-npc',      label: 'Personagem / PNJ (SF)',   icon: 'fa-user-astronaut' },
  { id: 'gen-settlement', label: 'Assentamento (SF)',     icon: 'fa-city' },
  { id: 'gen-derelict', label: 'Destroço (SF)',           icon: 'fa-meteor' },
  { id: 'gen-vault',    label: 'Cofre Precursor (SF)',    icon: 'fa-monument' },
  { id: 'gen-starship', label: 'Nave Estelar (SF)',       icon: 'fa-rocket' },
  { id: 'gen-faction',  label: 'Facção (SF)',             icon: 'fa-flag' },
  { id: 'gen-sector',   label: 'Setor / Espaço (SF)',     icon: 'fa-star-of-life' },
  { id: 'gen-loctheme', label: 'Tema de Local (SF)',      icon: 'fa-map-location-dot' },
  { id: 'gen-campaign', label: 'Início & Verdades (SF)',  icon: 'fa-book-open' }
];

function sfRollId(oracleId) {
  const o = SF_ORACLE_BY_ID[oracleId];
  return o ? rollWithSpecials(o.table, {}, o.dice || '1d100') : { roll: 0, row: { r: '—' } };
}

function extractTargetIdFromRow(res) {
  const m = String(res?.row?.r || '').match(/\((Starforged\/Oracles\/[^)]+)\)/);
  return m ? m[1] : null;
}

function regionLabel(reg) {
  return reg === 'Terminus' ? 'Término' : reg === 'Outlands' ? 'Terras Externas' : 'Vastidão';
}

function regionSelectHtml(onChangeExpr) {
  return `
    <select class="gen-select" onchange="state.sfRegion=this.value;${onChangeExpr}">
      <option value="Terminus" ${state.sfRegion === 'Terminus' ? 'selected' : ''}>Região: Término</option>
      <option value="Outlands" ${state.sfRegion === 'Outlands' ? 'selected' : ''}>Região: Terras Externas</option>
      <option value="Expanse" ${state.sfRegion === 'Expanse' ? 'selected' : ''}>Região: Vastidão</option>
    </select>
  `;
}

// 1.1 Planeta SF (com seleção manual de classe + diversity)
const SF_PLANET_CLASSES = [
  ['Starforged/Oracles/Planets/Desert', 'Mundo Desértico'],
  ['Starforged/Oracles/Planets/Furnace', 'Mundo Fornalha'],
  ['Starforged/Oracles/Planets/Grave', 'Mundo Túmulo'],
  ['Starforged/Oracles/Planets/Ice', 'Mundo Gelado'],
  ['Starforged/Oracles/Planets/Jovian', 'Mundo Joviano'],
  ['Starforged/Oracles/Planets/Jungle', 'Mundo Selva'],
  ['Starforged/Oracles/Planets/Ocean', 'Mundo Oceânico'],
  ['Starforged/Oracles/Planets/Rocky', 'Mundo Rochoso'],
  ['Starforged/Oracles/Planets/Shattered', 'Mundo Fragmentado'],
  ['Starforged/Oracles/Planets/Tainted', 'Mundo Contaminado'],
  ['Starforged/Oracles/Planets/Vital', 'Mundo Vital']
];

function generateSfPlanet(rerollField = null, manualClsCat = null) {
  const reg = state.sfRegion;
  let p = state.sfGen.planet;
  if (!p || !rerollField || rerollField === 'class' || rerollField === 'region' || manualClsCat) {
    let clsRes, clsCat;
    if (manualClsCat) {
      const label = SF_PLANET_CLASSES.find(x => x[0] === manualClsCat)?.[1] || 'Planeta';
      clsCat = manualClsCat;
      clsRes = { roll: 'Manual', row: { r: `[⏵${label}](${manualClsCat})` } };
    } else if (p && rerollField === 'region') {
      clsRes = p.cls;
      clsCat = p.clsCat;
    } else {
      clsRes = sfRollId('Starforged/Oracles/Planets/Class');
      clsCat = extractTargetIdFromRow(clsRes) || 'Starforged/Oracles/Planets/Rocky';
    }
    p = {
      region: reg, cls: clsRes, clsCat,
      atmo: sfRollId(`${clsCat}/Atmosphere`),
      settl: sfRollId(`${clsCat}/Settlements/${reg}`),
      space: sfRollId(`${clsCat}/Observed_From_Space`),
      feat: sfRollId(`${clsCat}/Feature`),
      life: sfRollId(`${clsCat}/Life`),
      diversity: SF_ORACLE_BY_ID[`${clsCat}/Diversity`] ? sfRollId(`${clsCat}/Diversity`) : null,
      biomes: SF_ORACLE_BY_ID[`${clsCat}/Biomes`] ? sfRollId(`${clsCat}/Biomes`) : null
    };
  } else {
    const c = p.clsCat;
    if (rerollField === 'atmo') p.atmo = sfRollId(`${c}/Atmosphere`);
    else if (rerollField === 'settl') p.settl = sfRollId(`${c}/Settlements/${p.region}`);
    else if (rerollField === 'space') p.space = sfRollId(`${c}/Observed_From_Space`);
    else if (rerollField === 'feat') p.feat = sfRollId(`${c}/Feature`);
    else if (rerollField === 'life') p.life = sfRollId(`${c}/Life`);
    else if (rerollField === 'diversity' && p.diversity) p.diversity = sfRollId(`${c}/Diversity`);
    else if (rerollField === 'biomes' && p.biomes) p.biomes = sfRollId(`${c}/Biomes`);
  }
  state.sfGen.planet = p;
  updateStarforgedGrid();
}

// 1.2 Criatura SF
function sfEnvToKey(envName) {
  const e = envName.toLowerCase();
  if (e.includes('espaço')) return 'Space';
  if (e.includes('interior')) return 'Interior';
  if (e.includes('terra')) return 'Land';
  if (e.includes('líquido')) return 'Liquid';
  return 'Air';
}

function generateSfCreature(rerollField = null) {
  let c = state.sfGen.creature;
  if (!c || !rerollField) {
    const env = sfRollId('Starforged/Oracles/Creatures/Environment');
    const envKey = sfEnvToKey(env.row.r);
    const scale = sfRollId('Starforged/Oracles/Creatures/Scale');
    const ultra = scale.roll === 100 ? sfRollId('Starforged/Oracles/Creatures/Ultra-scale') : null;
    c = {
      env, envKey, scale, ultra,
      form: sfRollId(`Starforged/Oracles/Creatures/Basic_Form/${envKey}`),
      look: sfRollId('Starforged/Oracles/Creatures/First_Look'),
      beh: sfRollId('Starforged/Oracles/Creatures/Encountered_Behavior'),
      aspect: sfRollId('Starforged/Oracles/Creatures/Revealed_Aspect')
    };
  } else {
    if (rerollField === 'env') {
      c.env = sfRollId('Starforged/Oracles/Creatures/Environment');
      c.envKey = sfEnvToKey(c.env.row.r);
      c.form = sfRollId(`Starforged/Oracles/Creatures/Basic_Form/${c.envKey}`);
    } else if (rerollField === 'scale') {
      c.scale = sfRollId('Starforged/Oracles/Creatures/Scale');
      c.ultra = c.scale.roll === 100 ? sfRollId('Starforged/Oracles/Creatures/Ultra-scale') : null;
    } else if (rerollField === 'form') c.form = sfRollId(`Starforged/Oracles/Creatures/Basic_Form/${c.envKey}`);
    else if (rerollField === 'look') c.look = sfRollId('Starforged/Oracles/Creatures/First_Look');
    else if (rerollField === 'beh') c.beh = sfRollId('Starforged/Oracles/Creatures/Encountered_Behavior');
    else if (rerollField === 'aspect') c.aspect = sfRollId('Starforged/Oracles/Creatures/Revealed_Aspect');
  }
  state.sfGen.creature = c;
  updateStarforgedGrid();
}

// 1.3 PNJ SF
function generateSfNpc(rerollField = null) {
  let n = state.sfGen.npc;
  const fields = {
    given: 'Starforged/Oracles/Characters/Name/Given_Name',
    family: 'Starforged/Oracles/Characters/Name/Family_Name',
    callsign: 'Starforged/Oracles/Characters/Name/Callsign',
    look: 'Starforged/Oracles/Characters/First_Look',
    disp: 'Starforged/Oracles/Characters/Disposition',
    role: 'Starforged/Oracles/Characters/Role',
    goal: 'Starforged/Oracles/Characters/Goal',
    aspect: 'Starforged/Oracles/Characters/Revealed_Aspect'
  };
  if (!n || !rerollField) {
    n = {};
    Object.entries(fields).forEach(([k, id]) => { n[k] = sfRollId(id); });
  } else if (fields[rerollField]) {
    n[rerollField] = sfRollId(fields[rerollField]);
  }
  state.sfGen.npc = n;
  updateStarforgedGrid();
}

// 1.4 Assentamento SF
function generateSfSettlement(rerollField = null) {
  const reg = state.sfRegion;
  let s = state.sfGen.settlement;
  if (!s || !rerollField || rerollField === 'region') {
    s = {
      region: reg,
      name: sfRollId('Starforged/Oracles/Settlements/Name'),
      loc: sfRollId('Starforged/Oracles/Settlements/Location'),
      pop: sfRollId(`Starforged/Oracles/Settlements/Population/${reg}`),
      look: sfRollId('Starforged/Oracles/Settlements/First_Look'),
      contact: sfRollId('Starforged/Oracles/Settlements/Initial_Contact'),
      auth: sfRollId('Starforged/Oracles/Settlements/Authority'),
      proj: sfRollId('Starforged/Oracles/Settlements/Projects'),
      trouble: sfRollId('Starforged/Oracles/Settlements/Trouble')
    };
  } else {
    const map = {
      name: 'Starforged/Oracles/Settlements/Name',
      loc: 'Starforged/Oracles/Settlements/Location',
      pop: `Starforged/Oracles/Settlements/Population/${s.region}`,
      look: 'Starforged/Oracles/Settlements/First_Look',
      contact: 'Starforged/Oracles/Settlements/Initial_Contact',
      auth: 'Starforged/Oracles/Settlements/Authority',
      proj: 'Starforged/Oracles/Settlements/Projects',
      trouble: 'Starforged/Oracles/Settlements/Trouble'
    };
    if (map[rerollField]) s[rerollField] = sfRollId(map[rerollField]);
  }
  state.sfGen.settlement = s;
  updateStarforgedGrid();
}

// 1.5 Destroço SF
function sfDerLocKey(locName) {
  const s = locName.toLowerCase();
  if (s.includes('planeta')) return 'Planetside';
  if (s.includes('orbital')) return 'Orbital';
  return 'Deep_Space';
}
function sfDerTypeKey(typeName) {
  return typeName.toLowerCase().includes('nave') ? 'Starship' : 'Settlement';
}
function rollDerelictZoneDetails(zoneCatId) {
  return {
    area: sfRollId(`${zoneCatId}/Area`),
    feature: sfRollId(`${zoneCatId}/Feature`),
    peril: sfRollId(`${zoneCatId}/Peril`),
    opp: sfRollId(`${zoneCatId}/Opportunity`)
  };
}
function generateSfDerelict(rerollField = null) {
  let d = state.sfGen.derelict;
  if (!d || !rerollField) {
    const loc = sfRollId('Starforged/Oracles/Derelicts/Location');
    const locKey = sfDerLocKey(loc.row.r);
    const type = sfRollId(`Starforged/Oracles/Derelicts/Type/${locKey}`);
    const typeKey = sfDerTypeKey(type.row.r);
    const zone = sfRollId(`Starforged/Oracles/Derelicts/Zones/${typeKey}`);
    const zoneCat = extractTargetIdFromRow(zone) || 'Starforged/Oracles/Derelicts/Access';
    d = {
      loc, locKey, type, typeKey,
      cond: sfRollId('Starforged/Oracles/Derelicts/Condition'),
      outer: sfRollId('Starforged/Oracles/Derelicts/Outer_First_Look'),
      inner: sfRollId('Starforged/Oracles/Derelicts/Inner_First_Look'),
      zone, zoneCat, ...rollDerelictZoneDetails(zoneCat)
    };
  } else {
    if (rerollField === 'loc') {
      d.loc = sfRollId('Starforged/Oracles/Derelicts/Location');
      d.locKey = sfDerLocKey(d.loc.row.r);
      d.type = sfRollId(`Starforged/Oracles/Derelicts/Type/${d.locKey}`);
      d.typeKey = sfDerTypeKey(d.type.row.r);
      d.zone = sfRollId(`Starforged/Oracles/Derelicts/Zones/${d.typeKey}`);
      d.zoneCat = extractTargetIdFromRow(d.zone) || 'Starforged/Oracles/Derelicts/Access';
      Object.assign(d, rollDerelictZoneDetails(d.zoneCat));
    } else if (rerollField === 'type') {
      d.type = sfRollId(`Starforged/Oracles/Derelicts/Type/${d.locKey}`);
      d.typeKey = sfDerTypeKey(d.type.row.r);
      d.zone = sfRollId(`Starforged/Oracles/Derelicts/Zones/${d.typeKey}`);
      d.zoneCat = extractTargetIdFromRow(d.zone) || 'Starforged/Oracles/Derelicts/Access';
      Object.assign(d, rollDerelictZoneDetails(d.zoneCat));
    } else if (rerollField === 'zone') {
      d.zone = sfRollId(`Starforged/Oracles/Derelicts/Zones/${d.typeKey}`);
      d.zoneCat = extractTargetIdFromRow(d.zone) || 'Starforged/Oracles/Derelicts/Access';
      Object.assign(d, rollDerelictZoneDetails(d.zoneCat));
    } else if (rerollField === 'cond') d.cond = sfRollId('Starforged/Oracles/Derelicts/Condition');
    else if (rerollField === 'outer') d.outer = sfRollId('Starforged/Oracles/Derelicts/Outer_First_Look');
    else if (rerollField === 'inner') d.inner = sfRollId('Starforged/Oracles/Derelicts/Inner_First_Look');
    else if (rerollField === 'area') d.area = sfRollId(`${d.zoneCat}/Area`);
    else if (rerollField === 'feature') d.feature = sfRollId(`${d.zoneCat}/Feature`);
    else if (rerollField === 'peril') d.peril = sfRollId(`${d.zoneCat}/Peril`);
    else if (rerollField === 'opp') d.opp = sfRollId(`${d.zoneCat}/Opportunity`);
  }
  state.sfGen.derelict = d;
  updateStarforgedGrid();
}

// 1.6 Cofre Precursor SF
function generateSfVault(rerollField = null) {
  let v = state.sfGen.vault;
  const map = {
    loc: 'Starforged/Oracles/Vaults/Location',
    scale: 'Starforged/Oracles/Vaults/Scale',
    form: 'Starforged/Oracles/Vaults/Form',
    shape: 'Starforged/Oracles/Vaults/Shape',
    mat: 'Starforged/Oracles/Vaults/Material',
    outer: 'Starforged/Oracles/Vaults/Outer_First_Look',
    inLook: 'Starforged/Oracles/Vaults/Interior/First_Look',
    inFeat: 'Starforged/Oracles/Vaults/Interior/Feature',
    inPeril: 'Starforged/Oracles/Vaults/Interior/Peril',
    inOpp: 'Starforged/Oracles/Vaults/Interior/Opportunity',
    sanPurpose: 'Starforged/Oracles/Vaults/Sanctum/Purpose',
    sanFeat: 'Starforged/Oracles/Vaults/Sanctum/Feature',
    sanPeril: 'Starforged/Oracles/Vaults/Sanctum/Peril',
    sanOpp: 'Starforged/Oracles/Vaults/Sanctum/Opportunity'
  };
  if (!v || !rerollField) {
    v = {};
    Object.entries(map).forEach(([k, id]) => { v[k] = sfRollId(id); });
  } else if (map[rerollField]) {
    v[rerollField] = sfRollId(map[rerollField]);
  }
  state.sfGen.vault = v;
  updateStarforgedGrid();
}

// 1.7 Nave Estelar SF
function generateSfStarship(rerollField = null) {
  const reg = state.sfRegion;
  let s = state.sfGen.starship;
  if (!s || !rerollField || rerollField === 'region') {
    s = {
      region: reg,
      name: sfRollId('Starforged/Oracles/Starships/Name'),
      type: sfRollId('Starforged/Oracles/Starships/Type'),
      fleet: sfRollId('Starforged/Oracles/Starships/Fleet'),
      contact: sfRollId('Starforged/Oracles/Starships/Initial_Contact'),
      look: sfRollId('Starforged/Oracles/Starships/First_Look'),
      mission: sfRollId(`Starforged/Oracles/Starships/Mission/${reg}`)
    };
  } else {
    const map = {
      name: 'Starforged/Oracles/Starships/Name',
      type: 'Starforged/Oracles/Starships/Type',
      fleet: 'Starforged/Oracles/Starships/Fleet',
      contact: 'Starforged/Oracles/Starships/Initial_Contact',
      look: 'Starforged/Oracles/Starships/First_Look',
      mission: `Starforged/Oracles/Starships/Mission/${s.region}`
    };
    if (map[rerollField]) s[rerollField] = sfRollId(map[rerollField]);
  }
  state.sfGen.starship = s;
  updateStarforgedGrid();
}

// 1.8 Facção SF
function resolveSfFactionName(tplRoll) {
  const aff = sfRollId('Starforged/Oracles/Factions/Affiliation');
  const leg = sfRollId('Starforged/Oracles/Factions/Legacy');
  const idn = sfRollId('Starforged/Oracles/Factions/Identity');
  const r = tplRoll.roll;
  let composed = '';
  if (r <= 40) composed = `${aff.row.r} ${leg.row.r}`;
  else if (r <= 55) composed = `${idn.row.r} ${leg.row.r}`;
  else if (r <= 70) composed = `${idn.row.r} de ${aff.row.r} ${leg.row.r}`;
  else composed = `${aff.row.r} de ${idn.row.r} ${leg.row.r}`;
  return { composed, aff, leg, idn };
}

function generateSfFaction(rerollField = null) {
  let f = state.sfGen.faction;
  if (!f || !rerollField) {
    const tpl = sfRollId('Starforged/Oracles/Factions/Name_Template');
    const nameParts = resolveSfFactionName(tpl);
    const type = sfRollId('Starforged/Oracles/Factions/Type');
    const typeTarget = extractTargetIdFromRow(type) || 'Starforged/Oracles/Factions/Dominion';
    f = {
      tpl, nameParts, type, typeTarget,
      subtype: sfRollId(typeTarget),
      leadership: sfRollId('Starforged/Oracles/Factions/Leadership'),
      influence: sfRollId('Starforged/Oracles/Factions/Influence'),
      projects: sfRollId('Starforged/Oracles/Factions/Projects'),
      quirks: sfRollId('Starforged/Oracles/Factions/Quirks'),
      rumors: sfRollId('Starforged/Oracles/Factions/Rumors')
    };
  } else {
    if (rerollField === 'name') {
      f.tpl = sfRollId('Starforged/Oracles/Factions/Name_Template');
      f.nameParts = resolveSfFactionName(f.tpl);
    } else if (rerollField === 'type') {
      f.type = sfRollId('Starforged/Oracles/Factions/Type');
      f.typeTarget = extractTargetIdFromRow(f.type) || 'Starforged/Oracles/Factions/Dominion';
      f.subtype = sfRollId(f.typeTarget);
    } else if (rerollField === 'subtype') f.subtype = sfRollId(f.typeTarget);
    else if (rerollField === 'leadership') f.leadership = sfRollId('Starforged/Oracles/Factions/Leadership');
    else if (rerollField === 'influence') f.influence = sfRollId('Starforged/Oracles/Factions/Influence');
    else if (rerollField === 'projects') f.projects = sfRollId('Starforged/Oracles/Factions/Projects');
    else if (rerollField === 'quirks') f.quirks = sfRollId('Starforged/Oracles/Factions/Quirks');
    else if (rerollField === 'rumors') f.rumors = sfRollId('Starforged/Oracles/Factions/Rumors');
  }
  state.sfGen.faction = f;
  updateStarforgedGrid();
}

// 1.9 Setor / Espaço SF (NOVO)
function generateSfSector(rerollField = null) {
  const reg = state.sfRegion;
  let sec = state.sfGen.sector;
  if (!sec || !rerollField || rerollField === 'region') {
    const p1 = sfRollId('Starforged/Oracles/Space/Sector_Name/Prefix');
    const s1 = sfRollId('Starforged/Oracles/Space/Sector_Name/Suffix');
    sec = {
      region: reg,
      name: (p1.row.r !== '—' && s1.row.r !== '—') ? { roll: `${p1.roll}/${s1.roll}`, row: { r: `${p1.row.r} ${s1.row.r}` } } : sfRollId('Starforged/Oracles/Space/Sector_Name'),
      star: sfRollId('Starforged/Oracles/Space/Stellar_Object'),
      sighting: sfRollId(`Starforged/Oracles/Space/Sighting/${reg}`),
      trouble: sfRollId('Starforged/Oracles/Character_Creation/Sector_Trouble'),
      peril: sfRollId('Starforged/Oracles/Space/Peril'),
      opp: sfRollId('Starforged/Oracles/Space/Opportunity')
    };
  } else {
    if (rerollField === 'name') {
      const p1 = sfRollId('Starforged/Oracles/Space/Sector_Name/Prefix');
      const s1 = sfRollId('Starforged/Oracles/Space/Sector_Name/Suffix');
      sec.name = (p1.row.r !== '—' && s1.row.r !== '—') ? { roll: `${p1.roll}/${s1.roll}`, row: { r: `${p1.row.r} ${s1.row.r}` } } : sfRollId('Starforged/Oracles/Space/Sector_Name');
    } else if (rerollField === 'star') sec.star = sfRollId('Starforged/Oracles/Space/Stellar_Object');
    else if (rerollField === 'sighting') sec.sighting = sfRollId(`Starforged/Oracles/Space/Sighting/${sec.region}`);
    else if (rerollField === 'trouble') sec.trouble = sfRollId('Starforged/Oracles/Character_Creation/Sector_Trouble');
    else if (rerollField === 'peril') sec.peril = sfRollId('Starforged/Oracles/Space/Peril');
    else if (rerollField === 'opp') sec.opp = sfRollId('Starforged/Oracles/Space/Opportunity');
  }
  state.sfGen.sector = sec;
  updateStarforgedGrid();
}

// 1.10 Tema de Local SF (NOVO)
const SF_LOC_THEMES = [
  ['Starforged/Oracles/Location_Themes/Chaotic', 'Caótico'],
  ['Starforged/Oracles/Location_Themes/Fortified', 'Fortificado'],
  ['Starforged/Oracles/Location_Themes/Haunted', 'Assombrado'],
  ['Starforged/Oracles/Location_Themes/Infested', 'Infestado'],
  ['Starforged/Oracles/Location_Themes/Inhabited', 'Habitado'],
  ['Starforged/Oracles/Location_Themes/Mechanical', 'Mecânico'],
  ['Starforged/Oracles/Location_Themes/Ruined', 'Arruinado'],
  ['Starforged/Oracles/Location_Themes/Sacred', 'Sagrado']
];

function generateSfLocTheme(rerollField = null, manualThemeCat = null) {
  let lt = state.sfGen.loctheme;
  if (!lt || !rerollField || rerollField === 'theme' || manualThemeCat) {
    let typeRes, themeCat;
    if (manualThemeCat) {
      const label = SF_LOC_THEMES.find(x => x[0] === manualThemeCat)?.[1] || 'Tema';
      themeCat = manualThemeCat;
      typeRes = { roll: 'Manual', row: { r: `[⏵${label}](${manualThemeCat})` } };
    } else {
      typeRes = sfRollId('Starforged/Oracles/Location_Themes/Theme_Type');
      themeCat = extractTargetIdFromRow(typeRes) || 'Starforged/Oracles/Location_Themes/Ruined';
    }
    lt = {
      type: typeRes,
      themeCat,
      feature: sfRollId(`${themeCat}/Feature`),
      peril: sfRollId(`${themeCat}/Peril`),
      opp: sfRollId(`${themeCat}/Opportunity`)
    };
  } else {
    if (rerollField === 'feature') lt.feature = sfRollId(`${lt.themeCat}/Feature`);
    else if (rerollField === 'peril') lt.peril = sfRollId(`${lt.themeCat}/Peril`);
    else if (rerollField === 'opp') lt.opp = sfRollId(`${lt.themeCat}/Opportunity`);
  }
  state.sfGen.loctheme = lt;
  updateStarforgedGrid();
}

// 1.11 Início de Campanha & Verdades SF (NOVO)
function generateSfCampaign(rerollField = null) {
  let camp = state.sfGen.campaign;
  const map = {
    bg: 'Starforged/Oracles/Character_Creation/Background_Assets',
    backstory: 'Starforged/Oracles/Character_Creation/Backstory_Prompts',
    shipHist: 'Starforged/Oracles/Character_Creation/Starship_History',
    shipQuirk: 'Starforged/Oracles/Character_Creation/Starship_Quirks',
    trouble: 'Starforged/Oracles/Character_Creation/Sector_Trouble',
    incident: 'Starforged/Oracles/Character_Creation/Inciting_Incident',
    session: 'Starforged/Oracles/Moves/Begin_a_Session'
  };
  if (!camp || !rerollField) {
    camp = { truths: [] };
    Object.entries(map).forEach(([k, id]) => { camp[k] = sfRollId(id); });
    camp.truths = SF_TRUTHS.map(t => {
      const chosen = rollOnRows(t.rows, '1d100');
      const sub = chosen.row.sub ? rollOnRows(chosen.row.sub, '1d100') : null;
      return { name: t.name, res: chosen, sub };
    });
  } else if (map[rerollField]) {
    camp[rerollField] = sfRollId(map[rerollField]);
  } else if (rerollField.startsWith('truth_')) {
    const idx = parseInt(rerollField.slice(6), 10);
    const t = SF_TRUTHS[idx];
    if (t && camp.truths) {
      const chosen = rollOnRows(t.rows, '1d100');
      const sub = chosen.row.sub ? rollOnRows(chosen.row.sub, '1d100') : null;
      camp.truths[idx] = { name: t.name, res: chosen, sub };
    }
  }
  state.sfGen.campaign = camp;
  updateStarforgedGrid();
}

function saveSfGenToJournal(genKey, pinned = false) {
  const g = state.sfGen[genKey];
  if (!g) return;
  let title = '', body = '';
  if (genKey === 'planet') {
    title = `Planeta (SF · ${regionLabel(g.region)})`;
    body = `Classe: ${formatResultPlain(g.cls)} | Atmosfera: ${formatResultPlain(g.atmo)} | Assentamentos: ${formatResultPlain(g.settl)} | Do Espaço: ${formatResultPlain(g.space)} | Superfície: ${formatResultPlain(g.feat)} | Vida: ${formatResultPlain(g.life)}` +
      (g.diversity ? ` | Diversidade: ${formatResultPlain(g.diversity)}` : '') +
      (g.biomes ? ` | Biomas: ${formatResultPlain(g.biomes)}` : '');
  } else if (genKey === 'creature') {
    title = 'Criatura / Fauna (SF)';
    body = `Ambiente: ${formatResultPlain(g.env)} | Escala: ${formatResultPlain(g.scale)}${g.ultra ? ' (' + formatResultPlain(g.ultra) + ')' : ''} | Forma: ${formatResultPlain(g.form)} | Impressão: ${formatResultPlain(g.look)} | Comportamento: ${formatResultPlain(g.beh)} | Aspecto: ${formatResultPlain(g.aspect)}`;
  } else if (genKey === 'npc') {
    title = 'Personagem / PNJ (SF)';
    body = `${formatResultPlain(g.given)} ${formatResultPlain(g.family)} "${formatResultPlain(g.callsign)}" | Impressão: ${formatResultPlain(g.look)} | Disposição: ${formatResultPlain(g.disp)} | Papel: ${formatResultPlain(g.role)} | Objetivo: ${formatResultPlain(g.goal)} | Aspecto: ${formatResultPlain(g.aspect)}`;
  } else if (genKey === 'settlement') {
    title = `Assentamento (SF · ${regionLabel(g.region)})`;
    body = `${formatResultPlain(g.name)} (${formatResultPlain(g.loc)}, Pop: ${formatResultPlain(g.pop)}) | Impressão: ${formatResultPlain(g.look)} | Contato: ${formatResultPlain(g.contact)} | Autoridade: ${formatResultPlain(g.auth)} | Projetos: ${formatResultPlain(g.proj)} | Problema: ${formatResultPlain(g.trouble)}`;
  } else if (genKey === 'derelict') {
    title = 'Destroço (SF)';
    body = `${formatResultPlain(g.type)} (${formatResultPlain(g.loc)}, ${formatResultPlain(g.cond)}) | Exterior: ${formatResultPlain(g.outer)} | Interior: ${formatResultPlain(g.inner)} | Zona ${formatResultPlain(g.zone)} — Área: ${formatResultPlain(g.area)} | Característica: ${formatResultPlain(g.feature)} | Perigo: ${formatResultPlain(g.peril)} | Oportunidade: ${formatResultPlain(g.opp)}`;
  } else if (genKey === 'vault') {
    title = 'Cofre Precursor (SF)';
    body = `${formatResultPlain(g.loc)}, Escala: ${formatResultPlain(g.scale)}, Forma: ${formatResultPlain(g.form)}/${formatResultPlain(g.shape)}, Material: ${formatResultPlain(g.mat)} | Exterior: ${formatResultPlain(g.outer)} | Interior: ${formatResultPlain(g.inLook)} (${formatResultPlain(g.inFeat)}; Perigo: ${formatResultPlain(g.inPeril)}; Oportunidade: ${formatResultPlain(g.inOpp)}) | Santuário: ${formatResultPlain(g.sanPurpose)} (${formatResultPlain(g.sanFeat)}; Perigo: ${formatResultPlain(g.sanPeril)}; Oportunidade: ${formatResultPlain(g.sanOpp)})`;
  } else if (genKey === 'starship') {
    title = `Nave Estelar (SF · ${regionLabel(g.region)})`;
    body = `${formatResultPlain(g.name)} — ${formatResultPlain(g.type)} (${formatResultPlain(g.fleet)}) | Contato: ${formatResultPlain(g.contact)} | Impressão: ${formatResultPlain(g.look)} | Missão: ${formatResultPlain(g.mission)}`;
  } else if (genKey === 'faction') {
    title = 'Facção (SF)';
    body = `${g.nameParts.composed} (${formatResultPlain(g.type)} — ${formatResultPlain(g.subtype)}) | Liderança: ${formatResultPlain(g.leadership)} | Influência: ${formatResultPlain(g.influence)} | Projetos: ${formatResultPlain(g.projects)} | Peculiaridades: ${formatResultPlain(g.quirks)} | Rumores: ${formatResultPlain(g.rumors)}`;
  } else if (genKey === 'sector') {
    title = `Setor (SF · ${regionLabel(g.region)})`;
    body = `${formatResultPlain(g.name)} | Estrela: ${formatResultPlain(g.star)} | Avistamento: ${formatResultPlain(g.sighting)} | Problema: ${formatResultPlain(g.trouble)} | Perigo: ${formatResultPlain(g.peril)} | Oportunidade: ${formatResultPlain(g.opp)}`;
  } else if (genKey === 'loctheme') {
    title = 'Tema de Local (SF)';
    body = `Tema: ${formatResultPlain(g.type)} | Característica: ${formatResultPlain(g.feature)} | Perigo: ${formatResultPlain(g.peril)} | Oportunidade: ${formatResultPlain(g.opp)}`;
  } else if (genKey === 'campaign') {
    title = 'Início de Campanha (SF)';
    body = `Ativos: ${formatResultPlain(g.bg)} | Passado: ${formatResultPlain(g.backstory)} | Nave: ${formatResultPlain(g.shipHist)} (${formatResultPlain(g.shipQuirk)}) | Problema Setor: ${formatResultPlain(g.trouble)} | Incidente: ${formatResultPlain(g.incident)} | Sessão: ${formatResultPlain(g.session)}`;
  }
  logRoll('sf', title, body, pinned);
  showRollToast('sf', pinned ? `Fixado: ${title}` : `Salvo: ${title}`, 'Diário', body);
}

function renderSfGenerator(genId) {
  const btns = (key) => saveGenBtns('sf', `(p => saveSfGenToJournal('${key}', p))`);

  if (genId === 'gen-planet') {
    const g = state.sfGen.planet;
    return `
      <div class="gen-panel sys-sf">
        <div class="gen-header">
          <div class="gen-title"><i class="fa-solid fa-earth-americas"></i> Gerador de Planeta (Starforged)</div>
          <div class="gen-controls">
            ${regionSelectHtml("if(state.sfGen.planet) generateSfPlanet('region')")}
            <select class="gen-select" onchange="if(this.value) generateSfPlanet('manual', this.value)">
              <option value="">Escolher Classe...</option>
              ${SF_PLANET_CLASSES.map(([id, lbl]) => `<option value="${id}" ${g?.clsCat === id ? 'selected' : ''}>${lbl}</option>`).join('')}
            </select>
            <button class="roll-btn" onclick="generateSfPlanet()"><i class="fa-solid fa-dice"></i> Gerar Planeta</button>
            ${g ? btns('planet') : ''}
          </div>
        </div>
        ${g ? `<div class="gen-grid">
          ${genBox('Classe Planetária', g.cls, "generateSfPlanet('class')")}
          ${genBox('Atmosfera', g.atmo, "generateSfPlanet('atmo')")}
          ${genBox(`Assentamentos (${regionLabel(g.region)})`, g.settl, "generateSfPlanet('settl')")}
          ${genBox('Observado do Espaço', g.space, "generateSfPlanet('space')")}
          ${genBox('Na Superfície / Característica', g.feat, "generateSfPlanet('feat')")}
          ${genBox('Vida / Ecologia', g.life, "generateSfPlanet('life')")}
          ${g.diversity ? genBox('Diversidade', g.diversity, "generateSfPlanet('diversity')") : ''}
          ${g.biomes ? genBox('Biomas', g.biomes, "generateSfPlanet('biomes')") : ''}
        </div>` : '<p style="color:var(--text-muted);font-size:0.85rem;">Sorteia (ou permite escolher manualmente) Classe Planetária, Atmosfera, Assentamentos pela região, Visão do Espaço, Característica de Superfície, Vida e Biomas/Diversidade.</p>'}
      </div>
    `;
  }

  if (genId === 'gen-creature') {
    const g = state.sfGen.creature;
    return `
      <div class="gen-panel sys-sf">
        <div class="gen-header">
          <div class="gen-title"><i class="fa-solid fa-paw"></i> Gerador de Criatura / Fauna (Starforged)</div>
          <div class="gen-controls">
            <button class="roll-btn" onclick="generateSfCreature()"><i class="fa-solid fa-dice"></i> Gerar Criatura</button>
            ${g ? btns('creature') : ''}
          </div>
        </div>
        ${g ? `<div class="gen-grid">
          ${genBox('Ambiente', g.env, "generateSfCreature('env')")}
          ${genBox('Escala', g.scale, "generateSfCreature('scale')")}
          ${g.ultra ? genBox('Ultraescala', g.ultra, "generateSfCreature('scale')") : ''}
          ${genBox(`Forma Básica (${g.env.row.r})`, g.form, "generateSfCreature('form')")}
          ${genBox('Primeira Impressão', g.look, "generateSfCreature('look')")}
          ${genBox('Comportamento Encontrado', g.beh, "generateSfCreature('beh')")}
          ${genBox('Aspecto Revelado', g.aspect, "generateSfCreature('aspect')")}
        </div>` : '<p style="color:var(--text-muted);font-size:0.85rem;">Sorteia Ambiente → Forma Básica correspondente, Escala, Primeira Impressão, Comportamento e Aspecto Revelado.</p>'}
      </div>
    `;
  }

  if (genId === 'gen-npc') {
    const g = state.sfGen.npc;
    return `
      <div class="gen-panel sys-sf">
        <div class="gen-header">
          <div class="gen-title"><i class="fa-solid fa-user-astronaut"></i> Gerador de Personagem / PNJ (Starforged)</div>
          <div class="gen-controls">
            <button class="roll-btn" onclick="generateSfNpc()"><i class="fa-solid fa-dice"></i> Gerar PNJ</button>
            ${g ? btns('npc') : ''}
          </div>
        </div>
        ${g ? `<div class="gen-grid">
          ${genBox('Nome Próprio', g.given, "generateSfNpc('given')")}
          ${genBox('Sobrenome', g.family, "generateSfNpc('family')")}
          ${genBox('Codinome / Alcunha', g.callsign, "generateSfNpc('callsign')")}
          ${genBox('Primeira Impressão', g.look, "generateSfNpc('look')")}
          ${genBox('Disposição', g.disp, "generateSfNpc('disp')")}
          ${genBox('Papel', g.role, "generateSfNpc('role')")}
          ${genBox('Objetivo', g.goal, "generateSfNpc('goal')")}
          ${genBox('Aspecto Revelado', g.aspect, "generateSfNpc('aspect')")}
        </div>` : '<p style="color:var(--text-muted);font-size:0.85rem;">Gera Nome, Sobrenome, Codinome, Primeira Impressão, Disposição, Papel, Objetivo e Aspecto Revelado.</p>'}
      </div>
    `;
  }

  if (genId === 'gen-settlement') {
    const g = state.sfGen.settlement;
    return `
      <div class="gen-panel sys-sf">
        <div class="gen-header">
          <div class="gen-title"><i class="fa-solid fa-city"></i> Gerador de Assentamento (Starforged)</div>
          <div class="gen-controls">
            ${regionSelectHtml("if(state.sfGen.settlement) generateSfSettlement('region')")}
            <button class="roll-btn" onclick="generateSfSettlement()"><i class="fa-solid fa-dice"></i> Gerar Assentamento</button>
            ${g ? btns('settlement') : ''}
          </div>
        </div>
        ${g ? `<div class="gen-grid">
          ${genBox('Nome', g.name, "generateSfSettlement('name')")}
          ${genBox('Localização', g.loc, "generateSfSettlement('loc')")}
          ${genBox(`População (${regionLabel(g.region)})`, g.pop, "generateSfSettlement('pop')")}
          ${genBox('Primeira Impressão', g.look, "generateSfSettlement('look')")}
          ${genBox('Contato Inicial', g.contact, "generateSfSettlement('contact')")}
          ${genBox('Autoridade', g.auth, "generateSfSettlement('auth')")}
          ${genBox('Projetos', g.proj, "generateSfSettlement('proj')")}
          ${genBox('Problemas', g.trouble, "generateSfSettlement('trouble')")}
        </div>` : '<p style="color:var(--text-muted);font-size:0.85rem;">Gera Nome, Localização, População pela região, Primeira Impressão, Contato Inicial, Autoridade, Projetos e Problemas.</p>'}
      </div>
    `;
  }

  if (genId === 'gen-derelict') {
    const g = state.sfGen.derelict;
    return `
      <div class="gen-panel sys-sf">
        <div class="gen-header">
          <div class="gen-title"><i class="fa-solid fa-meteor"></i> Gerador de Destroço (Starforged)</div>
          <div class="gen-controls">
            <button class="roll-btn" onclick="generateSfDerelict()"><i class="fa-solid fa-dice"></i> Gerar Destroço</button>
            ${g ? btns('derelict') : ''}
          </div>
        </div>
        ${g ? `<div class="gen-grid">
          ${genBox('Localização', g.loc, "generateSfDerelict('loc')")}
          ${genBox('Tipo', g.type, "generateSfDerelict('type')")}
          ${genBox('Condição', g.cond, "generateSfDerelict('cond')")}
          ${genBox('Impressão Exterior', g.outer, "generateSfDerelict('outer')")}
          ${genBox('Impressão Interior', g.inner, "generateSfDerelict('inner')")}
          ${genBox('Zona Inicial', g.zone, "generateSfDerelict('zone')")}
        </div>
        <div class="gen-section-title">Detalhes da Zona</div>
        <div class="gen-grid">
          ${genBox('Área', g.area, "generateSfDerelict('area')")}
          ${genBox('Característica', g.feature, "generateSfDerelict('feature')")}
          ${genBox('Perigo', g.peril, "generateSfDerelict('peril')")}
          ${genBox('Oportunidade', g.opp, "generateSfDerelict('opp')")}
        </div>` : '<p style="color:var(--text-muted);font-size:0.85rem;">Sorteia Localização → Tipo → Condição → Zona Inicial → Área, Característica, Perigo e Oportunidade.</p>'}
      </div>
    `;
  }

  if (genId === 'gen-vault') {
    const g = state.sfGen.vault;
    return `
      <div class="gen-panel sys-sf">
        <div class="gen-header">
          <div class="gen-title"><i class="fa-solid fa-monument"></i> Gerador de Cofre Precursor (Starforged)</div>
          <div class="gen-controls">
            <button class="roll-btn" onclick="generateSfVault()"><i class="fa-solid fa-dice"></i> Gerar Cofre</button>
            ${g ? btns('vault') : ''}
          </div>
        </div>
        ${g ? `<div class="gen-grid">
          ${genBox('Localização', g.loc, "generateSfVault('loc')")}
          ${genBox('Escala', g.scale, "generateSfVault('scale')")}
          ${genBox('Forma', g.form, "generateSfVault('form')")}
          ${genBox('Formato', g.shape, "generateSfVault('shape')")}
          ${genBox('Material', g.mat, "generateSfVault('mat')")}
          ${genBox('Impressão Exterior', g.outer, "generateSfVault('outer')")}
        </div>
        <div class="gen-section-title">Interior</div>
        <div class="gen-grid">
          ${genBox('Primeira Impressão', g.inLook, "generateSfVault('inLook')")}
          ${genBox('Característica', g.inFeat, "generateSfVault('inFeat')")}
          ${genBox('Perigo', g.inPeril, "generateSfVault('inPeril')")}
          ${genBox('Oportunidade', g.inOpp, "generateSfVault('inOpp')")}
        </div>
        <div class="gen-section-title">Santuário</div>
        <div class="gen-grid">
          ${genBox('Propósito', g.sanPurpose, "generateSfVault('sanPurpose')")}
          ${genBox('Característica', g.sanFeat, "generateSfVault('sanFeat')")}
          ${genBox('Perigo', g.sanPeril, "generateSfVault('sanPeril')")}
          ${genBox('Oportunidade', g.sanOpp, "generateSfVault('sanOpp')")}
        </div>` : '<p style="color:var(--text-muted);font-size:0.85rem;">Gera Exterior completo, Interior e Santuário de um Cofre Precursor.</p>'}
      </div>
    `;
  }

  if (genId === 'gen-starship') {
    const g = state.sfGen.starship;
    return `
      <div class="gen-panel sys-sf">
        <div class="gen-header">
          <div class="gen-title"><i class="fa-solid fa-rocket"></i> Gerador de Nave Estelar (Starforged)</div>
          <div class="gen-controls">
            ${regionSelectHtml("if(state.sfGen.starship) generateSfStarship('region')")}
            <button class="roll-btn" onclick="generateSfStarship()"><i class="fa-solid fa-dice"></i> Gerar Nave</button>
            ${g ? btns('starship') : ''}
          </div>
        </div>
        ${g ? `<div class="gen-grid">
          ${genBox('Nome da Nave', g.name, "generateSfStarship('name')")}
          ${genBox('Tipo', g.type, "generateSfStarship('type')")}
          ${genBox('Frota', g.fleet, "generateSfStarship('fleet')")}
          ${genBox('Contato Inicial', g.contact, "generateSfStarship('contact')")}
          ${genBox('Primeira Impressão', g.look, "generateSfStarship('look')")}
          ${genBox(`Missão (${regionLabel(g.region)})`, g.mission, "generateSfStarship('mission')")}
        </div>` : '<p style="color:var(--text-muted);font-size:0.85rem;">Gera Nome, Tipo, Frota, Contato Inicial, Primeira Impressão e Missão de Nave Estelar pela região.</p>'}
      </div>
    `;
  }

  if (genId === 'gen-faction') {
    const g = state.sfGen.faction;
    return `
      <div class="gen-panel sys-sf">
        <div class="gen-header">
          <div class="gen-title"><i class="fa-solid fa-flag"></i> Gerador de Facção (Starforged)</div>
          <div class="gen-controls">
            <button class="roll-btn" onclick="generateSfFaction()"><i class="fa-solid fa-dice"></i> Gerar Facção</button>
            ${g ? btns('faction') : ''}
          </div>
        </div>
        ${g ? `<div class="gen-grid">
          <div class="gen-box">
            <div class="gen-box-head">
              <span class="gen-box-label">Nome Gerado (${g.tpl.roll})</span>
              <button class="reroll-mini" title="Re-rolar nome" onclick="generateSfFaction('name')"><i class="fa-solid fa-rotate"></i></button>
            </div>
            <div class="gen-box-val">${escapeHtml(g.nameParts.composed)}</div>
            <div class="gen-box-sub">${escapeHtml(g.nameParts.aff.row.r)} · ${escapeHtml(g.nameParts.idn.row.r)} · ${escapeHtml(g.nameParts.leg.row.r)}</div>
          </div>
          ${genBox('Tipo de Facção', g.type, "generateSfFaction('type')")}
          ${genBox('Domínio / Especialidade', g.subtype, "generateSfFaction('subtype')")}
          ${genBox('Liderança', g.leadership, "generateSfFaction('leadership')")}
          ${genBox('Influência', g.influence, "generateSfFaction('influence')")}
          ${genBox('Projetos', g.projects, "generateSfFaction('projects')")}
          ${genBox('Peculiaridades', g.quirks, "generateSfFaction('quirks')")}
          ${genBox('Rumores', g.rumors, "generateSfFaction('rumors')")}
        </div>` : '<p style="color:var(--text-muted);font-size:0.85rem;">Gera Nome Composto, Tipo, Subtipo, Liderança, Influência, Projetos, Peculiaridades e Rumores.</p>'}
      </div>
    `;
  }

  if (genId === 'gen-sector') {
    const g = state.sfGen.sector;
    return `
      <div class="gen-panel sys-sf">
        <div class="gen-header">
          <div class="gen-title"><i class="fa-solid fa-star-of-life"></i> Gerador de Setor &amp; Espaço (Starforged)</div>
          <div class="gen-controls">
            ${regionSelectHtml("if(state.sfGen.sector) generateSfSector('region')")}
            <button class="roll-btn" onclick="generateSfSector()"><i class="fa-solid fa-dice"></i> Gerar Setor</button>
            ${g ? btns('sector') : ''}
          </div>
        </div>
        ${g ? `<div class="gen-grid">
          ${genBox('Nome do Setor', g.name, "generateSfSector('name')")}
          ${genBox('Objeto Estelar', g.star, "generateSfSector('star')")}
          ${genBox(`Avistamento (${regionLabel(g.region)})`, g.sighting, "generateSfSector('sighting')")}
          ${genBox('Problemas do Setor', g.trouble, "generateSfSector('trouble')")}
          ${genBox('Perigo Espacial', g.peril, "generateSfSector('peril')")}
          ${genBox('Oportunidade Espacial', g.opp, "generateSfSector('opp')")}
        </div>` : '<p style="color:var(--text-muted);font-size:0.85rem;">Gera Nome do Setor, Objeto Estelar, Avistamento pela região, Problemas do Setor, Perigo e Oportunidade Espacial.</p>'}
      </div>
    `;
  }

  if (genId === 'gen-loctheme') {
    const g = state.sfGen.loctheme;
    return `
      <div class="gen-panel sys-sf">
        <div class="gen-header">
          <div class="gen-title"><i class="fa-solid fa-map-location-dot"></i> Gerador de Tema de Local (Starforged)</div>
          <div class="gen-controls">
            <select class="gen-select" onchange="if(this.value) generateSfLocTheme('manual', this.value)">
              <option value="">Escolher Tema...</option>
              ${SF_LOC_THEMES.map(([id, lbl]) => `<option value="${id}" ${g?.themeCat === id ? 'selected' : ''}>${lbl}</option>`).join('')}
            </select>
            <button class="roll-btn" onclick="generateSfLocTheme()"><i class="fa-solid fa-dice"></i> Gerar Tema de Local</button>
            ${g ? btns('loctheme') : ''}
          </div>
        </div>
        ${g ? `<div class="gen-grid">
          ${genBox('Tipo de Tema', g.type, "generateSfLocTheme('theme')")}
          ${genBox('Característica', g.feature, "generateSfLocTheme('feature')")}
          ${genBox('Perigo', g.peril, "generateSfLocTheme('peril')")}
          ${genBox('Oportunidade', g.opp, "generateSfLocTheme('opp')")}
        </div>` : '<p style="color:var(--text-muted);font-size:0.85rem;">Sorteia (ou permite escolher) o Tema de Local (Caótico, Fortificado, Assombrado, Infestado, Habitado, Mecânico, Arruinado, Sagrado) com Característica, Perigo e Oportunidade.</p>'}
      </div>
    `;
  }

  if (genId === 'gen-campaign') {
    const g = state.sfGen.campaign;
    return `
      <div class="gen-panel sys-sf">
        <div class="gen-header">
          <div class="gen-title"><i class="fa-solid fa-book-open"></i> Início de Campanha &amp; 14 Verdades (Starforged)</div>
          <div class="gen-controls">
            <button class="roll-btn" onclick="generateSfCampaign()"><i class="fa-solid fa-dice"></i> Gerar Campanha + Verdades</button>
            ${g ? btns('campaign') : ''}
          </div>
        </div>
        ${g ? `
          <div class="gen-grid">
            ${genBox('Ativos de Histórico', g.bg, "generateSfCampaign('bg')")}
            ${genBox('Gancho de Passado', g.backstory, "generateSfCampaign('backstory')")}
            ${genBox('Histórico da Nave', g.shipHist, "generateSfCampaign('shipHist')")}
            ${genBox('Peculiaridade da Nave', g.shipQuirk, "generateSfCampaign('shipQuirk')")}
            ${genBox('Problema do Setor', g.trouble, "generateSfCampaign('trouble')")}
            ${genBox('Incidente Incitante', g.incident, "generateSfCampaign('incident')")}
            ${genBox('Iniciar Sessão', g.session, "generateSfCampaign('session')")}
          </div>
          <div class="gen-section-title">14 Verdades do Cenário (Setting Truths)</div>
          <div class="gen-grid">
            ${(g.truths || []).map((t, idx) => genBox(
              t.name,
              t.res,
              `generateSfCampaign('truth_${idx}')`,
              (t.sub ? `Detalhe (${t.sub.roll}): ${t.sub.row.r}` : '') + (t.res.row.q ? (t.sub ? ' | ' : '') + `Gancho: ${t.res.row.q}` : '')
            )).join('')}
          </div>
        ` : '<p style="color:var(--text-muted);font-size:0.85rem;">Gera o pacote completo de Início de Campanha + as 14 Verdades do Cenário oficiais em PT-BR.</p>'}
      </div>
    `;
  }
  return '';
}

function renderStarforgedShell() {
  const totalSf = SF_FLAT_BY_CAT.reduce((a, c) => a + c.oracles.length, 0);
  return `
    <div class="split-view sys-sf">
      <aside class="cat-sidebar">
        <input id="sfFilterInput" class="search-box" type="text"
               placeholder="Filtrar ${totalSf} tabelas Starforged..."
               value="${escapeHtml(state.sfFilter)}"
               oninput="state.sfFilter=this.value;updateStarforgedGrid()" />
        <div class="sidebar-section-label">Geradores Compostos (${SF_GENS_META.length})</div>
        <div id="sfGenBtns">
          ${SF_GENS_META.map(g => `
            <button class="cat-btn ${state.sfMode === g.id ? 'active' : ''}" onclick="state.sfMode='${g.id}';state.sfFilter='';document.getElementById('sfFilterInput').value='';updateStarforgedGrid()">
              <span><i class="fa-solid ${g.icon}" style="width:17px;color:var(--sf)"></i> ${escapeHtml(g.label)}</span>
            </button>
          `).join('')}
        </div>
        <div class="sidebar-section-label">Tabelas Oficiais (${SF_FLAT_BY_CAT.length} Categorias)</div>
        <div id="sfCatBtns">
          ${SF_FLAT_BY_CAT.map((c, idx) => `
            <button class="cat-btn ${state.sfMode === 'cat' && idx === state.sfCatIdx && !state.sfFilter.trim() ? 'active' : ''}" data-sf-cat="${idx}" onclick="state.sfMode='cat';state.sfFilter='';document.getElementById('sfFilterInput').value='';state.sfCatIdx=${idx};updateStarforgedGrid()">
              <span>${escapeHtml(c.name)}</span>
              <span class="cat-count">${c.oracles.length}</span>
            </button>
          `).join('')}
        </div>
      </aside>
      <section id="sfResultsPane"></section>
    </div>
  `;
}

function updateStarforgedGrid() {
  const pane = document.getElementById('sfResultsPane');
  if (!pane) return;

  const q = state.sfFilter.trim().toLowerCase();
  document.querySelectorAll('#sfCatBtns .cat-btn').forEach(btn => {
    const idx = parseInt(btn.dataset.sfCat, 10);
    btn.classList.toggle('active', state.sfMode === 'cat' && !q && idx === state.sfCatIdx);
  });
  document.querySelectorAll('#sfGenBtns .cat-btn').forEach((btn, i) => {
    btn.classList.toggle('active', !q && state.sfMode === SF_GENS_META[i].id);
  });

  if (!q && state.sfMode !== 'cat') {
    pane.innerHTML = renderSfGenerator(state.sfMode);
    return;
  }

  const cat = SF_FLAT_BY_CAT[state.sfCatIdx] || SF_FLAT_BY_CAT[0];
  const oracles = q
    ? SF_FLAT_BY_CAT.flatMap(c => c.oracles.filter(o => (c.name + ' ' + o.path + ' ' + (o.desc || '')).toLowerCase().includes(q)))
    : cat.oracles;

  pane.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;gap:10px;flex-wrap:wrap;">
      <div>
        <h2 style="font-family:'Orbitron',sans-serif;font-size:1.03rem;color:var(--sf)">
          ${q ? `Busca em Starforged: "${escapeHtml(state.sfFilter)}"` : escapeHtml(cat.name)}
        </h2>
        ${!q && cat.desc ? `<div style="font-size:0.8rem;color:var(--text-muted);margin-top:3px;">${renderMarkdown(cat.desc)}</div>` : ''}
      </div>
      <span class="cat-count">${oracles.length} tabelas</span>
    </div>
    <div class="cards-grid">
      ${oracles.map(o => renderOracleCard(
        'sf', o.id, o.name, o.path !== o.name ? o.path : (o.dice || ''), o.table, state.sfResults[o.id],
        `rollSfOracle('${o.id.replace(/'/g, "\\'")}')`, `toggleCardTable('${o.id.replace(/'/g, "\\'")}')`,
        `sf:${o.id}`, o.desc || '', `rerollSfExtra('${o.id.replace(/'/g, "\\'")}')`
      )).join('')}
    </div>
  `;
}

// ============================================================================
// 2. SWN — 10 GERADORES TEMÁTICOS + SETOR MINIATURA QUARTZ + CATÁLOGO
// ============================================================================
function pickDistinctPair(arr) {
  const i1 = randInt(0, arr.length - 1);
  let i2 = randInt(0, arr.length - 1);
  if (i2 === i1) i2 = (i1 + 1) % arr.length;
  return [arr[i1], arr[i2]];
}

function rollSwnPoiFull(manualIdx = null) {
  const details = SWN_DATA.poiDetails || [];
  const idx = (manualIdx !== null && details[manualIdx]) ? manualIdx : randInt(0, details.length - 1);
  const poi = details[idx];
  const occ = rollOnRows(poi.occupants, '1d10');
  const comp = rollOnRows(poi.complications, '1d10');
  return { poiIdx: idx, poi, occ, comp };
}

function generateSwnPlanet(rerollField = null, manualPoiIdx = null) {
  const pt = SWN_DATA.planetTables;
  const tags = SWN_DATA.worldTags;
  let p = state.swnGen.planet;
  if (!p || !rerollField) {
    const [t1, t2] = pickDistinctPair(tags);
    p = {
      atmo: rollOnRows(pt['Atmosfera (2d6)'].rows, '2d6'),
      temp: rollOnRows(pt['Temperatura (2d6)'].rows, '2d6'),
      bio: rollOnRows(pt['Biosfera (2d6)'].rows, '2d6'),
      pop: rollOnRows(pt['População (2d6)'].rows, '2d6'),
      tech: rollOnRows(pt['Nível Tecnológico (2d6)'].rows, '2d6'),
      rel: rollOnRows(pt['Relação entre Mundos (1d8)'].rows, '1d8'),
      poiData: rollSwnPoiFull(manualPoiIdx),
      tag1: t1,
      tag2: t2
    };
  } else {
    if (rerollField === 'atmo') p.atmo = rollOnRows(pt['Atmosfera (2d6)'].rows, '2d6');
    else if (rerollField === 'temp') p.temp = rollOnRows(pt['Temperatura (2d6)'].rows, '2d6');
    else if (rerollField === 'bio') p.bio = rollOnRows(pt['Biosfera (2d6)'].rows, '2d6');
    else if (rerollField === 'pop') p.pop = rollOnRows(pt['População (2d6)'].rows, '2d6');
    else if (rerollField === 'tech') p.tech = rollOnRows(pt['Nível Tecnológico (2d6)'].rows, '2d6');
    else if (rerollField === 'rel') p.rel = rollOnRows(pt['Relação entre Mundos (1d8)'].rows, '1d8');
    else if (rerollField === 'poi') p.poiData = rollSwnPoiFull(manualPoiIdx);
    else if (rerollField === 'poiOcc') p.poiData.occ = rollOnRows(p.poiData.poi.occupants, '1d10');
    else if (rerollField === 'poiComp') p.poiData.comp = rollOnRows(p.poiData.poi.complications, '1d10');
    else if (rerollField === 'tag1') {
      let cand = pick(tags);
      while (cand === p.tag2) cand = pick(tags);
      p.tag1 = cand;
    } else if (rerollField === 'tag2') {
      let cand = pick(tags);
      while (cand === p.tag1) cand = pick(tags);
      p.tag2 = cand;
    }
  }
  state.swnGen.planet = p;
  renderMain();
}

function generateSwnXeno(rerollField = null) {
  const xt = SWN_DATA.xenocivTables;
  const lensRows = xt['Lentes Psicológicas Alienígenas (1d20)'].rows;
  let x = state.swnGen.xeno;
  if (!x || !rerollField) {
    const [l1, l2] = pickDistinctPair(lensRows);
    x = {
      body: rollWithSpecials(xt['Traço Corporal Alienígena (1d6)'].rows, {}, '1d6'),
      lens1: { roll: l1.f, row: l1 },
      lens2: { roll: l2.f, row: l2 },
      social: rollWithSpecials(xt['Estrutura Social Alienígena (1d6)'].rows, {}, '1d6')
    };
  } else {
    if (rerollField === 'body') x.body = rollWithSpecials(xt['Traço Corporal Alienígena (1d6)'].rows, {}, '1d6');
    else if (rerollField === 'lens1') {
      let l = rollOnRows(lensRows, '1d20');
      while (l.row === x.lens2.row) l = rollOnRows(lensRows, '1d20');
      x.lens1 = l;
    } else if (rerollField === 'lens2') {
      let l = rollOnRows(lensRows, '1d20');
      while (l.row === x.lens1.row) l = rollOnRows(lensRows, '1d20');
      x.lens2 = l;
    } else if (rerollField === 'social') {
      x.social = rollWithSpecials(xt['Estrutura Social Alienígena (1d6)'].rows, {}, '1d6');
    }
  }
  state.swnGen.xeno = x;
  renderMain();
}

function getBeastBehKey(role) {
  return role === 'pred' ? 'Comportamento de Predador (1d8)'
    : role === 'prey' ? 'Comportamento de Presa (1d8)'
    : 'Comportamento de Necrófago (1d8)';
}

function generateSwnBeast(rerollField = null) {
  const bt = SWN_DATA.beastTables;
  let b = state.swnGen.beast;
  const behKey = getBeastBehKey(state.swnBeastRole);
  if (!b || !rerollField) {
    b = {
      role: state.swnBeastRole,
      theme: rollWithSpecials(bt['Características Animais Básicas (1d10)'].rows, {}, '1d10'),
      body: rollWithSpecials(bt['Plano Corporal (1d6)'].rows, {}, '1d6'),
      limbs: rollOnRows(bt['Anomalia de Membros (1d6)'].rows, '1d6'),
      skin: rollOnRows(bt['Anomalia de Pele (1d6)'].rows, '1d6'),
      weapon: rollOnRows(bt['Arma Principal (1d6)'].rows, '1d6'),
      size: rollOnRows(bt['Tamanho (1d6)'].rows, '1d6'),
      beh: rollOnRows(bt[behKey].rows, '1d8'),
      reaction: rollOnRows(bt['Rolagem de Reação (2d6)'].rows, '2d6'),
      discharge: rollOnRows(bt['Descargas Nocivas (1d8)'].rows, '1d8'),
      poisonEff: rollOnRows(bt['Veneno: Efeito Principal (1d6)'].rows, '1d6'),
      poisonOnset: rollOnRows(bt['Veneno: Início da Ação (1d6)'].rows, '1d6'),
      poisonDur: rollOnRows(bt['Veneno: Duração dos Efeitos (1d6)'].rows, '1d6')
    };
  } else {
    if (rerollField === 'role') { b.role = state.swnBeastRole; b.beh = rollOnRows(bt[behKey].rows, '1d8'); }
    else if (rerollField === 'theme') b.theme = rollWithSpecials(bt['Características Animais Básicas (1d10)'].rows, {}, '1d10');
    else if (rerollField === 'body') b.body = rollWithSpecials(bt['Plano Corporal (1d6)'].rows, {}, '1d6');
    else if (rerollField === 'limbs') b.limbs = rollOnRows(bt['Anomalia de Membros (1d6)'].rows, '1d6');
    else if (rerollField === 'skin') b.skin = rollOnRows(bt['Anomalia de Pele (1d6)'].rows, '1d6');
    else if (rerollField === 'weapon') b.weapon = rollOnRows(bt['Arma Principal (1d6)'].rows, '1d6');
    else if (rerollField === 'size') b.size = rollOnRows(bt['Tamanho (1d6)'].rows, '1d6');
    else if (rerollField === 'beh') b.beh = rollOnRows(bt[behKey].rows, '1d8');
    else if (rerollField === 'reaction') b.reaction = rollOnRows(bt['Rolagem de Reação (2d6)'].rows, '2d6');
    else if (rerollField === 'discharge') b.discharge = rollOnRows(bt['Descargas Nocivas (1d8)'].rows, '1d8');
    else if (rerollField === 'poisonEff') b.poisonEff = rollOnRows(bt['Veneno: Efeito Principal (1d6)'].rows, '1d6');
    else if (rerollField === 'poisonOnset') b.poisonOnset = rollOnRows(bt['Veneno: Início da Ação (1d6)'].rows, '1d6');
    else if (rerollField === 'poisonDur') b.poisonDur = rollOnRows(bt['Veneno: Duração dos Efeitos (1d6)'].rows, '1d6');
  }
  state.swnGen.beast = b;
  renderMain();
}

function generateSwnNpc(rerollKey = null) {
  const orNpc = SWN_DATA.oneRollTables['Gerador de PNJs de Rolagem Única'] || {};
  const nt = SWN_DATA.npcTables || {};
  const allSrc = { ...orNpc, ...nt };
  let n = state.swnGen.npc;
  if (!n || !rerollKey) {
    n = {};
    Object.entries(allSrc).forEach(([k, v]) => { n[k] = rollOnRows(v.rows, v.dice); });
  } else if (allSrc[rerollKey]) {
    n[rerollKey] = rollOnRows(allSrc[rerollKey].rows, allSrc[rerollKey].dice);
  }
  state.swnGen.npc = n;
  renderMain();
}

function generateSwnPatron(rerollKey = null) {
  const orPat = SWN_DATA.oneRollTables['Gerador de Patronos de Rolagem Única'] || {};
  let p = state.swnGen.patron;
  if (!p || !rerollKey) {
    p = {};
    Object.entries(orPat).forEach(([k, v]) => { p[k] = rollOnRows(v.rows, v.dice); });
  } else if (orPat[rerollKey]) {
    p[rerollKey] = rollOnRows(orPat[rerollKey].rows, orPat[rerollKey].dice);
  }
  state.swnGen.patron = p;
  renderMain();
}

function generateSwnAdventure(rerollField = null, manualConfIdx = null, manualHazIdx = null) {
  const at = SWN_DATA.adventureTables;
  const lt = SWN_DATA.locTables;
  let a = state.swnGen.adventure;
  if (!a || !rerollField) {
    const cIdx = manualConfIdx !== null ? manualConfIdx : randInt(0, SWN_DATA.conflicts.length - 1);
    const hIdx = manualHazIdx !== null ? manualHazIdx : randInt(0, SWN_DATA.hazards.length - 1);
    const cCat = SWN_DATA.conflicts[cIdx];
    const hCat = SWN_DATA.hazards[hIdx];
    a = {
      seed: rollOnRows(SWN_DATA.adventureSeeds, '1d100'),
      cIdx, cType: cCat.type, cObj: cCat,
      sit: rollOnRows(cCat.situations, '1d10'),
      foc: rollOnRows(cCat.focuses, '1d10'),
      restraint: rollOnRows(at['A Restrição (1d20)'].rows, '1d20'),
      twist: rollOnRows(at['A Reviravolta (1d20)'].rows, '1d20'),
      hIdx, hType: hCat.type, hObj: hCat,
      hEx: rollOnRows(hCat.examples, '1d10'),
      hDg: rollOnRows(hCat.dangers, '1d10'),
      reward: rollOnRows(lt['Recompensas em Locais (1d20)'].rows, '1d20')
    };
  } else {
    if (rerollField === 'seed') a.seed = rollOnRows(SWN_DATA.adventureSeeds, '1d100');
    else if (rerollField === 'conflict') {
      const cIdx = manualConfIdx !== null ? manualConfIdx : randInt(0, SWN_DATA.conflicts.length - 1);
      const cCat = SWN_DATA.conflicts[cIdx];
      a.cIdx = cIdx; a.cType = cCat.type; a.cObj = cCat;
      a.sit = rollOnRows(cCat.situations, '1d10');
      a.foc = rollOnRows(cCat.focuses, '1d10');
    } else if (rerollField === 'sit') a.sit = rollOnRows(a.cObj.situations, '1d10');
    else if (rerollField === 'foc') a.foc = rollOnRows(a.cObj.focuses, '1d10');
    else if (rerollField === 'restraint') a.restraint = rollOnRows(at['A Restrição (1d20)'].rows, '1d20');
    else if (rerollField === 'twist') a.twist = rollOnRows(at['A Reviravolta (1d20)'].rows, '1d20');
    else if (rerollField === 'hazard') {
      const hIdx = manualHazIdx !== null ? manualHazIdx : randInt(0, SWN_DATA.hazards.length - 1);
      const hCat = SWN_DATA.hazards[hIdx];
      a.hIdx = hIdx; a.hType = hCat.type; a.hObj = hCat;
      a.hEx = rollOnRows(hCat.examples, '1d10');
      a.hDg = rollOnRows(hCat.dangers, '1d10');
    } else if (rerollField === 'hEx') a.hEx = rollOnRows(a.hObj.examples, '1d10');
    else if (rerollField === 'hDg') a.hDg = rollOnRows(a.hObj.dangers, '1d10');
    else if (rerollField === 'reward') a.reward = rollOnRows(lt['Recompensas em Locais (1d20)'].rows, '1d20');
  }
  state.swnGen.adventure = a;
  renderMain();
}

function generateSwnUrban(rerollKey = null) {
  const src = {
    ...(SWN_DATA.oneRollTables['Gerador de Encontros Urbanos de Rolagem Única'] || {}),
    'Acontecimento Civilizado (1d20)': SWN_DATA.locTables['Acontecimentos Civilizados (1d20)']
  };
  let u = state.swnGen.urban;
  if (!u || !rerollKey) {
    u = {};
    Object.entries(src).forEach(([k, v]) => { u[k] = rollOnRows(v.rows, v.dice); });
  } else if (src[rerollKey]) {
    u[rerollKey] = rollOnRows(src[rerollKey].rows, src[rerollKey].dice);
  }
  state.swnGen.urban = u;
  renderMain();
}

function generateSwnWild(rerollKey = null) {
  const src = {
    ...(SWN_DATA.oneRollTables['Gerador de Encontros Selvagens de Rolagem Única'] || {}),
    'Acontecimento Selvagem (1d20)': SWN_DATA.locTables['Acontecimentos Selvagens (1d20)']
  };
  let w = state.swnGen.wild;
  if (!w || !rerollKey) {
    w = {};
    Object.entries(src).forEach(([k, v]) => { w[k] = rollOnRows(v.rows, v.dice); });
  } else if (src[rerollKey]) {
    w[rerollKey] = rollOnRows(src[rerollKey].rows, src[rerollKey].dice);
  }
  state.swnGen.wild = w;
  renderMain();
}

function generateSwnFaction(rerollField = null, socCat = null, socIdx = null) {
  let f = state.swnGen.faction;
  if (!f || !rerollField) {
    const [t1, t2] = pickDistinctPair(SWN_DATA.factionTags);
    const soc = {};
    Object.entries(SWN_DATA.societyTables).forEach(([cat, tables]) => {
      soc[cat] = tables.map(t => ({ name: t.name, res: rollOnRows(t.rows, t.dice) }));
    });
    f = { goal: pick(SWN_DATA.factionGoals), t1, t2, soc };
  } else {
    if (rerollField === 'goal') f.goal = pick(SWN_DATA.factionGoals);
    else if (rerollField === 't1') {
      let cand = pick(SWN_DATA.factionTags);
      while (cand === f.t2) cand = pick(SWN_DATA.factionTags);
      f.t1 = cand;
    } else if (rerollField === 't2') {
      let cand = pick(SWN_DATA.factionTags);
      while (cand === f.t1) cand = pick(SWN_DATA.factionTags);
      f.t2 = cand;
    } else if (rerollField === 'soc' && socCat !== null && socIdx !== null) {
      const tbl = SWN_DATA.societyTables[socCat][socIdx];
      f.soc[socCat][socIdx] = { name: tbl.name, res: rollOnRows(tbl.rows, tbl.dice) };
    }
  }
  state.swnGen.faction = f;
  renderMain();
}

function generateSwnNames(rerollField = null) {
  const cultures = Object.keys(SWN_DATA.culturalNames || {});
  let nm = state.swnGen.names;
  const chosen = state.swnNameCulture === 'Aleatória' ? pick(cultures) : state.swnNameCulture;
  if (!nm || !rerollField || (state.swnNameCulture !== 'Aleatória' && nm.culture !== state.swnNameCulture)) {
    const cObj = SWN_DATA.culturalNames[chosen];
    nm = {
      culture: chosen,
      male: rollOnRows(cObj.male.rows, '1d100'),
      female: rollOnRows(cObj.female.rows, '1d100'),
      surname: rollOnRows(cObj.surname.rows, '1d100'),
      place: rollOnRows(cObj.place.rows, '1d100')
    };
  } else {
    const cObj = SWN_DATA.culturalNames[nm.culture];
    if (rerollField === 'male') nm.male = rollOnRows(cObj.male.rows, '1d100');
    else if (rerollField === 'female') nm.female = rollOnRows(cObj.female.rows, '1d100');
    else if (rerollField === 'surname') nm.surname = rollOnRows(cObj.surname.rows, '1d100');
    else if (rerollField === 'place') nm.place = rollOnRows(cObj.place.rows, '1d100');
  }
  state.swnGen.names = nm;
  renderMain();
}

// 2.8 Polidades & Missões Trans-humanas (NOVO)
function generateSwnPolity(rerollKey = null) {
  const pt = SWN_DATA.polityTables || {};
  let pol = state.swnGen.polity;
  if (!pol || !rerollKey) {
    pol = {};
    Object.entries(pt).forEach(([k, v]) => { pol[k] = rollWithSpecials(v.rows, {}, v.dice); });
  } else if (pt[rerollKey]) {
    pol[rerollKey] = rollWithSpecials(pt[rerollKey].rows, {}, pt[rerollKey].dice);
  }
  state.swnGen.polity = pol;
  renderMain();
}

// 2.9 Herói / Tripulante Rápido SWN (NOVO)
function generateSwnQuickChar(rerollField = null) {
  const qt = SWN_DATA.quickCharTables || {};
  const fociList = SWN_DATA.quickCharFoci || [];
  const cultures = Object.keys(SWN_DATA.culturalNames || {});
  let qc = state.swnGen.quickchar;
  if (!qc || !rerollField) {
    const arch = rollOnRows(qt['Arquétipo de Personagem (1d8)'].rows, '1d8');
    const cult = pick(cultures);
    const cObj = SWN_DATA.culturalNames[cult];
    const first = rollOnRows(randInt(0, 1) ? cObj.male.rows : cObj.female.rows, '1d100');
    const sur = rollOnRows(cObj.surname.rows, '1d100');
    const isPsi = /psíquico/i.test(arch.row.r);
    const fociEntry = fociList[arch.roll - 1] || fociList[0];
    qc = {
      name: `${first.row.r} ${sur.row.r} (${cult})`,
      arch,
      bg: rollOnRows(qt['Antecedente & Perícias (1d20)'].rows, '1d20'),
      foci: fociEntry ? rollOnRows(fociEntry.rows, '1d6') : null,
      hobby: rollOnRows(qt['Perícia Bônus de Interesse (1d20)'].rows, '1d20'),
      psi1: isPsi ? rollOnRows(qt['Disciplina Psíquica Inicial (1d6)'].rows, '1d6') : null,
      psi2: isPsi ? rollOnRows(qt['Disciplina Psíquica Inicial (1d6)'].rows, '1d6') : null
    };
  } else {
    if (rerollField === 'name') {
      const cult = pick(cultures);
      const cObj = SWN_DATA.culturalNames[cult];
      const first = rollOnRows(randInt(0, 1) ? cObj.male.rows : cObj.female.rows, '1d100');
      const sur = rollOnRows(cObj.surname.rows, '1d100');
      qc.name = `${first.row.r} ${sur.row.r} (${cult})`;
    } else if (rerollField === 'arch') {
      qc.arch = rollOnRows(qt['Arquétipo de Personagem (1d8)'].rows, '1d8');
      const fociEntry = fociList[qc.arch.roll - 1] || fociList[0];
      qc.foci = fociEntry ? rollOnRows(fociEntry.rows, '1d6') : null;
      const isPsi = /psíquico/i.test(qc.arch.row.r);
      qc.psi1 = isPsi ? rollOnRows(qt['Disciplina Psíquica Inicial (1d6)'].rows, '1d6') : null;
      qc.psi2 = isPsi ? rollOnRows(qt['Disciplina Psíquica Inicial (1d6)'].rows, '1d6') : null;
    } else if (rerollField === 'bg') qc.bg = rollOnRows(qt['Antecedente & Perícias (1d20)'].rows, '1d20');
    else if (rerollField === 'foci') {
      const fociEntry = fociList[qc.arch.roll - 1] || fociList[0];
      if (fociEntry) qc.foci = rollOnRows(fociEntry.rows, '1d6');
    } else if (rerollField === 'hobby') qc.hobby = rollOnRows(qt['Perícia Bônus de Interesse (1d20)'].rows, '1d20');
  }
  state.swnGen.quickchar = qc;
  renderMain();
}

// 2.10 Setor Miniatura SWN → Quartz (NOVO)
function generateSwnMiniSector(count = 8) {
  const pt = SWN_DATA.planetTables;
  const tags = SWN_DATA.worldTags;
  const cultures = Object.keys(SWN_DATA.culturalNames || {});
  const systems = Array.from({ length: count }, (_, idx) => {
    const cult = pick(cultures);
    const cObj = SWN_DATA.culturalNames[cult];
    const sysName = rollOnRows(cObj.place.rows, '1d100').row.r;
    const [t1, t2] = pickDistinctPair(tags);
    const poi = rollSwnPoiFull();
    const hex = `0${randInt(1, 8)}0${randInt(1, 9)}`;
    return {
      idx: idx + 1,
      hex,
      name: sysName,
      culture: cult,
      atmo: rollOnRows(pt['Atmosfera (2d6)'].rows, '2d6').row.r,
      temp: rollOnRows(pt['Temperatura (2d6)'].rows, '2d6').row.r,
      bio: rollOnRows(pt['Biosfera (2d6)'].rows, '2d6').row.r,
      pop: rollOnRows(pt['População (2d6)'].rows, '2d6').row.r,
      tech: rollOnRows(pt['Nível Tecnológico (2d6)'].rows, '2d6').row.r,
      t1, t2,
      poi: `${poi.poi.name} (${poi.occ.row.r} · ${poi.comp.row.r})`
    };
  });
  state.swnGen.minisector = systems;
  renderMain();
}

function copyMiniSectorQuartz() {
  const list = state.swnGen.minisector;
  if (!list || !list.length) return;
  const md = ['# Setor Estelar Gerado (SWN)\n']
    .concat(list.map(s =>
      `## ${s.hex} — ${s.name}\n` +
      `- **Atmosfera:** ${s.atmo} | **Clima:** ${s.temp} | **Biosfera:** ${s.bio}\n` +
      `- **População:** ${s.pop} | **NT:** ${s.tech}\n` +
      `- **Tags:** [[${s.t1.name}]], [[${s.t2.name}]]\n` +
      `- **POI:** ${s.poi}\n`
    )).join('\n');
  copyTextSafe(md).then(ok => {
    showRollToast('swn', 'Setor Miniatura (Quartz)', ok ? 'Copiado!' : '!', 'Markdown formatado com wikilinks pronto para o Inúmeras Estrelas.');
  });
}

function saveSwnGenToJournal(genKey, pinned = false) {
  const g = state.swnGen[genKey];
  if (!g) return;
  let title = '', body = '';
  if (genKey === 'planet') {
    title = 'Planeta & Setor (SWN)';
    body = `Tags: ${g.tag1.num}. ${g.tag1.name} + ${g.tag2.num}. ${g.tag2.name} | Atmosfera: ${g.atmo.row.r} | Temp: ${g.temp.row.r} | Biosfera: ${g.bio.row.r} | Pop: ${g.pop.row.r} | NT: ${g.tech.row.r} | Relação: ${g.rel.row.r} | POI: ${g.poiData.poi.name} (Ocupantes: ${g.poiData.occ.row.r}; Complicação: ${g.poiData.comp.row.r})`;
  } else if (genKey === 'xeno') {
    title = 'Espécie Alienígena (SWN)';
    body = `Corpo: ${formatResultPlain(g.body)} (${g.body.row.d || ''}) | Lente 1: ${g.lens1.row.r} | Lente 2: ${g.lens2.row.r} | Estrutura Social: ${formatResultPlain(g.social)}`;
  } else if (genKey === 'beast') {
    title = 'Fauna / Besta (SWN)';
    body = `Tema: ${formatResultPlain(g.theme)} | Plano: ${formatResultPlain(g.body)} | Membros: ${g.limbs.row.r} | Pele: ${g.skin.row.r} | Arma: ${g.weapon.row.r} | Tamanho: ${g.size.row.r} | Comportamento: ${g.beh.row.r} | Reação: ${g.reaction.row.r}` +
      (state.swnBeastIncludeSpecial ? ` | Descarga: ${g.discharge.row.r} | Veneno: ${g.poisonEff.row.r} (Início ${g.poisonOnset.row.r}, Duração ${g.poisonDur.row.r})` : '');
  } else if (genKey === 'npc') {
    title = 'PNJ Completo (SWN)';
    body = Object.entries(g).map(([k, v]) => `${k.replace(/\s*\([^)]+\)/, '')}: ${v.row.r}`).join(' | ');
  } else if (genKey === 'patron') {
    title = 'Patrono & Contrato (SWN)';
    body = Object.entries(g).map(([k, v]) => `${k.replace(/\s*\([^)]+\)/, '')}: ${v.row.r}`).join(' | ');
  } else if (genKey === 'adventure') {
    title = 'Aventura Completa (SWN)';
    body = `Semente #${g.seed.roll}: ${g.seed.row.r}\nConflito [${g.cType}]: ${g.sit.row.r} → ${g.foc.row.r}\nRestrição: ${g.restraint.row.r} | Reviravolta: ${g.twist.row.r}\nPerigo [${g.hType}]: ${g.hEx.row.r} (${g.hDg.row.r}) | Recompensa: ${g.reward.row.r}`;
  } else if (genKey === 'urban') {
    title = 'Encontro Urbano (SWN)';
    body = Object.entries(g).map(([k, v]) => `${k.replace(/\s*\([^)]+\)/, '')}: ${v.row.r}`).join(' | ');
  } else if (genKey === 'wild') {
    title = 'Encontro Selvagem (SWN)';
    body = Object.entries(g).map(([k, v]) => `${k.replace(/\s*\([^)]+\)/, '')}: ${v.row.r}`).join(' | ');
  } else if (genKey === 'faction') {
    title = 'Facção & Sociedade (SWN)';
    const socStr = Object.entries(g.soc || {}).map(([cat, arr]) =>
      `${cat}: ` + arr.map(it => `${it.name.replace(/\s*\([^)]+\)/, '')}=${it.res.row.r}`).join('; ')
    ).join(' | ');
    body = `Objetivo: ${g.goal.name} | Tags: ${g.t1.name}, ${g.t2.name}\nSociedade — ${socStr}`;
  } else if (genKey === 'names') {
    title = `Nomes (${g.culture})`;
    body = `Masc: ${g.male.row.r} ${g.surname.row.r} | Fem: ${g.female.row.r} ${g.surname.row.r} | Local: ${g.place.row.r}`;
  } else if (genKey === 'polity') {
    title = 'Polidade & Missão Trans-humana (SWN)';
    body = Object.entries(g).map(([k, v]) => `${k.replace(/\s*\([^)]+\)/, '')}: ${formatResultPlain(v)}`).join(' | ');
  } else if (genKey === 'quickchar') {
    title = `Herói Rápido (SWN): ${g.name}`;
    body = `Arquétipo: ${g.arch.row.r} (${g.arch.row.d}) | Antecedente: ${g.bg.row.r} (${g.bg.row.d}) | Foco: ${g.foci?.row.r || '—'} | Bônus: ${g.hobby.row.r}` +
      (g.psi1 ? ` | Psi: ${g.psi1.row.r}, ${g.psi2.row.r}` : '');
  } else if (genKey === 'minisector') {
    title = `Setor Miniatura (${g.length} Sistemas)`;
    body = g.map(s => `[${s.hex}] ${s.name} (${s.tech}, ${s.t1.name} + ${s.t2.name})`).join(' | ');
  }
  logRoll('swn', title, body, pinned);
  showRollToast('swn', pinned ? `Fixado: ${title}` : `Salvo: ${title}`, 'Diário', body);
}

function renderWorldTagBox(tag, label, rerollJs = null) {
  return `
    <div class="world-tag-card">
      <div class="wt-head">
        <span class="wt-name">${label}: ${tag.num}. ${escapeHtml(tag.name)}</span>
        ${rerollJs ? `<button class="reroll-mini" title="Re-rolar ${label}" onclick="${rerollJs}"><i class="fa-solid fa-rotate"></i></button>` : ''}
      </div>
      <div class="wt-desc">${escapeHtml(tag.desc)}</div>
      <div class="wt-lists">
        <div><strong>Inimigos</strong><span>${escapeHtml(tag.enemies.join(' • '))}</span></div>
        <div><strong>Amigos</strong><span>${escapeHtml(tag.friends.join(' • '))}</span></div>
        <div><strong>Complicações</strong><span>${escapeHtml(tag.complications.join(' • '))}</span></div>
        <div><strong>Coisas</strong><span>${escapeHtml(tag.things.join(' • '))}</span></div>
        <div><strong>Lugares</strong><span>${escapeHtml(tag.places.join(' • '))}</span></div>
      </div>
    </div>
  `;
}

function renderSwnShell() {
  const navItems = [
    { group: 'Geradores Temáticos (10)' },
    { id: 'gen-planet',     label: 'Planeta & Setor',     icon: 'fa-globe' },
    { id: 'gen-minisector', label: 'Setor Miniatura (Quartz)', icon: 'fa-diagram-project' },
    { id: 'gen-xeno',       label: 'Espécies Alienígenas', icon: 'fa-dna' },
    { id: 'gen-beast',      label: 'Fauna & Bestas',      icon: 'fa-dragon' },
    { id: 'gen-npc',        label: 'PNJ & Patrono',       icon: 'fa-user-astronaut' },
    { id: 'gen-quickchar',  label: 'Herói Rápido',        icon: 'fa-user-plus' },
    { id: 'gen-adventure',  label: 'Aventura & Encontros', icon: 'fa-compass' },
    { id: 'gen-polity',     label: 'Polidades Trans-hum.', icon: 'fa-microchip' },
    { id: 'gen-faction',    label: 'Facção & Sociedade',  icon: 'fa-sitemap' },
    { id: 'gen-names',      label: 'Nomes Culturais (10)', icon: 'fa-signature' },
    { group: 'Catálogo Completo SWN' },
    { id: 'tbl-worldtags',  label: '100 World Tags',      icon: 'fa-tags' },
    { id: 'tbl-all',        label: `Todas as Tabelas (${SWN_ALL_TABLES.length})`, icon: 'fa-table-list' }
  ];

  return `
    <div class="split-view sys-swn">
      <aside class="cat-sidebar">
        ${navItems.map(it => it.group
          ? `<div class="sidebar-section-label">${escapeHtml(it.group)}</div>`
          : `<button class="cat-btn ${state.swnSection === it.id ? 'active' : ''}" onclick="state.swnSection='${it.id}';renderMain()">
               <span><i class="fa-solid ${it.icon}" style="width:18px;color:var(--swn)"></i> ${escapeHtml(it.label)}</span>
             </button>`
        ).join('')}
      </aside>
      <section id="swnContentPane">${renderSwnSection()}</section>
    </div>
  `;
}

function renderSwnSection() {
  const sec = state.swnSection;
  const btns = (key) => saveGenBtns('swn', `(p => saveSwnGenToJournal('${key}', p))`);

  if (sec === 'gen-planet') {
    const p = state.swnGen.planet;
    const pois = SWN_DATA.poiDetails || [];
    return `
      <div class="gen-panel sys-swn">
        <div class="gen-header">
          <div class="gen-title"><i class="fa-solid fa-globe"></i> Gerador de Planeta &amp; Setor (SWN)</div>
          <div class="gen-controls">
            <select class="gen-select" onchange="if(this.value!=='') generateSwnPlanet('poi', parseInt(this.value,10))">
              <option value="">POI Manual...</option>
              ${pois.map((po, i) => `<option value="${i}" ${p?.poiData?.poiIdx === i ? 'selected' : ''}>${escapeHtml(po.name)}</option>`).join('')}
            </select>
            <button class="roll-btn" onclick="generateSwnPlanet()"><i class="fa-solid fa-dice"></i> Gerar Planeta Completo</button>
            ${p ? btns('planet') : ''}
          </div>
        </div>
        ${p ? `
          <div class="gen-grid">
            ${genBox('Atmosfera', p.atmo, "generateSwnPlanet('atmo')")}
            ${genBox('Temperatura', p.temp, "generateSwnPlanet('temp')")}
            ${genBox('Biosfera / Ecologia', p.bio, "generateSwnPlanet('bio')")}
            ${genBox('População', p.pop, "generateSwnPlanet('pop')")}
            ${genBox('Nível Tecnológico', p.tech, "generateSwnPlanet('tech')")}
            ${genBox('Relação entre Mundos', p.rel, "generateSwnPlanet('rel')")}
            ${genBox('Ponto de Interesse', { roll: p.poiData.poi.f, row: { r: p.poiData.poi.name } }, "generateSwnPlanet('poi')")}
            ${genBox('POI: Ocupantes', p.poiData.occ, "generateSwnPlanet('poiOcc')")}
            ${genBox('POI: Complicação', p.poiData.comp, "generateSwnPlanet('poiComp')")}
          </div>
          ${renderWorldTagBox(p.tag1, 'World Tag 1', "generateSwnPlanet('tag1')")}
          ${renderWorldTagBox(p.tag2, 'World Tag 2', "generateSwnPlanet('tag2')")}
        ` : '<p style="color:var(--text-muted);font-size:0.85rem;">Gera Atmosfera, Temperatura, Biosfera, População, Nível Tecnológico, Relação entre Mundos, Ponto de Interesse (com re-rolagem granular de Ocupantes & Complicação) e 2 World Tags independentes.</p>'}
      </div>
    `;
  }

  if (sec === 'gen-minisector') {
    const list = state.swnGen.minisector;
    return `
      <div class="gen-panel sys-swn">
        <div class="gen-header">
          <div class="gen-title"><i class="fa-solid fa-diagram-project"></i> Gerador de Setor Miniatura (SWN → Quartz)</div>
          <div class="gen-controls">
            <button class="roll-btn" onclick="generateSwnMiniSector(6)"><i class="fa-solid fa-dice"></i> Gerar 6 Sistemas</button>
            <button class="qbtn sys" onclick="generateSwnMiniSector(8)">8 Sistemas</button>
            <button class="qbtn sys" onclick="generateSwnMiniSector(10)">10 Sistemas</button>
            ${list ? `<button class="qbtn sys" onclick="copyMiniSectorQuartz()"><i class="fa-regular fa-copy"></i> Copiar MD (Quartz)</button>${btns('minisector')}` : ''}
          </div>
        </div>
        ${list ? `
          <div class="gen-grid">
            ${list.map(s => `
              <div class="sector-sys-card">
                <div class="sector-sys-title"><span>${s.hex} · ${escapeHtml(s.name)}</span><span style="font-size:0.72rem;color:var(--text-muted)">${escapeHtml(s.culture.split('/')[0])}</span></div>
                <div class="gen-box-sub"><strong style="color:var(--text-white)">${escapeHtml(s.t1.name)} + ${escapeHtml(s.t2.name)}</strong></div>
                <div class="gen-box-sub">${escapeHtml(s.atmo)} · ${escapeHtml(s.temp)} · ${escapeHtml(s.bio)}</div>
                <div class="gen-box-sub">Pop: ${escapeHtml(s.pop)} · NT: ${escapeHtml(s.tech)}</div>
                <div class="gen-box-sub" style="color:var(--text-soft)">POI: ${escapeHtml(s.poi)}</div>
              </div>
            `).join('')}
          </div>
        ` : '<p style="color:var(--text-muted);font-size:0.85rem;">Gera rapidamente um aglomerado de 6 a 10 sistemas estelares prontos e exportáveis em Markdown compatível com wikilinks do Quartz (`inumeras-estrelas`).</p>'}
      </div>
    `;
  }

  if (sec === 'gen-xeno') {
    const x = state.swnGen.xeno;
    return `
      <div class="gen-panel sys-swn">
        <div class="gen-header">
          <div class="gen-title"><i class="fa-solid fa-dna"></i> Gerador de Espécies Alienígenas (Xenocivilizações)</div>
          <div class="gen-controls">
            <button class="roll-btn" onclick="generateSwnXeno()"><i class="fa-solid fa-dice"></i> Gerar Espécie Alienígena</button>
            ${x ? btns('xeno') : ''}
          </div>
        </div>
        ${x ? `<div class="gen-grid">
          ${genBox('Traço Corporal Alienígena', x.body, "generateSwnXeno('body')")}
          ${genBox('Estrutura Social', x.social, "generateSwnXeno('social')")}
          ${genBox('Lente Psicológica 1', x.lens1, "generateSwnXeno('lens1')")}
          ${genBox('Lente Psicológica 2', x.lens2, "generateSwnXeno('lens2')")}
        </div>` : '<p style="color:var(--text-muted);font-size:0.85rem;">Gera Morfologia Corporal (1d6, expandindo Híbrido no 6), 2 Lentes Psicológicas (2×1d20) e Estrutura Social (1d6, expandindo Multipolar apenas no 5–6).</p>'}
      </div>
    `;
  }

  if (sec === 'gen-beast') {
    const b = state.swnGen.beast;
    return `
      <div class="gen-panel sys-swn">
        <div class="gen-header">
          <div class="gen-title"><i class="fa-solid fa-dragon"></i> Gerador de Fauna &amp; Bestas (Narrativo)</div>
          <div class="gen-controls">
            <select class="gen-select" onchange="state.swnBeastRole=this.value;if(state.swnGen.beast) generateSwnBeast('role')">
              <option value="pred" ${state.swnBeastRole === 'pred' ? 'selected' : ''}>Papel: Predador (1d8)</option>
              <option value="prey" ${state.swnBeastRole === 'prey' ? 'selected' : ''}>Papel: Presa (1d8)</option>
              <option value="scav" ${state.swnBeastRole === 'scav' ? 'selected' : ''}>Papel: Necrófago (1d8)</option>
            </select>
            <label class="toggle-pill">
              <input type="checkbox" ${state.swnBeastIncludeSpecial ? 'checked' : ''} onchange="state.swnBeastIncludeSpecial=this.checked;renderMain()" />
              Habilidades Especiais (Descarga + Veneno)
            </label>
            <button class="roll-btn" onclick="generateSwnBeast()"><i class="fa-solid fa-dice"></i> Gerar Criatura</button>
            ${b ? btns('beast') : ''}
          </div>
        </div>
        ${b ? `
          <div class="gen-section-title">Aparência &amp; Anatomia</div>
          <div class="gen-grid">
            ${genBox('Tema Biológico', b.theme, "generateSwnBeast('theme')")}
            ${genBox('Plano Corporal', b.body, "generateSwnBeast('body')")}
            ${genBox('Anomalia de Membros', b.limbs, "generateSwnBeast('limbs')")}
            ${genBox('Anomalia de Pele', b.skin, "generateSwnBeast('skin')")}
            ${genBox('Arma Principal', b.weapon, "generateSwnBeast('weapon')")}
            ${genBox('Tamanho', b.size, "generateSwnBeast('size')")}
          </div>
          <div class="gen-section-title">Comportamento &amp; Hábitos</div>
          <div class="gen-grid">
            ${genBox(`Comportamento (${state.swnBeastRole === 'pred' ? 'Predador' : state.swnBeastRole === 'prey' ? 'Presa' : 'Necrófago'})`, b.beh, "generateSwnBeast('beh')")}
            ${genBox('Rolagem de Reação (2d6)', b.reaction, "generateSwnBeast('reaction')")}
          </div>
          ${state.swnBeastIncludeSpecial ? `
            <div class="gen-section-title">Habilidades Especiais (Opcional)</div>
            <div class="gen-grid">
              ${genBox('Descarga Nociva', b.discharge, "generateSwnBeast('discharge')")}
              ${genBox('Veneno: Efeito Principal', b.poisonEff, "generateSwnBeast('poisonEff')")}
              ${genBox('Veneno: Início da Ação', b.poisonOnset, "generateSwnBeast('poisonOnset')")}
              ${genBox('Veneno: Duração', b.poisonDur, "generateSwnBeast('poisonDur')")}
            </div>
          ` : ''}
        ` : '<p style="color:var(--text-muted);font-size:0.85rem;">Gera morfologia, anatomia completa, comportamento ecológico, Reação (2d6) e Habilidades Especiais — expandindo Híbridos (9–10) e Plano Duplo (6) somente quando sorteados.</p>'}
      </div>
    `;
  }

  if (sec === 'gen-npc') {
    const n = state.swnGen.npc;
    const p = state.swnGen.patron;
    return `
      <div class="gen-panel sys-swn">
        <div class="gen-header">
          <div class="gen-title"><i class="fa-solid fa-user-astronaut"></i> PNJ Completo (Interação + Rolagem Única)</div>
          <div class="gen-controls">
            <button class="roll-btn" onclick="generateSwnNpc()"><i class="fa-solid fa-dice"></i> Gerar PNJ Completo</button>
            ${n ? btns('npc') : ''}
          </div>
        </div>
        ${n ? `<div class="gen-grid">${Object.entries(n).map(([k, v]) => genBox(k.replace(/\s*\([^)]+\)/, ''), v, `generateSwnNpc('${k.replace(/'/g, "\\'")}')`)).join('')}</div>`
          : '<p style="color:var(--text-muted);font-size:0.85rem;">Combina as 6 tabelas de Rolagem Única com as 6 tabelas de Interação Social.</p>'}
      </div>
      <div class="gen-panel sys-swn">
        <div class="gen-header">
          <div class="gen-title"><i class="fa-solid fa-briefcase"></i> Patrono &amp; Contrato (Rolagem Única)</div>
          <div class="gen-controls">
            <button class="roll-btn" onclick="generateSwnPatron()"><i class="fa-solid fa-dice"></i> Gerar Patrono</button>
            ${p ? btns('patron') : ''}
          </div>
        </div>
        ${p ? `<div class="gen-grid">${Object.entries(p).map(([k, v]) => genBox(k.replace(/\s*\([^)]+\)/, ''), v, `generateSwnPatron('${k.replace(/'/g, "\\'")}')`)).join('')}</div>`
          : '<p style="color:var(--text-muted);font-size:0.85rem;">Gera Disposição, Confiabilidade, Desafio, Força Opositora, Recompensa Não-Monetária e Complicação.</p>'}
      </div>
    `;
  }

  if (sec === 'gen-quickchar') {
    const q = state.swnGen.quickchar;
    return `
      <div class="gen-panel sys-swn">
        <div class="gen-header">
          <div class="gen-title"><i class="fa-solid fa-user-plus"></i> Herói / Tripulante Rápido (SWN Cap. 2.6)</div>
          <div class="gen-controls">
            <button class="roll-btn" onclick="generateSwnQuickChar()"><i class="fa-solid fa-dice"></i> Gerar Herói Completo</button>
            ${q ? btns('quickchar') : ''}
          </div>
        </div>
        ${q ? `<div class="gen-grid">
          ${genBox('Nome Sugerido', { roll: 'Cult.', row: { r: q.name } }, "generateSwnQuickChar('name')")}
          ${genBox('Arquétipo & Atributos', q.arch, "generateSwnQuickChar('arch')")}
          ${genBox('Antecedente & Perícias-0', q.bg, "generateSwnQuickChar('bg')")}
          ${q.foci ? genBox('Focos de 1º Nível', q.foci, "generateSwnQuickChar('foci')") : ''}
          ${genBox('Perícia Bônus de Interesse', q.hobby, "generateSwnQuickChar('hobby')")}
          ${q.psi1 ? genBox('Disciplina Psíquica 1', q.psi1, "generateSwnQuickChar('arch')") : ''}
          ${q.psi2 ? genBox('Disciplina Psíquica 2', q.psi2, "generateSwnQuickChar('arch')") : ''}
        </div>` : '<p style="color:var(--text-muted);font-size:0.85rem;">Cria instantaneamente um personagem/substituto completo com Arquétipo (atributos, PV, BBA), Antecedente, Focos, Perícia Bônus e Disciplinas (para Psíquicos).</p>'}
      </div>
    `;
  }

  if (sec === 'gen-adventure') {
    const a = state.swnGen.adventure;
    const u = state.swnGen.urban;
    const w = state.swnGen.wild;
    const confs = SWN_DATA.conflicts || [];
    const hazs = SWN_DATA.hazards || [];
    return `
      <div class="gen-panel sys-swn">
        <div class="gen-header">
          <div class="gen-title"><i class="fa-solid fa-compass"></i> Aventura Completa (SWN)</div>
          <div class="gen-controls">
            <select class="gen-select" onchange="if(this.value!=='') generateSwnAdventure('conflict', parseInt(this.value,10))">
              <option value="">Conflito Manual...</option>
              ${confs.map((c, i) => `<option value="${i}" ${a?.cIdx === i ? 'selected' : ''}>${escapeHtml(c.type)}</option>`).join('')}
            </select>
            <select class="gen-select" onchange="if(this.value!=='') generateSwnAdventure('hazard', null, parseInt(this.value,10))">
              <option value="">Perigo Manual...</option>
              ${hazs.map((h, i) => `<option value="${i}" ${a?.hIdx === i ? 'selected' : ''}>${escapeHtml(h.type)}</option>`).join('')}
            </select>
            <button class="roll-btn" onclick="generateSwnAdventure()"><i class="fa-solid fa-dice"></i> Gerar Aventura</button>
            ${a ? btns('adventure') : ''}
          </div>
        </div>
        ${a ? `<div class="gen-grid">
          ${genBox('Semente de Aventura', a.seed, "generateSwnAdventure('seed')")}
          ${genBox(`Conflito [${a.cType}] — Situação`, a.sit, "generateSwnAdventure('sit')")}
          ${genBox(`Conflito [${a.cType}] — Foco`, a.foc, "generateSwnAdventure('foc')")}
          ${genBox('A Restrição', a.restraint, "generateSwnAdventure('restraint')")}
          ${genBox('A Reviravolta', a.twist, "generateSwnAdventure('twist')")}
          ${genBox(`Perigo [${a.hType}] — Exemplo`, a.hEx, "generateSwnAdventure('hEx')")}
          ${genBox(`Perigo [${a.hType}] — Ameaça`, a.hDg, "generateSwnAdventure('hDg')")}
          ${genBox('Recompensa em Local', a.reward, "generateSwnAdventure('reward')")}
        </div>` : '<p style="color:var(--text-muted);font-size:0.85rem;">Sorteia (ou permite escolher o tipo de) Conflito e Perigo, Semente, Restrição, Reviravolta e Recompensa, com re-rolagem granular de cada subcampo.</p>'}
      </div>
      <div class="gen-panel sys-swn">
        <div class="gen-header">
          <div class="gen-title"><i class="fa-solid fa-building"></i> Encontro Urbano</div>
          <div class="gen-controls">
            <button class="roll-btn" onclick="generateSwnUrban()"><i class="fa-solid fa-dice"></i> Gerar Encontro Urbano</button>
            ${u ? btns('urban') : ''}
          </div>
        </div>
        ${u ? `<div class="gen-grid">${Object.entries(u).map(([k, v]) => genBox(k.replace(/\s*\([^)]+\)/, ''), v, `generateSwnUrban('${k.replace(/'/g, "\\'")}')`)).join('')}</div>`
          : '<p style="color:var(--text-muted);font-size:0.85rem;">Combina os 6 dados de Encontro Urbano (d4–d20) com Acontecimento Civilizado (1d20).</p>'}
      </div>
      <div class="gen-panel sys-swn">
        <div class="gen-header">
          <div class="gen-title"><i class="fa-solid fa-tree"></i> Encontro Selvagem</div>
          <div class="gen-controls">
            <button class="roll-btn" onclick="generateSwnWild()"><i class="fa-solid fa-dice"></i> Gerar Encontro Selvagem</button>
            ${w ? btns('wild') : ''}
          </div>
        </div>
        ${w ? `<div class="gen-grid">${Object.entries(w).map(([k, v]) => genBox(k.replace(/\s*\([^)]+\)/, ''), v, `generateSwnWild('${k.replace(/'/g, "\\'")}')`)).join('')}</div>`
          : '<p style="color:var(--text-muted);font-size:0.85rem;">Combina os 6 dados de Encontro Selvagem (d4–d20) com Acontecimento Selvagem (1d20).</p>'}
      </div>
    `;
  }

  if (sec === 'gen-polity') {
    const pol = state.swnGen.polity;
    return `
      <div class="gen-panel sys-swn">
        <div class="gen-header">
          <div class="gen-title"><i class="fa-solid fa-microchip"></i> Polidades &amp; Missões Trans-humanas (SWN Cap. 13.4)</div>
          <div class="gen-controls">
            <button class="roll-btn" onclick="generateSwnPolity()"><i class="fa-solid fa-dice"></i> Gerar Polidade &amp; Missão</button>
            ${pol ? btns('polity') : ''}
          </div>
        </div>
        ${pol ? `<div class="gen-grid">
          ${Object.entries(pol).map(([k, v]) => genBox(k.replace(/\s*\([^)]+\)/, ''), v, `generateSwnPolity('${k.replace(/'/g, "\\'")}')`)).join('')}
        </div>` : '<p style="color:var(--text-muted);font-size:0.85rem;">Gera Ideal Vital da Polidade (1d20) + Missão Trans-humana completa de Rolagem Única (d4 a d20, resolvendo sub-rolagem 1d6 nos resultados 7–8 automaticamente).</p>'}
      </div>
    `;
  }

  if (sec === 'gen-faction') {
    const f = state.swnGen.faction;
    return `
      <div class="gen-panel sys-swn">
        <div class="gen-header">
          <div class="gen-title"><i class="fa-solid fa-sitemap"></i> Gerador de Facção &amp; Sociedade (SWN)</div>
          <div class="gen-controls">
            <button class="roll-btn" onclick="generateSwnFaction()"><i class="fa-solid fa-dice"></i> Gerar Facção &amp; Sociedade</button>
            ${f ? btns('faction') : ''}
          </div>
        </div>
        ${f ? `
          <div class="gen-grid" style="margin-bottom:12px;">
            <div class="gen-box">
              <div class="gen-box-head"><span class="gen-box-label">Objetivo da Facção</span><button class="reroll-mini" onclick="generateSwnFaction('goal')"><i class="fa-solid fa-rotate"></i></button></div>
              <div class="gen-box-val">${escapeHtml(f.goal.name)}</div>
              <div class="gen-box-sub">${renderMarkdown(f.goal.desc)}</div>
            </div>
            <div class="gen-box">
              <div class="gen-box-head"><span class="gen-box-label">Tag de Facção 1</span><button class="reroll-mini" onclick="generateSwnFaction('t1')"><i class="fa-solid fa-rotate"></i></button></div>
              <div class="gen-box-val">${escapeHtml(f.t1.name)}</div>
              <div class="gen-box-sub">${renderMarkdown(f.t1.desc)}</div>
            </div>
            <div class="gen-box">
              <div class="gen-box-head"><span class="gen-box-label">Tag de Facção 2</span><button class="reroll-mini" onclick="generateSwnFaction('t2')"><i class="fa-solid fa-rotate"></i></button></div>
              <div class="gen-box-val">${escapeHtml(f.t2.name)}</div>
              <div class="gen-box-sub">${renderMarkdown(f.t2.desc)}</div>
            </div>
          </div>
          ${Object.entries(f.soc).map(([cat, items]) => `
            <div class="gen-section-title" style="color:var(--swn)">${escapeHtml(cat)}</div>
            <div class="gen-grid">
              ${items.map((it, idx) => genBox(it.name.replace(/\s*\([^)]+\)/, ''), it.res, `generateSwnFaction('soc', '${cat.replace(/'/g, "\\'")}', ${idx})`)).join('')}
            </div>
          `).join('')}
        ` : '<p style="color:var(--text-muted);font-size:0.85rem;">Gera Facção (Objetivo + 2 Tags) e Sociedade Completa (25 tabelas) — salvando tudo no Diário.</p>'}
      </div>
    `;
  }

  if (sec === 'gen-names') {
    const nm = state.swnGen.names;
    const cultures = Object.keys(SWN_DATA.culturalNames || {});
    return `
      <div class="gen-panel sys-swn">
        <div class="gen-header">
          <div class="gen-title"><i class="fa-solid fa-signature"></i> Gerador de Nomes Culturais (SWN)</div>
          <div class="gen-controls">
            <select class="gen-select" onchange="state.swnNameCulture=this.value;if(state.swnGen.names) generateSwnNames()">
              <option value="Aleatória" ${state.swnNameCulture === 'Aleatória' ? 'selected' : ''}>Cultura: Aleatória (todas as 10)</option>
              ${cultures.map(c => `<option value="${escapeHtml(c)}" ${state.swnNameCulture === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
            </select>
            <button class="roll-btn" onclick="generateSwnNames()"><i class="fa-solid fa-dice"></i> Gerar Nomes</button>
            ${nm ? btns('names') : ''}
          </div>
        </div>
        ${nm ? `
          <div style="font-size:0.82rem;color:var(--swn);font-weight:700;margin-bottom:10px;">Matriz Cultural: ${escapeHtml(nm.culture)}</div>
          <div class="gen-grid">
            ${genBox('Nome Masculino', nm.male, "generateSwnNames('male')", `${nm.male.row.r} ${nm.surname.row.r}`)}
            ${genBox('Nome Feminino', nm.female, "generateSwnNames('female')", `${nm.female.row.r} ${nm.surname.row.r}`)}
            ${genBox('Sobrenome', nm.surname, "generateSwnNames('surname')")}
            ${genBox('Nome de Local', nm.place, "generateSwnNames('place')")}
          </div>
        ` : '<p style="color:var(--text-muted);font-size:0.85rem;">Escolha uma das 10 matrizes culturais ou sorteie aleatoriamente.</p>'}
      </div>
    `;
  }

  if (sec === 'tbl-worldtags') {
    return `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px;flex-wrap:wrap;">
        <input id="swnTagsFilterInput" class="search-box" style="max-width:360px;margin:0;" type="text"
               placeholder="Filtrar 100 World Tags..."
               value="${escapeHtml(state.swnTagsFilter)}"
               oninput="state.swnTagsFilter=this.value;updateSwnWorldTagsGrid()" />
        <button class="roll-btn" onclick="quickWorldTags()"><i class="fa-solid fa-dice"></i> Rolar 2 Tags</button>
      </div>
      <div id="swnTagsResults">${buildWorldTagsHtml()}</div>
    `;
  }

  const cats = ['Todas', ...new Set(SWN_ALL_TABLES.map(t => t.cat))];
  return `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px;flex-wrap:wrap;">
      <input id="swnAllFilterInput" class="search-box" style="max-width:380px;margin:0;" type="text"
             placeholder="Filtrar ${SWN_ALL_TABLES.length} tabelas SWN..."
             value="${escapeHtml(state.swnAllFilter)}"
             oninput="state.swnAllFilter=this.value;updateSwnAllTablesGrid()" />
      <span class="cat-count" id="swnAllCount"></span>
    </div>
    <div class="chip-bar" id="swnCatChips">
      ${cats.map(c => `<button class="chip-btn ${state.swnTableCat === c ? 'active-sys' : ''}" onclick="state.swnTableCat='${c.replace(/'/g, "\\'")}';updateSwnAllTablesGrid()">${escapeHtml(c)}</button>`).join('')}
    </div>
    <div id="swnAllResults">${buildSwnAllTablesHtml()}</div>
  `;
}

function buildWorldTagsHtml() {
  const q = state.swnTagsFilter.trim().toLowerCase();
  const filtered = (SWN_DATA.worldTags || []).filter(t => !q || `${t.num} ${t.name} ${t.desc} ${t.enemies.join(' ')} ${t.things.join(' ')}`.toLowerCase().includes(q));
  if (!filtered.length) return '<p style="color:var(--text-muted);font-size:0.85rem;">Nenhuma World Tag encontrada.</p>';
  return filtered.map(t => renderWorldTagBox(t, 'Tag')).join('');
}

function updateSwnWorldTagsGrid() {
  const el = document.getElementById('swnTagsResults');
  if (el) el.innerHTML = buildWorldTagsHtml();
}

function buildSwnAllTablesHtml() {
  const q = state.swnAllFilter.trim().toLowerCase();
  const cat = state.swnTableCat;
  const shown = SWN_ALL_TABLES.filter(t =>
    (cat === 'Todas' || t.cat === cat) && (!q || (t.name + ' ' + t.cat).toLowerCase().includes(q))
  );
  const countEl = document.getElementById('swnAllCount');
  if (countEl) countEl.textContent = `${shown.length} tabelas`;
  if (!shown.length) return '<p style="color:var(--text-muted);font-size:0.85rem;">Nenhuma tabela encontrada.</p>';
  return `
    <div class="cards-grid">
      ${shown.map(t => renderOracleCard(
        'swn', t.id, t.name, t.cat, t.rows, state.swnResults[t.id],
        `rollSwnTable('${t.id.replace(/'/g, "\\'")}')`, `toggleCardTable('${t.id.replace(/'/g, "\\'")}')`,
        `swn:${t.id}`, '', `rerollSwnExtra('${t.id.replace(/'/g, "\\'")}')`
      )).join('')}
    </div>
  `;
}

function updateSwnAllTablesGrid() {
  document.querySelectorAll('#swnCatChips .chip-btn').forEach(btn => {
    btn.classList.toggle('active-sys', btn.textContent === state.swnTableCat);
  });
  const el = document.getElementById('swnAllResults');
  if (el) el.innerHTML = buildSwnAllTablesHtml();
}

// ============================================================================
// 3. CWN, WWN & AWN — GERADORES COMPOSTOS & CATÁLOGOS
// ============================================================================
function packRoll(sys, tableId) {
  const tbl = PACK_TABLE_BY_ID[tableId];
  if (!tbl) return { roll: 0, row: { r: '—' } };
  const rows = getEffectiveRows(sys, tbl.rows);
  return rollWithSpecials(rows, {}, tbl.dice);
}

// --- CWN Generators ---
const CWN_MISSION_TYPES = [
  { key: 'defense',   label: 'Defesa (Defense)',         cat: 'Missão: Defesa' },
  { key: 'espionage', label: 'Espionagem (Espionage)',   cat: 'Missão: Espionagem' },
  { key: 'murder',    label: 'Assassinato (Murder)',     cat: 'Missão: Assassinato' },
  { key: 'rescue',    label: 'Resgate (Rescue)',         cat: 'Missão: Resgate' },
  { key: 'retrieval', label: 'Recuperação (Retrieval)',  cat: 'Missão: Recuperação' },
  { key: 'sabotage',  label: 'Sabotagem (Sabotage)',     cat: 'Missão: Sabotage' },
  { key: 'scouting',  label: 'Reconhecimento (Scouting)',cat: 'Missão: Reconhecimento' },
  { key: 'smuggling', label: 'Contrabando (Smuggling)',  cat: 'Missão: Contrabando' },
  { key: 'theft',     label: 'Roubo (Theft)',            cat: 'Missão: Roubo' }
];

function cwnMissionCats(typeKey) {
  const pack = PACK_BY_ID.cwn;
  const targetCat = {
    defense: 'Missão: Defesa', espionage: 'Missão: Espionagem', murder: 'Missão: Assassinato',
    rescue: 'Missão: Resgate', retrieval: 'Missão: Recuperação', sabotage: 'Missão: Sabotagem',
    scouting: 'Missão: Reconhecimento', smuggling: 'Missão: Contrabando', theft: 'Missão: Roubo'
  }[typeKey];
  return (pack?.tables || []).filter(t => t.cat === targetCat);
}

function generateCwnMission(rerollKey = null, manualType = null) {
  let m = state.packGen.cwn.mission;
  if (!m || !rerollKey || manualType) {
    const chosenType = manualType || pick(CWN_MISSION_TYPES).key;
    const subTables = cwnMissionCats(chosenType);
    const fields = {};
    subTables.forEach(t => { fields[t.id] = { label: t.name, res: packRoll('cwn', t.id) }; });
    m = {
      typeKey: chosenType,
      typeLabel: CWN_MISSION_TYPES.find(x => x.key === chosenType)?.label || chosenType,
      tag: packRoll('cwn', 'cwn_mission_mission_tags'),
      loot: packRoll('cwn', 'cwn_reward_example_loot_paydata'),
      extraLoot: packRoll('cwn', 'cwn_reward_extra_loot'),
      fields
    };
  } else if (rerollKey === 'tag') m.tag = packRoll('cwn', 'cwn_mission_mission_tags');
  else if (rerollKey === 'loot') m.loot = packRoll('cwn', 'cwn_reward_example_loot_paydata');
  else if (rerollKey === 'extraLoot') m.extraLoot = packRoll('cwn', 'cwn_reward_extra_loot');
  else if (m.fields[rerollKey]) m.fields[rerollKey].res = packRoll('cwn', rerollKey);
  state.packGen.cwn.mission = m;
  renderMain();
}

function generateCwnSimple(genKey, tableIds, rerollId = null) {
  let obj = state.packGen.cwn[genKey];
  if (!obj || !rerollId) {
    obj = {};
    tableIds.forEach(([id, lbl]) => { obj[id] = { label: lbl, res: packRoll('cwn', id) }; });
  } else if (obj[rerollId]) {
    obj[rerollId].res = packRoll('cwn', rerollId);
  }
  state.packGen.cwn[genKey] = obj;
  renderMain();
}

const CWN_SIMPLE_SPECS = {
  corp: [
    ['cwn_corp_corp_name_element', 'Elemento de Nome'],
    ['cwn_corp_corp_element', 'Elemento Corporativo'],
    ['cwn_corp_megacorp_main_focus', 'Foco Principal'],
    ['cwn_corp_megacorp_style', 'Estilo da Megacorp'],
    ['cwn_corp_corp_strengths', 'Forças / Vantagens'],
    ['cwn_corp_current_corp_goals', 'Objetivo Atual'],
    ['cwn_corp_recent_corp_events', 'Evento Recente'],
    ['cwn_cyber_cyber_product_line_positive_quality', 'Linha Ciber (Positivo)'],
    ['cwn_cyber_cyber_product_line_negative_quality', 'Linha Ciber (Negativo)'],
    ['cwn_cyber_cyber_product_line_how_can_you_get_it', 'Linha Ciber (Acesso)']
  ],
  gang: [
    ['cwn_gang_gang_name_element', 'Elemento de Nome'],
    ['cwn_gang_gang_element', 'Elemento da Gangue'],
    ['cwn_gang_gang_style', 'Estilo da Gangue'],
    ['cwn_gang_gang_main_income', 'Renda Principal'],
    ['cwn_gang_gang_strengths', 'Forças'],
    ['cwn_gang_current_gang_goals', 'Objetivo Atual'],
    ['cwn_gang_recent_gang_events', 'Evento Recente']
  ],
  contact: [
    ['cwn_contact_contact_examples', 'Arquétipo do Contato'],
    ['cwn_contact_contact_general_social_circles', 'Círculo Social'],
    ['cwn_contact_contact_how_well_do_you_know_them', 'Proximidade'],
    ['cwn_contact_contact_how_first_met', 'Como se Conheceram'],
    ['cwn_contact_contact_last_significant_interaction', 'Última Interação'],
    ['cwn_contact_contact_what_they_can_do_for_you', 'O que Faz por Você'],
    ['cwn_contact_contact_what_they_get_out_of_this', 'O que Ganha com Isso'],
    ['cwn_fixer_fixer_basic_background', 'Fixer: Origem'],
    ['cwn_fixer_fixer_how_established_are_they', 'Fixer: Reputação'],
    ['cwn_fixer_fixer_style_and_or_manner_of_presentation', 'Fixer: Estilo'],
    ['cwn_fixer_fixer_what_kind_of_clients_do_they_prefer', 'Fixer: Clientes'],
    ['cwn_fixer_fixer_why_are_they_used_by_operators', 'Fixer: Por que Contratam'],
    ['cwn_fixer_fixer_what_bad_rumors_exist_about_them', 'Fixer: Rumores Ruins']
  ],
  team: [
    ['cwn_team_operator_the_team_prefers_to_employ', 'Operador Preferido pela Equipe'],
    ['cwn_team_combatant_with', 'Combatente com...'],
    ['cwn_team_face_with', 'Face / Social com...'],
    ['cwn_team_hacker_with', 'Hacker com...'],
    ['cwn_team_tech_with', 'Técnico com...'],
    ['cwn_team_who', '...que...'],
    ['cwn_team_and_is_currently', '...e atualmente está...']
  ],
  npc: [
    ['cwn_npc_npc_virtues_and_qualities', 'Virtudes & Qualidades'],
    ['cwn_npc_npc_personality_flaws', 'Falhas de Personalidade'],
    ['cwn_npc_npc_main_strengths', 'Pontos Fortes'],
    ['cwn_npc_npc_current_desires', 'Desejo Atual'],
    ['cwn_npc_npc_current_problems', 'Problema Atual'],
    ['cwn_reaction_reaction', 'Rolagem de Reação (2d6)'],
    ['cwn_scheme_scheme_goal_examples', 'Esquema: Exemplo de Meta'],
    ['cwn_scheme_scheme_result', 'Resultado de Esquema (2d6)'],
    ['cwn_scheme_unfortunate_consequence', 'Consequência Desagradável']
  ]
};

// --- WWN Generators ---
const WWN_COURT_TYPES = [
  ['aristocratic', 'Corte Aristocrática'],
  ['business',     'Corte Mercantil / Negócios'],
  ['clan',         'Corte de Clã / Tribal'],
  ['criminal',     'Corte do Submundo / Crime'],
  ['religious',    'Corte Religiosa / Templo']
];

function generateWwnSimple(genKey, tableIds, rerollId = null) {
  let obj = state.packGen.wwn[genKey];
  if (!obj || !rerollId) {
    obj = {};
    tableIds.forEach(([id, lbl]) => { obj[id] = { label: lbl, res: packRoll('wwn', id) }; });
  } else if (obj[rerollId]) {
    obj[rerollId].res = packRoll('wwn', rerollId);
  }
  state.packGen.wwn[genKey] = obj;
  renderMain();
}

function generateWwnCourt(rerollId = null, manualCourt = null) {
  let c = state.packGen.wwn.court;
  if (!c || !rerollId || manualCourt) {
    const typeKey = manualCourt || pick(WWN_COURT_TYPES)[0];
    const pack = PACK_BY_ID.wwn;
    const courtTables = (pack?.tables || []).filter(t => t.key.startsWith(`court.${typeKey}.`));
    const fields = {};
    courtTables.forEach(t => { fields[t.id] = { label: t.name, res: packRoll('wwn', t.id) }; });
    c = {
      typeKey,
      typeLabel: WWN_COURT_TYPES.find(x => x[0] === typeKey)?.[1] || typeKey,
      tag: packRoll('wwn', 'wwn_tags_court'),
      fields
    };
  } else if (rerollId === 'tag') c.tag = packRoll('wwn', 'wwn_tags_court');
  else if (c.fields[rerollId]) c.fields[rerollId].res = packRoll('wwn', rerollId);
  state.packGen.wwn.court = c;
  renderMain();
}

function generateWwnSettlement(rerollId = null, manualScale = null) {
  let s = state.packGen.wwn.settlement;
  const scales = [['city', 'Cidade / Metrópole'], ['village', 'Vila / Aldeia'], ['enclave', 'Enclave / Tribo']];
  if (!s || !rerollId || manualScale) {
    const scaleKey = manualScale || pick(scales)[0];
    const pack = PACK_BY_ID.wwn;
    const tbls = (pack?.tables || []).filter(t => t.key.startsWith(`${scaleKey}.`));
    const fields = {};
    tbls.forEach(t => { fields[t.id] = { label: t.name, res: packRoll('wwn', t.id) }; });
    s = {
      scaleKey,
      scaleLabel: scales.find(x => x[0] === scaleKey)?.[1] || scaleKey,
      tag: packRoll('wwn', 'wwn_tags_community'),
      fields
    };
  } else if (rerollId === 'tag') s.tag = packRoll('wwn', 'wwn_tags_community');
  else if (s.fields[rerollId]) s.fields[rerollId].res = packRoll('wwn', rerollId);
  state.packGen.wwn.settlement = s;
  renderMain();
}

const WWN_SIMPLE_SPECS = {
  nation: [
    ['wwn_nation_themes', 'Tema da Nação'],
    ['wwn_nation_goodThings', 'Aspecto Positivo'],
    ['wwn_nation_problems', 'Problema Nacional'],
    ['wwn_nation_disputes', 'Disputa com Vizinhos'],
    ['wwn_nation_ties', 'Laços / Alianças'],
    ['wwn_gov_rulingClass', 'Classe Governante'],
    ['wwn_gov_legitimacy', 'Fonte de Legitimidade'],
    ['wwn_gov_stability', 'Estabilidade do Regime'],
    ['wwn_gov_struggle', 'Conflito Interno'],
    ['wwn_gov_event', 'Evento Político Recente']
  ],
  ruin: [
    ['wwn_ruin_kind', 'Tipo de Sítio / Ruína'],
    ['wwn_ruin_age', 'Idade da Ruína'],
    ['wwn_ruin_cause', 'Causa da Queda'],
    ['wwn_ruin_locals', 'Reputação Local'],
    ['wwn_ruin_users', 'Quem Explora / Usa Hoje'],
    ['wwn_ruin_unplundered', 'Por que Não Foi Saqueada'],
    ['wwn_dungeon_inhabitants', 'Habitantes Atuais'],
    ['wwn_dungeon_mood', 'Clima / Atmosfera'],
    ['wwn_dungeon_hazards', 'Perigo de Sala'],
    ['wwn_dungeon_enigmas', 'Enigma / Curiosidade'],
    ['wwn_treasure_valuables', 'Tesouro / Objeto Valioso'],
    ['wwn_tags_ruin', 'Tag de Ruína (1d50)']
  ],
  wild: [
    ['wwn_geo_terrain', 'Terreno Dominante'],
    ['wwn_geo_feature_use', 'Uso da Característica'],
    ['wwn_geo_feature_population', 'Ocupação'],
    ['wwn_geo_feature_danger', 'Perigo Geográfico'],
    ['wwn_geo_feature_quirk', 'Peculiaridade'],
    ['wwn_geo_feature_event', 'Evento Local'],
    ['wwn_events_wilderness', 'Evento nos Ermos'],
    ['wwn_wild_human', 'Encontro Humano'],
    ['wwn_society_templates', 'Modelo Cultural'],
    ['wwn_society_values', 'Valor Societal'],
    ['wwn_tags_wilderness', 'Tag de Ermos (1d50)']
  ]
};

// --- AWN Generators ---
function generateAwnSimple(genKey, tableIds, rerollId = null) {
  let obj = state.packGen.awn[genKey];
  if (!obj || !rerollId) {
    obj = {};
    tableIds.forEach(([id, lbl]) => { obj[id] = { label: lbl, res: packRoll('awn', id) }; });
  } else if (obj[rerollId]) {
    obj[rerollId].res = packRoll('awn', rerollId);
  }
  state.packGen.awn[genKey] = obj;
  renderMain();
}

const AWN_SIMPLE_SPECS = {
  stigma: [
    ['awn_mutated_body_part', 'Parte do Corpo Mutada'],
    ['awn_nature_of_the_mutation', 'Natureza da Mutação'],
    ['awn_animal_influence', 'Influência Animal'],
    ['awn_plant_influence', 'Influência Vegetal'],
    ['awn_appearance', 'Aparência'],
    ['awn_textures', 'Textura']
  ],
  loot: [
    ['awn_high_tech_art_personal_effects', 'Espólio: Arte & Pessoais'],
    ['awn_high_tech_household_goods', 'Espólio: Domésticos'],
    ['awn_high_tech_tools_hardware', 'Espólio: Ferramentas & Hardware'],
    ['awn_broken_loot_condition', 'Condição do Item'],
    ['awn_why_isn_t_its_use_obvious', 'Por que o Uso Não é Óbvio?'],
    ['awn_identification_failure_result_on_use', 'Falha na Identificação']
  ]
};

function savePackGenToJournal(sys, genKey, title, pinned = false) {
  const g = state.packGen[sys]?.[genKey];
  if (!g) return;
  let body = '';
  if (sys === 'cwn' && genKey === 'mission') {
    body = `Tipo: ${g.typeLabel} | Tag: ${formatResultPlain(g.tag)} | ` +
      Object.values(g.fields).map(f => `${f.label}: ${formatResultPlain(f.res)}`).join(' | ') +
      ` | Loot: ${formatResultPlain(g.loot)} (+${formatResultPlain(g.extraLoot)})`;
  } else if (sys === 'wwn' && (genKey === 'court' || genKey === 'settlement')) {
    const head = genKey === 'court' ? g.typeLabel : g.scaleLabel;
    body = `${head} | Tag: ${formatResultPlain(g.tag)} | ` +
      Object.values(g.fields).map(f => `${f.label}: ${formatResultPlain(f.res)}`).join(' | ');
  } else {
    body = Object.values(g).map(f => `${f.label}: ${formatResultPlain(f.res)}`).join(' | ');
  }
  logRoll(sys, title, body, pinned);
  showRollToast(sys, pinned ? `Fixado: ${title}` : `Salvo: ${title}`, 'Diário', body);
}

// ============================================================================
// 4. SHELL & RENDERIZAÇÃO PARA PACKS (CWN, WWN, AWN)
// ============================================================================
const PACK_NAV_META = {
  cwn: [
    { group: 'Geradores Cyberpunk (6)' },
    { id: 'gen-mission', label: 'Missão Cyberpunk', icon: 'fa-crosshairs' },
    { id: 'gen-corp',    label: 'Megacorporação',   icon: 'fa-building' },
    { id: 'gen-gang',    label: 'Gangue de Rua',    icon: 'fa-skull' },
    { id: 'gen-contact', label: 'Contato & Fixer',  icon: 'fa-handshake' },
    { id: 'gen-team',    label: 'Equipe Runner',    icon: 'fa-users-gear' },
    { id: 'gen-npc',     label: 'PNJ & Esquema',    icon: 'fa-user-secret' }
  ],
  wwn: [
    { group: 'Geradores NT0–NT3 (5)' },
    { id: 'gen-nation',     label: 'Nação & Governo',    icon: 'fa-crown' },
    { id: 'gen-court',      label: 'Corte & Intriga',    icon: 'fa-landmark' },
    { id: 'gen-settlement', label: 'Cidade / Vila / Enclave', icon: 'fa-fort-awesome' },
    { id: 'gen-ruin',       label: 'Ruína & Exploração', icon: 'fa-dungeon' },
    { id: 'gen-wild',       label: 'Ermos & Sociedade',  icon: 'fa-mountain-sun' }
  ],
  awn: [
    { group: 'Geradores Pós-Apocalipse (2)' },
    { id: 'gen-stigma', label: 'Mutação / Estigma',     icon: 'fa-biohazard' },
    { id: 'gen-loot',   label: 'Espólio High-Tech',     icon: 'fa-toolbox' }
  ]
};

function renderPackShell(sys) {
  const pack = PACK_BY_ID[sys];
  const ui = state.packUI[sys];
  const gens = PACK_NAV_META[sys] || [];
  return `
    <div class="split-view sys-${sys}">
      <aside class="cat-sidebar">
        ${pack.supportsMundaneFilter ? `
          <label class="toggle-pill" style="width:100%;margin-bottom:8px;">
            <input type="checkbox" ${state.wwnMundaneOnly ? 'checked' : ''} onchange="state.wwnMundaneOnly=this.checked;renderMain()" />
            Modo NT0–NT3 (Ocultar Magia)
          </label>
        ` : ''}
        ${gens.map(it => it.group
          ? `<div class="sidebar-section-label">${escapeHtml(it.group)}</div>`
          : `<button class="cat-btn ${ui.section === it.id ? 'active' : ''}" onclick="state.packUI['${sys}'].section='${it.id}';renderMain()">
               <span><i class="fa-solid ${it.icon}" style="width:18px;color:var(--${sys})"></i> ${escapeHtml(it.label)}</span>
             </button>`
        ).join('')}
        <div class="sidebar-section-label">Catálogo ${pack.shortName}</div>
        <button class="cat-btn ${ui.section === 'tbl-all' ? 'active' : ''}" onclick="state.packUI['${sys}'].section='tbl-all';renderMain()">
          <span><i class="fa-solid fa-table-list" style="width:18px;color:var(--${sys})"></i> Todas as Tabelas (${pack.tables.length})</span>
        </button>
      </aside>
      <section id="packContentPane_${sys}">${renderPackSection(sys)}</section>
    </div>
  `;
}

function renderPackSection(sys) {
  const pack = PACK_BY_ID[sys];
  const ui = state.packUI[sys];
  const sec = ui.section;

  if (sec === 'tbl-all') {
    const cats = ['Todas', ...new Set(pack.tables.map(t => t.cat))];
    return `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px;flex-wrap:wrap;">
        <input id="packFilterInput_${sys}" class="search-box" style="max-width:380px;margin:0;" type="text"
               placeholder="Filtrar ${pack.tables.length} tabelas ${pack.shortName}..."
               value="${escapeHtml(ui.filter)}"
               oninput="state.packUI['${sys}'].filter=this.value;updatePackAllTablesGrid('${sys}')" />
        <span class="cat-count" id="packAllCount_${sys}"></span>
      </div>
      <div class="chip-bar" id="packCatChips_${sys}">
        ${cats.map(c => `<button class="chip-btn ${ui.cat === c ? 'active-sys' : ''}" onclick="state.packUI['${sys}'].cat='${c.replace(/'/g, "\\'")}';updatePackAllTablesGrid('${sys}')">${escapeHtml(c)}</button>`).join('')}
      </div>
      <div id="packAllResults_${sys}">${buildPackAllTablesHtml(sys)}</div>
    `;
  }

  // --- CWN Generators ---
  if (sys === 'cwn') {
    if (sec === 'gen-mission') {
      const m = state.packGen.cwn.mission;
      return `
        <div class="gen-panel sys-cwn">
          <div class="gen-header">
            <div class="gen-title"><i class="fa-solid fa-crosshairs"></i> Gerador de Missão Cyberpunk (CWN)</div>
            <div class="gen-controls">
              <select class="gen-select" onchange="if(this.value) generateCwnMission(null, this.value)">
                <option value="">Tipo Aleatório (9 tipos)...</option>
                ${CWN_MISSION_TYPES.map(mt => `<option value="${mt.key}" ${m?.typeKey === mt.key ? 'selected' : ''}>${mt.label}</option>`).join('')}
              </select>
              <button class="roll-btn" onclick="generateCwnMission()"><i class="fa-solid fa-dice"></i> Gerar Missão</button>
              ${m ? saveGenBtns('cwn', "(p => savePackGenToJournal('cwn', 'mission', 'Missão Cyberpunk (CWN)', p))") : ''}
            </div>
          </div>
          ${m ? `
            <div style="font-size:0.84rem;font-weight:700;color:var(--cwn);margin-bottom:10px;">Tipo: ${escapeHtml(m.typeLabel)}</div>
            <div class="gen-grid">
              ${genBox('Tag da Missão', m.tag, "generateCwnMission('tag')")}
              ${Object.entries(m.fields).map(([tid, f]) => genBox(f.label, f.res, `generateCwnMission('${tid}')`)).join('')}
              ${genBox('Exemplo de Loot / Paydata', m.loot, "generateCwnMission('loot')")}
              ${genBox('Bônus de Loot (%)', m.extraLoot, "generateCwnMission('extraLoot')")}
            </div>
          ` : '<p style="color:var(--text-muted);font-size:0.85rem;">Gera um contrato completo de Operadores (Defesa, Espionagem, Assassinato, Resgate, Recuperação, Sabotagem, Reconhecimento, Contrabando ou Roubo) + Tag e Paydata.</p>'}
        </div>
      `;
    }
    const key = sec.replace('gen-', '');
    const specs = CWN_SIMPLE_SPECS[key];
    const titleMap = {
      corp: 'Gerador de Megacorporação & Linha Ciber (CWN)',
      gang: 'Gerador de Gangue de Rua (CWN)',
      contact: 'Gerador de Contato & Fixer (CWN)',
      team: 'Gerador de Operador & Equipe Runner (CWN)',
      npc: 'Gerador de PNJ, Reação & Esquema (CWN)'
    };
    const obj = state.packGen.cwn[key];
    return `
      <div class="gen-panel sys-cwn">
        <div class="gen-header">
          <div class="gen-title"><i class="fa-solid fa-city"></i> ${titleMap[key]}</div>
          <div class="gen-controls">
            <button class="roll-btn" onclick="generateCwnSimple('${key}', CWN_SIMPLE_SPECS['${key}'])"><i class="fa-solid fa-dice"></i> Gerar</button>
            ${obj ? saveGenBtns('cwn', `(p => savePackGenToJournal('cwn', '${key}', '${titleMap[key].replace(/'/g, "\\'")}', p))`) : ''}
          </div>
        </div>
        ${obj ? `<div class="gen-grid">${Object.entries(obj).map(([id, f]) => genBox(f.label, f.res, `generateCwnSimple('${key}', CWN_SIMPLE_SPECS['${key}'], '${id}')`)).join('')}</div>`
          : `<p style="color:var(--text-muted);font-size:0.85rem;">Clique em Gerar para rolar todas as tabelas de ${titleMap[key]}.</p>`}
      </div>
    `;
  }

  // --- WWN Generators ---
  if (sys === 'wwn') {
    if (sec === 'gen-court') {
      const c = state.packGen.wwn.court;
      return `
        <div class="gen-panel sys-wwn">
          <div class="gen-header">
            <div class="gen-title"><i class="fa-solid fa-landmark"></i> Gerador de Corte &amp; Intriga (WWN · NT0–NT3)</div>
            <div class="gen-controls">
              <select class="gen-select" onchange="if(this.value) generateWwnCourt(null, this.value)">
                <option value="">Corte Aleatória...</option>
                ${WWN_COURT_TYPES.map(([k, lbl]) => `<option value="${k}" ${c?.typeKey === k ? 'selected' : ''}>${lbl}</option>`).join('')}
              </select>
              <button class="roll-btn" onclick="generateWwnCourt()"><i class="fa-solid fa-dice"></i> Gerar Corte</button>
              ${c ? saveGenBtns('wwn', "(p => savePackGenToJournal('wwn', 'court', 'Corte & Intriga (WWN)', p))") : ''}
            </div>
          </div>
          ${c ? `
            <div style="font-size:0.84rem;font-weight:700;color:var(--wwn);margin-bottom:10px;">${escapeHtml(c.typeLabel)}</div>
            <div class="gen-grid">
              ${genBox('Tag de Corte (1d50)', c.tag, "generateWwnCourt('tag')")}
              ${Object.entries(c.fields).map(([id, f]) => genBox(f.label, f.res, `generateWwnCourt('${id}')`)).join('')}
            </div>
          ` : '<p style="color:var(--text-muted);font-size:0.85rem;">Gera uma Corte completa (Aristocrática, Mercantil, Clã, Submundo ou Religiosa) + Tag de Corte.</p>'}
        </div>
      `;
    }
    if (sec === 'gen-settlement') {
      const s = state.packGen.wwn.settlement;
      return `
        <div class="gen-panel sys-wwn">
          <div class="gen-header">
            <div class="gen-title"><i class="fa-solid fa-fort-awesome"></i> Gerador de Cidade / Vila / Enclave (WWN · NT0–NT3)</div>
            <div class="gen-controls">
              <select class="gen-select" onchange="if(this.value) generateWwnSettlement(null, this.value)">
                <option value="">Escala Aleatória...</option>
                <option value="city" ${s?.scaleKey === 'city' ? 'selected' : ''}>Cidade / Metrópole</option>
                <option value="village" ${s?.scaleKey === 'village' ? 'selected' : ''}>Vila / Aldeia</option>
                <option value="enclave" ${s?.scaleKey === 'enclave' ? 'selected' : ''}>Enclave / Tribo</option>
              </select>
              <button class="roll-btn" onclick="generateWwnSettlement()"><i class="fa-solid fa-dice"></i> Gerar Assentamento</button>
              ${s ? saveGenBtns('wwn', "(p => savePackGenToJournal('wwn', 'settlement', 'Assentamento (WWN)', p))") : ''}
            </div>
          </div>
          ${s ? `
            <div style="font-size:0.84rem;font-weight:700;color:var(--wwn);margin-bottom:10px;">Escala: ${escapeHtml(s.scaleLabel)}</div>
            <div class="gen-grid">
              ${genBox('Tag de Comunidade (1d50)', s.tag, "generateWwnSettlement('tag')")}
              ${Object.entries(s.fields).map(([id, f]) => genBox(f.label, f.res, `generateWwnSettlement('${id}')`)).join('')}
            </div>
          ` : '<p style="color:var(--text-muted);font-size:0.85rem;">Gera Cidade, Vila ou Enclave completo (razão, governante, notáveis, problema, oferta, contato) + Tag de Comunidade.</p>'}
        </div>
      `;
    }
    const key = sec.replace('gen-', '');
    const titleMap = {
      nation: 'Gerador de Nação & Governo (WWN)',
      ruin: 'Gerador de Ruína & Exploração (WWN)',
      wild: 'Gerador de Ermos, Terreno & Sociedade (WWN)'
    };
    const obj = state.packGen.wwn[key];
    return `
      <div class="gen-panel sys-wwn">
        <div class="gen-header">
          <div class="gen-title"><i class="fa-solid fa-mountain-sun"></i> ${titleMap[key]}</div>
          <div class="gen-controls">
            <button class="roll-btn" onclick="generateWwnSimple('${key}', WWN_SIMPLE_SPECS['${key}'])"><i class="fa-solid fa-dice"></i> Gerar</button>
            ${obj ? saveGenBtns('wwn', `(p => savePackGenToJournal('wwn', '${key}', '${titleMap[key].replace(/'/g, "\\'")}', p))`) : ''}
          </div>
        </div>
        ${obj ? `<div class="gen-grid">${Object.entries(obj).map(([id, f]) => genBox(f.label, f.res, `generateWwnSimple('${key}', WWN_SIMPLE_SPECS['${key}'], '${id}')`)).join('')}</div>`
          : `<p style="color:var(--text-muted);font-size:0.85rem;">Clique em Gerar para sortear todas as tabelas de ${titleMap[key]} (filtradas sem magia quando o Modo NT0–NT3 estiver ativo).</p>`}
      </div>
    `;
  }

  // --- AWN Generators ---
  if (sys === 'awn') {
    const key = sec.replace('gen-', '');
    const titleMap = {
      stigma: 'Gerador de Mutação & Estigma (AWN)',
      loot: 'Gerador de Espólio & Sucata High-Tech (AWN)'
    };
    const obj = state.packGen.awn[key];
    return `
      <div class="gen-panel sys-awn">
        <div class="gen-header">
          <div class="gen-title"><i class="fa-solid fa-biohazard"></i> ${titleMap[key]}</div>
          <div class="gen-controls">
            <button class="roll-btn" onclick="generateAwnSimple('${key}', AWN_SIMPLE_SPECS['${key}'])"><i class="fa-solid fa-dice"></i> Gerar</button>
            ${obj ? saveGenBtns('awn', `(p => savePackGenToJournal('awn', '${key}', '${titleMap[key].replace(/'/g, "\\'")}', p))`) : ''}
          </div>
        </div>
        ${obj ? `<div class="gen-grid">${Object.entries(obj).map(([id, f]) => genBox(f.label, f.res, `generateAwnSimple('${key}', AWN_SIMPLE_SPECS['${key}'], '${id}')`)).join('')}</div>`
          : `<p style="color:var(--text-muted);font-size:0.85rem;">Clique em Gerar para rolar as tabelas oficiais de ${titleMap[key]}.</p>`}
      </div>
    `;
  }

  return '';
}

function buildPackAllTablesHtml(sys) {
  const pack = PACK_BY_ID[sys];
  const ui = state.packUI[sys];
  const q = ui.filter.trim().toLowerCase();
  const cat = ui.cat;
  const shown = (pack.tables || []).filter(t =>
    (cat === 'Todas' || t.cat === cat) && (!q || (t.name + ' ' + t.cat + ' ' + t.key).toLowerCase().includes(q))
  );
  const countEl = document.getElementById(`packAllCount_${sys}`);
  if (countEl) countEl.textContent = `${shown.length} tabelas`;
  if (!shown.length) return '<p style="color:var(--text-muted);font-size:0.85rem;">Nenhuma tabela encontrada.</p>';
  return `
    <div class="cards-grid">
      ${shown.map(t => renderOracleCard(
        sys, t.id, t.name, `${t.cat} (${t.dice})`, t.rows, state.packResults[t.id],
        `rollPackTable('${sys}', '${t.id}')`, `toggleCardTable('${t.id}')`,
        `${sys}:${t.id}`, t.desc || '', `rerollPackExtra('${sys}', '${t.id}')`
      )).join('')}
    </div>
  `;
}

function updatePackAllTablesGrid(sys) {
  const ui = state.packUI[sys];
  document.querySelectorAll(`#packCatChips_${sys} .chip-btn`).forEach(btn => {
    btn.classList.toggle('active-sys', btn.textContent === ui.cat);
  });
  const el = document.getElementById(`packAllResults_${sys}`);
  if (el) el.innerHTML = buildPackAllTablesHtml(sys);
}

