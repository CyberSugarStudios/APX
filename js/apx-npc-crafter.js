// +1 AP for an NPC. Players' AP is now 6 + HALF their AGI modifier, so an extra AP costs a
// player twice what it used to; NPC AP follows: 3 TP → 6 TP each, and at most +1 per Tier (was +2).
const NPC_AP_TP = 6, NPC_AP_PER_TIER = 1;
window.NPC_AP_TP = NPC_AP_TP;
// Saving Throw Training (NPCs and Loyal Companions): 2 TP each
var NPC_FREE_SAVES = 0, NPC_SAVE_TP = 2;
// APX npc-crafter v2026.9.18.0950 build 1789749908
// ============================================================
// APX Character Sheet — NPC Crafter (Loyal Companion + GM NPC Builder)
// Chapter 15's Threat Point system. Two independent uses share this same
// wizard: a player's Loyal Companion (budget/steps gated by the perk's
// rank, saved inside the character file) and a GM's standalone NPCs
// (free TP budget, all 8 steps, saved to a separate GM roster/file that
// is NOT part of any character's save data).
//
// This file is loaded both by the main character sheet (alongside
// apx-engine.js, for Loyal Companion) and by the standalone
// APX_GMTools.html (which has no apx-engine.js at all). The one small
// utility it needs from there, nextDieTier, is defined as a fallback
// below only if apx-engine.js hasn't already provided it.
// ============================================================

window.nextDieTier = window.nextDieTier || function(dice) {
    let idx = WEAPON_DMG_TIERS.findIndex(t => t.dice === dice);
    if (idx === -1 || idx >= WEAPON_DMG_TIERS.length - 1) return null;
    return WEAPON_DMG_TIERS[idx + 1].dice;
};

let ncStep = 1;
let ncTarget = 'companion'; // 'companion' | 'gm' -- which pool this session edits
let ncActiveGmNpcId = null; // which entry in window.gmNpcs, when ncTarget === 'gm'

// GM NPCs live entirely outside window.state -- they're not part of any
// character's save file. Kept here as a standalone in-memory list; saving
// this to disk is handled by the GM Roster export/import functions below.
window.gmNpcs = window.gmNpcs || [];

// The single point every NPC Crafter function reads/writes through. This
// is what makes the wizard "target-aware" without duplicating any of its
// ~40 editing functions -- they all already do `let c = ...`, so this one
// helper is the entire generalization.
function ncActiveCompanion() {
    let c;
    if (ncTarget === 'gm') {
        let entry = window.gmNpcs.find(n => n.id === ncActiveGmNpcId);
        c = entry ? entry.npc : null;
    } else if (ncTarget === 'summon') {
        c = window._ncSummon ? window._ncSummon.npc : null;   // the creature a Summon a Creature power calls
    } else {
        c = window.state.companion;
    }
    if (c) ncMigrateCompanionFields(c);
    return c;
}

// Backfills fields added to the companion/NPC shape after a given save
// was made (own characters, imported GM NPC files, etc.) so an older file
// never crashes the builder just because a newer field is missing --
// this runs every time the active companion is fetched, which is the one
// choke point nearly everything in this file goes through.
function ncMigrateCompanionFields(c) {
    if (c.gmTpBudget === undefined) c.gmTpBudget = 5;
    if (c.isSummon && c.apBonus) c.apBonus = 0;   // a summoned creature's AP is a hard 3: TP spent on AP before comes back
    if (c.legendaryResistances === undefined) c.legendaryResistances = 0;
    if (c.legendaryApPool === undefined) c.legendaryApPool = 0;
    if (c.lairActions === undefined) c.lairActions = false;
    if (c.lairActionsText === undefined) c.lairActionsText = '';
    if (c.mythicAwakening === undefined) c.mythicAwakening = false;
    if (c.mythicAwakeningText === undefined) c.mythicAwakeningText = '';
    if (!c.traitEnergyTypes) c.traitEnergyTypes = {};
    if (!c.traitChoice) c.traitChoice = {};   // trait key -> the Energy type it deals (Damage Aura, Death Burst, Energy Blood: no TP)
    if (c.lairSharedTraitKey === undefined) c.lairSharedTraitKey = null;
    if (!Array.isArray(c.damageResistances)) c.damageResistances = [];
    if (!Array.isArray(c.saveTraining)) c.saveTraining = [];
    if (c.powerAttr === undefined) c.powerAttr = null;          // null = auto (best of INT/CHA)
    if (c.carriedCu === undefined) c.carriedCu = 0;
    ['conditionImmunities','conditionalDmgImmunities','energyImmunities','energyVulnerabilities','otherTrainings','weapons','powers','traits','carriedItems']
        .forEach(k => { if (!Array.isArray(c[k])) c[k] = []; });
    // One innate weapon (old saves) → list of innate weapons. Same TP, same stats.
    if (!Array.isArray(c.innateWeapons)) {
        c.innateWeapons = [ncNewInnateWeapon({
            dieStepIndex:  c.innateDieStepIndex || 0,
            extraDice:     c.additionalDiceCount || 0,
            dmgBonus:      c.addAttrToDamage || null,
            rangeBonus:    c.weaponRangeBonus || 0,
            properties:    Array.isArray(c.weaponProperties) ? c.weaponProperties.slice() : []
        })];
        delete c.innateDieStepIndex; delete c.additionalDiceCount; delete c.addAttrToDamage;
        delete c.weaponRangeBonus; delete c.weaponProperties;
    }
}

// ---- Innate weapons (claws, fangs, horns...) — an NPC can have any number ----
function ncNewInnateWeapon(over) {
    return Object.assign({
        id: 'iw_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        name: 'Innate Weapon',
        dmgType: 'Bludgeoning',   // Bludgeoning / Slashing / Piercing
        dieStepIndex: 0,          // NPC_DIE_STEPS index, 1 TP per step
        extraDice: 0,             // extra dice of the current step's die type
        dmgBonus: null,           // null | 'STR' | 'AGI' | 'energy'  (2 TP)
        energyType: 'Fire',       // used when dmgBonus === 'energy' (damage split between the two types)
        rangeBonus: 0,            // +1 sq each, 2 TP each
        properties: []            // NPC_WEAPON_PROPERTIES keys
    }, over || {});
}
function ncInnateWeaponTp(w) {
    let tp = w.dieStepIndex || 0;
    tp += (w.extraDice || 0) * NPC_ADDITIONAL_DIE_COST[parseDieStep(NPC_DIE_STEPS[w.dieStepIndex || 0]).type];
    if (w.dmgBonus) tp += 2;
    tp += (w.rangeBonus || 0) * 2;
    (w.properties || []).forEach(pk => { let p = NPC_WEAPON_PROPERTIES.find(x => x.key === pk); if (p) tp += p.tp; });
    return tp;
}
window.ncInnateWeaponTp = ncInnateWeaponTp;

function getBlankCompanion() {
    return {
        name: "New NPC",
        attrRule: 2,   // Core Attributes above 10 cost 2 TP per point
        currentHp: null, // null = not yet set, defaults to computed Max HP
        extraTpPurchased: 0,
        weapons: [], // manufactured weapons, built via the same Weapon Forge as the player (target: 'companion')
        equippedArmor: {
            name: "", wt: 0, ac: 0, dr: 0, er: 0,
            stealthMod: 0, athleticsMod: 0, speedMod: 0,
            mods: { acBonus: 0, drBonus: 0, erBonus: 0, wtReduction: 0, wtIncrease: 0, stealthBonus: 0, athleticsBonus: 0, stealthPenalty: 0, athleticsPenalty: 0, speedPenalty: 0 },
            craftBatches: {}, paidCost: 0
        },
        attrBonuses: { STR: 0, AGI: 0, CON: 0, PER: 0, INT: 0, CHA: 0, LUC: 0 },
        hpTierBonus: 0,
        apBonus: 0,
        gmTpBudget: 5, // only used when built standalone by a GM (ncTarget === 'gm'); a Loyal Companion's budget instead comes entirely from the perk's rank. 5 TP = Tier 0, matching NPC_TIER_TP's baseline.
        legendaryResistances: 0, // ranks, 4 TP each -- auto-succeed a failed save, N times per day
        legendaryApPool: 0, // bonus AP pool for acting on other creatures' turns, purchased in +3 increments at 5 TP each
        lairActions: false, // 10 TP, requires legendaryApPool > 0
        lairActionsText: '', // GM's own description of what the lair does when it acts
        carriedItems: [], // GM NPCs: items/consumables they carry ([{ id, item }]); dropped as loot when they die
        carriedCu: 0,
        mythicAwakening: false, // 20 TP
        mythicAwakeningText: '', // GM's own description of the creature's second, more dangerous phase
        size: 'medium',
        swarm: false,
        speedBonus: 0,
        altLocomotion: [], // [{type, doubled}]
        hover: false,
        senses: { nightvision: false, keensenses: [], vibration: false, supernatural: false, blinddeaf: [] },
        acBonus: 0, drBonus: 0, erBonus: 0,
        conditionImmunities: [], conditionalDmgImmunities: [], energyImmunities: [], energyVulnerabilities: [],
        damageResistances: [], // specific damage types this creature resists (+5 each), 2 TP each
        trainingBonus: 2, // starts at +2 like PCs; +2 TP per +1 increase
        otherTrainings: [], // free-text list of trained skills/weapon types (Innate Weapons are always trained for free), 1 TP each
        saveTraining: [],   // attributes whose saving throws are trained: 2 TP each
        innateWeapons: [ncNewInnateWeapon()], // claws, fangs, horns... each built separately (Step 5)
        powerAttr: null, // Power casting attribute; null = auto (best of INT/CHA)
        powers: [], // [{name, lvl, ap, atk, rng, dmg, desc, draft, tp}]
        casterSlots: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
        usedPowerSlots: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
        powerChargesUsed: {}, // power name -> charges/uses spent since the last Full Rest
        traits: [],
        traitEnergyTypes: {}, // trait key -> chosen energy type, for traits like Regeneration with an optional +1 TP restriction
        lairSharedTraitKey: null // a trait broadcast as a note to every enemy in the initiative order once this NPC joins combat
    };
}

function lcRank() { return window.state.perks['cha_loyalcompanion'] || 0; }
function lcStepsUnlocked() {
    let def = PERKS_DB.find(p => p.id === 'cha_loyalcompanion');
    return def && def.companionStepUnlocks ? (def.companionStepUnlocks[lcRank()] || 0) : 0;
}
// A GM building a standalone NPC isn't gated by any perk rank -- all of
// Steps 1-8 are open immediately. Step 8 (Legendary Resistance, Legendary
// Actions, Lair Actions, Mythic Awakening) is GM-only; a Loyal Companion
// never unlocks it, matching its perk-defined cap of 7.
// Traits that bring their own immunities / vulnerabilities (Undead, Unalive Structure)
function ncTraitMerge(c, field, list) {
    let out = (list || []).slice();
    (c.traits || []).forEach(k => { let t = NPC_TRAITS.find(x => x.key === k); ((t && t.auto && t.auto[field]) || []).forEach(v => { if (!out.includes(v)) out.push(v); }); });
    return out;
}
function ncStepsUnlocked() {
    return ncTarget === 'gm' ? 8 : ncTarget === 'summon' ? 7 : lcStepsUnlocked();
}
function lcTpXpCost() {
    let rank = lcRank();
    if (rank >= 4) return 5;
    if (rank === 3) return 10;
    if (rank === 2) return 15;
    return 20; // rank 1
}
function lcGrantedTp() {
    // Cumulative TP granted for free by the perk's current rank: 10/15/20/30/40
    let rank = lcRank();
    let table = { 0: 0, 1: 10, 2: 15, 3: 20, 4: 30, 5: 40 };
    return table[rank] || 0;
}

// Splits an NPC_DIE_STEPS entry like "2d6" into {count: 2, type: "d6"}.
function parseDieStep(stepStr) {
    let m = stepStr.match(/^(\d+)(d\d+)$/);
    return { count: parseInt(m[1]), type: m[2] };
}

window.companionTotalTp = function() {
    let c = ncActiveCompanion();
    if (!c) return 0;
    if (ncTarget === 'gm' || ncTarget === 'summon') return c.gmTpBudget || 0;
    return lcGrantedTp() + c.extraTpPurchased;
};

// TP used by manufactured weapons and armor (armor: AC + half of DR/ER)
window.companionGearTp = function(c) {
    c = c || ncActiveCompanion();
    let out = { total: 0, armor: { tp: 0, parts: [] }, weapons: [] };
    if (!c) return out;
    out.armor = window.npcArmorTp(c.equippedArmor);
    out.weapons = (c.weapons || []).map(w => Object.assign({ name: w.name }, window.npcWeaponTp(w)));
    out.shield = c.shield && c.shield.owned ? window.npcArmorTp(NPC_SHIELD) : { tp: 0, parts: [] };
    out.helmet = c.helmet && c.helmet.owned ? window.npcArmorTp(NPC_HELMET) : { tp: 0, parts: [] };
    out.exo = window.npcExoTp(c.exoSuit);
    out.total = out.armor.tp + out.shield.tp + out.helmet.tp + out.exo.tp + out.weapons.reduce((a, w) => a + w.tp, 0);
    return out;
};

// ---- Exo-Suits (Rulebook Chapter 11) on GM NPCs, summoned creatures and Loyal Companions ----
// Offered while the GM's World Settings allow Exo-Suits (a Loyal Companion, or a player's summon: their world's).
// c.exoSuit = { frame, systems: [ids] } ('breach:Fire' for a Breach), or null. It's part of the creature, so it's
// priced in TP by what it does (npcTp on APX_EXO's frames and systems), not in Currency. It can't wear a helmet in one.
function ncExoAllowed() {
    if (typeof window._gmExoAllowed === 'function') return window._gmExoAllowed();   // (the GM's page)
    return typeof window.apxExoAllowed === 'function' && window.apxExoAllowed();
}
window.ncExoAllowed = ncExoAllowed;
window.npcExoTp = function(x) {
    let E = window.APX_EXO, f = E && x && x.frame && E.frames[x.frame];
    if (!f) return { tp: 0, parts: [] };
    let parts = [{ name: `${f.name} Exo-Suit`, tp: f.npcTp || 0 }];
    (x.systems || []).forEach(id => {
        let [b, t] = String(id).split(':'), d = (E.systems[x.frame] || []).find(y => y.id === b);
        if (d) parts.push({ name: d.name + (d.typed && t ? ` (${t})` : ''), tp: d.npcTp || 0 });
    });
    return { tp: parts.reduce((a, q) => a + q.tp, 0), parts };
};
let ncExoOff = false;   // (set while working out a suited creature's numbers with its suit unpowered: sb.exo.off)
function ncExoSummary(c, fx) {
    let E = window.APX_EXO, x = c.exoSuit, f = E && E.frames[x.frame];
    if (!f) return null;
    let systems = (x.systems || []).map(id => {
        let [b, t] = String(id).split(':'), d = (E.systems[x.frame] || []).find(y => y.id === b);
        return d ? { id: String(id), base: b, name: d.name + (d.typed && t ? ` (${t})` : ''), desc: d.desc } : null;
    }).filter(Boolean);
    return { frame: x.frame, frameName: f.name, name: x.name || `${f.name} Exo-Suit`, features: (f.features || []).slice(), systems, tp: window.npcExoTp(x).tp,
        plating: fx && fx.plating ? Object.assign({ name: fx.platingName }, fx.plating) : null };
}

// A Core Attribute's TP: 1 per point raised (or refunded, below 5), and 2 per point above 10 (score 11+).
// Creatures built before that price (attrRule unset) keep theirs until the GM moves them to it (Step 1),
// so no saved NPC or companion changes on its own; one with nothing above 10 simply moves over.
function npcAttrTp(b, c) {
    b = parseInt(b) || 0;
    if (!c || c.attrRule !== 2 || b <= 5) return b;
    return 5 + 2 * (b - 5);
}
window.npcAttrTp = npcAttrTp;
function ncAttrRuleCheck(c) { if (c && !c.attrRule && !ATTRIBUTES.some(a => (c.attrBonuses[a] || 0) > 5)) c.attrRule = 2; }
window.ncUseNewAttrPrices = function() {
    let c = ncActiveCompanion(); if (!c) return;
    let before = window.companionTpSpent();
    c.attrRule = 2;
    let after = window.companionTpSpent();
    if (ncTarget !== 'gm' && after > window.companionTotalTp() && after > before) {   // (a companion pays from its budget)
        c.attrRule = undefined;
        window.apxAlert ? window.apxAlert(`The new prices cost ${after - before} TP more than this companion has. Lower an attribute above 10 first.`, { title: 'Attribute Prices' }) : null;
        return;
    }
    ncRenderAll();
};
window.companionTpSpent = function() {
    let c = ncActiveCompanion();
    if (!c) return 0;
    let spent = 0;
    ATTRIBUTES.forEach(a => { spent += npcAttrTp(c.attrBonuses[a], c); }); // negative bonuses refund automatically via sum
    spent += c.hpTierBonus;
    // Manufactured gear (Sept 23, 2026 rule): priced like the innate equivalent -- see npcWeaponTp / npcArmorTp in apx-data.js
    spent += window.companionGearTp(c).total;
    spent += c.apBonus * NPC_AP_TP;   // (AP got pricier after the player AP change: see NPC_AP_TP)
    let sizeDef = NPC_SIZES.find(s => s.key === c.size);
    spent += sizeDef ? sizeDef.tp : 0;
    if (c.swarm) spent += 3;
    spent += c.speedBonus;
    c.altLocomotion.forEach(l => { spent += l.doubled ? 4 : 2; });
    if (c.hover) spent += 4;
    if (c.senses.nightvision) spent += 1;
    spent += c.senses.keensenses.length * 1;
    if (c.senses.vibration) spent += 3;
    if (c.senses.supernatural) spent += 4;
    spent += c.senses.blinddeaf.length * -2;
    spent += c.acBonus + c.drBonus + c.erBonus;
    spent += c.conditionImmunities.length * 2;
    spent += c.conditionalDmgImmunities.length * 3;
    spent += c.energyImmunities.length * 4;
    spent += c.energyVulnerabilities.length * -3;
    spent += (c.damageResistances || []).length * 2;
    spent += (c.trainingBonus - 2) * 2; // Training Bonus purchases, 2 TP per +1 above the starting +2
    spent += c.otherTrainings.length; // Skill/Weapon Training, 1 TP each (Innate Weapons are free/automatic)
    spent += Math.max(0, (c.saveTraining || []).length - NPC_FREE_SAVES) * NPC_SAVE_TP; // Saving Throw Training: 2 TP each
    (c.innateWeapons || []).forEach(w => { spent += ncInnateWeaponTp(w); });
    c.powers.forEach(p => { spent += p.tp; });
    [1, 2, 3, 4, 5].forEach(lvl => { spent += c.casterSlots[lvl] * ({ 1: 1, 2: 2, 3: 3, 4: 5, 5: 10 })[lvl]; });
    c.traits.forEach(tk => { let t = NPC_TRAITS.find(x => x.key === tk); if (t) spent += t.tp; });
    spent += Object.keys(c.traitEnergyTypes || {}).length; // +1 TP each, for traits with an optional Energy Type restriction
    spent += (c.legendaryResistances || 0) * 4;
    spent += ((c.legendaryApPool || 0) / 3) * 5;
    if (c.lairActions) spent += 10;
    if (c.mythicAwakening) spent += 20;
    return spent;
};

window.companionRemainingTp = function() {
    return window.companionTotalTp() - window.companionTpSpent();
};

window.openNpcCrafter = function() {
    if (lcRank() < 1) {
        window.showConfirm("You need at least Rank 1 of Loyal Companion before you can build a companion.", null, true);
        return;
    }
    ncTarget = 'companion';
    ncActiveGmNpcId = null;
    if (!window.state.companion) window.state.companion = getBlankCompanion();
    ncStep = 1;
    for (let i = 1; i <= 8; i++) {
        let el = document.getElementById(`ncStep${i}`);
        if (el) el.classList.toggle('active', i === 1);
    }
    ncRenderAll();
    window.openModal('npcCrafterModal');
};

// GM entry point. Pass an existing gmNpcs id to edit it, or omit to create
// a fresh NPC and open straight into the builder for it.
window.openGmNpcBuilder = function(npcId, opts) {
    ncTarget = 'gm';
    window._ncEditingSaved = !!npcId;   // an NPC already saved: Save NPC is on every step
    if (npcId) {
        ncActiveGmNpcId = npcId;
    } else {
        let id = crypto.randomUUID();
        let fresh = getBlankCompanion();
        if (opts?.name) fresh.name = opts.name;   // e.g. from "Link Stat Block" on a world NPC
        window.gmNpcs.push({ id, npc: fresh });
        ncActiveGmNpcId = id;
    }
    ncStep = 1;
    for (let i = 1; i <= 8; i++) {
        let el = document.getElementById(`ncStep${i}`);
        if (el) el.classList.toggle('active', i === 1);
    }
    ncRenderAll();
    window.renderGmNpcList();
    window.openModal('npcCrafterModal');
};

window.navNpcCrafter = function(dir) {
    window.jumpToNcStep(ncStep + dir);
};

window.jumpToNcStep = function(n) {
    let unlocked = ncStepsUnlocked();
    if (n > unlocked || n < 1) return;
    document.getElementById(`ncStep${ncStep}`).classList.remove('active');
    ncStep = n;
    document.getElementById(`ncStep${ncStep}`).classList.add('active');
    ncRenderAll();
};

window.ncBuyExtraTp = function(amount) {
    let c = ncActiveCompanion();
    if (ncTarget === 'gm') {
        // A GM isn't spending a character's XP -- their TP budget is
        // just a free-form pool they set directly for the encounter.
        c.gmTpBudget = Math.max(0, (c.gmTpBudget || 0) + amount);
        ncRenderAll();
        return;
    }
    let cost = lcTpXpCost() * amount;
    let unspent = window.state.unspentXp || 0;
    if (unspent < cost) {
        window.showConfirm(`Not enough XP. Buying ${amount} TP costs ${cost} XP at your current rank.`, null, true);
        return;
    }
    window.updateState('unspentXp', unspent - cost);
    c.extraTpPurchased += amount;
    window.apxLogXpSpend?.(cost, `${amount} TP for ${c.name || 'your companion'}`);
    ncRenderAll();
};

// A GM NPC's budget auto-expands to whatever tier accommodates the TP
// just spent, rather than blocking the purchase -- e.g. spending past 5
// TP (Tier 0's ceiling) bumps the budget straight to 10 (Tier 1), past
// 10 bumps to 30 (Tier 2), matching NPC_TIER_TP's thresholds exactly.
// Loyal Companions keep the older "not enough TP" block, since their
// budget is tied to the perk's rank rather than something a GM can just
// expand on the fly.
function npcTpBudgetForSpend(spent) {
    for (let i = 0; i < NPC_TIER_TP.length; i++) {
        if (NPC_TIER_TP[i].tp >= spent) return NPC_TIER_TP[i].tp;
    }
    let extraTiers = Math.ceil((spent - 100) / 20);
    return 100 + extraTiers * 20;
}
function ncEnsureTierForSpend(newSpentTotal) {
    if (ncTarget !== 'gm') return;
    let c = ncActiveCompanion();
    if (!c) return;
    if (newSpentTotal > (c.gmTpBudget || 0)) {
        c.gmTpBudget = npcTpBudgetForSpend(newSpentTotal);
    }
}
window.npcTpBudgetForSpend = npcTpBudgetForSpend;
window.ncEnsureTierForSpend = ncEnsureTierForSpend;

function ncSpend(delta, applyFn) {
    if (delta > 0) {
        if (ncTarget === 'gm') {
            ncEnsureTierForSpend(window.companionTpSpent() + delta);
        } else {
            let remaining = window.companionRemainingTp();
            if (delta > remaining) {
                window.showConfirm(`Not enough Threat Points. This costs ${delta} TP, you have ${remaining} remaining.`, null, true);
                return false;
            }
        }
    }
    applyFn();
    ncRenderAll();
    return true;
}

// ---- Step 1: Attributes & Vitals ----
window.ncAdjustAttr = function(attr, delta) {
    let c = ncActiveCompanion();
    ncAttrRuleCheck(c);
    let b = c.attrBonuses[attr] || 0;
    let cost = npcAttrTp(b + delta, c) - npcAttrTp(b, c); // +1 costs 1 TP (2 above 10), -1 refunds the same
    ncSpend(cost, () => { c.attrBonuses[attr] += delta; });
};
window.ncAdjustHpTier = function(delta) {
    let c = ncActiveCompanion();
    if (c.hpTierBonus + delta < 0) return;
    ncSpend(delta, () => { c.hpTierBonus += delta; });
};
window.ncAdjustAp = function(delta) {
    let c = ncActiveCompanion();
    if (c.isSummon) return;   // a hard 3 AP: nothing to buy
    let tierInfo = npcTierForTP(window.companionTotalTp());
    let maxApBonus = (tierInfo.tier + 1) * NPC_AP_PER_TIER; // "+1 AP per Tier" max, Tier 0 allows 1
    if (delta > 0 && c.apBonus + delta > maxApBonus) return;
    if (c.apBonus + delta < 0) return;
    ncSpend(delta * NPC_AP_TP, () => { c.apBonus += delta; });
};

// ---- Step 2: Size & Locomotion ----
window.ncSetSize = function(key) {
    let c = ncActiveCompanion();
    let oldDef = NPC_SIZES.find(s => s.key === c.size);
    let newDef = NPC_SIZES.find(s => s.key === key);
    let delta = newDef.tp - oldDef.tp;
    ncSpend(delta, () => { c.size = key; });
};
window.ncToggleSwarm = function(checked) {
    let c = ncActiveCompanion();
    ncSpend(checked ? 3 : -3, () => { c.swarm = checked; });
};
window.ncAdjustSpeed = function(delta) {
    let c = ncActiveCompanion();
    ncSpend(delta, () => { c.speedBonus += delta; });
};
window.ncAddLocomotion = function(type) {
    let c = ncActiveCompanion();
    let existing = c.altLocomotion.find(l => l.type === type);
    if (existing) {
        if (existing.doubled) return; // can only double once
        ncSpend(2, () => { existing.doubled = true; });
    } else {
        ncSpend(2, () => { c.altLocomotion.push({ type, doubled: false }); });
    }
};
window.ncRemoveLocomotion = function(type) {
    let c = ncActiveCompanion();
    let idx = c.altLocomotion.findIndex(l => l.type === type);
    if (idx === -1) return;
    let refund = c.altLocomotion[idx].doubled ? 4 : 2;
    ncSpend(-refund, () => { c.altLocomotion.splice(idx, 1); });
};
window.ncToggleHover = function(checked) {
    ncSpend(checked ? 4 : -4, () => { ncActiveCompanion().hover = checked; });
};

// ---- Step 3: Senses ----
window.ncToggleSense = function(key, checked) {
    let c = ncActiveCompanion();
    let def = NPC_SENSES.find(s => s.key === key);
    ncSpend(checked ? def.tp : -def.tp, () => { c.senses[key] = checked; });
};
window.ncToggleSenseOption = function(key, option, checked) {
    let c = ncActiveCompanion();
    let def = NPC_SENSES.find(s => s.key === key);
    let arr = c.senses[key];
    if (checked) {
        ncSpend(def.tp, () => { arr.push(option); });
    } else {
        let idx = arr.indexOf(option);
        if (idx === -1) return;
        ncSpend(def.tp, () => { arr.splice(idx, 1); }); // negative not needed, refund handled by removal below
    }
};

// ---- Step 4: Defenses ----
// No per-Tier cap — buy as much AC / DR / ER as the budget allows.
window.ncAdjustDef = function(field, delta, tpPer) {
    let c = ncActiveCompanion();
    if (c[field] + delta < 0) return;
    ncSpend(delta * tpPer, () => { c[field] += delta; });
};
// All text-immunity Add buttons now route to specific pickers by field type.
const NPC_CONDITION_TYPES = [
    'Blinded','Burning','Charmed','Deafened','Diseased','Frightened','Incapacitated',
    'Paralyzed','Poisoned','Prone','Provoked','Restrained','Staggered',
    'Stunned','Unconscious','Bleeding Out','Dehydrated','Freezing',
    'Infected','Starving','Suffocating','Grappled','Pinned',"Can't Regain HP"
];
const NPC_PHYS_DMG_TYPES = ['Bludgeoning','Slashing','Piercing'];
function ncAllDamageTypes() { return NPC_PHYS_DMG_TYPES.concat(window.NPC_ENERGY_TYPES || NPC_ENERGY_TYPES); }

window.ncAddTextImmunity = function(field, tp, label) {
    if (field === 'energyImmunities') {
        window.ncPickFromList(field, tp, 'Damage Immunity', ncAllDamageTypes());
    } else if (field === 'energyVulnerabilities') {
        window.ncPickFromList(field, tp, 'Energy Vulnerability (+5 damage)', window.NPC_ENERGY_TYPES || NPC_ENERGY_TYPES);   // (one Energy damage type)
    } else if (field === 'damageResistances') {
        window.ncPickFromList(field, tp, 'Damage Resistance (+5)', ncAllDamageTypes());
    } else if (field === 'conditionImmunities') {
        window.ncPickFromList(field, tp, 'Condition Immunity', NPC_CONDITION_TYPES);
    } else if (field === 'conditionalDmgImmunities') {
        // "Immune to damage unless a specific condition is met" — the condition is free text
        window.apxPrompt('Immune to damage UNLESS…', '', { title: 'Conditional Damage Immunity', okLabel: 'Add', placeholder: 'e.g. hit by silver or magical weapons' })
            .then(text => { text = (text || '').trim(); if (text) ncSpend(tp, () => { ncActiveCompanion()[field].push(text); }); });
    } else {
        window.openPerkTextPicker({ name: label }, 'Companion', (text) => {
            if (!text) return;
            ncSpend(tp, () => { ncActiveCompanion()[field].push(text); });
        }, 'Name the condition/type...');
    }
};

window.ncPickFromList = function(field, tp, title, options) {
    let existing = new Set(ncActiveCompanion()[field]);
    let available = options.filter(t => !existing.has(t));
    if (!available.length) { window.showConfirm('All options are already added.', null, true); return; }
    let picker = document.getElementById('ncEnergyPickerOverlay');
    if (!picker) {
        picker = document.createElement('div');
        picker.id = 'ncEnergyPickerOverlay';
        picker.style.cssText = 'position:fixed;inset:0;z-index:1600;background:rgba(0,0,0,0.65);display:flex;align-items:center;justify-content:center;';
        document.body.appendChild(picker);
    }
    picker.innerHTML = `<div style="background:#1e293b;border:1px solid #475569;border-radius:0.75rem;padding:1.25rem;min-width:280px;max-width:360px;">
        <div style="font-size:0.75rem;font-weight:700;color:#f8fafc;margin-bottom:0.75rem;">Choose ${title}</div>
        <div style="display:flex;flex-wrap:wrap;gap:0.4rem;margin-bottom:1rem;max-height:220px;overflow-y:auto;">
            ${available.map(t=>`<button onclick="window.ncConfirmEnergyPick('${field}',${tp},'${t.replace(/'/g,"\\\\'")}'); " style="background:#0f172a;border:1px solid #475569;color:#e2e8f0;font-size:0.7rem;font-weight:700;padding:0.3rem 0.6rem;border-radius:0.375rem;cursor:pointer;">${t}</button>`).join('')}
        </div>
        <button onclick="document.getElementById('ncEnergyPickerOverlay').style.display='none'" style="background:#334155;border:none;color:#94a3b8;font-size:0.7rem;font-weight:700;padding:0.4rem 0.8rem;border-radius:0.375rem;cursor:pointer;">Cancel</button>
    </div>`;
    picker.style.display='flex';
};
window.ncConfirmEnergyPick = function(field, tp, type) {
    let ov = document.getElementById('ncEnergyPickerOverlay'); if (ov) ov.style.display = 'none';
    let c = ncActiveCompanion();
    if (!Array.isArray(c[field])) c[field] = [];
    if (c[field].includes(type)) return;   // no duplicates
    ncSpend(tp, () => { c[field].push(type); });
};
window.ncRemoveTextImmunity = function(field, idx, tp) {
    let c = ncActiveCompanion();
    ncSpend(-tp, () => { c[field].splice(idx, 1); });
};

// ---- Step 5: Weapons ----

// Manufactured weapons on a companion get the Training Bonus only if the
// matching weapon-type training was purchased (Ch.15: "you only need to
// purchase Skill Training for them" -- unlike Innate Weapons, nothing is
// automatic here).
function companionWeaponTypeLabel(w) {
    let cat = w.category === 'ranged' ? 'Ranged' : 'Melee';
    let wc = w.weightClass ? (w.weightClass.charAt(0).toUpperCase() + w.weightClass.slice(1)) : 'Light';
    return `${wc} ${cat} Weapons`;
}
// Which attribute(s) can govern this weapon (Ch.8/9): Ranged is always AGI.
// Heavy melee (and Medium wielded 2-handed) is STR only. Light and Medium
// (1-handed) melee let the wielder pick whichever of STR/AGI is better --
// so for a companion (no per-weapon attr toggle of its own) we always take
// the higher of the two automatically.
function companionWeaponGoverningAttrs(w, twoHanded) {
    if (w.category === 'ranged') return ['AGI'];
    if (w.weightClass === 'heavy' || twoHanded) return ['STR'];
    // A Medium melee weapon forged since Finesse uses STR, unless it has Finesse (older ones keep both)
    if (w.weightClass === 'medium' && (w.wRule || 0) >= 2 && !(w.properties && w.properties.finesse)) return ['STR'];
    return ['STR', 'AGI'];
}
function companionWeaponBestAttr(w, mods, twoHanded) {
    let allowed = companionWeaponGoverningAttrs(w, twoHanded);
    return allowed.reduce((best, a) => ((mods[a] || 0) > (mods[best] || 0) ? a : best), allowed[0]);
}
// Mirrors weaponAtkBonus/weaponDmgModifier from apx-engine.js against the
// companion's own attribute mods instead of the player's calc. Returns the
// trained flag explicitly rather than inferring it from the bonus being
// nonzero (an attribute bonus alone doesn't mean the weapon is trained).
function companionWeaponAttackBonus(c, w, mods, twoHanded) {
    let attr = companionWeaponBestAttr(w, mods, twoHanded);
    let attrMod = mods[attr] || 0;
    let trained = c.otherTrainings.includes(companionWeaponTypeLabel(w));
    let aimBonus = 0;
    if (w.category === 'ranged' && w.aimed) {
        aimBonus = mods.PER || 0;
        if ((window.state.perks['per_sharpshooter'] || 0) >= 4) aimBonus *= 2;
    }
    return { bonus: attrMod + (trained ? c.trainingBonus : 0) + aimBonus, trained, attr };
}
// Ch.9 Making Attacks (exact ranged rule): ranged damage always uses AGI,
// no melee-style STR choice. Heavy ranged is the one exception -- it ADDS
// STR on top of AGI, it doesn't replace or double it. Melee keeps its
// normal weight-class attribute rules (STR-or-AGI choice, Heavy doubles).
function companionWeaponDamageModifier(w, mods, twoHanded) {
    let aimBonus = 0;
    if (w.category === 'ranged' && w.aimed) {
        aimBonus = mods.PER || 0;
        if ((window.state.perks['per_sharpshooter'] || 0) >= 4) aimBonus *= 2;
    }
    if (w.category === 'ranged') {
        let agiMod = mods.AGI || 0;
        let mult = (w.weightClass === 'heavy') ? 2 : 1;
        return (agiMod * mult) + aimBonus;
    }
    let attr = companionWeaponBestAttr(w, mods, twoHanded);
    let attrMod = mods[attr] || 0;
    // Only HEAVY weapons double the attribute — medium wielded 2H only gets a die step, not double stat
    let mult = (w.weightClass === 'heavy') ? 2 : 1;
    return (attrMod * mult) + aimBonus;
}

window.ncToggleSaveTraining = function(attr) {
    let c = ncActiveCompanion(); if (!c) return;
    if (!Array.isArray(c.saveTraining)) c.saveTraining = [];
    let has = c.saveTraining.includes(attr), n = c.saveTraining.length;
    if (has) ncSpend(n > NPC_FREE_SAVES ? -NPC_SAVE_TP : 0, () => { c.saveTraining = c.saveTraining.filter(a => a !== attr); });
    else ncSpend(n >= NPC_FREE_SAVES ? NPC_SAVE_TP : 0, () => { c.saveTraining = c.saveTraining.concat([attr]); });
};
window.ncAdjustTrainingBonus = function(delta) {
    let c = ncActiveCompanion();
    if (c.trainingBonus + delta < 2) return; // can't go below the starting +2
    ncSpend(delta * 2, () => { c.trainingBonus += delta; });
};
window.ncAddOtherTraining = function() {
    let c = ncActiveCompanion();   // no cap on the number of trained skills/weapon types
    let skillNames = [...new Set(SKILLS.map(s => s.name))];
    let renderPickRow = (name) => {
        let already = c.otherTrainings.includes(name);
        return `<button ${already ? 'disabled' : ''} onclick="window.ncPickTraining('${name}')" class="text-left text-[10px] px-2 py-1 rounded border ${already ? 'bg-slate-800 text-slate-600 border-slate-800 cursor-not-allowed' : 'bg-slate-900 text-slate-200 border-slate-700 hover:border-amber-600'}">${name}${already ? ' (trained)' : ''}</button>`;
    };
    // Encyclopedia isn't a fixed skill name (each Field of Study is its own
    // named skill, same as the player's own Encyclopedia entries), so it
    // gets its own prompt instead of a static picker row.
    let encyclopediaRow = `<button onclick="window.ncPickEncyclopedia()" class="text-left text-[10px] px-2 py-1 rounded border bg-slate-900 text-slate-200 border-slate-700 hover:border-amber-600 col-span-2">Encyclopedia (choose a Field of Study)...</button>`;
    document.getElementById('ncTrainingPickerBody').innerHTML = `
        <div class="text-[10px] font-black text-amber-400 uppercase mb-1">Skills</div>
        <div class="grid grid-cols-2 gap-1 mb-3">${skillNames.map(renderPickRow).join('')}${encyclopediaRow}</div>
        <div class="text-[10px] font-black text-amber-400 uppercase mb-1">Weapon Types</div>
        <div class="grid grid-cols-2 gap-1">${WEAPON_TYPE_TRAININGS.map(renderPickRow).join('')}</div>
    `;
    window.openModal('ncTrainingPickerModal');
};

window.ncPickEncyclopedia = function() {
    window.closeModal('ncTrainingPickerModal');
    window.openPerkTextPicker({ name: 'Encyclopedia' }, 'Companion Training', (field) => {
        if (!field) return;
        window.ncPickTraining(`Encyclopedia (${field})`);
    }, 'e.g. History, Xenobiology...');
};

window.ncPickTraining = function(name) {
    let c = ncActiveCompanion();
    ncSpend(1, () => { c.otherTrainings.push(name); });
    window.closeModal('ncTrainingPickerModal');
};
window.ncRemoveOtherTraining = function(idx) {
    let c = ncActiveCompanion();
    ncSpend(-1, () => { c.otherTrainings.splice(idx, 1); });
};
window.ncRemoveCompanionWeapon = function(idx) {
    // Gear's TP is counted live from what's equipped (companionGearTp), so
    // removing it frees that TP automatically -- no ncSpend bookkeeping needed.
    let c = ncActiveCompanion();
    if (!c || !c.weapons[idx]) return;
    window.showConfirm(`Remove ${c.weapons[idx].name}?`, () => {
        c.weapons.splice(idx, 1);
        ncRenderAll();
    });
};
window.ncToggleCompanionWeaponAim = function(idx, checked) {
    let c = ncActiveCompanion();
    if (!c || !c.weapons[idx]) return;
    c.weapons[idx].aimed = checked;
    window.recalculateMath();
};
// A Summon a Creature power's creature, edited on its own (without reopening the Power Crafter)
window.ncEditPowerSummon = async function(i) {
    let c = ncActiveCompanion(); let p = c && c.powers && c.powers[i];
    if (!p || !p.draft || typeof window.openSummonCrafter !== 'function') return;
    let k = await window.apxSummonPickSlot(p.draft, p.name); if (k == null) return;
    let slot = window.apxSummonSlots(p.draft)[k];
    window.openSummonCrafter({ npc: slot.npc || null, tier: slot.tier, done: npc => {
        window.apxSummonSet(p.draft, k, { npc: JSON.parse(JSON.stringify(npc)), npcTier: slot.tier, fromId: null });
        if (typeof window.recalculateMath === 'function') window.recalculateMath();
        if (ncTarget === 'gm' && window.apxAuth?.enabled && window.apxAuth.saveGmNpcs) window.apxAuth.saveGmNpcs(window.gmNpcs || []).catch(() => {});
    } });
};
// Reorder a creature's powers (NPC or Loyal Companion): its stat block lists them in this order
window.ncMovePower = function(i, d) {
    let c = ncActiveCompanion(); if (!c || !Array.isArray(c.powers)) return;
    let j = i + d; if (j < 0 || j >= c.powers.length) return;
    let t = c.powers[i]; c.powers[i] = c.powers[j]; c.powers[j] = t;
    if (typeof window.recalculateMath === 'function') window.recalculateMath();
    ncRenderAll();
    if (ncTarget === 'gm' && window.apxAuth?.enabled && window.apxAuth.saveGmNpcs) window.apxAuth.saveGmNpcs(window.gmNpcs || []).catch(() => {});
};
window.ncRemoveCompanionPower = function(idx) {
    let c = ncActiveCompanion();
    if (!c || !c.powers[idx]) return;
    window.showConfirm(`Remove ${c.powers[idx].name}?`, () => {
        c.powers.splice(idx, 1);
        ncRenderAll();
    });
};
window.toggleCompanionPowerSlot = function(lvl, idx) {
    let c = ncActiveCompanion();
    if (!c) return;
    let max = c.casterSlots[lvl] || 0;
    if (max === 0) return;
    let used = c.usedPowerSlots[lvl] || 0;
    let isFilled = idx >= used;
    c.usedPowerSlots[lvl] = isFilled ? Math.min(max, used + 1) : idx;
    window.recalculateMath();
};
// Lair Actions' Shared Trait: pick any NPC trait to broadcast as a note on
// every enemy in the initiative order once this NPC joins combat.
window.openLairSharedTraitPicker = function() {
    let rows = NPC_TRAITS.map(t => `
        <div class="flex items-center justify-between bg-slate-900 border border-slate-700 rounded p-2">
            <div>
                <div class="text-xs font-bold text-purple-300">${t.label}</div>
                <div class="text-[9px] text-slate-500 leading-tight">${t.desc}</div>
            </div>
            <button onclick="window.ncSetLairSharedTrait('${t.key}')" class="text-[10px] text-amber-400 hover:text-amber-300 font-bold shrink-0 ml-2">Select</button>
        </div>
    `).join('');
    document.getElementById('ncTrainingPickerBody').innerHTML = `
        <div class="text-[10px] font-black text-amber-400 uppercase mb-1">Choose a Shared Trait</div>
        ${rows}
    `;
    document.getElementById('ncTrainingPickerModal').querySelector('h3').innerText = 'Select Shared Trait';
    window.openModal('ncTrainingPickerModal');
};
window.ncSetLairSharedTrait = function(traitKey) {
    ncActiveCompanion().lairSharedTraitKey = traitKey;
    window.closeModal('ncTrainingPickerModal');
    document.getElementById('ncTrainingPickerModal').querySelector('h3').innerText = 'Choose Training';
    ncRenderAll();
};
window.ncClearLairSharedTrait = function() {
    ncActiveCompanion().lairSharedTraitKey = null;
    ncRenderAll();
};

// Quick-add: copy one of the player's own already-crafted powers onto the
// companion at the appropriate TP cost for its Level, rather than
// rebuilding it from scratch in the Power Crafter.
window.ncOpenPowerPicker = function() {
    let playerPowers = window.state.powers || [];
    let rows = playerPowers.map((p, i) => {
        let tpCost = NPC_POWER_LEVEL_TP[p.lvl];
        return `
            <div class="flex items-center justify-between bg-slate-900 border border-slate-700 rounded p-2">
                <div>
                    <div class="text-xs font-bold text-purple-300">${p.name}</div>
                    <div class="text-[9px] text-slate-500">Level ${p.lvl} | ${tpCost} TP</div>
                </div>
                <button onclick="window.ncQuickAddPower(${i})" class="text-[10px] text-amber-400 hover:text-amber-300 font-bold">+ Add</button>
            </div>
        `;
    }).join('');
    // GM NPCs: powers from the Library (any NPC power you've made, in this world or tagged for it)
    let libHtml = ncTarget === 'gm' && window.apxLibListHtml ? `
        <div class="flex items-center justify-between mt-1 mb-1"><div class="text-[10px] font-black text-teal-300 uppercase">Library Powers</div>
            <label class="text-[10px] text-slate-400 flex items-center gap-1 cursor-pointer"><input type="checkbox" ${window._ncLibAll ? 'checked' : ''} onchange="window._ncLibAll=this.checked;window.ncOpenPowerPicker()"> All worlds</label></div>
        <div id="ncLibPowerList">${window.apxLibListHtml({ kind: 'power', all: !!window._ncLibAll, onPick: true, pickLabel: '+ Add' })}</div>` : '';
    document.getElementById('ncTrainingPickerBody').innerHTML = `
        ${libHtml}
        ${ncTarget === 'gm' && !playerPowers.length ? '' : `<div class="text-[10px] font-black text-amber-400 uppercase mb-1 mt-2">Your Powers</div>
        ${rows || '<div class="text-[10px] text-slate-600">You have not crafted any powers of your own yet.</div>'}`}
    `;
    if (libHtml && window.apxLibWire) {
        window.apxLibWire(document.getElementById('ncLibPowerList'), p => window.ncQuickAddPowerObj(p));
        window.apxLibRefresh = () => { if (document.getElementById('ncTrainingPickerModal')?.classList.contains('active')) window.ncOpenPowerPicker(); };
    }
    document.getElementById('ncTrainingPickerModal').querySelector('h3').innerText = 'Quick Add a Power';
    window.openModal('ncTrainingPickerModal');
};
window.ncQuickAddPower = function(playerPowerIdx) {
    let p = window.state.powers[playerPowerIdx];
    if (!p) return;
    window.ncQuickAddPowerObj(p);
};
// Adds a copy of a power (yours, or one from the Library) to this NPC, paying its TP
window.ncQuickAddPowerObj = function(p) {
    if (!p) return;
    let tp = NPC_POWER_LEVEL_TP[p.lvl];
    if (ncTarget === 'gm') {
        ncEnsureTierForSpend(window.companionTpSpent() + tp);
    } else {
        let remaining = window.companionRemainingTp();
        if (tp > remaining) {
            window.showConfirm(`Not enough Threat Points. This costs ${tp} TP, you have ${remaining} remaining.`, null, true);
            return;
        }
    }
    ncActiveCompanion().powers.push({
        name: p.name, lvl: p.lvl, ap: p.ap, atk: p.atk, rng: p.rng, dmg: p.dmg, desc: p.desc,
        draft: p.draft ? JSON.parse(JSON.stringify(p.draft)) : null, tp,
        usageType: p.usageType || 'unlimited', maxCharges: p.maxCharges, rechargeOn: p.rechargeOn, rulesRev: p.rulesRev
    });
    window.closeModal('ncTrainingPickerModal');
    document.getElementById('ncTrainingPickerModal').querySelector('h3').innerText = 'Choose Training';
    ncRenderAll();
};
// ---- Innate weapons: each one is built separately (1 TP per die step, extra dice, etc.) ----
function ncIw(i) { return (ncActiveCompanion().innateWeapons || [])[i]; }
function ncIwTotalDice(w) { return parseDieStep(NPC_DIE_STEPS[w.dieStepIndex || 0]).count + (w.extraDice || 0); }
let ncIwTabs = {};   // weapon id -> open tab ('damage' | 'range' | 'props'), UI only
window.ncIwTab = function(i, tab) { let w = ncIw(i); if (!w) return; ncIwTabs[w.id] = tab; ncRenderAll(); };

window.ncAddInnateWeapon = function() {
    let c = ncActiveCompanion();
    let n = (c.innateWeapons || []).length + 1;
    c.innateWeapons.push(ncNewInnateWeapon({ name: n === 1 ? 'Innate Weapon' : 'Innate Weapon ' + n }));
    ncRenderAll();
};
window.ncRemoveInnateWeapon = function(i) {
    let c = ncActiveCompanion(); let w = c.innateWeapons[i]; if (!w) return;
    window.apxConfirm(`Remove "${w.name}"? Its ${ncInnateWeaponTp(w)} TP will be refunded.`, { title: 'Remove Innate Weapon', okLabel: 'Remove', danger: true })
        .then(ok => { if (ok) { c.innateWeapons.splice(i, 1); ncRenderAll(); } });
};
window.ncIwSet = function(i, field, val) {
    let w = ncIw(i); if (!w) return;
    w[field] = val;
    ncRenderAll();
};
window.ncIwAdjustDie = function(i, delta) {
    let w = ncIw(i); if (!w) return;
    let tier = npcTierForTP(window.companionTotalTp()).tier;
    let max = Math.min(NPC_DIE_STEPS.length - 1, tier);          // "max TP on this feature = Tier"
    let next = (w.dieStepIndex || 0) + delta;
    if (next < 0 || next > max) {
        return;   // the + button is disabled at the cap
    }
    ncSpend(delta, () => {
        w.dieStepIndex = next;
        let maxDice = 2 * tier, base = parseDieStep(NPC_DIE_STEPS[w.dieStepIndex]).count;
        if (base + (w.extraDice || 0) > maxDice) w.extraDice = Math.max(0, maxDice - base);
    });
};
window.ncIwAdjustDice = function(i, delta) {
    let w = ncIw(i); if (!w) return;
    let tier = npcTierForTP(window.companionTotalTp()).tier;
    let maxDice = 2 * tier;
    if (delta > 0 && ncIwTotalDice(w) >= maxDice) return;   // the + button is disabled at the cap
    if ((w.extraDice || 0) + delta < 0) return;
    let dieType = parseDieStep(NPC_DIE_STEPS[w.dieStepIndex || 0]).type;
    ncSpend(delta * NPC_ADDITIONAL_DIE_COST[dieType], () => { w.extraDice = (w.extraDice || 0) + delta; });
};
// null | 'STR' | 'AGI' | 'energy' — 2 TP for any of them
window.ncIwSetBonus = function(i, val) {
    let w = ncIw(i); if (!w) return;
    val = val || null;
    let delta = (val ? 2 : 0) - (w.dmgBonus ? 2 : 0);
    ncSpend(delta, () => { w.dmgBonus = val; });
};
window.ncIwAdjustRange = function(i, delta) {
    let w = ncIw(i); if (!w) return;
    if ((w.rangeBonus || 0) + delta < 0) return;
    ncSpend(delta * 2, () => { w.rangeBonus = (w.rangeBonus || 0) + delta; });
};
window.ncIwToggleProp = function(i, key, checked) {
    let w = ncIw(i); if (!w) return;
    let def = NPC_WEAPON_PROPERTIES.find(p => p.key === key); if (!def) return;
    if (checked) { if (!w.properties.includes(key)) ncSpend(def.tp, () => { w.properties.push(key); }); }
    else ncSpend(-def.tp, () => { w.properties = w.properties.filter(k => k !== key); });
};

// ---- Step 6: Powers ----
const NPC_POWER_LEVEL_TP = { 1: 2, 2: 4, 3: 8, 4: 12, 5: 20 };

// Book-accurate TP costs for a Power's usage type, added on top of its
// base Level cost:
// - Charges: +half the base cost (rounded down) per charge BEYOND the
//   first. A Level 3 Power (base 8 TP) with 3 charges/day: 8 + 4 + 4 = 16.
// - Recharge: +1 TP per Power Level. Always a flat 5-6 on a d6 at the
//   start of its turn (not a configurable threshold -- that's the book's
//   actual rule, not a GM choice).
// - Unlimited Uses: +5 TP per Power Level, any Power Level, any Tier.
// Anything else (the "once per Full Rest" default) costs just the base.
function npcPowerUsageExtraTp(level, usageType, maxCharges) {
    let base = NPC_POWER_LEVEL_TP[level] || 0;
    if (usageType === 'charges') {
        let charges = Math.max(1, maxCharges || 1);
        return (charges - 1) * Math.floor(base / 2);
    }
    if (usageType === 'recharge') return level;
    if (usageType === 'unlimitedPaid') return 5 * level;
    return 0;
}
function npcPowerTotalTp(level, usageType, maxCharges) {
    return (NPC_POWER_LEVEL_TP[level] || 0) + npcPowerUsageExtraTp(level, usageType, maxCharges);
}
window.npcPowerTotalTp = npcPowerTotalTp;
window.npcPowerUsageExtraTp = npcPowerUsageExtraTp;
const NPC_CASTER_SLOT_TP = { 1: 1, 2: 2, 3: 3, 4: 5, 5: 10 };
window.ncAdjustCasterSlot = function(level, delta) {
    let c = ncActiveCompanion();
    if (c.casterSlots[level] + delta < 0) return;
    ncSpend(delta * NPC_CASTER_SLOT_TP[level], () => { c.casterSlots[level] += delta; });
};

// ---- Step 7: Traits ----
window.ncToggleTrait = function(key, checked) {
    let c = ncActiveCompanion();
    let def = NPC_TRAITS.find(t => t.key === key);
    if (checked) {
        ncSpend(def.tp, () => { c.traits.push(key); });
    } else {
        // Dropping the trait also drops (and refunds) any Energy Type
        // restriction bought for it -- that sub-choice can't exist
        // without the trait itself.
        let hadEnergyType = !!c.traitEnergyTypes[key];
        ncSpend(-(def.tp + (hadEnergyType ? 1 : 0)), () => {
            c.traits = c.traits.filter(k => k !== key);
            delete c.traitEnergyTypes[key];
        });
    }
};

window.ncUpdateName = function(val) {
    ncActiveCompanion().name = val;
    ncRenderPreview();
};
// GM NPCs may cast with ANY attribute ('' = auto, best of INT/CHA)
window.ncSetPowerAttr = function(val) {
    ncActiveCompanion().powerAttr = val || null;
    ncRenderAll();
};

window.closeNpcCrafter = function() {
    if (ncTarget === 'summon') {
        let s = window._ncSummon; window._ncSummon = null;
        let o = (s && s.outer) || { target: 'companion', gmId: null, step: 1, open: false };
        ncTarget = o.target === 'summon' ? 'companion' : o.target; ncActiveGmNpcId = o.gmId;
        if (s && typeof s.done === 'function') s.done(s.npc);
        if (o.open) {
            // Built from inside a companion's / NPC's crafter: back to that creature, where it was
            ncStep = o.step || 1;
            for (let i = 1; i <= 8; i++) { let el = document.getElementById(`ncStep${i}`); if (el) el.classList.toggle('active', i === ncStep); }
            ncRenderAll();
            if (ncTarget === 'gm' && typeof window.renderGmNpcList === 'function') window.renderGmNpcList();
        } else window.closeModal('npcCrafterModal');
        if (typeof window.recalculateMath === 'function') window.recalculateMath();
        return;
    }
    window.closeModal('npcCrafterModal');
    window.recalculateMath();
    if (ncTarget === 'gm') window.renderGmNpcList();
};

window.finishGmNpc = function() {
    let c = ncActiveCompanion();
    // Reset currentHp so it recalculates to the new maxHp on next use.
    // Without this, editing an NPC (e.g. changing CON) leaves currentHp
    // clamped to the OLD max (e.g. 10/15 instead of 15/15).
    c.currentHp = null;
    window.closeModal('npcCrafterModal');
    window.renderGmNpcList();
    // Auto-save GM NPCs to Firestore
    if (window.apxAuth?.enabled) {
        window.apxAuth.saveGmNpcs(window.gmNpcs || []).catch(e => console.warn('NPC save failed:', e.message));
    }
    // If this NPC was created via "Link Stat Block" from a world NPC note,
    // auto-link it and return to the world modal instead of the NPC roster.
    if (window._pendingLinkNpcNoteId && ncActiveGmNpcId) {
        let noteId = window._pendingLinkNpcNoteId;
        window._pendingLinkNpcNoteId = null;
        // Use the world-system-scoped function so it can access _wNotes
        if (typeof window.linkNpcNoteToStatBlock === 'function') {
            window.linkNpcNoteToStatBlock(noteId, ncActiveGmNpcId);
        }
        return;
    }
    window.openGmNpcRosterModal();
    window.showConfirm(`${c.name || 'This NPC'} is saved to your NPC roster. Use Export to save it to a file.`, null, true);
};

// ------------------------------------------------------------------
// GM NPC Roster: list, delete, export/import. Entirely separate from
// character save data -- these live in window.gmNpcs and are saved to
// their own JSON file(s), the same way character export/import works.
// ------------------------------------------------------------------
window.openGmNpcRosterModal = function() {
    window.renderGmNpcList();
    window.openModal('gmNpcRosterModal');
};

window.renderGmNpcList = function() {
    let body = document.getElementById('gmNpcListBody');
    if (!body) return;
    if (!window.gmNpcs.length) {
        body.innerHTML = '<div class="text-xs text-slate-500 text-center py-6">No NPCs yet. Click "+ New NPC" to build one.</div>';
        return;
    }
    let searchEl = document.getElementById('gmNpcSearch');
    let search = searchEl ? (searchEl.value || '').trim().toLowerCase() : '';
    // Stat blocks tagged for other worlds stay out of this world's roster (Show all brings them back)
    // The World filter (js/apx-gm-content.js): Every world, Untagged, or one world's stat blocks
    let WT = window.apxWt;
    let inWorld = WT ? window.gmNpcs.filter(e => WT.match('npcs', window.apxNpcWorldIds(e))) : window.gmNpcs;
    let note = '';
    let filtered = inWorld.filter(entry => !search || (entry.npc.name || '').toLowerCase().includes(search));
    let wtBar = () => { if (WT) WT.bar(body, { key: 'npcs', ids: filtered.map(e => e.id), untagged: 'Untagged (every world)', rerender: window.renderGmNpcList,
        onApply: (ids, w, add) => window.apxApplyNpcTags(ids, w, add), note: 'A stat block tagged with worlds only shows up in those worlds; untagged ones show up everywhere.' }); };
    if (!filtered.length) {
        body.innerHTML = note + `<div class="text-xs text-slate-500 text-center py-6">${search ? 'No NPCs match that search.' : 'No stat blocks in that world.'}</div>`;
        wtBar();
        return;
    }
    body.innerHTML = note + filtered.map(entry => {
        let tierInfo = npcTierForTP(entry.npc.gmTpBudget || 0);
        let tags = entry.worldTags || [];
        let tagBadges = tags.length
            ? tags.map(t=>`<span style="font-size:0.55rem;background:#1e3a5f;border:1px solid #2563eb;color:#93c5fd;border-radius:9999px;padding:0.05rem 0.3rem;">${t}</span>`).join('')
            : '';
        return `
            <div class="flex items-start justify-between bg-slate-900 border border-slate-700 rounded p-2">
                <div class="flex items-start gap-2">${WT ? WT.check('npcs', entry.id) : ''}${entry.npc.tokenImg ? `<img src="${entry.npc.tokenImg}" alt="" data-sb-token title="Token image" style="width:30px;height:30px;border-radius:50%;object-fit:cover;border:2px solid #7c3aed;flex-shrink:0">` : ''}<div>
                    <div class="text-sm font-bold text-purple-300">${entry.npc.name || 'Unnamed NPC'}</div>
                    <div class="text-[10px] text-slate-500">Tier ${tierInfo.tier} &middot; ${entry.npc.gmTpBudget || 0} TP budget</div>
                    ${tagBadges ? `<div class="flex flex-wrap gap-1 mt-1">${tagBadges}</div>` : ''}
                </div></div>
                <div class="flex gap-1 flex-wrap justify-end">
                    ${window.apxNpcSummonable && window.apxNpcSummonable(entry) ? `<button onclick="window.gmToggleNpcSummon('${entry.id}')" class="text-[10px] font-bold px-2 py-1 border rounded ${entry.playerSummon ? 'text-emerald-300 border-emerald-700 bg-emerald-900/30' : 'text-slate-400 border-slate-700'}" title="${entry.playerSummon ? 'Players in its worlds can pick this creature for their Summon a Creature powers (up to the Tier each one allows). Click to stop.' : 'Let players in its worlds pick this creature for their Summon a Creature powers'}">Summon ${entry.playerSummon ? '✓' : '✕'}</button>` : ''}
                    <button onclick="window.openStatBlockWorldTags('${entry.id}')" class="text-[10px] text-amber-400 hover:text-amber-300 font-bold px-2 py-1 border border-amber-800/40 rounded" title="Assign to Worlds">World</button>
                    <button onclick="window.openGmNpcBuilder('${entry.id}')" class="text-[10px] text-purple-400 hover:text-purple-300 font-bold px-2 py-1">Edit</button>
                    <button onclick="window.exportGmNpc('${entry.id}')" class="text-[10px] text-slate-400 hover:text-slate-300 font-bold px-2 py-1">Export</button>
                    <button onclick="window.deleteGmNpc('${entry.id}')" class="text-[10px] text-red-400 hover:text-red-300 font-bold px-2 py-1">Delete</button>
                </div>
            </div>
        `;
    }).join('');
    wtBar();
};

// Can players be offered this NPC for their Summon a Creature powers? (not a summon itself, and no summons of its own)
window.apxNpcSummonable = function(entry) {
    if (!entry || !entry.npc || entry.summonOf || entry.npc.isSummon) return false;
    return !(entry.npc.powers || []).some(p => ((p.draft && p.draft.utility && p.draft.utility.major) || {}).summonCreature > 0);
};
window.gmToggleNpcSummon = function(id) {
    let e = (window.gmNpcs || []).find(n => n.id === id); if (!e) return;
    e.playerSummon = !e.playerSummon;
    if (window.apxAuth?.enabled && window.apxAuth.saveGmNpcs) window.apxAuth.saveGmNpcs(window.gmNpcs || []).catch(() => { });
    window.apxPublishWorldContent && window.apxPublishWorldContent();
    window.renderGmNpcList();
    window.APXDice?.notify(e.playerSummon ? `Players can now pick ${e.npc.name || 'this NPC'} for their Summon a Creature powers, in ${(e.worldTags || []).length ? 'its worlds' : 'every world'}.` : `${e.npc.name || 'This NPC'} is no longer offered to players for summoning.`, { kind: 'note' });
};
window.openStatBlockWorldTags = function(npcId) {
    let entry = window.gmNpcs.find(n => n.id === npcId);
    if (!entry) return;
    entry.worldTags = entry.worldTags || [];
    let existing = document.getElementById('statBlockWorldTagOverlay');
    if (existing) existing.remove();
    // Build world list from _gmWorlds (accessible via window)
    let worlds = window._gmWorlds || [];
    let overlay = document.createElement('div');
    overlay.id = 'statBlockWorldTagOverlay';
    overlay.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,0.65);display:flex;align-items:center;justify-content:center;';
    overlay.innerHTML = `<div style="background:#1e293b;border:1px solid #475569;border-radius:0.75rem;padding:1.5rem;max-width:380px;width:90vw;max-height:70vh;display:flex;flex-direction:column;gap:0.5rem;">
        <div style="font-size:0.875rem;font-weight:700;color:#f8fafc;">Assign "${entry.npc.name}" to Worlds</div>
        <div style="font-size:0.7rem;color:#94a3b8;margin-bottom:0.25rem;">A tagged stat block only shows up in the worlds it's tagged with. Leave every box empty to use it in all worlds.</div>
        <div style="overflow-y:auto;display:flex;flex-direction:column;gap:0.35rem;max-height:40vh;">
            ${worlds.length
                ? worlds.map(w => {
                    let wName = w.name||'Unnamed';
                    let checked = (entry.worldTags||[]).includes(wName);
                    return `<label style="display:flex;align-items:center;gap:0.75rem;background:#0f172a;border:1px solid #334155;border-radius:0.375rem;padding:0.5rem 0.75rem;cursor:pointer;">
                        <input type="checkbox" ${checked?'checked':''} data-world="${wName}" style="width:16px;height:16px;accent-color:#f59e0b;">
                        <div>
                            <div style="font-size:0.8rem;font-weight:700;color:#e2e8f0;">${wName}</div>
                            <div style="font-size:0.65rem;color:#64748b;">${w.inviteCode||''}</div>
                        </div>
                    </label>`;
                }).join('')
                : '<div style="color:#475569;font-size:0.7rem;text-align:center;padding:1rem;">No worlds yet. Create a world first.</div>'
            }
        </div>
        <div style="display:flex;gap:0.5rem;margin-top:0.25rem;">
            <button onclick="window._saveStatBlockWorldTags('${npcId}')"
                style="flex:1;background:#b45309;border:none;color:#fff;font-size:0.75rem;font-weight:700;padding:0.5rem;border-radius:0.375rem;cursor:pointer;">Save</button>
            <button onclick="document.getElementById('statBlockWorldTagOverlay').remove()"
                style="background:#334155;border:none;color:#94a3b8;font-size:0.75rem;font-weight:700;padding:0.5rem 0.75rem;border-radius:0.375rem;cursor:pointer;">Cancel</button>
        </div>
    </div>`;
    document.body.appendChild(overlay);
};

window._saveStatBlockWorldTags = async function(npcId) {
    let entry = window.gmNpcs.find(n => n.id === npcId);
    if (!entry) return;
    let checks = document.querySelectorAll('#statBlockWorldTagOverlay input[type="checkbox"]');
    entry.worldTags = [];
    checks.forEach(cb => { if (cb.checked) entry.worldTags.push(cb.dataset.world); });
    document.getElementById('statBlockWorldTagOverlay')?.remove();
    window.renderGmNpcList();
    if (window.apxAuth?.enabled) {
        await window.apxAuth.saveGmNpcs(window.gmNpcs||[]).catch(()=>{});
    }
};

window.deleteGmNpc = function(id) {
    let entry = window.gmNpcs.find(n => n.id === id);
    if (!entry) return;
    window.showConfirm(`Delete ${entry.npc.name || 'this NPC'}? This cannot be undone.`, () => {
        window.gmNpcs = window.gmNpcs.filter(n => n.id !== id);
        window.renderGmNpcList();
        if (window.apxAuth?.enabled) window.apxAuth.saveGmNpcs(window.gmNpcs || []).catch(()=>{});
    });
};

function ncDownloadJson(filename, data) {
    let dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(data, null, 2));
    let anchor = document.createElement('a');
    anchor.setAttribute("href", dataStr);
    anchor.setAttribute("download", filename);
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
}

window.exportGmNpc = function(id) {
    let entry = window.gmNpcs.find(n => n.id === id);
    if (!entry) return;
    let fileName = (entry.npc.name || 'npc').replace(/[^a-z0-9]/gi, '_').toLowerCase();
    ncDownloadJson(fileName + ".json", entry);
};

window.exportAllGmNpcs = function() {
    if (!window.gmNpcs.length) {
        window.showConfirm("No NPCs to export yet.", null, true);
        return;
    }
    ncDownloadJson("gm_npc_roster.json", window.gmNpcs);
};

window.importGmNpc = function(event) {
    let files = Array.from(event.target.files || []);
    if (!files.length) return;
    let remaining = files.length;
    let hadError = false;
    files.forEach(file => {
        let reader = new FileReader();
        reader.onload = function(e) {
            try {
                let parsed = JSON.parse(e.target.result);
                let entries = Array.isArray(parsed) ? parsed : [parsed];
                entries.forEach(entry => {
                    if (!entry || !entry.npc) return; // not a recognizable NPC file, skip silently
                    entry.id = entry.id || crypto.randomUUID();
                    if (window.gmNpcs.some(n => n.id === entry.id)) entry.id = crypto.randomUUID();
                    window.gmNpcs.push(entry);
                });
            } catch (err) {
                console.error("Failed to parse NPC file:", file.name, err);
                hadError = true;
            }
            remaining--;
            if (remaining === 0) {
                window.renderGmNpcList();
                document.getElementById('gmNpcImportFile').value = '';
                if (hadError) window.showConfirm("One or more selected files weren't valid NPC files and were skipped.", null, true);
            }
        };
        reader.readAsText(file);
    });
};

// ------------------------------------------------------------------
// Full computed stat block, used by the pinned quick-reference card,
// the Companion Attacks weapon row, the HP tracker, and the detail popup.
// ------------------------------------------------------------------
window.companionStatBlock = function() {
    let c = ncActiveCompanion();
    if (!c) return null;
    // GM NPCs: the budget always covers what's spent (gear now costs TP, so older NPCs may need a higher tier)
    if (ncTarget === 'gm') ncEnsureTierForSpend(window.companionTpSpent());
    let totalTp = window.companionTotalTp();
    let tierInfo = npcTierForTP(totalTp);
    let tier = tierInfo.tier;

    let mods = {}; // base score is always 5, so mod == the TP-purchased bonus directly
    ATTRIBUTES.forEach(a => { mods[a] = c.attrBonuses[a]; });
    // Loot (Loot Maker items) is never part of a stat block: a stat block is only what the creature always
    // carries or wields (its forged weapons, armor, shield and helmet), so loot adds no bonuses here
    let wornItems = [];
    let ifx = wornItems.length && window.apxItemEffects ? window.apxItemEffects({ items: wornItems }) : null;
    let ist = k => ifx ? window.apxItemStat(ifx, k) : 0;
    if (ifx) ATTRIBUTES.forEach(a => { mods[a] = (mods[a] || 0) + (ifx.attr[a] || 0); });
    if (ifx && window.apxApplyItemAttrSets) {   // scores set to a total (score = 5 + mod)
        let sc = {}; ATTRIBUTES.forEach(a => { sc[a] = 5 + (mods[a] || 0); });
        window.apxApplyItemAttrSets(sc, ifx);
        ATTRIBUTES.forEach(a => { mods[a] = sc[a] - 5; });
    }
    // An Exo-Suit (Step 4): what it does while it's powered (js/apx-exo.js). This is the powered stat block; in a fight,
    // its tracker card swaps in the unpowered numbers (sb.exo.off) while the suit is overloaded.
    let inSuit = !!(c.exoSuit && c.exoSuit.frame);
    let exoFx = inSuit && !ncExoOff && window.apxExoActive ? window.apxExoActive({ exoSuit: Object.assign({}, c.exoSuit, { worn: true, overloaded: false }) }) : null;
    if (exoFx && exoFx.attr) mods[exoFx.attr] = window.apxExoScore(5 + (mods[exoFx.attr] || 0), exoFx) - 5;
    let exoSys = k => !!(exoFx && exoFx.sys && exoFx.sys.has(k));

    let maxHp = tierInfo.hp + (c.hpTierBonus * 5 * Math.max(1, tier));
    let sizeDef = NPC_SIZES.find(s => s.key === c.size);
    if (sizeDef) maxHp += sizeDef.hp;
    maxHp += ist('maxHp');
    maxHp = Math.max(1, maxHp);
    // A Juggernaut is one size larger in its suit (its reach, AC and skills; its Hit Points stay the same)
    const SIZE_UP = { tiny: 'small', small: 'medium', medium: 'large', large: 'huge', huge: 'gargantuan' };
    let sizeWorn = exoFx && exoFx.sizeUp && !c.swarm && SIZE_UP[c.size || 'medium'] ? (NPC_SIZES.find(z => z.key === SIZE_UP[c.size || 'medium']) || sizeDef) : sizeDef;

    let armor = c.equippedArmor || {};
    // Shield (when held) and helmet
    let shieldOn = !!(c.shield && c.shield.owned && c.shield.equipped !== false);
    let helmetOn = !!(c.helmet && c.helmet.owned) && !inSuit;   // (no helmet in an Exo-Suit)
    // Armor rules, as for players: everything worn counts toward the weight class and the STR
    // requirement (weight / 10). Light (≤30 lb): full AGI to AC; Moderate (31-70): AGI capped at +2;
    // Heavy (>70): no AGI to AC. STR short: no AGI to AC, -2 Speed, Disadvantage on attacks.
    let wornWt = (armor.name || armor.ac ? (armor.wt || 0) : 0) + (shieldOn ? (getInitialState().equippedShield.wt || 6) : 0) + (helmetOn ? (getInitialState().equippedHelmet.wt || 3) : 0);
    let armorReqStr = Math.floor(wornWt / 10);
    let armorStrShort = wornWt > 0 && (5 + (mods.STR || 0)) < armorReqStr;
    let armorClass = wornWt === 0 ? 'Unarmored' : wornWt <= 30 ? 'Lightly Armored' : wornWt <= 70 ? 'Moderately Armored' : 'Heavily Armored';
    let agiCap = wornWt > 70 ? 0 : wornWt > 30 ? 2 : 99;
    if (armorStrShort) agiCap = 0;
    let acAgi = wornWt > 70 ? 0 : (mods.AGI < 0 ? mods.AGI : Math.min(mods.AGI, agiCap));
    let ac = 10 + acAgi + c.acBonus + (armor.ac || 0);
    let dr = mods.CON + c.drBonus * 2 + (armor.dr || 0);   // each +2 DR purchase (1 TP) adds 2
    if (shieldOn) { ac += NPC_SHIELD.ac; dr += NPC_SHIELD.dr; }
    if (helmetOn) { ac += NPC_HELMET.ac; dr += NPC_HELMET.dr; }
    let hands = 2, freeHands = hands - (shieldOn ? NPC_SHIELD.hands : 0);
    let nonConStr = ATTRIBUTES.filter(a => a !== 'CON' && a !== 'STR').map(a => mods[a]);
    let er = Math.max(0, ...nonConStr, 0) + c.erBonus * 2 + (armor.er || 0);   // each +2 ER purchase adds 2
    if (shieldOn) er += NPC_SHIELD.er;
    if (helmetOn) er += NPC_HELMET.er;
    if (exoFx && exoFx.plating) { ac += exoFx.plating.ac; dr += exoFx.plating.dr; er += exoFx.plating.er; }   // (a Juggernaut's Plating)
    if (exoFx && exoFx.er) er += exoFx.er;   // (a Conduit: +5 ER)
    ac += ist('ac'); dr += ist('dr'); er += ist('er');
    // Size: Tiny +2 AC (reach 0, no Heavy weapons); Huge -2 AC (+STR modifier to melee damage)
    // Size: its effects apply on their own (AC, skills, Advantage/Disadvantage, reach). A Swarm
    // uses the swarm rules instead of its size's bonuses and penalties.
    let sizeFx = (!c.swarm && sizeWorn && sizeWorn.fx) || {};
    let isTiny = !c.swarm && (sizeWorn ? sizeWorn.key : c.size) === 'tiny';
    ac += sizeFx.ac || 0;
    let hugeMelee = 0;
    // (a Juggernaut's suit sets its base Speed: what it buys and its gear still add on top)
    let speed = (exoFx && exoFx.speedFixed ? exoFx.speedFixed : 3) + ((exoFx && exoFx.speedPlus) || 0) + c.speedBonus + (armor.speedMod || 0) + ist('speed') - (armorStrShort ? 2 : 0);
    speed = Math.max(0, speed);
    // An unpowered Juggernaut suit (overloaded) with STR 16 or less is dead weight: Overburdened, Speed 1
    let exoOverburdened = ncExoOff && inSuit && c.exoSuit.frame === 'juggernaut' && 5 + (mods.STR || 0) <= 16;
    if (exoOverburdened) speed = Math.min(speed, 1);
    let ap = c.isSummon ? 3 : 6 + c.apBonus * 1 + ist('maxAp');   // summoned by a power: a hard 3 AP // AP purchases add flat +1 each (not tied to AGI for NPCs, per Ch.15 baseline "6 AP")
    // NPCs don't get a chosen initStat like players (AGI or PER) --
    // AGI is the standard default for Passive Initiative.
    let initiative = 10 + mods.AGI + ist('init');

    // Attack roll always uses whichever of STR/AGI is better (mirroring
    // equipped-weapon melee attacks and Ch.9 Making Attacks generally).
    // "Add Attribute to Damage" is a separate purchase affecting damage only.
    let attackAttrChoice = (mods.AGI || 0) > (mods.STR || 0) ? 'AGI' : 'STR';
    let attackBonus = c.trainingBonus + (mods[attackAttrChoice] || 0) + ist('meleeAtk');
    // One attack line per innate weapon
    let innateAttacks = (c.innateWeapons || []).map(w => {
        let dieInfo = parseDieStep(NPC_DIE_STEPS[w.dieStepIndex || 0]);
        let dice = `${dieInfo.count + (w.extraDice || 0)}${dieInfo.type}`;
        let bonusMod = ((w.dmgBonus === 'STR' || w.dmgBonus === 'AGI') ? (mods[w.dmgBonus] || 0) : 0) + ist('meleeDmg') + hugeMelee
            + (exoSys('forceMult') && !((w.rangeBonus || 0) > 0) ? Math.max(0, mods.STR || 0) : 0);   // (Force Multipliers: STR twice on melee damage)
        let dmgText = dice + (bonusMod ? ` ${bonusMod >= 0 ? '+' : '-'} ${Math.abs(bonusMod)}` : '');
        let typeText = w.dmgBonus === 'energy' ? `${w.dmgType} + ${w.energyType} (split)` : w.dmgType;
        let props = (w.properties || []).map(k => NPC_WEAPON_PROPERTIES.find(p => p.key === k)).filter(Boolean)
            .map(p => p.tierCalc ? `${p.label} — ${p.tierCalc(tier)}` : p.label);
        return { id: w.id, name: w.name || 'Innate Weapon', attackBonus, dmgText, typeText, range: Math.max(0, 1 + (w.rangeBonus || 0) + (sizeFx.reach || 0)), propNames: props, props: (w.properties || []).slice(),
            elemental: w.dmgBonus === 'energy' ? w.energyType : null, tp: ncInnateWeaponTp(w) };
    });
    // Back-compat fields (first innate weapon) for older views
    let first = innateAttacks[0] || { dmgText: '—', range: 1, propNames: [] };
    let dmgText = first.dmgText, range = first.range, propNames = first.propNames;

    let senseList = [];
    if (c.senses.nightvision) senseList.push('Nightvision');
    c.senses.keensenses.forEach(s => senseList.push(`Keen Senses (${s})`));
    if (c.senses.vibration) senseList.push('Vibration Senses (8 sq)');
    if (c.senses.supernatural) senseList.push('Supernatural Senses (8 sq)');
    c.senses.blinddeaf.forEach(s => senseList.push(`Blind/Deaf (${s})`));

    let traitList = c.traits.map(k => NPC_TRAITS.find(t => t.key === k)).filter(Boolean)
        .map(t => (c.traitEnergyTypes || {})[t.key] ? { ...t, label: `${t.label} (${(c.traitEnergyTypes || {})[t.key]})` } : t)
        .map(t => t.chooseEnergy ? { ...t, label: `${t.label} (${(c.traitChoice || {})[t.key] || 'Fire'})` } : t)
        .map(t => t.tierCalc ? { ...t, tierNote: t.tierCalc(tier, c) } : t);
    let card = p => ({ name: p.name, lvl: p.lvl, ap: p.ap, atk: p.atk, rng: p.rng, dmg: p.dmg, desc: p.desc, usageType: p.usageType, maxCharges: p.maxCharges, rechargeOn: p.rechargeOn, draft: p.draft || null });
    let powerCards = c.powers.filter(p => !p.isLairAction && !p.isAwakened).map(card);
    let lairActionPowerCards = c.powers.filter(p => p.isLairAction && !p.isAwakened).map(card);
    // Mythic Awakening: powers it has only once it Awakens
    let awakenedPowerCards = c.mythicAwakening ? c.powers.filter(p => p.isAwakened).map(card) : [];
    // Powers from equipped items come after its own
    wornItems.forEach(it => (window.apxItemPowers ? window.apxItemPowers(it) : []).forEach(p => powerCards.push(Object.assign(card(p), { fromItem: it.name || 'an item' }))));
    // Power Attack Bonus / Save DC: same shape as a weapon's trained
    // attack bonus (Training Bonus + attribute mod), auto-picking
    // whichever of INT/CHA is better -- mirrors how a player's own Powers
    // are governed by whichever Powers perk (Intelligence or Charisma)
    // they've taken.
    // A GM NPC can use ANY attribute to cast (chosen in Step 6); otherwise best of INT/CHA
    let powerAttrChoice = ncTarget === 'gm' && c.powerAttr && ATTRIBUTES.includes(c.powerAttr)
        ? c.powerAttr : ((mods.CHA || 0) > (mods.INT || 0) ? 'CHA' : 'INT');
    let exoPow = (exoFx && exoFx.power) || 0;   // (a Conduit Exo-Suit: +2, or +4 with a Capacitor)
    let powerAttackBonus = c.trainingBonus + (mods[powerAttrChoice] || 0) + ist('powerAtk') + exoPow;
    let powerSaveDc = 10 + c.trainingBonus + (mods[powerAttrChoice] || 0) + ist('powerDc') + exoPow;
    let powerList = powerCards.map(p => `${p.name} (Level ${p.lvl})`);
    // otherTrainings mixes weapon-type strings and skill names together;
    // split them out here so skills can get their own computed bonus line.
    // Skills: every skill whose roll isn't just the plain Core Attribute check -- trained, a bonus of its
    // own (size, items), or Advantage / Disadvantage (size)
    let trainedNames = c.otherTrainings.filter(name => !WEAPON_TYPE_TRAININGS.includes(name));
    let skillNames = [...new Set(trainedNames.concat(SKILLS.map(s => s.name)))];
    let trainedSkills = skillNames.map(name => {
            let base = name.startsWith('Encyclopedia') ? 'Encyclopedia' : name;
            let skillDef = SKILLS.find(s => s.name === base);
            let attr = skillDef ? skillDef.attr : (base === 'Encyclopedia' ? 'INT' : null);
            let attrMod = attr ? (mods[attr] || 0) : 0;
            let trained = trainedNames.includes(name);
            let own = ((sizeFx.skill || {})[base] || 0) + (ifx ? (ifx.skill[base] || 0) : 0);
            let adv = (sizeFx.adv || []).includes(base) ? [sizeWorn.label.replace(/\s*\(.*\)$/, '')] : [];
            let dis = (sizeFx.dis || []).includes(base) ? [sizeWorn.label.replace(/\s*\(.*\)$/, '')] : [];
            if (exoFx && exoFx.skill === base) adv.push('Exo-Suit');   // (Juggernaut: Athletics, Phantom: Stealth)
            if (!trained && !own && !adv.length && !dis.length) return null;
            let total = attrMod + (trained ? c.trainingBonus : 0) + own + (ifx && attr ? window.apxItemCheckBonus(ifx, attr) : 0);
            return { name, attr, attrMod, trained, trainingBonus: trained ? c.trainingBonus : 0, total, adv, dis };
        }).filter(Boolean);
    // Saving throws: attribute modifier, plus the Training Bonus for trained saves
    let saveTrained = (c.saveTraining || []).filter(a => ATTRIBUTES.includes(a));
    let saves = {}; ATTRIBUTES.forEach(a => { saves[a] = (mods[a] || 0) + (saveTrained.includes(a) ? c.trainingBonus : 0) + (ifx ? window.apxItemSaveBonus(ifx, a) : 0); });
    let equippedWeapons = [];
    // Which hand holds each weapon (a held shield takes the Off Hand first)
    let handsUsed = new Set(shieldOn ? ['off'] : []);
    let handOf = w => {
        if (w.weightClass === 'heavy') { ['main', 'off'].forEach(h => handsUsed.add(h)); return 'both'; }
        let want = (w.hand === 'main' || w.hand === 'off') && !handsUsed.has(w.hand) ? w.hand : ['main', 'off'].find(h => !handsUsed.has(h));
        if (want) handsUsed.add(want);
        return want || null;
    };
    // Weapons its owner gave it (Gear on its card, wielded): no TP, they're carried gear
    let givenW = (Array.isArray(c.gear) ? c.gear : []).filter(g => g && g.isWeapon && g.wielded && g.weaponData).map(g => Object.assign({}, g.weaponData, { _given: true }));
    (c.weapons || []).concat(givenW).forEach((w, wIdx) => {
        let hand = handOf(w);
        let rngd = w.category === 'ranged';
        let fMult = !rngd && exoSys('forceMult') ? Math.max(0, mods.STR || 0) : 0;   // (Force Multipliers)
        let dmgMod = companionWeaponDamageModifier(w, mods) + ist(rngd ? 'rangedDmg' : 'meleeDmg') + (rngd ? 0 : hugeMelee) + fMult;
        let dmgText = dmgMod !== 0 ? `${w.dmg} ${dmgMod >= 0 ? '+' : '-'} ${Math.abs(dmgMod)}` : w.dmg;
        let atkInfo = companionWeaponAttackBonus(c, w, mods);
        equippedWeapons.push({
            name: w.name, dmg: dmgText, ap: (parseInt(w.ap) || 0) + (w.properties && w.properties.repeating ? 2 : 0), weaponIdx: wIdx,   // (Repeating: +2 AP to fire)
            atk: atkInfo.bonus + ist(rngd ? 'rangedAtk' : 'meleeAtk'), trained: atkInfo.trained, attr: atkInfo.attr,
            typeLabel: companionWeaponTypeLabel(w), category: w.category, aimed: !!w.aimed, flurry: !!(w.properties && w.properties.flurry),
            props: Object.keys(w.properties || {}).filter(k => { let v = w.properties[k]; return typeof v === 'number' ? v > 0 : !!v; }), elemental: w.elemental || null,
            dmgType: w.elemental || w.dmgType || '',
            ammo: w.category === 'ranged' && !(w.properties && w.properties.thrown) ? (w.weightClass || null) : null,
            // Effective / Long Range in squares (Thrown: STR score / double it)
            range: w.properties && w.properties.scatter ? '3-sq Cone' : (w.range || (w.properties && w.properties.thrown ? `${5 + (mods.STR || 0)}/${2 * (5 + (mods.STR || 0))}` : null)),
            hand, handLabel: hand === 'both' ? 'Both Hands' : hand === 'main' ? 'Main Hand' : hand === 'off' ? 'Off Hand' : 'No free hand',
            hands: w.weightClass === 'heavy' ? 2 : 1,
            tooBig: !!sizeFx.noHeavy && w.weightClass === 'heavy', given: !!w._given
        });
        // Medium melee weapons can also be wielded 2-handed: STR only,
        // +1 AP, +1 die step -- shown as a second linked row, same as the
        // player's own weapon table already does.
        if (w.category !== 'ranged' && w.weightClass === 'medium') {
            // 2-Handed rule: damage steps up ONE DIE SIZE (d8→d10, d10→d12, etc.),
            // NOT via the Weapon Forge's WEAPON_DMG_TIERS table (which maps 2d8→3d10).
            // "Increase the damage by one die step" means the die type increases, count stays.
            const dieTypeStep = { 'd4':'d6','d6':'d8','d8':'d10','d10':'d12','d12':'d12' };
            function ncStepUpDie(dmg) {
                let m = dmg.match(/^(\d+)(d\d+)$/);
                if (!m) return dmg;
                return m[1] + (dieTypeStep[m[2]] || m[2]);
            }
            let twoHDice = ncStepUpDie(w.dmg);
            let twoHDmgMod = companionWeaponDamageModifier(w, mods, true) + ist('meleeDmg') + fMult;
            let twoHDmgText = twoHDmgMod !== 0 ? `${twoHDice} ${twoHDmgMod >= 0 ? '+' : ''}${twoHDmgMod}` : twoHDice;
            let twoHAtkInfo = companionWeaponAttackBonus(c, w, mods, true);
            equippedWeapons.push({
                name: `${w.name} (2-Handed)`, dmg: twoHDmgText, ap: w.ap + 1,
                atk: twoHAtkInfo.bonus + ist('meleeAtk'), trained: twoHAtkInfo.trained, attr: twoHAtkInfo.attr,
                typeLabel: companionWeaponTypeLabel(w), isTwoHanded: true, category: w.category, flurry: !!(w.properties && w.properties.flurry),
                props: Object.keys(w.properties || {}).filter(k => { let v = w.properties[k]; return typeof v === 'number' ? v > 0 : !!v; }), elemental: w.elemental || null,
                dmgType: w.elemental || w.dmgType || '', hand: 'both', handLabel: 'Both Hands',
                hands: 2
            });
        }
    });

    // A suited creature: its numbers with the suit unpowered too (an overload), for its tracker card
    let exoSum = inSuit ? ncExoSummary(c, exoFx) : null;
    if (exoSum && !ncExoOff) {
        let keepHp = c.currentHp, keepMax = c._hpMax, o = null;
        ncExoOff = true;
        try { o = window.companionStatBlock(); } finally { ncExoOff = false; c.currentHp = keepHp; c._hpMax = keepMax; }
        if (o) exoSum.off = { ac: o.ac, dr: o.dr, er: o.er, speed: o.speed, woundThreshold: o.woundThreshold, mods: o.mods, saves: o.saves, initiative: o.initiative,
            attackBonus: o.attackBonus, powerAttackBonus: o.powerAttackBonus, powerSaveDc: o.powerSaveDc, equippedWeapons: o.equippedWeapons, innateAttacks: o.innateAttacks,
            trainedSkills: o.trainedSkills, size: o.size, sizeKey: o.sizeKey, sizeNote: o.sizeNote, altLocomotion: o.altLocomotion, damageResistances: o.damageResistances,
            exoOverburdened: o.exoOverburdened };
    }
    // Its suit's other ways to move (All-Terrain Movement: Climb and Swim; a Flight Module: Fly)
    let loco = (c.altLocomotion || []).slice();
    if (exoFx) [['climb', 'Climb'], ['swim', 'Swim'], ['fly', 'Fly']].forEach(([k, t]) => { if (exoFx[k] && !loco.some(l => String(l.type).toLowerCase() === k)) loco.push({ type: t, doubled: false, exo: true }); });

    if (c.currentHp === null || c.currentHp === undefined) c.currentHp = maxHp;
    // Max HP changed since the last time (Tier / CON / TP changes): a creature that was at
    // full HP stays at full HP. Stat blocks saved before this was tracked had no record of
    // their old max, so they're treated as full (their current HP was never lowered on purpose).
    if (c._hpMax !== maxHp) {
        let legacy = c._hpMax === undefined;
        // (a player's Loyal Companion may really be hurt, so only GM stat blocks get the legacy reset)
        if ((legacy && typeof ncTarget !== 'undefined' && ncTarget === 'gm') || (!legacy && c.currentHp >= c._hpMax)) c.currentHp = maxHp;
        c._hpMax = maxHp;
    }
    c.currentHp = Math.min(c.currentHp, maxHp);

    return {
        name: c.name, tier, totalTp, spentTp: window.companionTpSpent(),
        maxHp, currentHp: c.currentHp, ac, dr, er, speed, ap, initiative,
        legendaryResistances: c.legendaryResistances || 0,
        legendaryApPool: c.legendaryApPool || 0,
        lairActions: !!c.lairActions,
        lairActionsText: c.lairActionsText || '',
        mythicAwakening: !!c.mythicAwakening,
        mythicAwakeningText: c.mythicAwakeningText || '',
        size: sizeWorn ? sizeWorn.label : 'Medium', swarm: c.swarm, sizeKey: (sizeWorn && sizeWorn.key) || c.size || 'medium',
        sizeNote: c.swarm ? 'Swarm: shares squares with other creatures; takes half damage from single-target attacks and double from area effects; below half HP it rolls half its damage dice.'
            : sizeWorn && sizeWorn.fx && Object.keys(sizeWorn.fx).length ? `${sizeWorn.label.replace(/\s*\(.*\)$/, '')}${sizeWorn !== sizeDef ? ' in its Exo-Suit' : ''}: ${sizeWorn.desc}${sizeWorn !== sizeDef ? ' (its Hit Points stay its own size\'s)' : ''} (applied)`
            : sizeWorn !== sizeDef ? `${sizeWorn.label.replace(/\s*\(.*\)$/, '')} in its Exo-Suit.` : '',
        altLocomotion: loco, hover: c.hover,
        mods, dmgText, attackBonus, range, propNames, innateAttacks, trainingBonus: c.trainingBonus,
        armorWt: wornWt, armorReqStr, armorStrShort, armorClass,
        otherTrainings: c.otherTrainings, equippedWeapons, equippedArmorName: armor.name || null, trainedSkills, saves, saveTrained,
        hasShield: !!(c.shield && c.shield.owned), shieldOn, hasHelmet: helmetOn, hands, freeHands,
        senseList, traitList, powerList, powerCards, lairActionPowerCards, awakenedPowerCards, casterSlots: c.casterSlots,
        powerAttrChoice, powerAttackBonus, powerSaveDc,
        conditionImmunities: ncTraitMerge(c, 'immuneConds', c.conditionImmunities), conditionalDmgImmunities: c.conditionalDmgImmunities,
        // (a Conduit's Nullifier: Immunity to its Breach types)
        energyImmunities: (ncTraitMerge(c, 'immuneEnergy', c.energyImmunities) || []).concat(exoFx && exoFx.nullifier ? exoFx.breach.filter(t => !(ncTraitMerge(c, 'immuneEnergy', c.energyImmunities) || []).includes(t)) : []), energyVulnerabilities: ncTraitMerge(c, 'vulnEnergy', c.energyVulnerabilities),
        undead: (c.traits || []).includes('undead'), unalive: (c.traits || []).includes('unalive'),
        // (a Conduit's Breach: +5 ER against each of its Energy types)
        damageResistances: (c.damageResistances || []).concat(exoFx && exoFx.breach ? exoFx.breach : []),
        carriedItems: Array.isArray(c.carriedItems) ? c.carriedItems : [], carriedCu: c.carriedCu || 0,
        wornItemNames: wornItems.map(it => it.name || 'Item'), itemEr: ifx ? ifx.er : [],
        // Wound Threshold: double its CON score (score = 5 + modifier), plus worn items
        woundThreshold: Math.max(1, (5 + (mods.CON || 0)) * 2 + ist('wt') + (exoFx && exoFx.plating ? exoFx.plating.wt : 0)),
        exo: exoSum, exoOverburdened,
        // Damage Aura: its Energy type (colours the ring on battle maps) and damage dice
        aura: c.traits.includes('damageaura') ? { type: (c.traitChoice || {}).damageaura || 'Fire', dice: Math.max(1, tier) + 'd6', radius: 1 } : null,
        _isCompanion: ncTarget === 'companion'
    };
};

// Shield and helmet (Step 4, and the Equip/Stow button on the stat block)
window.ncToggleGear = function(which, own) {
    let c = ncActiveCompanion(); if (!c) return;
    let def = which === 'shield' ? NPC_SHIELD : NPC_HELMET;
    let tp = window.npcArmorTp(def).tp;
    let cur = !!(c[which] && c[which].owned);
    if (own === cur) return;
    if (which === 'helmet' && own && c.exoSuit && c.exoSuit.frame) { window.showConfirm('It can\'t wear a helmet in an Exo-Suit.', null, true); ncRenderAll(); return; }
    ncSpend(own ? tp : -tp, () => { c[which] = { owned: own, equipped: true }; });
};
// Step 4: its Exo-Suit's framework (or none), then its Integrated Systems
window.ncSetExoFrame = function(frame) {
    let c = ncActiveCompanion(), E = window.APX_EXO; if (!c || !E) return;
    frame = E.frames[frame] ? frame : '';
    let cur = c.exoSuit && c.exoSuit.frame ? c.exoSuit : null;
    if ((cur ? cur.frame : '') === frame) return;
    if (frame && !ncExoAllowed()) { ncRenderAll(); return; }
    let next = frame ? { frame, systems: [] } : null;
    let helm = next && c.helmet && c.helmet.owned ? window.npcArmorTp(NPC_HELMET).tp : 0;   // (its helmet comes off)
    if (ncSpend(window.npcExoTp(next).tp - window.npcExoTp(cur).tp - helm, () => {
        c.exoSuit = next;   // (null, not deleted: a cloud save merges fields)
        if (helm) c.helmet = { owned: false, equipped: true };
    }) === false) { ncRenderAll(); return; }
    if (helm && window.APXDice) window.APXDice.notify(`Its Helmet comes off: no helmet in an Exo-Suit (${helm} TP back).`, { kind: 'note' });
};
window.ncToggleExoSystem = function(id, on) {
    let c = ncActiveCompanion(), E = window.APX_EXO, x = c && c.exoSuit;
    if (!x || !x.frame || !E) return;
    id = String(id || '');
    let [b, t] = id.split(':'), def = (E.systems[x.frame] || []).find(y => y.id === b);
    if (!def) return;
    let has = (list, k) => list.some(y => String(y).split(':')[0] === k);
    let next = (x.systems || []).slice();
    if (on) {
        if (next.includes(id) || (def.typed && !t) || (def.req && !has(next, def.req))) { ncRenderAll(); return; }
        if (b === 'assault') next = next.filter(y => y !== 'dreadnought');   // (one Plating at a time)
        if (b === 'dreadnought') next = next.filter(y => y !== 'assault');
        if (next.length >= E.maxSystems) { window.showConfirm(`An Exo-Suit holds up to ${E.maxSystems} Integrated Systems.`, null, true); ncRenderAll(); return; }
        next.push(id);
    } else {
        next = next.filter(y => y !== id);
        if (!has(next, 'breach')) next = next.filter(y => y !== 'nullifier');   // (what needed it goes too)
        if (!has(next, 'nullifier')) next = next.filter(y => y !== 'amplifier');
    }
    if (ncSpend(window.npcExoTp({ frame: x.frame, systems: next }).tp - window.npcExoTp(x).tp, () => { x.systems = next; }) === false) ncRenderAll();
};
function ncExoStepHtml(c, heading) {
    let E = window.APX_EXO, x = c.exoSuit && c.exoSuit.frame ? c.exoSuit : null, allowed = ncExoAllowed();
    if (!E || (!x && !allowed)) return '';
    let esc = v => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
    let energy = window.APXDamage && window.APXDamage.ENERGY ? (typeof window.APXDamage.ENERGY === 'function' ? window.APXDamage.ENERGY() : window.APXDamage.ENERGY) : ['Fire', 'Cold', 'Electric', 'Acid', 'Poison', 'Sonic', 'Radiation', 'Force', 'Psychic'];
    let html = heading('Exo-Suit') + `<div class="bg-slate-900 border ${x ? 'border-fuchsia-600' : 'border-slate-700'} rounded p-2">
        <div class="text-[10px] text-slate-500 leading-tight mb-1">A suit it wears into battle (Rulebook Chapter 11), priced in TP by what it does. It can't wear a helmet in one. One hit over its Wound Threshold overloads it until a System Reboot (6 AP, on its tracker card); a Critical Hit alone doesn't, and one over its WT becomes a normal hit. Another hit over its WT while it's overloaded damages it until it's repaired.${allowed ? '' : ' <span class="text-amber-400">Exo-Suits are off in this world\'s settings: it keeps the one it has.</span>'}</div>
        <select onchange="window.ncSetExoFrame(this.value)" class="bg-slate-800 text-xs w-full mb-1">
            <option value="">No Exo-Suit</option>
            ${Object.keys(E.frames).map(k => `<option value="${k}" ${x && x.frame === k ? 'selected' : ''} ${!allowed && !(x && x.frame === k) ? 'disabled' : ''}>${E.frames[k].name} [${E.frames[k].npcTp || 0} TP]</option>`).join('')}
        </select>`;
    if (x) {
        let f = E.frames[x.frame], list = E.systems[x.frame] || [], sys = x.systems || [];
        let has = k => sys.some(y => String(y).split(':')[0] === k), full = sys.length >= E.maxSystems;
        html += `<div class="text-[10px] text-fuchsia-200 leading-tight mb-1">${(f.features || []).map(esc).join(' · ')}</div>
            <div class="text-[10px] font-bold text-slate-300 mb-0.5">Integrated Systems (${sys.length}/${E.maxSystems})</div>`
            + list.filter(d => !d.typed && (!d.legacy || has(d.id))).map(d => {
                let on = has(d.id), dis = !on && (full || (d.req && !has(d.req)));
                return `<label class="flex items-start gap-2 mt-0.5 ${dis ? 'opacity-50' : 'cursor-pointer'}"><input type="checkbox" class="mt-0.5" ${on ? 'checked' : ''} ${dis ? 'disabled' : ''} onchange="window.ncToggleExoSystem('${d.id}', this.checked)">
                    <div><div class="text-[11px] font-bold text-white">${esc(d.name)} <span class="text-yellow-500 text-[10px]">[${d.npcTp || 0} TP]</span></div><div class="text-[10px] text-slate-500 leading-tight">${esc(d.desc)}</div></div></label>`;
            }).join('')
            + list.filter(d => d.typed).map(d => `<div class="mt-1"><div class="text-[11px] font-bold text-white">${esc(d.name)} <span class="text-yellow-500 text-[10px]">[${d.npcTp || 0} TP each]</span></div><div class="text-[10px] text-slate-500 leading-tight">${esc(d.desc)}</div>
                <div class="flex flex-wrap gap-1 mt-0.5">${sys.filter(y => String(y).split(':')[0] === d.id).map(y => `<span class="text-[9px] rounded px-1.5 py-0.5 border bg-fuchsia-900/30 border-fuchsia-800 text-fuchsia-200">${esc(String(y).split(':')[1] || '')} <button onclick="window.ncToggleExoSystem('${esc(y)}', false)" class="text-red-400 font-bold ml-1">&times;</button></span>`).join('')}</div>
                ${full ? '' : `<div class="flex items-center gap-1 mt-0.5"><select id="ncExoTyped_${d.id}" class="bg-slate-800 text-[10px]" style="width:auto;min-width:7rem">${energy.filter(t => !sys.includes(d.id + ':' + t)).map(t => `<option>${esc(t)}</option>`).join('')}</select>
                    <button onclick="window.ncToggleExoSystem('${d.id}:' + document.getElementById('ncExoTyped_${d.id}').value, true)" class="text-[10px] text-amber-400 hover:text-amber-300 font-bold" style="white-space:nowrap">+ Add</button></div>`}</div>`).join('')
            + (x.frame === 'juggernaut' ? '<div class="text-[9px] text-slate-500 mt-1">Assault and Dreadnought Plating replace each other (one Plating at a time).</div>' : '')
            + (x.frame === 'conduit' ? '<div class="text-[9px] text-slate-500 mt-1">Nullifier needs a Breach, and Amplifier needs Nullifier.</div>' : '')
            + `<div class="text-[10px] text-yellow-400 font-bold mt-1">Exo-Suit total: ${window.npcExoTp(x).tp} TP</div>`;
    }
    return html + '</div>';
}
// Stat block button: hold the shield, or stow it to free a hand for two-handed attacks
// Move an NPC's (or your companion's) one-handed weapon to the other hand
window.npcSwapWeaponHand = function(npcId, wIdx) {
    let c = null;
    if (npcId) { let n = (window.gmNpcs || []).find(x => x.id === npcId); c = n && n.npc; }
    else if (window.state && window.state.companion) c = window.state.companion;
    let w = c && (c.weapons || [])[wIdx]; if (!w) return;
    let sb = null; try { sb = npcId ? ncStatBlockFor(npcId) : null; } catch (e) { }
    let cur = sb ? ((sb.equippedWeapons || []).find(x => x.weaponIdx === wIdx) || {}).hand : w.hand;
    let next = cur === 'off' ? 'main' : 'off';
    (c.weapons || []).forEach((o, i) => { if (i !== wIdx && o.hand === next) o.hand = cur || null; });
    w.hand = next;
    if (npcId && window.apxAuth?.enabled) window.apxAuth.saveGmNpcs(window.gmNpcs || []).catch(() => {});
    if (!npcId && typeof window.recalculateMath === 'function') window.recalculateMath();
    if (typeof window.refreshOpenStatBlocks === 'function') window.refreshOpenStatBlocks();
    if (typeof ncRenderAll === 'function' && document.getElementById('npcCrafterModal')?.classList.contains('active')) ncRenderAll();
};
window.npcToggleShieldEquipped = function(npcId) {
    let c = null;
    if (npcId) { let n = (window.gmNpcs || []).find(x => x.id === npcId); c = n && n.npc; }
    else if (window.state && window.state.companion) c = window.state.companion;
    if (!c || !c.shield || !c.shield.owned) return;
    c.shield.equipped = c.shield.equipped === false;
    if (npcId && window.apxAuth?.enabled) window.apxAuth.saveGmNpcs(window.gmNpcs || []).catch(() => {});
    if (!npcId && typeof window.recalculateMath === 'function') window.recalculateMath();
    if (typeof window.refreshOpenStatBlocks === 'function') window.refreshOpenStatBlocks();
    if (typeof ncRenderAll === 'function' && document.getElementById('npcCrafterModal')?.classList.contains('active')) ncRenderAll();
};

// Rebuild any open floating stat block (after equipping/stowing a shield, etc.)
window.refreshOpenStatBlocks = function() {
    Object.values(window.gmFloatingWindows || {}).forEach(win => {
        let root = win.querySelector('[data-sb-npc]'); if (!root) return;
        let npcId = root.getAttribute('data-sb-npc'), initId = root.getAttribute('data-sb-init');
        let sb = null;
        if (npcId && typeof ncStatBlockFor === 'function') sb = ncStatBlockFor(npcId);
        else if (!npcId && window.state && window.state.companion) { let keep = ncTarget; ncTarget = 'companion'; sb = window.companionStatBlock(); ncTarget = keep; }
        if (!sb) return;
        if (initId) sb._initId = initId;
        let body = win.querySelector('.floating-stat-window-body');
        if (body) body.innerHTML = buildStatBlockHtml(sb, root.closest('[data-editable]') ? true : false);
    });
};

// Companion token picture: uploaded through the same zoom-circle cropper as the character
// portrait. The circle is the token (battle maps, Party tab); the full image opens in the viewer.
// A stat block's token image (GM NPCs, summoned creatures): the default token for every creature
// built from it. A named NPC's own picture replaces it on that NPC's token.
function ncShrinkImg(src, side) {
    return new Promise(res => {
        let im = new Image();
        im.onload = () => { try { let cv = document.createElement('canvas'); cv.width = cv.height = side; let x = cv.getContext('2d'); x.fillStyle = '#0f172a'; x.fillRect(0, 0, side, side);
            let s = Math.max(side / im.naturalWidth, side / im.naturalHeight); x.drawImage(im, (side - im.naturalWidth * s) / 2, (side - im.naturalHeight * s) / 2, im.naturalWidth * s, im.naturalHeight * s);
            res(cv.toDataURL('image/jpeg', 0.85)); } catch (e) { res(src); } };
        im.onerror = () => res(src); im.src = src;
    });
}
window.ncSetTokenImg = function(input) {
    let c = ncActiveCompanion(); if (!c) return;
    if (!input) { delete c.tokenImg; delete c.tokenImgFull; ncRenderAll(); return; }
    let file = input.files && input.files[0]; input.value = '';
    if (!file) return;
    let keep = async circle => { let cc = ncActiveCompanion(); if (!cc) return; cc.tokenImg = await ncShrinkImg(circle, 128); delete cc.tokenImgFull; ncRenderAll(); };
    let reader = new FileReader();
    reader.onload = ev => {
        if (typeof window._npcCropUI === 'function') window._npcCropUI(ev.target.result, null, keep);
        else if (typeof window._cpfShowCropUI === 'function') window._cpfShowCropUI(ev.target.result, { title: 'Adjust Token Image', saveLabel: 'Save Token', onSave: circle => keep(circle) });
        else keep(ev.target.result);
    };
    reader.readAsDataURL(file);
};
window.ncSetPortrait = async function(input) {
    let c = ncActiveCompanion(); if (!c) return;
    if (ncTarget === 'gm' || ncTarget === 'summon') return window.ncSetTokenImg(input);
    let done = () => { ncRenderAll(); if (typeof window.recalculateMath === 'function') window.recalculateMath(); };   // saves, so the GM and party see it
    if (!input) { delete c.portrait; delete c.portraitFull; done(); return; }
    let file = input.files && input.files[0]; input.value = '';
    if (!file) return;
    if (typeof window._cpfShowCropUI === 'function') {
        let reader = new FileReader();
        reader.onload = ev => window._cpfShowCropUI(ev.target.result, {
            title: 'Adjust Companion Token', saveLabel: 'Save Token',
            onSave: (circle, full) => { let cc = ncActiveCompanion(); if (!cc) return; cc.portrait = circle; cc.portraitFull = full; done(); }
        });
        reader.readAsDataURL(file);
        return;
    }
    try { c.portrait = (await window.APXBattle.compressImage(file, 160)).src; done(); }
    catch (e) { window.APXDice?.notify('Token image: ' + e.message, { kind: 'warn', open: true }); }
};
// Re-crop the saved companion image
window.ncAdjustPortrait = function() {
    let c = ncActiveCompanion(); if (!c || !c.portraitFull || typeof window._cpfShowCropUI !== 'function') return;
    window._cpfShowCropUI(c.portraitFull, {
        title: 'Adjust Companion Token', saveLabel: 'Save Token', keepFull: true,
        onSave: (circle, full) => { let cc = ncActiveCompanion(); if (!cc) return; cc.portrait = circle; cc.portraitFull = full; ncRenderAll(); window.recalculateMath?.(); }
    });
};
window.ncViewPortrait = function() {
    let c = ncActiveCompanion(); if (!c || !c.portrait) return;
    window.pwShowPortrait ? window.pwShowPortrait(c.portraitFull || c.portrait, c.name || 'Companion', !!c.portraitFull) : null;
};

window.adjustCompanionHp = function(delta) {
    let sb = window.companionStatBlock();
    if (!sb) return;
    let c = ncActiveCompanion();
    c.currentHp = Math.max(0, Math.min(sb.maxHp, sb.currentHp + delta));
    window.recalculateMath();
    window.refreshCompanionDetail();
};

// Companion HP box, same rules as your own: "-N" is damage (its DR/ER, resistances and immunities
// reduce it, by the type of what just attacked, "-8 fire", or a quick choice), "+N" heals, "N" sets.
window.setCompanionHp = function(val) {
    let sb = window.companionStatBlock();
    if (!sb) return;
    let c = ncActiveCompanion();
    let redraw = () => { window.recalculateMath(); window.refreshCompanionDetail(); };
    let D = window.APXDamage;
    let pe = D && D.parseHpEntry ? D.parseHpEntry(val, sb.currentHp) : null;
    if (pe) {
        let atk = window._pwLastNpcAtk;
        let fresh = window.apxPwAtkFresh ? window.apxPwAtkFresh(atk) : false;
        let types = pe.typed ? pe.types : [];   // only a typed type skips the question (the last attack is offered first)
        let def = D.fromStatBlock ? D.fromStatBlock(sb) : { dr: sb.dr || 0, er: sb.er || 0, res: {}, immune: [] };
        let useAtk = false;
        let finish = t => {
            if (!t) { redraw(); return; }
            useAtk = !!(t.fromSuggest && fresh);
            let res = D.mitigate(pe.raw, t, def, { ignore: useAtk ? D.ignoreOf(atk) : null });
            // Tearing (the attack's weapon): at least 2 damage per damage die, whatever DR/ER take off
            if (useAtk && (atk.props || []).includes('tearing')) {
                let nd = 0; String(atk.dice || '').replace(/(\d*)d\d+/gi, (m, k) => { nd += parseInt(k || '1', 10); return m; });
                let fl = 2 * Math.max(1, nd);
                if (res.dmg < fl) res = Object.assign({}, res, { dmg: fl, text: `${res.text}, raised to ${fl} (Tearing: at least 2 per damage die)` });
            }
            if (useAtk) (window._pwUsedAtk = window._pwUsedAtk || {})[atk.id] = true;
            let cc = ncActiveCompanion(), now = window.companionStatBlock();
            if (!cc || !now) return;
            cc.currentHp = Math.max(0, Math.min(now.maxHp, now.currentHp - res.dmg));
            let nl = !!(pe.nonlethal || t.nonlethal);
            if (cc.currentHp <= 0) cc.ko = nl;   // knocked out (non-lethal), not dying
            redraw();
            window.APXDice?.notify(`${now.name || 'Companion'} takes damage${useAtk ? ` from ${atk.by}'s ${atk.label}` : ''}: ${res.text}${nl ? ' (non-lethal)' : ''}.${nl && cc.currentHp <= 0 ? ' It\'s knocked out (Unconscious).' : ''}`, { kind: res.dmg ? 'warn' : 'note' });
        };
        if (types.length) finish(types);
        else D.askType(`${pe.raw} damage to ${sb.name || 'your companion'}`, `Nothing says what kind of damage this is. ${sb.name || 'Your companion'} has DR ${def.dr} (physical) and ER ${def.er} (energy), plus any resistance or immunity. Tip: type "-${pe.raw} fire" to skip this.`, def, { suggest: fresh && atk.dmgType ? { types: D.parts(atk.dmgType), label: `${atk.by}'s ${atk.label}` } : null, nonlethal: pe.nonlethal }).then(finish);
        return;
    }
    let n;
    if (window.apxApplyHpInput) { let r = window.apxApplyHpInput(val, sb.currentHp, 0, sb.maxHp); n = r ? r.currentHp : NaN; }
    else n = parseInt(val);
    if (isNaN(n)) n = sb.currentHp;
    c.currentHp = Math.max(0, Math.min(sb.maxHp, n));
    redraw();
};
// Redraw the companion's floating stat block (HP, AP…) if it's open
window.refreshCompanionDetail = function() {
    let win = window.gmFloatingWindows && window.gmFloatingWindows['companion'];
    if (!win) return;
    let sb = window.companionStatBlock(); if (!sb) return;
    let body = win.querySelector('.floating-stat-window-body');
    if (body) body.innerHTML = buildStatBlockHtml(sb, true);
    let t = win.querySelector('.floating-stat-window-header span'); if (t) t.textContent = sb.name;
};

// ── Loyal Companion AP (character sheet) ─────────────────────
// Works like the character's own tracker: unspent AP carries over with no cap, the
// pips show its AP plus one empty pip, and it gains its AP when its turn comes up in
// the GM's initiative. Attacks and powers used from its stat block spend it.
function compApMax() { let sb = window.companionStatBlock ? window.companionStatBlock() : null; return sb ? Math.max(0, sb.ap || 0) : 0; }
function compApCur() {
    let c = window.state && window.state.companion; if (!c) return 0;
    let v = c.apCurrent; if (v === undefined || v === null) v = compApMax();
    return Math.max(0, Math.floor(Number(v) || 0));
}
window.apxCompApCurrent = compApCur;
window.apxCompApMax = compApMax;
window.apxCompSetAp = function(v) {
    let c = window.state && window.state.companion; if (!c) return;
    c.apCurrent = Math.max(0, Math.floor(Number(v) || 0));
    window.apxRenderCompAp();
    window.scheduleAutoSave?.();
};
window.apxCompClickPip = function(i) { let cur = compApCur(); window.apxCompSetAp(i < cur ? i : i + 1); };
window.apxCompSpendAp = function(n) { window.apxCompSetAp(compApCur() - n); };
// Its turn: gain its AP on top of what it saved (Surprised on the first turn: just 1)
window.apxCompFillAp = function() { window.apxCompSetAp(compApMax()); };
window.apxCompStartTurn = function(surprised) {
    let c = window.state && window.state.companion;
    if (c && Array.isArray(c.turnFx) && c.turnFx.length) { c.turnFx = c.turnFx.filter(f => f.keep); setTimeout(() => window.recalculateMath && window.recalculateMath(), 0); }   // its maneuvers end as its turn starts
    window.apxCompSetAp(surprised ? 1 : compApCur() + compApMax());
};
window.apxCompApPipsHtml = function() {
    let max = compApMax(), cur = compApCur();
    let pips = Array.from({ length: Math.min(200, Math.max(max, cur) + 1) }, (_, i) => {
        let filled = i < cur, stored = i >= max;
        return `<button type="button" onclick="window.apxCompClickPip(${i})" title="${filled ? 'Spend' : 'Add'} AP${stored ? ' (stored from earlier turns)' : ''}" style="width:9px;height:9px;border-radius:50%;padding:0;border:1px ${stored ? 'dashed #67e8f9' : 'solid #60a5fa'};background:${filled ? (stored ? '#06b6d4' : '#3b82f6') : 'transparent'};cursor:pointer;${i === max ? 'margin-left:3px;' : ''}"></button>`;
    }).join('');
    return `<span class="font-black ${cur === 0 ? 'text-red-400' : cur > max ? 'text-cyan-300' : 'text-blue-400'}" style="min-width:1.2rem;text-align:right">${cur}</span><span class="text-slate-500 text-[10px] font-bold">/ ${max}</span><span class="flex flex-wrap gap-0.5 items-center">${pips}</span>`;
};
window.apxRenderCompAp = function() {
    document.querySelectorAll('[data-comp-ap]').forEach(el => { el.innerHTML = window.apxCompApPipsHtml(); });
};
// Its maneuvers and standard actions (js/apx-creature-actions.js): AP from its pips, effects on
// state.companion.turnFx until its next turn (Fight Defensively/Offensively, next-attack maneuvers)
function compFx() { let c = window.state && window.state.companion; if (!c) return []; if (!Array.isArray(c.turnFx)) c.turnFx = []; return c.turnFx; }
window.apxCompFx = compFx;
window.apxCompOpenActions = function(ev) {
    let c = window.state && window.state.companion; if (!c || !window.apxOpenCreatureActions) return;
    let after = () => { window.apxRenderCompAp(); window.refreshCompanionDetail && window.refreshCompanionDetail(); window.recalculateMath && window.recalculateMath(); window.scheduleAutoSave?.(); };
    window.apxOpenCreatureActions(ev, {
        name: c.name || 'Companion',
        have: compApCur, spend: n => window.apxCompSpendAp(n),
        // (a Move from here counts like one on the map; its conditions are kept on the GM's tracker)
        moveCost: () => { let tm = window.state.compTurnMoves, key = window._pwTurnKey ? window._pwTurnKey() : null; return (tm && key && tm.key === key ? (parseInt(tm.n) || 0) : 0) + 1; },
        move: () => { let key = window._pwTurnKey ? window._pwTurnKey() : null; if (!key) return; let tm = window.state.compTurnMoves; window.state.compTurnMoves = { key, n: (tm && tm.key === key ? (parseInt(tm.n) || 0) : 0) + 1, left: 0 }; window._pwMoveNotes && window._pwMoveNotes(); },
        addFx: f => { c.turnFx = compFx().filter(o => o.key !== f.key).concat([f]); },
        endFx: key => { let had = compFx().some(o => o.key === key); c.turnFx = compFx().filter(o => o.key !== key); return had; },
        sb: () => window.companionStatBlock(), rollFlags: { omen: true, companion: true, compOwner: (window.companionStatBlock() || {})._compOwner || null },
        attacked: () => { c.turnFx = compFx().filter(f => !f.next && !f.untilAttack); c.turnFx.forEach(f => { if (f.key === 'defensive') f.attacked = true; }); },
        log: (text, a) => { window.APXDice?.notify(text + (a && (a.cond || a.uncond || a.endFx === 'grappling') ? ` Your GM tracks its conditions: ask them to update it${a.cond ? ` (${a.cond === 'prone' ? 'Prone' : 'Staggered'})` : ''}.` : ''), { kind: 'note' }); after(); }
    });
};
window.apxCompEndFx = function(id) {
    let c = window.state && window.state.companion; if (!c) return;
    c.turnFx = compFx().filter(x => x.id !== id);
    window.recalculateMath && window.recalculateMath(); window.refreshCompanionDetail && window.refreshCompanionDetail(); window.scheduleAutoSave?.();
};
window.apxCompFxChipsHtml = function() {
    return compFx().map(f => `<span class="apx-cond-chip" style="border-color:#38bdf8;color:#bae6fd" title="${String(f.name || '').replace(/"/g, '&quot;')}${f.keep ? '' : ': until the start of its next turn'}">${f.key === 'defensive' ? `Fight Defensively: +${f.attacked ? 2 : 4} AC` : f.label}<button onclick="window.apxCompEndFx('${f.id}')" title="End it now">&times;</button></span>`).join('');
};
// ── Loyal Companion gear (character sheet) ───────────────────
// Things you hand your companion from your Inventory (Give → your companion) go to
// state.companion.gear (inventory items, as they were). Take moves one back. A weapon
// it carries can be wielded: it shows on its stat block like its own weapons (no TP).
function compGearRefresh() { if (typeof window.recalculateMath === 'function') window.recalculateMath(); window.refreshCompanionDetail && window.refreshCompanionDetail(); window.scheduleAutoSave?.(); }
window.apxCompGive = async function(idx) {
    let st = window.state, c = st && st.companion, item = st && st.items && st.items[idx];
    if (!c || !item) return;
    let ct = parseInt(item.ct) || 1, qty = 1;
    if (ct > 1) {
        let ans = window.apxPrompt ? await window.apxPrompt(`Give how many ${item.name} to ${c.name || 'your companion'}? (you have ${ct})`, String(ct), { title: 'Give to companion', okLabel: 'Give' }) : String(ct);
        if (ans === null) return;
        qty = Math.max(0, Math.min(ct, parseInt(ans) || 0));
        if (!qty) return;
    }
    if (st.items[idx] !== item) return;   // inventory changed meanwhile
    let moved = JSON.parse(JSON.stringify(item)); moved.ct = qty;
    if (moved.isCustomEquippable) moved.equipped = false;
    if (moved.storageWorn) moved.storageWorn = false;
    if (moved.isConsumable && qty < ct) moved.chargesRemaining = moved.charges;   // the part-used one stays with you
    if (qty >= ct) st.items.splice(idx, 1); else item.ct = ct - qty;
    if (!Array.isArray(c.gear)) c.gear = [];
    let same = !moved.isWeapon && !moved.isArmor && !moved.isConsumable && !moved.isCustomEquippable && c.gear.find(g => g.name === moved.name && g.wt === moved.wt && !g.isWeapon && !g.isArmor && !g.isConsumable && !g.isCustomEquippable);
    if (same) same.ct = (parseInt(same.ct) || 1) + qty; else c.gear.push(moved);
    window.APXDice?.notify(`${c.name || 'Your companion'} carries ${qty > 1 ? qty + '× ' : ''}${item.name} (its Gear, on its card).`, { kind: 'note' });
    compGearRefresh();
};
window.apxCompTake = function(gi) {
    let st = window.state, c = st && st.companion, g = c && Array.isArray(c.gear) ? c.gear[gi] : null;
    if (!g) return;
    c.gear.splice(gi, 1);
    let back = JSON.parse(JSON.stringify(g)); delete back.wielded;
    if (!Array.isArray(st.items)) st.items = [];
    let same = !back.isWeapon && !back.isArmor && !back.isConsumable && !back.isCustomEquippable && st.items.find(i => i.name === back.name && i.wt === back.wt && !i.isWeapon && !i.isArmor && !i.isConsumable && !i.isCustomEquippable && !i.storageWorn);
    if (same) same.ct = (parseInt(same.ct) || 1) + (parseInt(back.ct) || 1); else st.items.push(back);
    compGearRefresh();
};
window.apxCompWield = function(gi) {
    let c = window.state && window.state.companion, g = c && Array.isArray(c.gear) ? c.gear[gi] : null;
    if (!g || !g.isWeapon) return;
    g.wielded = !g.wielded;
    compGearRefresh();
};
window.apxCompGearHtml = function() {
    let c = window.state && window.state.companion; if (!c) return '';
    let gear = Array.isArray(c.gear) ? c.gear : [];
    let e = t => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
    let wt = gear.reduce((a, g) => a + (Number(g.wt) || 0) * (parseInt(g.ct) || 1), 0);
    return `<details class="mt-1.5" ${c._gearOpen ? 'open' : ''} ontoggle="window.state.companion && (window.state.companion._gearOpen = this.open)">
        <summary class="text-[10px] font-bold text-orange-300 cursor-pointer select-none">Gear (${gear.length})${wt ? ` · ${Math.round(wt * 10) / 10} lb` : ''}</summary>
        <div class="mt-1 space-y-0.5">
            ${gear.length ? gear.map((g, i) => `<div class="flex items-center gap-1 bg-slate-800 border border-slate-700 rounded px-1.5 py-0.5 text-[10px]">
                <span class="flex-1 min-w-0 truncate text-slate-200 font-bold" title="${e(g.desc || g.name)}">${e(g.name)}${(parseInt(g.ct) || 1) > 1 ? ` <span class="text-slate-500">×${parseInt(g.ct)}</span>` : ''}</span>
                <span class="text-slate-500">${Number(g.wt) || 0} lb</span>
                ${g.isWeapon ? `<button onclick="window.apxCompWield(${i})" title="${g.wielded ? 'Wielded: on its stat block. Click to stow it.' : 'Wield it: it shows on its stat block (no TP)'}" class="font-bold px-1 rounded border ${g.wielded ? 'border-emerald-600 text-emerald-300' : 'border-cyan-700 text-cyan-300'}">${g.wielded ? 'Wielded' : 'Wield'}</button>` : ''}
                <button onclick="window.apxCompTake(${i})" title="Take it back into your Inventory" class="font-bold px-1 rounded border border-slate-600 text-slate-300 hover:text-white">Take</button>
            </div>`).join('') : '<div class="text-[9px] text-slate-500">Nothing yet. In your Inventory, click <b>Give</b> on an item and pick your companion.</div>'}
        </div>
    </details>`;
};
// "Use" on a companion power: spends its AP
window.apxCompUsePower = function(ap, name) {
    let cost = Math.max(0, parseInt(ap) || 0), have = compApCur();
    if (have < cost) { window.APXDice?.notify(`Not enough AP: your companion has ${have}, ${name || 'that power'} needs ${cost}.`, { kind: 'warn', open: true }); return; }
    window.apxCompSpendAp(cost);
    window.APXDice?.notify(`${(window.state.companion && window.state.companion.name) || 'Companion'} used ${name || 'a power'}: −${cost} AP (${compApCur()} left).`, { kind: 'note' });
};

// ── Standalone floating window system ───────────────────────
// Used for companion stat blocks on the character sheet AND for
// NPC stat blocks in GM Tools. apx-gm-screen.js has its own
// extended version; this minimal copy makes it available on
// pages where the full GM screen isn't loaded.
if (!window.gmFloatingWindows) {
    window.gmFloatingWindows = {};
    let _floatZ = 200;

    window.openFloatingStatBlockRaw = function(winId, title, bodyHtml) {
        if (window.gmFloatingWindows[winId]) {
            _floatZ++;
            window.gmFloatingWindows[winId].style.zIndex = _floatZ;
            return;
        }
        let win = document.createElement('div');
        win.className = 'floating-stat-window';
        let offset = Object.keys(window.gmFloatingWindows).length * 24;
        win.style.cssText = `left:${120+offset}px;top:${80+offset}px;z-index:${++_floatZ};`;
        win.innerHTML = `
            <div class="floating-stat-window-header">
                <span class="text-sm font-black text-white">${title}</span>
                <button class="text-slate-400 hover:text-white font-bold text-lg leading-none px-1" onclick="window.closeFloatingStatBlock('${winId}')">&times;</button>
            </div>
            <div class="floating-stat-window-body">${bodyHtml}</div>
        `;
        let container = document.getElementById('floatingWindowContainer');
        (container || document.body).appendChild(win);
        window.gmFloatingWindows[winId] = win;

        win.addEventListener('mousedown', () => { _floatZ++; win.style.zIndex = _floatZ; });
        let header = win.querySelector('.floating-stat-window-header');
        let dragging = false, ox = 0, oy = 0;
        function onDown(e) { if (e.target.tagName==='BUTTON') return; dragging=true; let r=win.getBoundingClientRect(); ox=e.clientX-r.left; oy=e.clientY-r.top; e.preventDefault(); }
        function onMove(e) { if (!dragging) return; win.style.left=`${Math.max(0,Math.min(window.innerWidth-60,e.clientX-ox))}px`; win.style.top=`${Math.max(0,Math.min(window.innerHeight-40,e.clientY-oy))}px`; }
        function onUp() { dragging=false; }
        header.addEventListener('mousedown', onDown);
        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup', onUp);
        win._dragCleanup = () => { document.removeEventListener('mousemove',onMove); document.removeEventListener('mouseup',onUp); };
    };

    window.closeFloatingStatBlock = function(winId) {
        let win = window.gmFloatingWindows[winId];
        if (win) { if (win._dragCleanup) win._dragCleanup(); win.remove(); delete window.gmFloatingWindows[winId]; }
    };
}

window.openCompanionDetail = function() {
    let sb = window.companionStatBlock();
    if (!sb) return;
    let winId = 'companion';
    if (window.gmFloatingWindows[winId]) {
        window.gmFloatingWindows[winId].style.zIndex = 9999;
        return;
    }
    window.openFloatingStatBlockRaw(winId, sb.name, buildStatBlockHtml(sb, true));
};

// Allow opening any NPC stat block as a floating window by gmNpc ID.
// Used from the World Notes NPC list and the NPC roster.
window.openFloatingNpcStatBlockById = function(gmNpcId, npcDisplayName) {
    let entry = (window.gmNpcs || []).find(n => n.id === gmNpcId);
    if (!entry) return;
    let sbName    = entry.npc?.name || 'NPC';
    let firstName = npcDisplayName ? npcDisplayName.split(' ')[0] : sbName;
    let title     = (npcDisplayName && sbName !== npcDisplayName)
        ? firstName + ' (' + sbName + ')'
        : sbName;
    // Include first name in winId so two world NPCs sharing the same stat block
    // each get their own floating window (Bildrath=npc_id_Bildrath, Commoner2=npc_id_Commoner2)
    let safeFirst = firstName.replace(/[^a-zA-Z0-9]/g,'').slice(0,15);
    let winId = 'npc_' + gmNpcId + (npcDisplayName && firstName !== sbName ? '_' + safeFirst : '');
    if (window.gmFloatingWindows && window.gmFloatingWindows[winId]) {
        // Update title in case a different world NPC with the same stat block is being viewed
        let hdr = window.gmFloatingWindows[winId].querySelector('.floating-stat-window-header span');
        if (hdr) hdr.textContent = title;
        window.apxFloatingZTop = (window.apxFloatingZTop || 2000) + 1;
        window.gmFloatingWindows[winId].style.zIndex = window.apxFloatingZTop;
        return;
    }
    if (!window.openFloatingStatBlockRaw) return;
    let sb = ncStatBlockFor(gmNpcId), n = entry.npc || {};
    // its token image at the top (click it for the full picture)
    let pic = window._gmSbImageHtml ? window._gmSbImageHtml(n.tokenImg || n.portrait, n.tokenImgFull || n.portraitFull || n.portrait || n.tokenImg, title) : '';
    window.openFloatingStatBlockRaw(winId, title, pic + window.buildStatBlockHtml(sb, false));
};

// Add the NPC from any floating stat block window to the initiative tracker.
// winId format: 'npc_{gmNpcId}' — set by openFloatingNpcStatBlockById.
window._floatAddToInit = function(winId) {
    if (!winId.startsWith('npc_')) {
        alert('This NPC is already in the initiative tracker.');
        return;
    }
    // winId is 'npc_{gmNpcId}' or 'npc_{gmNpcId}_{SafeFirstName}'
    // Try the full remainder first, then strip name suffixes until we find a match.
    let remainder = winId.slice(4);
    let npcIdx = (window.gmNpcs||[]).findIndex(n => n.id === remainder);
    if (npcIdx < 0) {
        let parts = remainder.split('_');
        for (let len = parts.length - 1; len >= 1 && npcIdx < 0; len--) {
            let candidate = parts.slice(0, len).join('_');
            npcIdx = (window.gmNpcs||[]).findIndex(n => n.id === candidate);
        }
    }
    if (npcIdx < 0) { alert('NPC not found in roster.'); return; }
    let winEl = window.gmFloatingWindows?.[winId];
    let titleEl = winEl?.querySelector?.('.floating-stat-window-header span');
    let rawTitle = titleEl?.textContent || '';
    // When the title has parens like "Bildrath (Merchant Villager)", the world NPC name is before the paren.
    // When the title is just the name like "Parriwimple", use it directly — don't fall back to 'NPC'.
    let displayName = rawTitle.includes('(') ? rawTitle.split('(')[0].trim() : rawTitle.trim();
    let dn = displayName || 'NPC';
    // Show faction picker: Enemy / Neutral / Ally
    let fe = document.getElementById('btFactionPick'); if(fe) fe.remove();
    let fo = document.createElement('div');
    fo.id = 'btFactionPick';
    fo.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:rgba(0,0,0,0.6);display:flex;align-items:center;justify-content:center;';
    fo.innerHTML = `<div style="background:#1e293b;border:1px solid #334155;border-radius:0.75rem;padding:1.25rem;min-width:220px;text-align:center;">
        <div style="font-size:0.8rem;font-weight:700;color:#f8fafc;margin-bottom:0.75rem;">Add ${dn} to Initiative</div>
        <div style="display:flex;gap:0.5rem;">
            <button onclick="window.addToInitiative(${npcIdx},'npc','enemy','${dn}');document.getElementById('btFactionPick').remove()" style="flex:1;background:#7f1d1d;border:1px solid #991b1b;color:#fca5a5;font-size:0.75rem;font-weight:700;padding:0.5rem;border-radius:0.375rem;cursor:pointer;">Enemy</button>
            <button onclick="window.addToInitiative(${npcIdx},'npc','neutral','${dn}');document.getElementById('btFactionPick').remove()" style="flex:1;background:#78350f;border:1px solid #92400e;color:#fde68a;font-size:0.75rem;font-weight:700;padding:0.5rem;border-radius:0.375rem;cursor:pointer;">Neutral</button>
            <button onclick="window.addToInitiative(${npcIdx},'npc','ally','${dn}');document.getElementById('btFactionPick').remove()" style="flex:1;background:#064e3b;border:1px solid #065f46;color:#6ee7b7;font-size:0.75rem;font-weight:700;padding:0.5rem;border-radius:0.375rem;cursor:pointer;">Ally</button>
        </div>
        <button onclick="document.getElementById('btFactionPick').remove()" style="margin-top:0.5rem;background:none;border:none;color:#64748b;font-size:0.7rem;cursor:pointer;">Cancel</button>
    </div>`;
    document.body.appendChild(fo);
};

// Shared by the builder's own detail popup (editable HP) and the GM
// Screen's read-only floating stat-block windows -- one source of truth
// for this markup instead of two copies drifting apart.
// Carried items on a GM NPC's stat block: consumables can be used (3 AP, one charge;
// tracked per creature in initiative), everything is dropped as loot when it dies.
function npcCarriedBox(sb, esc) {
    let items = sb.carriedItems || [];
    if (!items.length && !sb.carriedCu) return '';
    let entry = sb._initId ? (window.gmInitiative || []).find(e => e.id === sb._initId) : null;
    let rows = items.map(l => {
        let it = l.item || {};
        if (it.isConsumable) {
            // A stack (3× Healing Draught) shares its charges; each creature in initiative uses its own
            let total = window.apxStackCharges ? window.apxStackCharges(it) : (it.chargesRemaining ?? it.charges ?? 1);
            let left = Math.max(0, total - ((entry && entry.carriedUsed && entry.carriedUsed[l.id]) || 0));
            let per = Math.max(1, parseInt(it.charges) || 1), ct = Math.max(1, parseInt(it.ct) || 1);
            let sum = null; try { sum = it.draft && window.ccBuildTextSummary ? window.ccBuildTextSummary(it.draft) : null; } catch (e) { }
            let fx = sum ? [sum.dmg !== '-' ? sum.dmg : '', (sum.utilityBits || []).join(', '), sum.rng].filter(Boolean).join(' · ') : (it.desc || '');
            let countTxt = per > 1 ? `${left}/${total} charges` : `${left}/${total} ${total === 1 ? 'use' : 'uses'}`;
            return `<div class="text-xs ${left ? 'text-slate-200' : 'text-slate-500'} flex items-start gap-2 mt-0.5" data-roll-label="${esc(it.name)}">
                <div class="flex-1 min-w-0"><b>${ct > 1 ? ct + '× ' : ''}${esc(it.name)}</b> <span class="text-[10px] ${left ? 'text-fuchsia-300' : 'text-slate-600'}">${countTxt}</span>
                    ${fx ? `<div class="text-[10px] text-slate-400">${esc(fx)}</div>` : ''}</div>
                <button type="button" onclick="window.npcUseCarried('${sb._npcId || ''}','${sb._initId || ''}','${esc(l.id)}')" ${left ? '' : 'disabled'} title="Use it: 3 AP, one charge" class="text-[10px] font-bold px-1.5 py-0.5 rounded ${left ? 'bg-fuchsia-800 hover:bg-fuchsia-700 text-white' : 'bg-slate-800 text-slate-600'}">Use</button></div>`;
        }
        if (it.isCustomEquippable) {
            // Worn items: a toggle puts their bonuses and powers on this stat block
            let on = !!it.equipped, fx = window.apxLootStats ? window.apxLootStats(it) : '';
            let pw = Array.isArray(it.powers) && it.powers.length ? it.powers.map(p => p.name || 'Power').join(', ') : '';
            return `<div class="text-xs ${on ? 'text-cyan-200' : 'text-slate-300'} flex items-start gap-2 mt-0.5" data-no-roll>
                <div class="flex-1 min-w-0"><b>${esc(it.name)}</b>${it.ct > 1 ? ' ×' + it.ct : ''} <span class="text-[10px] text-slate-500">${on ? 'Equipped' : 'Carried'}</span>
                    ${fx ? `<div class="text-[10px] ${on ? 'text-cyan-400' : 'text-slate-500'}">${esc(fx)}</div>` : ''}
                    ${pw ? `<div class="text-[10px] ${on ? 'text-purple-300' : 'text-slate-500'}">Powers: ${esc(pw)}</div>` : ''}</div>
                ${sb._npcId ? `<button type="button" onclick="window.apxToggleNpcItemEquip && window.apxToggleNpcItemEquip('${esc(sb._npcId)}','${esc(l.id)}')" title="${on ? 'Take it off' : 'Equip it: its bonuses and powers go on this stat block'}" class="text-[10px] font-bold px-1.5 py-0.5 rounded ${on ? 'bg-cyan-800 hover:bg-cyan-700 text-white' : 'bg-slate-700 hover:bg-slate-600 text-slate-200'}">${on ? 'Unequip' : 'Equip'}</button>` : ''}</div>`;
        }
        return `<div class="text-xs text-slate-300 mt-0.5" data-no-roll>${esc(it.name)}${it.ct > 1 ? ' ×' + it.ct : ''} <span class="text-[10px] text-slate-500">${window.apxLootKind ? window.apxLootKind(it) : ''}</span></div>`;
    }).join('');
    return `<div class="bg-slate-900 border border-fuchsia-800/50 rounded p-2 mb-2">
        <div class="text-[10px] font-black text-fuchsia-300 uppercase mb-1">Carried <span class="text-slate-500 normal-case font-bold">(dropped as loot when defeated)</span></div>
        ${rows}${sb.carriedCu ? `<div class="text-xs text-yellow-300 mt-1" data-no-roll>${sb.carriedCu} Cu</div>` : ''}</div>`;
}
// Its Exo-Suit on its stat block: what the suit does, and (a creature in the fight) whether it's powered, with
// its Overload, System Reboot, Repair, Active Camouflage and Bulwark buttons (js/apx-gm-screen.js: _gmNpcExo)
function ncExoSbHtml(sb, esc) {
    let x = sb.exo, e = sb._initId && (window.gmInitiative || []).find(y => y.id === sb._initId);
    let st = e ? (e._exoDamaged ? 'damaged' : e._exoOverloaded ? 'overloaded' : 'on') : null;
    let has = k => (x.systems || []).some(y => y.base === k);
    let btn = (what, label, title, bg) => `<button type="button" onclick="window._gmNpcExo('${e.id}','${what}')" title="${esc(title).replace(/"/g, '&quot;')}" class="text-[10px] font-bold px-1.5 py-0.5 rounded text-white" style="background:${bg || '#334155'}">${label}</button>`;
    let acts = '';
    if (e && window._gmNpcExo) {
        if (st === 'damaged') acts = btn('repair', 'Repaired', 'It has been repaired (whatever that takes in your world): a System Reboot can bring it back now', '#065f46');
        else if (st === 'overloaded') acts = btn('reboot', 'System Reboot (6 AP)', 'Its Power Core comes back online: the suit works again', '#a21caf');
        else {
            let camoMax = Math.max(1, (sb.mods || {}).AGI || 0) * (has('mirage') ? 2 : 1), bwMax = Math.max(1, (sb.mods || {}).STR || 0);
            acts = btn('overload', 'Overload', 'Shut it down by hand (a Critical Hit, or one hit over its Wound Threshold, does this on its own)', '#7f1d1d')
                + (x.frame === 'phantom' ? btn('camo', `Active Camouflage (2 AP, ${Math.max(0, camoMax - (e._exoCamoUsed || 0))}/${camoMax})`, 'Invisible until the start of its next turn', '#0369a1') : '')
                + (has('bulwark') ? btn('bulwark', `Bulwark (2 AP, ${Math.max(0, bwMax - (e._exoBulwarkUsed || 0))}/${bwMax})`, 'Temporary Hit Points equal to its AC (they don\'t stack)', '#475569') : '');
        }
    }
    let stTxt = st === 'damaged' ? '<span class="text-red-400 font-bold">Damaged: repair it before a System Reboot</span>'
        : st === 'overloaded' ? `<span class="text-amber-300 font-bold">Overloaded: its suit's bonuses are off (shown above)${sb.exoOverburdened ? '; dead weight, Overburdened (Speed 1)' : ''}</span>`
        : st === 'on' ? '<span class="text-emerald-400 font-bold">Powered</span>' : '';
    return `<div class="bg-slate-900 border border-fuchsia-800/60 rounded p-2 mb-2" data-no-roll>
        <div class="text-[10px] font-black text-fuchsia-300 uppercase mb-1 flex items-center gap-2 flex-wrap">${esc(x.name)} <span class="text-slate-500 normal-case font-bold">(${esc(x.frameName)}, ${x.tp} TP)</span> ${stTxt ? `<span class="normal-case text-[10px]">${stTxt}</span>` : ''}</div>
        <div class="text-[10px] text-fuchsia-100/80 leading-tight">${(x.features || []).map(esc).join(' · ')}${x.plating && x.plating.name !== 'Standard Plating' ? ` · ${esc(x.plating.name)}: AC and WT +${x.plating.ac}, DR and ER +${x.plating.dr}` : ''}</div>
        ${(x.systems || []).map(y => `<div class="text-[10px] text-slate-300 mt-0.5"><b class="text-slate-200">${esc(y.name)}:</b> ${esc(y.desc)}</div>`).join('')}
        <div class="text-[9px] text-slate-500 mt-1">No helmet in the suit. Its numbers above are the powered suit's (attribute, Plating, Speed, Power bonus and the rest are applied).</div>
        ${acts ? `<div class="flex flex-wrap gap-1 mt-1.5">${acts}</div>` : ''}
    </div>`;
}
function buildStatBlockHtml(sb, editable) {
    if (sb && sb._initId && typeof window._gmEntrySbAdjust === 'function') sb = window._gmEntrySbAdjust(sb);   // (this creature in the fight: a broken helmet…)
    if (!sb) return '';
    let esc = v => String(v ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;');
    let hpControls = editable ? `
        <div class="flex items-center gap-2">
            <button onclick="window.adjustCompanionHp(-1)" class="w-7 h-7 rounded bg-slate-700 hover:bg-slate-600 text-white font-bold">-</button>
            <input type="text" inputmode="text" value="${sb.currentHp}" onfocus="this.select()" onkeydown="if(event.key==='Enter')this.blur()" onchange="window.setCompanionHp(this.value)" title="-N damage (e.g. -6 fire), +N heal, or a number" class="w-14 text-center bg-slate-800 border-slate-600 text-white font-black">
            <span class="text-slate-500 font-bold">/ ${sb.maxHp}</span>
            <button onclick="window.adjustCompanionHp(1)" class="w-7 h-7 rounded bg-amber-700 hover:bg-amber-600 text-white font-bold">+</button>
        </div>
    ` : `
        <div class="text-white font-black">${sb.currentHp} <span class="text-slate-500 font-bold">/ ${sb.maxHp}</span></div>
    `;
    let chips = (arr, cls) => arr.length
        ? `<div class="flex flex-wrap gap-1">${arr.map(v => `<span class="text-[10px] px-1.5 py-0.5 rounded border ${cls}">${esc(v)}</span>`).join('')}</div>`
        : '<div class="text-[10px] text-slate-600">None</div>';
    let defBox = (title, titleCls, body) => `<div class="bg-slate-900 border border-slate-700 rounded p-2">
        <div class="text-[10px] font-black ${titleCls} uppercase mb-1">${title}</div>${body}</div>`;
    let innate = sb.innateAttacks || [];
    let resist = [`DR ${sb.dr} (physical)`, `ER ${sb.er} (energy)`].concat((sb.damageResistances || []).map(t => `${t} +5`));
    // Click-to-roll hooks (APXDice). NPC rolls never use the player's perks.
    // (which creature a roll belongs to, so the GM's tracker can apply its conditions)
    let compFlags = sb._isCompanion ? { omen: true, companion: true, compOwner: sb._compOwner || null } : { npcId: sb._npcId || undefined, initId: sb._initId || undefined };
    // (armor too heavy for its STR: Disadvantage on every d20 roll, checks and saves included)
    let armorDis = o => sb.armorStrShort && (o.type === 'check' || o.type === 'save') && !o.disSources ? { disSources: ['Armor (STR requirement not met)'] } : {};
    let R = o => window.APXDice ? ` data-apx-roll='${window.APXDice.attr(Object.assign({ who: sb.name, perks: false, gambleAllowed: false }, compFlags, o, armorDis(o)))}' title="Click to roll"` : '';
    // What a hit with this weapon can do (Crushing, Stunning, Flurry…): read by the GM's tracker
    // Aim (GM Tools): a ranged weapon's toggle; on, its attacks cost +2 AP and add its PER to hit and damage
    let aimOk = !!window.gmOpenSbActions && !(sb._isCompanion && editable);
    let aimKey = w => (String(sb._initId || sb._npcId || sb.name || '') + '|' + (w.name || '')).replace(/["'\\<>&`]/g, '');
    let aimData = (w, ranged) => aimOk && ranged ? { aimKey: aimKey(w), aimPer: sb.mods.PER || 0 } : {};
    let aimBox = (w, ranged) => {
        if (!aimOk || !ranged) return '';
        let k = aimKey(w), on = !!(window._npcAim && window._npcAim[k]), per = sb.mods.PER || 0;
        return ` <label data-npc-aim class="inline-flex items-center gap-0.5 cursor-pointer align-middle" title="Aim (2 AP): its attacks with this weapon add its PER (${per >= 0 ? '+' : ''}${per}) to the attack and damage roll and cost 2 AP more. Stays on until you untick it."><input type="checkbox" ${on ? 'checked' : ''} onchange="window.npcToggleAim('${k}', this.checked)" class="w-3 h-3"><span class="text-[9px] font-bold ${on ? 'text-amber-400' : 'text-slate-500'}">Aim (+PER)</span></label>`;
    };
    return `<div class="apx-dice-scope" data-roll-who="${esc(sb.name)}" data-sb-npc="${sb._npcId || ''}" data-sb-init="${sb._initId || ''}">
        <div class="grid grid-cols-5 gap-2 mb-3 bg-slate-900 border border-purple-800/50 rounded-lg p-2">
            <div class="text-center"><div class="text-[9px] text-slate-500 uppercase font-bold">Tier</div><div class="text-lg font-black text-white">${sb.tier}</div></div>
            <div class="text-center"><div class="text-[9px] text-slate-500 uppercase font-bold">AC</div><div class="text-lg font-black text-white">${sb.ac}</div></div>
            <div class="text-center"><div class="text-[9px] text-slate-500 uppercase font-bold">DR / ER</div><div class="text-lg font-black text-white">${sb.dr} / ${sb.er}</div></div>
            <div class="text-center"><div class="text-[9px] text-slate-500 uppercase font-bold">Speed</div><div class="text-lg font-black text-white">${sb.speed}</div></div>
            <div class="text-center"><div class="text-[9px] text-slate-500 uppercase font-bold">AP</div><div class="text-lg font-black text-white">${sb.ap}</div></div>
        </div>
        ${sb._isCompanion && editable ? `<div class="flex items-center gap-1.5 bg-slate-900 border border-blue-800/50 rounded p-2 mb-3 text-xs">
            <span class="text-[10px] font-bold text-blue-300 uppercase mr-1">AP</span><span class="flex items-center gap-1.5 flex-wrap" data-comp-ap>${window.apxCompApPipsHtml()}</span></div>` : ''}
        ${window.apxOpenCreatureActions && ((sb._isCompanion && editable && window.apxCompOpenActions) || (!(sb._isCompanion && editable) && window.gmOpenSbActions && (sb._npcId || sb._initId || sb._compOwner))) ? `<div class="mb-3"><button type="button" onclick='${sb._isCompanion && editable ? 'window.apxCompOpenActions(event)' : `window.gmOpenSbActions(${JSON.stringify(sb._isCompanion ? { companion: true, compOwner: sb._compOwner || null } : { npcId: sb._npcId || undefined, initId: sb._initId || undefined }).replace(/'/g, '')}, event)`}' title="Combat maneuvers and standard actions (Fight Defensively, Grapple, Shove, Fall Prone…): spends its AP" class="w-full text-[10px] font-black uppercase tracking-wide rounded border border-cyan-700 bg-slate-800 hover:bg-slate-700 text-cyan-300 py-1">⚔ Maneuvers &amp; Actions</button></div>` : ''}
        <div class="flex items-center justify-between bg-slate-900 border border-red-800/50 rounded p-2 mb-3">
            <span class="text-xs font-bold text-slate-200">Hit Points</span>
            ${hpControls}
        </div>
        <div class="grid grid-cols-7 gap-1 mb-3">
            ${ATTRIBUTES.map(a => { let sv = (sb.saves || {})[a] ?? (sb.mods[a] || 0), tr = (sb.saveTrained || []).includes(a);
                return `<div class="flex flex-col gap-0.5"><div class="text-center bg-slate-900 border border-slate-700 rounded p-1"${R({ type: 'check', attr: a, label: a + ' check', bonus: sb.mods[a] || 0 })}><div class="text-[9px] text-slate-500 font-bold">${a}</div><div class="text-xs font-black text-white">${sb.mods[a]>=0?'+':''}${sb.mods[a]}</div></div>
                <button type="button" class="w-full text-[8px] font-black rounded border px-0 py-0.5 ${tr ? 'bg-emerald-900/40 border-emerald-700 text-emerald-300' : 'bg-slate-800 border-slate-700 text-slate-300'}" title="${a} saving throw (${sv >= 0 ? '+' : ''}${sv}${tr ? ', trained' : ''})"${R({ type: 'check', kind: 'save', attr: a, label: a + ' Save', bonus: sv })}>SAVE ${sv >= 0 ? '+' : ''}${sv}</button></div>`; }).join('')}
        </div>
        <div class="bg-slate-900 border border-slate-700 rounded p-2 mb-2">
            <div class="text-[10px] font-black text-amber-400 uppercase mb-1">Innate Attacks <span class="text-slate-500 normal-case font-bold">(always trained, 3 AP each)</span></div>
            ${innate.length ? innate.map(w => `
                <div class="text-xs text-slate-200 ${innate.length > 1 ? 'mb-1' : ''}" data-roll-label="${esc(w.name)} damage"><span class="font-bold text-slate-200">${esc(w.name)}:</span> <span class="apxd-atk"${R(Object.assign(window.apxSbAtkObj(sb, w, true), aimData(w, w.range >= 3)))}>+${w.attackBonus} to hit</span>, ${w.dmgText} ${esc(w.typeText)}, Range ${w.range} sq${aimBox(w, w.range >= 3)}</div>
                ${w.propNames.length ? `<div class="text-[10px] text-slate-500 -mt-0.5 mb-1">${w.propNames.map(esc).join(', ')}</div>` : ''}`).join('')
              : '<div class="text-[10px] text-slate-600">No innate weapons</div>'}
        </div>
        ${(sb.equippedWeapons.length || sb.equippedArmorName || sb.hasShield || sb.hasHelmet || sb.helmetBroken) ? `<div class="bg-slate-900 border border-orange-800/50 rounded p-2 mb-2">
            <div class="text-[10px] font-black text-orange-400 uppercase mb-1 flex items-center gap-2">Equipped Gear <span class="text-slate-500 normal-case font-bold">(${sb.freeHands} of ${sb.hands} hands free)</span></div>
            ${sb.equippedWeapons.length ? sb.equippedWeapons.map(w => {
                // Two-handed attacks need 2 free hands: with a shield held they're listed but can't be rolled
                let blocked = (w.hands || 1) > sb.freeHands;
                let handTag = w.handLabel ? ` <span class="text-[9px] font-bold text-cyan-300/80">(${w.handLabel}${!w.isTwoHanded && !w.given && (w.hand === 'main' || w.hand === 'off') ? `<button type="button" title="Switch hands" onclick="window.npcSwapWeaponHand(${sb._npcId ? `'${sb._npcId}'` : 'null'}, ${w.weaponIdx})" class="ml-0.5 text-cyan-400 hover:text-white">⇄</button>` : ''})</span>` : '';
                if (w.tooBig) handTag += ` <span class="text-[9px] font-bold text-red-400">(Tiny: can't wield Heavy weapons)</span>`;
                let propLine = (w.props || []).length ? `<div class="text-[10px] text-slate-500 -mt-0.5 mb-1">${(w.props || []).map(k => { let d = (typeof WEAPON_PROPERTIES !== 'undefined' ? WEAPON_PROPERTIES : []).find(p => p.key === k); return esc(d ? d.name.replace(/\s*\(.*\)$/, '') : k); }).join(', ')}${w.elemental ? ' · ' + esc(w.elemental) : ''}</div>` : '';
                return `<div class="text-xs ${blocked ? 'text-slate-500' : 'text-slate-200'}" data-roll-label="${esc(w.name)} damage">${esc(w.name)}${handTag}: ${blocked
                    ? `<span data-no-roll title="Needs ${w.hands} free hands. Stow the shield to use it.">+${w.atk} to hit, ${w.dmg} damage</span>, ${w.ap} AP${w.range ? `, Range ${esc(String(w.range))} sq` : ''} <span class="text-[10px] text-amber-500/80">(needs ${w.hands} free hands)</span>`
                    : `<span class="apxd-atk"${R(Object.assign(window.apxSbAtkObj(sb, w, false), aimData(w, w.category === 'ranged')))}>+${w.atk} to hit</span>, ${w.dmg} damage, ${w.ap} AP${w.range ? `, Range ${esc(String(w.range))} sq` : ''} <span class="text-[10px] text-slate-500">(${w.typeLabel})</span>${aimBox(w, w.category === 'ranged')}`}</div>${propLine}`;
            }).join('') : ''}
            ${sb.equippedArmorName ? `<div class="text-xs text-slate-200 mt-1">Armor: ${esc(sb.equippedArmorName)} <span class="text-[10px] text-slate-400">(${sb.armorClass}, ${sb.armorWt} lb worn, STR ${sb.armorReqStr} needed)</span>${sb.armorStrShort ? ' <span class="text-[10px] text-red-400 font-bold">STR not met: no AGI to AC, -2 Speed, Disadvantage on all d20 rolls, no Concentration</span>' : ''}</div>` : ''}
            ${sb.hasShield ? `<div class="text-xs text-slate-200 mt-1 flex items-center gap-2">Shield (+2 AC/DR/ER, 1 hand): <b class="${sb.shieldOn ? 'text-emerald-400' : 'text-slate-500'}">${sb.shieldOn ? 'held' : 'stowed'}</b>
                <button type="button" onclick="window.npcToggleShieldEquipped(${sb._npcId ? `'${sb._npcId}'` : 'null'})" class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-700 hover:bg-slate-600 text-white">${sb.shieldOn ? 'Stow' : 'Equip'}</button></div>` : ''}
            ${sb.hasHelmet ? `<div class="text-xs text-slate-200 mt-1">Helmet (+1 AC/DR/ER)</div>` : sb.helmetBroken ? `<div class="text-xs text-red-400 mt-1">Helmet: destroyed this fight</div>` : ''}
        </div>` : ''}
        ${sb.exo ? ncExoSbHtml(sb, esc) : ''}
        <div class="bg-slate-900 border border-emerald-800/50 rounded p-2 mb-2">
            <div class="text-[10px] font-black text-emerald-400 uppercase mb-1">Skills <span class="text-slate-500 normal-case font-bold">(Training +${sb.trainingBonus}; others roll the plain attribute check)</span></div>
            <div class="grid grid-cols-2 gap-x-3">${sb.trainedSkills.length ? sb.trainedSkills.map(s => `<div class="text-xs ${s.trained === false ? 'text-slate-400' : 'text-slate-200'}" title="${s.trained === false ? 'Not trained: its own bonus, Advantage or Disadvantage' : 'Trained'}"${R({ type: 'check', attr: s.attr || undefined, label: s.name, bonus: s.total, advSources: (s.adv || []).length ? s.adv : undefined, disSources: (s.dis || []).length ? s.dis : undefined })}>${esc(s.name)} (${s.total >= 0 ? '+' : ''}${s.total})${(s.adv || []).length ? ' <span class="text-emerald-400 text-[9px] font-bold">Adv</span>' : ''}${(s.dis || []).length ? ' <span class="text-red-400 text-[9px] font-bold">Disadv</span>' : ''}</div>`).join('') : '<div class="text-[10px] text-slate-600 col-span-2">No skills beyond the attribute checks</div>'}</div>
        </div>
        <div class="grid grid-cols-2 gap-2 mb-2">
            ${defBox('Size / Movement', 'text-blue-400', `<div class="text-[10px] text-slate-300">${sb.size}${sb.swarm ? ' (Swarm)' : ''} · Speed ${sb.speed}</div>${sb.sizeNote ? `<div class="text-[9px] text-slate-400 leading-tight">${esc(sb.sizeNote)}</div>` : ''}
                ${sb.altLocomotion.map(l => `<div class="text-[10px] text-slate-300">${l.type} Speed ${sb.speed * (l.doubled ? 2 : 1)}</div>`).join('')}
                ${sb.hover ? '<div class="text-[10px] text-slate-300">Hover</div>' : ''}`)}
            ${defBox('Senses', 'text-blue-400', sb.senseList.length ? sb.senseList.map(s => `<div class="text-[10px] text-slate-300">${esc(s)}</div>`).join('') : '<div class="text-[10px] text-slate-600">None</div>')}
        </div>
        <div class="text-[10px] font-black text-slate-400 uppercase mb-1">Defenses</div>
        <div class="grid grid-cols-2 gap-2">
            ${defBox('Resistances', 'text-blue-400', chips(resist, 'bg-slate-800 border-slate-600 text-slate-300'))}
            ${defBox('Vulnerabilities <span class="text-slate-500 normal-case">(+5 damage)</span>', 'text-red-400', chips(sb.energyVulnerabilities || [], 'bg-red-900/30 border-red-800 text-red-300'))}
            ${defBox('Damage Immunities', 'text-emerald-400', chips(sb.energyImmunities || [], 'bg-emerald-900/30 border-emerald-800 text-emerald-300'))}
            ${defBox('Condition Immunities', 'text-emerald-400', chips(sb.conditionImmunities || [], 'bg-emerald-900/30 border-emerald-800 text-emerald-300'))}
        </div>
        ${(sb.conditionalDmgImmunities || []).length ? `<div class="bg-slate-900 border border-slate-700 rounded p-2 mt-2">
            <div class="text-[10px] font-black text-emerald-400 uppercase mb-1">Conditional Damage Immunity</div>
            ${sb.conditionalDmgImmunities.map(v => `<div class="text-[10px] text-slate-300">Immune to damage unless ${esc(v)}</div>`).join('')}
        </div>` : ''}
        ${sb.traitList.length ? `<div class="bg-slate-900 border border-slate-700 rounded p-2 mt-2">
            <div class="text-[10px] font-black text-purple-400 uppercase mb-1">Traits</div>
            ${sb.traitList.map(t => `<div class="text-[10px] text-slate-300 mb-1"><span class="font-bold text-slate-200">${t.label}:</span> ${t.desc}${t.tierNote ? `<div class="text-emerald-400 font-bold mt-0.5">${t.tierNote}</div>` : ''}</div>`).join('')}
        </div>` : ''}
        ${(sb.legendaryResistances > 0 || sb.legendaryApPool > 0 || sb.lairActions || sb.mythicAwakening) ? `<div class="bg-slate-900 border border-amber-800/50 rounded p-2 mt-2">
            <div class="text-[10px] font-black text-amber-400 uppercase mb-1">Legendary Features</div>
            ${sb.legendaryResistances > 0 ? `<div class="text-[10px] text-slate-300">Legendary Resistance (${sb.legendaryResistances}/day)</div>` : ''}
            ${sb.legendaryApPool > 0 ? `<div class="text-[10px] text-slate-300">Legendary Actions: ${sb.legendaryApPool} bonus AP</div>` : ''}
            ${sb.lairActions ? `<div class="text-[10px] text-slate-300 mt-1">
                <span class="font-bold">Lair Actions</span>
                ${sb.lairActionsText ? `<div style="white-space: pre-line" class="mt-0.5">${esc(sb.lairActionsText)}</div>` : ''}
            </div>` : ''}
            ${sb.lairActionPowerCards.length ? sb.lairActionPowerCards.map((p, i) => powerCardHtml(p, false, sb, 'lair', i)).join('') : ''}
            ${sb.mythicAwakening ? `<div class="text-[10px] text-slate-300 mt-1">
                <span class="font-bold">Mythic Awakening</span>${(() => { let e = sb._initId && (window.gmInitiative || []).find(x => x.id === sb._initId); return e ? (e.awakened ? ' <span class="text-amber-300 font-bold">(Awakened)</span>' : ' <span class="text-slate-500">(not yet)</span>') : ''; })()}
                <div class="text-slate-400 mt-0.5">The first time it drops to 0 HP it doesn't die: its HP refills, its negative conditions end, it regains its full AP, and initiative skips to its turn. Its XP reward is doubled.</div>
                ${sb.mythicAwakeningText ? `<div style="white-space: pre-line" class="mt-0.5">${esc(sb.mythicAwakeningText)}</div>` : ''}
            </div>
            ${(sb.awakenedPowerCards || []).length ? `<div class="text-[10px] font-black text-amber-300 uppercase mt-1.5 mb-0.5">Awakened Powers</div>${sb.awakenedPowerCards.map((p, i) => powerCardHtml(p, false, sb, 'awake', i)).join('')}` : ''}` : ''}
        </div>` : ''}
        ${sb.powerCards.length ? `<div class="bg-slate-900 border border-slate-700 rounded p-2 mt-2">
            <div class="flex items-center justify-between mb-1 flex-wrap gap-1">
                <div class="text-[10px] font-black text-purple-400 uppercase">Powers</div>
                <div class="text-[10px] text-slate-300 font-bold">Power Attack Bonus: <span class="text-white">${sb.powerAttackBonus >= 0 ? '+' : ''}${sb.powerAttackBonus}</span> &middot; Save DC: <span class="text-white">${sb.powerSaveDc}</span> <span class="text-slate-500 font-normal">(${sb.powerAttrChoice})</span></div>
            </div>
            ${(() => {
                // Caster (Power) Slots: per creature in the tracker when this window belongs to one
                let cs = sb.casterSlots || {}, lv = [1, 2, 3, 4, 5].filter(L => (parseInt(cs[L]) || 0) > 0);
                if (!lv.length) return '';
                let entry = sb._initId ? (window.gmInitiative || []).find(x => x.id === sb._initId) : null;
                let used = (entry && entry.slotUsed) || {};
                return `<div class="flex items-center gap-2 flex-wrap text-[10px] text-slate-300 mb-1"><span class="font-bold text-purple-300">Power Slots</span>${lv.map(L => { let max = parseInt(cs[L]) || 0, u = Math.min(max, used[L] || 0);
                    return `<span title="${entry ? 'Level ' + L + ': ' + (max - u) + ' of ' + max + ' left' : 'Level ' + L + ': ' + max + ' per Full Rest'}">L${L} ${entry ? (max - u) + '/' + max : '×' + max}</span>`; }).join('')}</div>`;
            })()}
            ${sb.powerCards.map((p, i) => powerCardHtml(p, sb._isCompanion && editable, sb, 'pw', i)).join('')}
        </div>` : ''}
    </div>`;
}
// Using a power from a stat block (NPCs and Loyal Companions), like a player's power: an attack
// power rolls its attack and damage together (d20 + Power Attack Bonus), a save power shows the DC
// and rolls its damage or healing, anything else shows its description. Its AP comes off the
// creature taking its turn in the tracker (a Reaction power costs none).
function npcPowerKey(sb) { return sb && sb._isCompanion ? 'comp:' + (sb._compOwner || '') : (sb && sb._npcId) || ''; }
// The attacks an NPC's martial power can ride (Power Crafter → Attack Roll → Martial Improvement): its
// innate attacks and the weapons it has. The weapon's own TP is already paid; the power costs only its own.
// key: 'i:<innate id>' or 'w:<weapon index>' ('w:<index>:2h' for a Medium weapon held in both hands)
window.apxNpcMartialOptions = function(sb) {
    if (!sb) return [];
    let clean = t => String(t || '').replace(/\s+/g, '').replace(/\+-/g, '-');
    let out = (sb.innateAttacks || []).map(w => ({ key: 'i:' + w.id, label: w.name, bonus: w.attackBonus || 0, dice: clean(w.dmgText), dmgType: String(w.typeText || '').replace(/\s*\(split\)\s*$/, ''), innate: true }));
    (sb.equippedWeapons || []).forEach(w => out.push({ key: 'w:' + w.weaponIdx + (w.isTwoHanded ? ':2h' : ''), label: w.name, bonus: w.atk || 0, dice: clean(w.dmg), dmgType: w.dmgType || '', critMult: w.critMult || 2, ranged: w.category === 'ranged' }));
    return out.filter(o => /\d*d\d+/.test(o.dice));
};
// Which of them a power uses (the one it was made with, else the same weapon in other hands, else the first)
window.apxNpcMartialWeapon = function(sb, key) {
    let opts = window.apxNpcMartialOptions(sb);
    return opts.find(o => o.key === key) || opts.find(o => o.key.split(':').slice(0, 2).join(':') === String(key || '').split(':').slice(0, 2).join(':')) || opts[0] || null;
};
function npcPowerStatBlock(key) {
    if (!key) return null;
    if (key.indexOf('comp:') === 0) {
        let owner = key.slice(5);
        if (owner && typeof gmCompanionSb === 'function') { let pm = (window.gmParty || []).find(x => x.fileName === owner); return pm ? gmCompanionSb(pm) : null; }
        if (window.state && window.state.companion) { let keep = ncTarget; try { ncTarget = 'companion'; let sb = window.companionStatBlock(); if (sb) sb._isCompanion = true; return sb; } finally { ncTarget = keep; } }
        return null;
    }
    return typeof ncStatBlockFor === 'function' ? ncStatBlockFor(key) : null;
}
window.apxNpcUsePower = async function(key, list, idx, initId) {
    let sb = npcPowerStatBlock(key); if (!sb || !window.APXDice) return;
    let p = (list === 'lair' ? sb.lairActionPowerCards : list === 'awake' ? (sb.awakenedPowerCards || []) : sb.powerCards)[idx]; if (!p) return;
    if (list === 'awake' && !npcAwakened(sb, initId)) { window.APXDice?.notify(`${p.name || 'That power'} is locked until ${sb.name || 'the creature'} Awakens.`, { kind: 'warn', open: true }); return; }
    let d = p.draft || {};
    let step = d.step1 || (/save halves/i.test(p.atk || '') ? 'saveHalves' : /guaranteed/i.test(p.atk || '') ? 'guaranteed' : 'atkSave');
    let isReact = window.apxPowerIsReaction && window.apxPowerIsReaction(p);
    let cost = isReact ? 0 : Math.max(0, parseInt(p.ap) || 0);
    let m = String(p.dmg || '').match(/^\s*((?:\d*d\d+)(?:\s*[+-]\s*(?:\d*d\d+|\d+))*)\s*(.*)$/i);
    let dmg = null;
    if (m) {
        let formula = m[1].replace(/\s+/g, ''), heal = /heal/i.test(m[2]);
        if (/\+\s*Attr/i.test(m[2])) { let am = (sb.mods || {})[sb.powerAttrChoice] || 0; if (am) formula += (am > 0 ? '+' : '') + am; }
        dmg = { formula, heal, type: m[2].replace(/\+\s*Attr/i, '').replace(/\(Heal\)/i, '').replace(/\(type chosen on use\)/i, '').trim() };
    }
    // Two damage types (a split power): each part rolled on its own, the attribute bonus on the first
    let split = window.apxDmgSplit ? window.apxDmgSplit(d) : null;
    if (split) {
        let am = d.addAttrToDmg ? ((sb.mods || {})[sb.powerAttrChoice] || 0) : 0;
        if (am) split[0].formula += (am > 0 ? '+' : '') + am;
        dmg = { formula: split.map(x => x.formula).join('+'), heal: false, type: split.map(x => x.type).join(' + '), split };
    }
    // Summon a Weapon: its Step 4 damage is the weapon's (rolled from the weapon's line on the stat block), so using
    // the power rolls no damage of its own
    if (window.apxSwCount && window.apxSwCount(d)) { dmg = null; if (step === 'atkSave' && d.atkMode !== 'save') step = 'guaranteed'; }
    let flags = sb._isCompanion ? { companion: true, compOwner: sb._compOwner || null, omen: true } : { npcId: sb._npcId || key, initId: initId || sb._initId || undefined };
    // The creature acting: when several share this stat block, the one taking its turn
    let actor = !sb._isCompanion && typeof window._gmAttackerFor === 'function' ? window._gmAttackerFor(flags) : null;
    let whoGm = actor ? (window._gmGmName ? window._gmGmName(actor) : actor.name) : sb.name;
    let whoPub = actor ? (window._gmPublicName ? window._gmPublicName(actor) : actor.name) : sb.name;
    if (actor && !sb._isCompanion) flags.initId = actor.id;
    // The battle map it's used on (the creature's token on it: asked when it's on more than one open map)
    let mctx = null;
    if (window.apxPowerMapCtx && window.APXBattle && window.APXBattle.placeArea) {
        if (sb._isCompanion) mctx = await window.apxPowerMapCtx(m => window.apxMyTokOn(m, true), p.name);
        else if (actor) mctx = await window.apxPowerMapCtx(m => (m.battleTokens || []).find(t => t.initiativeId === actor.id), p.name);
        if (mctx === 'cancel') return;
    } else mctx = sb._isCompanion ? (window._pwAreaMap ? window._pwAreaMap(true) : null) : (actor && window._btAreaMapFor ? window._btAreaMapFor(actor) : null);
    // An area power with a battle map open: its area is placed first (its shape and size are the power's).
    // Everyone in it then rolls the save and takes the damage (the GM confirms it in the tracker).
    let areaSpec = window.apxPowerAreaSpec ? window.apxPowerAreaSpec(p) : null, areaRes = null;
    if (areaSpec && window.APXBattle && window.APXBattle.placeArea) {
        let am = mctx;   // (a creature not in the tracker has nothing to resolve it)
        if (am && am.tokenId !== undefined) {
            let r = await window.APXBattle.placeArea(am.winId, Object.assign({ casterId: am.tokenId, label: p.name || 'Power', safeZone: !sb._isCompanion }, areaSpec));
            if (r === null) return;
            if (r !== 'skip') areaRes = { mapId: am.mapId, tokenIds: r.tokenIds, safeIds: r.safeIds, names: r.names, cells: r.cells };
        }
    }
    // Its targets within range, a teleport's square, a zone, a wall… (js/apx-power-world.js), before anything is spent
    let plan = null;
    if (mctx && mctx.tokenId && window.apxPowerPlan && p.draft) {
        // (a Sensor of this creature's on that map: the power can come from it)
        let sen = !sb._isCompanion && actor ? (mctx.map.battleTokens || []).find(t => t.sensor && t.sensorFrom === actor.id && (!t.pi || !window._gmCastReg || window._gmCastReg[t.pi])) : null;
        plan = await window.apxPowerPlan({ p, name: p.name || 'Power', lvl: parseInt(p.lvl) || 1, ctx: mctx, casterId: mctx.tokenId, fromId: mctx.tokenId, sensorId: sen ? sen.id : null, who: sb._isCompanion ? 'companion' : 'npc', areaRes,
            dmgFormula: dmg && !dmg.heal ? dmg.formula : null, dmgType: dmg && !dmg.heal ? dmg.type : null });
        if (plan === null) return;
    }
    // A lasting power: tracked for its whole duration (an NPC's on the tracker, a companion's on its owner's sheet)
    let inst = null;
    if (!sb._isCompanion && actor && window._gmNpcCastStart) inst = window._gmNpcCastStart(actor, p, plan && plan.play);
    else if (sb._isCompanion && window.apxStartActivePower && p.draft && (p.draft.duration || 'instant') !== 'instant') {
        // (Overexertion: the companion, or its target)
        let ow = window.apxOxWho ? window.apxOxWho(d) : 'self', mine = mctx && mctx.tokenId, l = plan && plan.targets && plan.targets.list ? plan.targets.list : [], others = l.filter(x => x.tokenId !== mine);
        inst = window.apxStartActivePower('comp:' + (p.name || idx), Object.assign({}, p, { name: `${p.name || 'Power'} (${sb.name || 'companion'})` }), { play: plan && plan.play, oxWho: ow,
            oxTo: ow === 'target' && others.length ? { mapId: plan.targets.mapId, tokenIds: others.map(x => x.tokenId) } : null });
        if (inst && ow === 'target' && l.some(x => x.tokenId === mine)) inst.oxComp = true;
    }
    // Utilities that are numbers (+AC, DR/ER, Temp HP…): the targets picked; without a map, you pick who gets them
    let pBuff = window.apxPowerBuff ? window.apxPowerBuff(d, p.lvl) : null;
    if (plan && plan.play && plan.play.wpnDmg && dmg && !dmg.heal) { pBuff = Object.assign(pBuff || window.apxBlankBuff(), { wpnDmg: { formula: dmg.formula, type: dmg.type || '' }, lasting: true }); dmg = null; }
    if (pBuff) {
        pBuff = Object.assign(pBuff, { name: p.name || 'Power', key: (actor ? actor.id : 'comp') + ':' + (p.name || 'Power'), dur: d.duration || 'instant', pi: inst ? inst.id : null, lvl: parseInt(p.lvl) || 1, actInt: !!(d.durationMods || {}).actionInterrupt || undefined });
        let tl = plan && plan.targets && plan.targets.list ? plan.targets.list.filter(x => !plan.split || x.util) : null;   // (Split Target: the ones its Utilities reach)
        if (tl && tl.length && !sb._isCompanion) tl.forEach(x => { let e = typeof window._gmEntryForToken === 'function' ? window._gmEntryForToken(plan.targets.mapId, x.tokenId) : null; if (e && window._gmApplyBuff) window._gmApplyBuff(e, pBuff, whoGm); });
        else if (tl && tl.length && sb._isCompanion) window.apxOnRollEvent?.({ id: 'pwb' + Date.now().toString(36), kind: 'power', companion: true, label: p.name || 'Power', text: `${whoPub} uses ${p.name || 'a power'}.`, buff: pBuff, buffTarget: { mapId: plan.targets.mapId, tokenIds: tl.map(x => x.tokenId) } });
        else if (!plan && actor && !sb._isCompanion && window._gmBuffOffer) setTimeout(() => window._gmBuffOffer(actor, p), 400);
    }
    // What the plan does on the map and to its targets: an NPC's here in the tracker, a companion's through its owner's sheet
    let planEv = window.apxPlanEvent ? window.apxPlanEvent(plan, inst) : {};
    if (areaRes) delete planEv.targets;
    let worldOut = (info) => {
        if (!plan) return;
        let ev = Object.assign({ id: 'pw' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), label: p.name || 'Power' }, info || {}, planEv, pBuff && pBuff.invisible && plan.targets ? { buff: pBuff, buffTarget: { mapId: plan.targets.mapId, tokenIds: plan.targets.list.map(x => x.tokenId) } } : {});
        if (sb._isCompanion) window.apxOnRollEvent?.(Object.assign({ kind: 'power', companion: true, text: `${whoPub} uses ${p.name || 'a power'}.` }, ev));
        else if (window._gmPowerWorldEvent) { try { window._gmPowerWorldEvent(null, ev, actor, whoGm); } catch (e) { console.warn('Power in play:', e); } }
    };
    let areaNote = areaRes ? `In the area: ${areaRes.names.length ? areaRes.names.join(', ') : 'no one'}${areaRes.safeIds.length ? ` (${areaRes.safeIds.length} kept safe)` : ''}.` : '';
    let pwId = 'pw' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    // Hands the area to the GM's tracker (a companion's goes there from its owner's sheet)
    let areaOut = (info) => {
        if (!areaRes) return;
        let ev = Object.assign({ id: pwId, label: p.name || 'Power', area: { mapId: areaRes.mapId, tokenIds: areaRes.tokenIds, safeIds: areaRes.safeIds } }, info);
        if (sb._isCompanion) window.apxOnRollEvent?.(Object.assign({ kind: 'power', companion: true, text: `${whoPub} uses ${p.name || 'a power'}. ${areaNote}` }, ev));
        else if (actor && typeof window._gmAreaResolve === 'function') { try { window._gmAreaResolve(actor, ev); } catch (e) { console.warn('Power area:', e); } }
    };
    // Charges and Recharge: using it marks it used on the creature in the tracker (asked first if none are left)
    if (actor && !sb._isCompanion && (p.usageType === 'charges' || p.usageType === 'recharge')) {
        actor.powerUsage = actor.powerUsage || {};
        let used = actor.powerUsage[p.name] || 0, max = p.usageType === 'charges' ? Math.max(1, parseInt(p.maxCharges) || 1) : 1;
        if (used >= max) {
            let ans = await APXDice.ask(p.name || 'Power', p.usageType === 'recharge' ? `${p.name || 'It'} hasn't recharged yet (Recharge ${p.rechargeOn === 6 ? '6' : (p.rechargeOn || 5) + '-6'}).` : `${whoGm} has no charges of ${p.name || 'it'} left.`, [['use', 'Use anyway', 'pri']]);
            if (ans !== 'use') return;
        }
        actor.powerUsage[p.name] = Math.min(max, used + 1);
        if (typeof window.renderInitiativeTracker === 'function') window.renderInitiativeTracker();
    }
    // Overexertion (Step 8): using it costs the creature a level of Fatigue, once the power is over
    // (a lasting one in a fight: when it ends, i.e. 10 of its turns for 1 Minute or Channeling, or its chip's x)
    // (a power with beneficial Utilities or healing can be built to give the Fatigue to its target instead: each one it reached)
    let oxWho = d && d.refunds && d.refunds.overexertion && window.apxOxWho ? window.apxOxWho(d) : 'self';
    let oxTargets = () => { let t = plan && plan.targets && plan.targets.list ? plan.targets.list.map(x => ({ mapId: plan.targets.mapId, tokenId: x.tokenId })) : []; return t; };
    if (actor && !sb._isCompanion && d && d.refunds && d.refunds.overexertion && window._gmAddFatigue) {
        let to = oxWho === 'target' ? oxTargets() : null;
        if ((d.duration || 'instant') !== 'instant' && window.gmCombatStarted && window._gmStartOverexert) window._gmStartOverexert(actor, p.name || 'Power', d.duration, { to: to && to.length ? to : null });
        else if (oxWho === 'target') {
            let list = (to || []).map(x => typeof window._gmEntryForToken === 'function' ? window._gmEntryForToken(x.mapId, x.tokenId) : null).filter(Boolean);
            if (list.length && window._gmOxFatigueTo) window._gmOxFatigueTo(list, p.name || 'a power', whoGm);
            else if (typeof window.gmLog === 'function') window.gmLog({ gmOnly: true, force: true, kind: 'info', text: `${whoGm}'s ${p.name || 'power'}: its target gains a level of Fatigue (Overexertion). Apply it by hand.` });
        }
        else window._gmAddFatigue(actor.id, 1, `Overexertion: ${p.name || 'a power'}`);
    }
    // A Loyal Companion's Instant power: its Fatigue (or its target's) through its owner's sheet
    if (sb._isCompanion && d && d.refunds && d.refunds.overexertion && (d.duration || 'instant') === 'instant' && window.apxOxFatigue) {
        let mine = mctx && mctx.tokenId, l = plan && plan.targets && plan.targets.list ? plan.targets.list : [];
        let others = l.filter(x => x.tokenId !== mine);
        setTimeout(() => window.apxOxFatigue({ name: p.name || 'Power', oxWho, oxComp: oxWho !== 'target' || l.some(x => x.tokenId === mine), oxTo: others.length ? { mapId: plan.targets.mapId, tokenIds: others.map(x => x.tokenId) } : null }), 0);
    }
    // Sacrifice (Step 8): 1d10 per Power Level to the creature using it (a Loyal Companion's: its HP on its owner's sheet)
    if (d && d.refunds && d.refunds.sacrifice) {
        let sl = Math.max(1, Math.min(5, parseInt(p.lvl) || 1));
        if (actor && !sb._isCompanion && window._gmSacrifice) setTimeout(() => window._gmSacrifice(actor, p.name || 'Power', sl), 60);
        else if (sb._isCompanion && window.setCompanionHp && window.APXDice) setTimeout(() => {
            let card = APXDice.damage({ label: `${p.name || 'Power'}: Sacrifice`, who: sb.name, formula: sl + 'd10', dmgType: 'True', perks: false, note: `Sacrifice: ${sl}d10 to ${sb.name || 'your companion'}, which nothing reduces. It can't regain Hit Points until the start of its next turn.` });
            let n = Math.max(0, (card && card.parts && card.parts[0] && card.parts[0].total) || 0);
            if (n) window.setCompanionHp(`-${n} true`);
        }, 60);
    }
    // Damage type chosen each time it's used: whoever uses it (the GM, or the player with a companion) picks
    let chosen = window.apxPowerChooseTypes ? await window.apxPowerChooseTypes(d, p.name) : null;
    if (chosen === false) return;
    if (chosen) {
        d = Object.assign({}, d, chosen);
        if (dmg && !dmg.heal) {
            let sp = window.apxDmgSplit ? window.apxDmgSplit(d) : null;
            if (sp) {
                let am = d.addAttrToDmg ? ((sb.mods || {})[sb.powerAttrChoice] || 0) : 0;
                if (am) sp[0].formula += (am > 0 ? '+' : '') + am;
                dmg = { formula: sp.map(x => x.formula).join('+'), heal: false, type: sp.map(x => x.type).join(' + '), split: sp };
            } else dmg.type = chosen.dmgType;
        }
    }
    let o = Object.assign({ label: p.name || 'Power', who: whoGm, perks: false, gambleAllowed: false, apCost: cost, flavor: p.desc || '', power: true,
        hostile: window.apxPowerPlay ? !!window.apxPowerPlay(d, p.lvl).harmful : true }, flags);   // (an Invisible creature's hostile action, if it harms)
    if (o.hostile && actor && !sb._isCompanion && window._gmNpcHostile) setTimeout(() => window._gmNpcHostile(actor), 50);
    // Power Slot powers spend a Caster Slot of their Level (or the lowest higher one left)
    if (p.usageType === 'slot' && !sb._isCompanion) {
        let lvl = parseInt(p.lvl) || 1;
        if (actor && typeof window.gmSpendCasterSlot === 'function') {
            let L = window.gmSpendCasterSlot(actor.id, lvl);
            o.useNote = L ? `Used a Level ${L} Power Slot${L > lvl ? ' (higher Level)' : ''}` : `No Level ${lvl}+ Power Slot left`;
            o.useWarn = !L;
            if (!L && window.APXDice) APXDice.notify(`${whoGm} has no Level ${lvl} or higher Power Slots left.`, { kind: 'warn', open: true });
        } else o.useNote = `Uses a Level ${lvl}+ Power Slot (track it in the initiative tracker)`;
    }
    let tell = (text, gmText) => { if (typeof window.gmLog === 'function') window.gmLog({ text, gmText: gmText || text, kind: 'info' }); };
    // Its saving throw's Core Attribute, the Conditions it inflicts, and the Escape Save a lasting one gives
    let sInfo = p.draft && window.apxPowerSaveInfo ? window.apxPowerSaveInfo(d) : null;
    let escLine = p.draft && window.apxPowerSaveLines ? window.apxPowerSaveLines(d, sb.powerSaveDc).escape : '';
    let fxInfo = sInfo && (sInfo.inflicts.length || sInfo.lasting || (sInfo.saveKind && sInfo.saveAttr)) ? { conds: sInfo.inflicts.filter(c => c !== 'wounded'), lasting: sInfo.lasting, escapeAttr: sInfo.escapeAttr,
        dur: sInfo.dur, dmgInt: sInfo.dmgInt, actInt: sInfo.actInt, saveAttr: sInfo.saveAttr, saveKind: sInfo.saveKind, dc: sb.powerSaveDc } : null;
    if (fxInfo && inst) fxInfo.pi = inst.id;
    if (fxInfo) fxInfo.lvl = parseInt(p.lvl) || 1;
    let picked = !!(plan && plan.targets && plan.targets.list && plan.targets.list.length);
    // (x.dmg: the damage it rolled, dealt to each target picked by their save, or all of it with no save)
    let offerFx = (x) => { if (picked || (areaRes && plan)) return; let f = fxInfo ? Object.assign({}, fxInfo, x || {}) : x && x.dmg ? Object.assign({ conds: [] }, x) : null;
        if (f && actor && !sb._isCompanion && typeof window._gmPowerFxOffer === 'function') { try { window._gmPowerFxOffer(actor, p.name || 'Power', f); } catch (e) { console.warn('Power effects:', e); } } };
    let aimAt = (o2) => {
        let tg = areaRes || (planEv.targets ? Object.assign({ names: plan.targets.list.map(x => x.name) }, planEv.targets) : null);
        if (tg && tg.tokenIds && tg.tokenIds.length) o2.areaHit = { mapId: tg.mapId, tokenIds: tg.tokenIds, names: tg.names || [], power: true };
        if (fxInfo || planEv.ends || planEv.drain) o2.powerFx = Object.assign({}, fxInfo || { conds: [] }, { ends: planEv.ends || undefined, drain: planEv.drain || undefined, pi: inst ? inst.id : undefined });
        // (a lone attack roll with no damage: compared with each target's AC once it's rolled)
        if (o2.areaHit && o2.kind === 'attack') { let sent = false; o2.onResult = r => { if (sent) return; sent = true;
            let ev2 = { id: 'pa' + Date.now().toString(36), kind: 'powerAtk', label: o2.label, total: r.total, nat: r.nat, crit: r.nat === 20, fumble: r.nat === 1, area: o2.areaHit, fx: o2.powerFx || null, dmg: 0 };
            if (sb._isCompanion) window.apxOnRollEvent?.(Object.assign({ companion: true }, ev2)); else if (actor && window._gmAreaAttack) window._gmAreaAttack(actor, ev2); }; }
    };
    if (escLine) o.flavor = o.flavor ? o.flavor + ' · ' + escLine + '.' : escLine + '.';
    // Summon a Creature: the creatures appear next to this creature (a companion's: via the GM's tracker)
    let sumN = ((d.utility || {}).major || {}).summonCreature || 0;
    if (sumN) {
        if (sb._isCompanion) {
            let sg = window.apxSummonGroups(d);
            if (sg.missing) APXDice.notify(`${p.name || 'This power'} summons ${sg.missing > 1 ? sg.missing + ' creatures that haven\'t' : 'a creature that hasn\'t'} been built yet: edit the power in the NPC Crafter.`, { kind: 'warn', open: true });
            if (sg.groups.length) window.apxOnRollEvent?.({ id: 'pw' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), kind: 'power', label: p.name || 'Power', companion: true,
                text: `${whoPub} uses ${p.name || 'a power'}.`, summon: { groups: sg.groups, npc: sg.groups[0].npc, count: sg.groups[0].count, tier: sg.groups[0].tier, power: p.name || 'Power', pi: inst && inst.summon ? inst.id : undefined } });
        } else if (typeof window._gmSpawnNpcSummon === 'function') window._gmSpawnNpcSummon(actor, p, inst && inst.summon ? inst.id : null);
    }
    // Martial Improvement: the power rides one of the creature's own attacks (that attack's bonus, its
    // damage plus the power's). With no weapon left to use, it's a Power Attack.
    let mw = step === 'atkSave' && d.atkMode !== 'save' && d.atkKind === 'martial' ? window.apxNpcMartialWeapon(sb, d.atkWeapon) : null;
    if (mw) {
        o.bonus = mw.bonus; o.label = `${p.name || 'Power'} (${mw.label})`;
        o.hit = { weapon: mw.label, props: [], die: '1d' + ((mw.dice.match(/d(\d+)/) || [0, 6])[1]), dmgType: mw.dmgType };
        o.critMult = mw.critMult || 2;
        if (sb.armorStrShort) o.disSources = ['Armor (STR requirement not met)'];
        if (dmg && !dmg.heal) {
            o.dice = mw.dice + '+' + dmg.formula; o.dmgType = [mw.dmgType, dmg.type].filter(Boolean).join(' + ');
            o.split = [{ formula: mw.dice, type: mw.dmgType || 'Weapon' }].concat(dmg.split || [{ formula: dmg.formula, type: dmg.type }]);
        } else { o.dice = mw.dice; o.dmgType = mw.dmgType; }
        aimAt(o);
        APXDice.attack(o);
        worldOut({ attackRoll: true });
        tell(`${whoPub} uses ${p.name || 'a power'} with ${mw.label}${isReact ? ' (Reaction)' : ''}: attack roll.`, `${whoGm} uses ${p.name || 'a power'} with ${mw.label}${isReact ? ' (Reaction)' : ''}: attack roll.`);
        areaOut({ attackRoll: true });
        if (fxInfo && fxInfo.conds.length) offerFx();
        return;
    }
    // Split Target: a target for each die (picked on the map), each rolled on its own
    let splitOn = !!(plan && plan.split && dmg && plan.split.assign && Object.keys(plan.split.assign).length);
    let splitRoll = (x) => {
        let names = {}; ((plan.targets && plan.targets.list) || []).forEach(t => { names[t.tokenId] = t.name; });
        let am = d.addAttrToDmg ? ((sb.mods || {})[sb.powerAttrChoice] || 0) : 0;
        return window.apxSplitRoll(Object.assign({ name: p.name || 'Power', who: whoGm, assign: window.apxSplitAssign(window.apxSplitDice(d), plan.targets.list), names, flat: !!d.addFlatDmgPerDie, extraFirst: am, heal: !!dmg.heal }, x || {}));
    };
    if (step === 'atkSave' && d.atkMode !== 'save') {
        o.bonus = sb.powerAttackBonus || 0;
        if (splitOn && !dmg.heal) {
            // (one attack roll against each target's AC, then each target's own dice; a natural 20 doubles them)
            Object.assign(o, { kind: 'attack', label: (p.name || 'Power') + ': Power Attack' }); aimAt(o);
            let sent = false;
            o.onResult = r => { if (sent) return; sent = true;
                let sr = splitRoll({ crit: r.nat === 20, critMult: 2 });
                let ev2 = { id: 'pa' + Date.now().toString(36), kind: 'powerAtk', label: o.label, total: r.total, nat: r.nat, crit: r.nat === 20, fumble: r.nat === 1, area: o.areaHit, fx: o.powerFx || null, dmg: 0, dmgType: dmg.type, splitDmg: sr.byTok, splitParts: sr.parts, split: planEv.split || null };
                if (sb._isCompanion) window.apxOnRollEvent?.(Object.assign({ companion: true }, ev2)); else if (actor && window._gmAreaAttack) window._gmAreaAttack(actor, ev2); };
            APXDice.check(o);
            worldOut({ attackRoll: true });
            tell(`${whoPub} uses ${p.name || 'a power'}${isReact ? ' (Reaction)' : ''}: attack roll (Split Target).`, `${whoGm} uses ${p.name || 'a power'}${isReact ? ' (Reaction)' : ''}: attack roll (Split Target).`);
            return;
        }
        o.hit = { weapon: p.name || 'Power', props: [], die: dmg ? '1d' + ((dmg.formula.match(/d(\d+)/) || [0, 6])[1]) : '1d6', dmgType: dmg && !dmg.heal ? dmg.type : '' };
        if (dmg && !dmg.heal) { o.dice = dmg.formula; o.dmgType = dmg.type; if (dmg.split) o.split = dmg.split; aimAt(o); APXDice.attack(o); }
        else { Object.assign(o, { kind: 'attack', label: (p.name || 'Power') + ': Power Attack' }); aimAt(o); APXDice.check(o); }
        worldOut({ attackRoll: true });
        tell(`${whoPub} uses ${p.name || 'a power'}${isReact ? ' (Reaction)' : ''}: attack roll.`, `${whoGm} uses ${p.name || 'a power'}${isReact ? ' (Reaction)' : ''}: attack roll.`);
        areaOut({ attackRoll: true });
        if (fxInfo && fxInfo.conds.length) offerFx();
        return;
    }
    // Not an attack: spend its AP (the tracker's creature), then show the DC and roll the effect
    let pre = null;
    if (typeof window.apxBeforeAttack === 'function' && cost > 0) { try { pre = await window.apxBeforeAttack(Object.assign({}, o)); } catch (e) { } if (pre === false) return; }
    let saveKind = step === 'saveHalves' ? 'halves' : (step === 'atkSave' && d.atkMode === 'save') ? 'negates' : null;
    let dc = sb.powerSaveDc;
    let sAttr = sInfo && sInfo.saveAttr ? sInfo.saveAttr + ' ' : '';
    let bits = [isReact ? 'Reaction' : `${cost} AP`].concat(saveKind ? [`Targets make a DC ${dc} ${sAttr}save: success ${saveKind === 'halves' ? 'halves it' : 'negates it'}`] : []).concat(escLine ? [escLine] : []).concat(pre && pre.note ? [pre.note] : []).concat(o.useNote ? [o.useNote] : []).concat(areaNote ? [areaNote] : []);
    // The tracker learns this power (and its damage type) is what hits next, not an earlier attack
    if (dmg && !dmg.heal && typeof window.apxOnNpcPowerUse === 'function') { try { window.apxOnNpcPowerUse(o, { id: pwId, label: p.name || 'Power', dmgType: dmg.type, dice: dmg.formula, save: saveKind ? { dc, kind: saveKind, attr: sInfo && sInfo.saveAttr || null } : null, aoe: !!(d.aoe && !['single', 'split'].includes(d.aoe)) }); } catch (e) { console.warn('Power hook:', e); } }
    let dcard = null, sr = null;
    if (dmg && splitOn) sr = splitRoll({ note: bits.join(' · ') });   // (Split Target: each target's dice on their own)
    else if (dmg) dcard = APXDice.damage({ label: (p.name || 'Power') + (dmg.heal ? ' healing' : ' damage'), who: whoGm, formula: dmg.formula, dmgType: dmg.heal ? '' : dmg.type, heal: dmg.heal || undefined, perks: false, note: bits.join(' · '), split: dmg.split || undefined });
    else APXDice.info({ label: p.name || 'Power', who: whoGm, text: p.desc || '', badges: bits });
    let saveTxt = saveKind ? `: targets make a DC ${dc} ${sAttr}save (success ${saveKind === 'halves' ? 'halves it' : 'negates it'})` : '';
    tell(`${whoPub} uses ${p.name || 'a power'}${isReact ? ' (Reaction)' : ''}${saveTxt}.`, `${whoGm} uses ${p.name || 'a power'}${isReact ? ' (Reaction)' : ''}${saveTxt}.`);
    let dTotal = sr ? sr.total : dcard && Array.isArray(dcard.parts) ? dcard.parts.filter(x => x.kind === 'dmg').reduce((t, x) => t + (x.total || 0), 0) : undefined;
    let dShares = dmg && dmg.split && dcard && Array.isArray(dcard.parts) ? dcard.parts.filter(x => x.kind === 'dmg').map((x, i) => ({ type: (dmg.split[i] || {}).type, dmg: x.total })) : undefined;
    let areaSave = saveKind && !(dmg && dmg.heal) ? { dc, kind: saveKind, attr: sInfo && sInfo.saveAttr || null } : null;
    areaOut({ save: areaSave, dmgTotal: dTotal, dmgType: dmg && !dmg.heal ? dmg.type : '', dice: dmg ? dmg.formula : '', heal: !!(dmg && dmg.heal), dmgParts: dShares, fx: fxInfo || undefined, ends: planEv.ends || undefined, drain: planEv.drain || undefined });
    worldOut(Object.assign({ save: areaSave, dmgTotal: dTotal, dmgType: dmg && !dmg.heal ? dmg.type : '', dice: dmg ? dmg.formula : '', heal: !!(dmg && dmg.heal), dmgParts: dShares, fx: fxInfo || undefined }, sr ? { splitDmg: sr.byTok, splitParts: sr.parts } : {}));
    if (!(areaRes && areaSave)) offerFx(!areaRes && !sr && dmg && !dmg.heal && dTotal > 0 && (!saveKind || (sInfo && sInfo.saveAttr)) ? { dmg: { id: pwId, total: dTotal, type: dmg.type || '', drain: planEv.drain || undefined } } : null);   // (an area's own saves bring its Conditions)
};
// Has this stat block's creature (in the tracker) Awakened? Outside the tracker its Awakened powers are shown, unlocked.
function npcAwakened(sb, initId) {
    let id = initId || (sb && sb._initId);
    let e = id && (window.gmInitiative || []).find(x => x.id === id);
    return e ? !!e.awakened : !id;
}
function powerCardHtml(p, compUse, sb, list, idx) {
    let key = npcPowerKey(sb);
    if (list === 'awake' && !npcAwakened(sb)) key = null;   // locked until it Awakens
    let useAttr = key ? ` onclick="window.apxNpcUsePower(decodeURIComponent('${encodeURIComponent(key).replace(/'/g, '%27')}'), '${list}', ${idx}, ${sb._initId ? `'${sb._initId}'` : 'null'})" title="Use this power: roll it${window.apxPowerIsReaction(p) ? ' (Reaction)' : ', spending ' + p.ap + ' AP'}" style="cursor:pointer"` : '';
    let usageLabel = '';
    if (p.usageType === 'slot') usageLabel = `Power Slot (Level ${p.lvl} or higher)`;
    else if (p.usageType === 'charges') usageLabel = `Charges: ${p.maxCharges}/day`;
    else if (p.usageType === 'recharge') usageLabel = `Recharge ${p.rechargeOn === 6 ? '6' : p.rechargeOn + '-6'}`;
    return `
        <div class="bg-slate-800 p-1.5 rounded border ${list === 'awake' ? 'border-amber-700/60' : 'border-slate-700'} mb-1" data-roll-label="${String(p.name||'Power').replace(/"/g,'&quot;')}" ${list === 'awake' && !npcAwakened(sb) ? 'style="opacity:.55" title="Locked until it Awakens"' : ''}>
            <div class="flex justify-between items-center mb-0.5">
                <span class="font-bold text-[10px] text-purple-300 ${key ? 'hover:underline' : ''}"${useAttr}>${p.name}</span>
                <span class="flex items-center gap-1"><span class="text-[8px] bg-slate-900 px-1.5 py-0.5 rounded border border-slate-600 text-slate-400 font-bold ${key ? 'hover:border-indigo-400 hover:text-indigo-200' : ''}"${useAttr}>Lvl ${p.lvl} | ${window.apxPowerApLabel(p)}</span>
                ${compUse ? `<button type="button" onclick="window.apxCompUsePower(${parseInt(p.ap) || 0}, '${String(p.name || 'Power').replace(/'/g, '').replace(/"/g, '')}')" title="Use it: spend ${p.ap} AP" class="text-[8px] font-bold px-1.5 py-0.5 rounded bg-blue-800 hover:bg-blue-700 text-white">Use</button>` : ''}</span>
            </div>
            ${p.fromItem ? `<div class="text-[9px] text-cyan-300 font-bold mb-0.5">From ${String(p.fromItem).replace(/&/g, '&amp;').replace(/</g, '&lt;')}${window.apxItemPowerUsage ? ' · ' + window.apxItemPowerUsage(p) : ''}</div>` : usageLabel ? `<div class="text-[9px] text-amber-400 font-bold mb-0.5">${usageLabel}</div>` : ''}
            <div class="grid grid-cols-3 gap-1 mb-0.5 text-[9px] text-slate-400">
                <div><span class="text-slate-500">A/S:</span> ${p.atk}</div>
                <div><span class="text-slate-500">R/A:</span> ${p.rng}</div>
                <div><span class="text-slate-500">D/H:</span> ${window.apxAttrDmgText ? window.apxAttrDmgText(p.dmg, (sb && sb.mods || {})[sb && sb.powerAttrChoice]) : p.dmg}</div>
            </div>
            ${(() => { let l = p.draft && window.apxPowerSaveLines ? window.apxPowerSaveLines(p.draft, sb && sb.powerSaveDc) : null; return l && l.escape && !/Escape Save/.test(p.desc || '') ? `<div class="text-[9px] text-purple-300 font-bold mb-0.5">${l.escape}</div>` : ''; })()}
            ${window.apxSwNpcHtml ? window.apxSwNpcHtml(p, sb) : ''}
            <div class="text-[9px] text-slate-500 leading-tight" style="white-space:pre-wrap;">${p.desc}</div>
        </div>
    `;
}
window.buildStatBlockHtml = buildStatBlockHtml;

// ------------------------------------------------------------------
// Rendering
// ------------------------------------------------------------------
function ncRenderAll() {
    let unlocked = ncStepsUnlocked();
    window.updateWizardTabs('ncTab', ncStep, 8, unlocked);
    ncRenderStep1(); ncRenderStep2(); ncRenderStep3(); ncRenderStep4();
    ncRenderStep5(); ncRenderStep6(); ncRenderStep7();
    if (ncTarget === 'gm') ncRenderStep8();
    ncRenderSummary();
    ncRenderPreview();
    document.getElementById('ncBtnPrev').style.display = ncStep > 1 ? 'block' : 'none';
    document.getElementById('ncBtnNext').style.display = ncStep < unlocked ? 'block' : 'none';
    // GM NPCs auto-save as you edit them (same as a companion always has),
    // but with potentially many NPCs to juggle, an explicit "done" action
    // at the last step gives a clear moment to wrap up and go back to the
    // list -- rather than an unlabeled Close being the only way out.
    // (an NPC that's already saved, or a summoned creature already built: Save is on every step, no need to page through)
    document.getElementById('ncBtnFinishGm').style.display = (ncTarget === 'gm' && (ncStep >= unlocked || window._ncEditingSaved)) ? 'block' : 'none';
    let companionFinishBtn = document.getElementById('ncBtnFinishCompanion');
    if (companionFinishBtn) {
        companionFinishBtn.style.display = ((ncTarget === 'companion' || ncTarget === 'summon') && (ncStep >= unlocked || (ncTarget === 'summon' && window._ncSummon && window._ncSummon.existing))) ? 'block' : 'none';
        companionFinishBtn.innerText = ncTarget === 'summon' ? 'Save Creature' : 'Confirm & Close';
    }
    // Step 8 (Legendary) is GM-NPC-only: a summoned creature never reaches it, so don't show it as a locked step
    let legendaryTab = document.getElementById('ncTab8');
    if (legendaryTab) legendaryTab.classList.toggle('hidden', ncTarget !== 'gm');
}

// Live, full stat block beside the crafter — re-rendered on every change
function ncRenderPreview() {
    let el = document.getElementById('ncPreviewBody');
    if (!el) return;
    let sb = window.companionStatBlock();
    let nameEl = document.getElementById('ncPreviewName');
    if (nameEl) nameEl.textContent = sb?.name || (ncTarget === 'gm' ? 'New NPC' : 'Companion');
    el.innerHTML = sb ? ncSummonApWarning(sb) + buildStatBlockHtml(sb, false) : '';
}
window.ncRenderPreview = ncRenderPreview;
// A summoned creature has a hard 3 AP a turn: an attack or power costing more can never be used
function ncSummonApWarning(sb) {
    let c = ncActiveCompanion();
    if (!c || !(c.isSummon || ncTarget === 'summon')) return '';
    let over = (sb.equippedWeapons || []).filter(w => (parseInt(w.ap) || 0) > 3).map(w => `${w.name}${w.isTwoHanded ? ' (2-Handed)' : ''}: ${w.ap} AP`)
        .concat((sb.powerCards || []).filter(p => (parseInt(p.ap) || 0) > 3 && !(window.apxPowerIsReaction && window.apxPowerIsReaction(p))).map(p => `${p.name || 'Power'}: ${p.ap} AP`));
    if (!over.length) return '';
    let esc = t => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
    return `<div data-summon-ap-warn class="bg-amber-950/60 border border-amber-600 rounded p-2 mb-2 text-[10px] text-amber-200 leading-tight"><b>⚠ More than 3 AP:</b> a summoned creature gets a hard 3 AP each turn, so it can never use ${over.length === 1 ? 'this' : 'these'}: ${over.map(esc).join(', ')}. Pick a lighter weapon (or its one-handed attack), or a cheaper power.</div>`;
}

function ncRenderSummary() {
    let c = ncActiveCompanion();
    if (ncTarget === 'gm') ncEnsureTierForSpend(window.companionTpSpent());
    let total = window.companionTotalTp();
    let spent = window.companionTpSpent();
    let remaining = total - spent;
    let tierInfo = npcTierForTP(total);
    document.getElementById('ncName').value = c.name;
    let nameLbl = document.getElementById('ncNameLabel');
    if (nameLbl) nameLbl.textContent = ncTarget === 'gm' ? 'NPC Name' : 'Companion Name';
    document.getElementById('ncName').placeholder = ncTarget === 'gm' ? 'e.g. Goblin Skirmisher' : 'e.g. Fang';
    // Companion token picture (shown on battle maps and in the Party tab)
    {
        let nameEl = document.getElementById('ncName');
        let row = document.getElementById('ncPortraitRow');
        if (!row && nameEl) {
            row = document.createElement('div');
            row.id = 'ncPortraitRow';
            row.className = 'flex items-center gap-2 mt-2';
            nameEl.parentNode.appendChild(row);
        }
        if (row && (ncTarget === 'gm' || ncTarget === 'summon')) {
            row.style.display = 'flex';
            let pic = c.tokenImg ? `<img src="${c.tokenImg}" alt="" data-nc-tokenimg style="width:40px;height:40px;border-radius:50%;object-fit:cover;border:2px solid #7c3aed">`
                : `<div style="width:40px;height:40px;border-radius:50%;background:#3b0764;border:2px solid #7c3aed;display:flex;align-items:center;justify-content:center;font-weight:900;color:#e9d5ff">${String(c.name || '?')[0].toUpperCase()}</div>`;
            row.innerHTML = `${pic}<label class="text-[10px] font-bold px-2 py-1 rounded bg-slate-700 hover:bg-slate-600 text-white cursor-pointer">Token Image<input type="file" accept="image/*" class="hidden" data-nc-tokeninput onchange="window.ncSetTokenImg(this)"></label>
                ${c.tokenImg ? `<button type="button" onclick="window.ncSetTokenImg(null)" class="text-[10px] text-red-400 hover:text-red-300 font-bold">Remove</button>` : ''}
                <span class="text-[10px] text-slate-500 leading-tight">${ncTarget === 'gm' ? 'The default token for every creature built from this stat block. A named NPC\'s own picture replaces it on their token.' : 'This creature\'s token on the battle map.'}</span>`;
        } else if (row) {
            row.style.display = 'flex';
            let pic = c.portrait ? `<img src="${c.portrait}" alt="" onclick="window.ncViewPortrait()" title="View the full image" style="width:40px;height:40px;border-radius:50%;object-fit:cover;border:2px solid #16a34a;cursor:zoom-in">`
                : `<div style="width:40px;height:40px;border-radius:50%;background:#14532d;border:2px solid #16a34a;display:flex;align-items:center;justify-content:center;font-weight:900;color:#bbf7d0">${String(c.name || '?')[0].toUpperCase()}</div>`;
            row.innerHTML = `${pic}<label class="text-[10px] font-bold px-2 py-1 rounded bg-slate-700 hover:bg-slate-600 text-white cursor-pointer">Token Image<input type="file" accept="image/*" class="hidden" onchange="window.ncSetPortrait(this)"></label>
                ${c.portraitFull ? `<button type="button" onclick="window.ncAdjustPortrait()" class="text-[10px] font-bold px-2 py-1 rounded bg-slate-700 hover:bg-slate-600 text-white">Adjust</button>` : ''}
                ${c.portrait ? `<button type="button" onclick="window.ncSetPortrait(null)" class="text-[10px] text-red-400 hover:text-red-300 font-bold">Remove</button>` : ''}
                <span class="text-[10px] text-slate-500">Shown on battle map tokens and in the Party tab.</span>`;
        }
    }
    document.getElementById('ncSumTier').innerText = tierInfo.tier;
    document.getElementById('ncSumTp').innerText = `${spent} / ${total}`;
    document.getElementById('ncSumTp').className = remaining < 0 ? 'text-lg font-black text-red-400' : 'text-lg font-black text-white';
    document.getElementById('ncSumHp').innerText = tierInfo.hp + (c.hpTierBonus * 5 * Math.max(1, tierInfo.tier));
    // XP Reward only applies to GM NPCs -- a Loyal Companion isn't
    // something that gets "defeated" for XP, and the main character sheet
    // doesn't even have this element in its copy of the modal.
    let xpWrap = document.getElementById('ncSumXpWrap');
    if (xpWrap) {
        xpWrap.classList.toggle('hidden', ncTarget !== 'gm');
        if (ncTarget === 'gm') document.getElementById('ncSumXp').innerText = window.npcXpForTier(tierInfo.tier) * (ncActiveCompanion().mythicAwakening ? 2 : 1); // matches the XP stashed on defeat in the GM Screen's initiative tracker (doubled by Mythic Awakening)
    }
    document.getElementById('npcCrafterTitle').innerText = ncTarget === 'gm' ? 'The NPC Crafter -- GM NPC' : ncTarget === 'summon' ? `The NPC Crafter -- Summoned Creature (Tier ${window._ncSummon?.tier || 1})` : 'The NPC Crafter -- Loyal Companion';
    let tpBanner = document.getElementById('ncTpBannerText');
    let tpButtons = document.getElementById('ncTpBannerButtons');
    if (ncTarget === 'gm') {
        tpBanner.innerText = 'GM Threat Points -- a free budget you set directly, not paid for with XP.';
        tpButtons.innerHTML = `
            <button onclick="window.ncBuyExtraTp(-5)" class="px-2 py-1 rounded bg-slate-700 hover:bg-slate-600 text-white text-[10px] font-bold">-5 TP</button>
            <button onclick="window.ncBuyExtraTp(-1)" class="px-2 py-1 rounded bg-slate-700 hover:bg-slate-600 text-white text-[10px] font-bold">-1 TP</button>
            <button onclick="window.ncBuyExtraTp(1)" class="px-2 py-1 rounded bg-amber-700 hover:bg-amber-600 text-white text-[10px] font-bold">+1 TP</button>
            <button onclick="window.ncBuyExtraTp(5)" class="px-2 py-1 rounded bg-amber-700 hover:bg-amber-600 text-white text-[10px] font-bold">+5 TP</button>
        `;
    } else if (ncTarget === 'summon') {
        tpBanner.innerText = `Summoned creature: ${window.companionTotalTp()} TP, set by the power's Tier (Tier ${window._ncSummon?.tier || 1}). Raise the Tier in the Power Crafter for more. Summoned creatures have a hard 3 AP (3 each turn, none banked) and can't summon creatures themselves.`;
        tpButtons.innerHTML = '';
    } else {
        tpBanner.innerText = `Buy more TP with XP -- currently ${lcTpXpCost()} XP/TP (Unspent XP: ${window.state.unspentXp || 0})`;
        tpButtons.innerHTML = `
            <button onclick="window.ncBuyExtraTp(1)" class="px-2 py-1 rounded bg-amber-700 hover:bg-amber-600 text-white text-[10px] font-bold">+1 TP</button>
            <button onclick="window.ncBuyExtraTp(5)" class="px-2 py-1 rounded bg-amber-700 hover:bg-amber-600 text-white text-[10px] font-bold">+5 TP</button>
        `;
    }
}

function ncRenderStep1() {
    let c = ncActiveCompanion();
    let rows = ATTRIBUTES.map(a => `
        <div class="flex items-center justify-between bg-slate-900 border border-slate-700 rounded px-2 py-1.5">
            <span class="text-xs font-bold text-white w-10">${a}</span>
            <span class="text-[10px] text-slate-500">5 ${c.attrBonuses[a] >= 0 ? '+' : ''}${c.attrBonuses[a]} = ${5 + c.attrBonuses[a]}${c.attrRule === 2 && c.attrBonuses[a] >= 5 ? ' <span class="text-amber-500" title="Each point above 10 costs 2 TP">(2 TP/pt)</span>' : ''}</span>
            <div class="flex items-center gap-1">
                <button onclick="window.ncAdjustAttr('${a}', -1)" class="w-6 h-6 rounded bg-slate-700 hover:bg-slate-600 text-white font-bold">-</button>
                <button onclick="window.ncAdjustAttr('${a}', 1)" class="w-6 h-6 rounded bg-amber-700 hover:bg-amber-600 text-white font-bold">+</button>
            </div>
        </div>
    `).join('');
    ncAttrRuleCheck(c);
    // Built before attributes above 10 cost 2 TP each: kept as it was until you move it over
    let oldPrices = !c.attrRule && ATTRIBUTES.some(a => (c.attrBonuses[a] || 0) > 5);
    document.getElementById('ncStep1Attrs').innerHTML = rows + (oldPrices ? `<div class="col-span-full text-[10px] text-amber-300 bg-amber-950/40 border border-amber-700/60 rounded px-2 py-1.5 leading-tight">Core Attributes above 10 now cost 2 TP per point. This creature was built before, and keeps its old prices (nothing about it changes) until you <button onclick="window.ncUseNewAttrPrices()" class="underline font-bold text-amber-200 hover:text-white">use the new prices</button>.</div>` : '');
    document.getElementById('ncStep1Extras').innerHTML = `
        <div class="flex items-center justify-between bg-slate-900 border border-slate-700 rounded px-2 py-1.5">
            <span class="text-xs font-bold text-white">Max HP (+5/Tier per purchase): x${c.hpTierBonus}</span>
            <div class="flex items-center gap-1">
                <button onclick="window.ncAdjustHpTier(-1)" class="w-6 h-6 rounded bg-slate-700 hover:bg-slate-600 text-white font-bold">-</button>
                <button onclick="window.ncAdjustHpTier(1)" class="w-6 h-6 rounded bg-amber-700 hover:bg-amber-600 text-white font-bold">+</button>
            </div>
        </div>
        ${c.isSummon ? `<div class="bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-[10px] text-slate-400">AP: a summoned creature has a hard 3 AP each turn, so it can't buy more. The one exception is the Bloodied Frenzy trait: at or below half HP it gains 2 more, up to 5.</div>` : `<div class="flex items-center justify-between bg-slate-900 border border-slate-700 rounded px-2 py-1.5">
            <span class="text-xs font-bold text-white">+1 AP (max +${NPC_AP_PER_TIER}/Tier, ${NPC_AP_TP} TP each): x${c.apBonus}</span>
            <div class="flex items-center gap-1">
                <button onclick="window.ncAdjustAp(-1)" class="w-6 h-6 rounded bg-slate-700 hover:bg-slate-600 text-white font-bold">-</button>
                <button onclick="window.ncAdjustAp(1)" class="w-6 h-6 rounded bg-amber-700 hover:bg-amber-600 text-white font-bold">+</button>
            </div>
        </div>`}
    `;
}

function ncRenderStep2() {
    let c = ncActiveCompanion();
    document.getElementById('ncStep2Sizes').innerHTML = NPC_SIZES.map(s => `
        <label class="flex items-start gap-2 bg-slate-900 border ${c.size === s.key ? 'border-purple-500' : 'border-slate-700'} rounded p-2 cursor-pointer">
            <input type="radio" name="ncSize" class="mt-1" ${c.size === s.key ? 'checked' : ''} onchange="window.ncSetSize('${s.key}')">
            <div><div class="text-xs font-bold text-slate-200">${s.label} <span class="text-yellow-500">[${s.tp} TP]</span></div><div class="text-[10px] text-slate-500 leading-tight">${s.desc}</div></div>
        </label>
    `).join('');
    let locOptions = ['Fly', 'Climb', 'Burrow', 'Swim'];
    document.getElementById('ncStep2Loc').innerHTML = `
        <label class="flex items-center gap-2 bg-slate-900 border border-slate-700 rounded p-2 cursor-pointer">
            <input type="checkbox" ${c.swarm ? 'checked' : ''} onchange="window.ncToggleSwarm(this.checked)"> <span>Swarm [+3 TP]<span class="block text-[10px] text-slate-500 font-normal leading-tight">A mass of Small or smaller creatures acting as one of its size. Instead of its size's bonuses and penalties: it shares squares with other creatures, takes half damage from single-target attacks and double from area effects, and rolls half its damage dice below half HP. Applied automatically.</span></span>
        </label>
        <div class="flex items-center justify-between bg-slate-900 border border-slate-700 rounded px-2 py-1.5">
            <span class="text-xs font-bold text-white">Speed +1 sq (1 TP each)</span>
            <div class="flex items-center gap-1">
                <button onclick="window.ncAdjustSpeed(-1)" class="w-6 h-6 rounded bg-slate-700 hover:bg-slate-600 text-white font-bold">-</button>
                <span class="w-6 text-center text-white font-bold">${c.speedBonus}</span>
                <button onclick="window.ncAdjustSpeed(1)" class="w-6 h-6 rounded bg-amber-700 hover:bg-amber-600 text-white font-bold">+</button>
            </div>
        </div>
        <label class="flex items-center gap-2 bg-slate-900 border border-slate-700 rounded p-2 cursor-pointer">
            <input type="checkbox" ${c.hover ? 'checked' : ''} onchange="window.ncToggleHover(this.checked)"> Hover [4 TP] -- immune to difficult terrain, pressure plates, liquid surfaces
        </label>
        <div class="text-[10px] font-black text-slate-400 uppercase mt-2">Alternative Locomotion (2 TP each, doubling +2 TP)</div>
        ${locOptions.map(type => {
            let existing = c.altLocomotion.find(l => l.type === type);
            return `<div class="flex items-center justify-between bg-slate-900 border border-slate-700 rounded px-2 py-1.5">
                <span class="text-xs font-bold text-white">${type}${existing && existing.doubled ? ' (x2 speed)' : ''}</span>
                <div class="flex items-center gap-1">
                    ${existing ? `<button onclick="window.ncRemoveLocomotion('${type}')" class="text-[10px] text-red-400 hover:text-red-300 font-bold mr-1">Remove</button>` : ''}
                    <button onclick="window.ncAddLocomotion('${type}')" ${existing && existing.doubled ? 'disabled' : ''} class="w-6 h-6 rounded ${existing && existing.doubled ? 'bg-slate-800 text-slate-600' : 'bg-amber-700 hover:bg-amber-600 text-white'} font-bold">+</button>
                </div>
            </div>`;
        }).join('')}
    `;
}

function ncRenderStep3() {
    let c = ncActiveCompanion();
    let simple = NPC_SENSES.filter(s => !['keensenses', 'blinddeaf'].includes(s.key));
    let rows = simple.map(s => `
        <label class="flex items-start gap-2 bg-slate-900 border border-slate-700 rounded p-2 cursor-pointer">
            <input type="checkbox" class="mt-1" ${c.senses[s.key] ? 'checked' : ''} onchange="window.ncToggleSense('${s.key}', this.checked)">
            <div><div class="text-xs font-bold text-slate-200">${s.label} <span class="${s.tp<0?'text-emerald-400':'text-yellow-500'}">[${s.tp} TP]</span></div><div class="text-[10px] text-slate-500 leading-tight">${s.desc}</div></div>
        </label>
    `).join('');
    let senseOptions = ['Sight', 'Hearing', 'Smell'];
    let keenRow = `<div class="bg-slate-900 border border-slate-700 rounded p-2">
        <div class="text-xs font-bold text-slate-200 mb-1">Keen Senses (choose sense, 1 TP each) <span class="text-yellow-500">[1 TP]</span></div>
        <div class="flex gap-2">${senseOptions.map(o => `<label class="flex items-center gap-1 text-[10px] text-slate-300"><input type="checkbox" ${c.senses.keensenses.includes(o)?'checked':''} onchange="window.ncToggleSenseOption('keensenses','${o}',this.checked)">${o}</label>`).join('')}</div>
    </div>`;
    let blindRow = `<div class="bg-slate-900 border border-slate-700 rounded p-2">
        <div class="text-xs font-bold text-slate-200 mb-1">Blind/Deaf (choose sense) <span class="text-emerald-400">[-2 TP]</span></div>
        <div class="flex gap-2">${senseOptions.map(o => `<label class="flex items-center gap-1 text-[10px] text-slate-300"><input type="checkbox" ${c.senses.blinddeaf.includes(o)?'checked':''} onchange="window.ncToggleSenseOption('blinddeaf','${o}',this.checked)">${o}</label>`).join('')}</div>
    </div>`;
    document.getElementById('ncStep3').querySelector('.ncSensesList').innerHTML = rows + keenRow + blindRow;
}

function ncRenderStep4() {
    let c = ncActiveCompanion();
    let statRow = (label, field, tpPer) => `
        <div class="flex items-center justify-between bg-slate-900 border border-slate-700 rounded px-2 py-1.5">
            <span class="text-xs font-bold text-white">${label} <span class="text-yellow-500">[${tpPer} TP each]</span>: +${c[field] * (field === 'acBonus' ? 1 : 2)}</span>
            <div class="flex items-center gap-1">
                <button onclick="window.ncAdjustDef('${field}', -1, ${tpPer})" class="w-6 h-6 rounded bg-slate-700 hover:bg-slate-600 text-white font-bold">-</button>
                <span class="w-6 text-center text-white font-bold">${c[field]}</span>
                <button onclick="window.ncAdjustDef('${field}', 1, ${tpPer})" class="w-6 h-6 rounded bg-amber-700 hover:bg-amber-600 text-white font-bold">+</button>
            </div>
        </div>`;
    let listBox = (field, label, tp, hint, chipCls) => `
        <div class="bg-slate-900 border border-slate-700 rounded p-2">
            <div class="flex items-center justify-between mb-1 gap-2">
                <div><span class="text-xs font-bold text-white">${label}</span> <span class="${tp < 0 ? 'text-emerald-400' : 'text-yellow-500'} text-[10px] font-bold">[${tp} TP each]</span>
                    ${hint ? `<div class="text-[10px] text-slate-500 leading-tight">${hint}</div>` : ''}</div>
                <button onclick="window.ncAddTextImmunity('${field}', ${tp}, '${label}')" class="text-[10px] text-amber-400 hover:text-amber-300 font-bold shrink-0">+ Add</button>
            </div>
            <div class="flex flex-wrap gap-1">${(c[field] || []).map((v, i) => `<span class="text-[9px] rounded px-1.5 py-0.5 border ${chipCls}">${String(v).replace(/</g,'&lt;')} <button onclick="window.ncRemoveTextImmunity('${field}', ${i}, ${tp})" class="text-red-400 font-bold ml-1">&times;</button></span>`).join('') || '<span class="text-[9px] text-slate-600">None</span>'}</div>
        </div>`;
    let heading = t => `<div class="text-[10px] font-black text-slate-400 uppercase mt-3 mb-1">${t}</div>`;
    document.getElementById('ncStep4').querySelector('.ncDefList').innerHTML =
        heading('Armor') +
        `<div class="bg-slate-900 border border-slate-700 rounded p-2">
            <div class="flex items-center justify-between mb-1">
                <span class="text-xs font-bold text-white">Equipped Armor <span class="text-yellow-500 text-[10px]">[1 TP per AC, +1 TP per 2 DR/ER${c.equippedArmor.name ? ` = ${window.npcArmorTp(c.equippedArmor).tp} TP` : ''}]</span></span>
                <button onclick="window.openArmorForge(ncTarget === 'summon' ? 'gm' : ncTarget)" class="text-[10px] text-orange-400 hover:text-orange-300 font-bold">${c.equippedArmor.name ? 'Edit' : '+ Forge Armor'}</button>
            </div>
            ${c.equippedArmor.name ? `<div class="text-[10px] text-slate-300">${c.equippedArmor.name} (AC +${c.equippedArmor.ac}, DR +${c.equippedArmor.dr}, ER +${c.equippedArmor.er})</div>` : '<div class="text-[10px] text-slate-600">None equipped — use natural defenses below, or forge armor.</div>'}
        </div>` +
        [['shield', 'Shield', '+2 AC, +2 DR, +2 ER. Takes 1 hand while held; stow it from the stat block to free the hand for two-handed attacks.', NPC_SHIELD],
         ['helmet', 'Helmet', '+1 AC, +1 DR, +1 ER.', NPC_HELMET]].map(([key, label, desc, def]) => {
            let own = !!(c[key] && c[key].owned), tp = window.npcArmorTp(def).tp;
            let lock = key === 'helmet' && !own && c.exoSuit && c.exoSuit.frame;   // (no helmet in an Exo-Suit)
            return `<label class="flex items-start gap-2 bg-slate-900 border ${own ? 'border-orange-600' : 'border-slate-700'} rounded p-2 mt-1 ${lock ? 'opacity-50' : 'cursor-pointer'}">
                <input type="checkbox" class="mt-0.5" ${own ? 'checked' : ''} ${lock ? 'disabled' : ''} onchange="window.ncToggleGear('${key}', this.checked)">
                <div><div class="text-xs font-bold text-white">${label} <span class="text-yellow-500 text-[10px]">[${tp} TP]</span></div><div class="text-[10px] text-slate-500 leading-tight">${desc}${lock ? ' Not in an Exo-Suit.' : ''}</div></div></label>`;
        }).join('') +
        ncExoStepHtml(c, heading) +
        heading('Natural Defenses (no cap)') +
        statRow('+1 AC', 'acBonus', 1) +
        statRow('+2 DR', 'drBonus', 1) +
        statRow('+2 ER', 'erBonus', 1) +
        heading('Resistances') +
        listBox('damageResistances', 'Damage Resistance (+5)', 2, 'Resists one specific damage type by 5, on top of DR/ER.', 'bg-slate-800 border-slate-600 text-slate-300') +
        heading('Immunities') +
        listBox('energyImmunities', 'Damage Immunity', 4, 'Completely immune to one damage type.', 'bg-emerald-900/30 border-emerald-800 text-emerald-300') +
        listBox('conditionImmunities', 'Condition Immunity', 2, 'Immune to one specific condition.', 'bg-emerald-900/30 border-emerald-800 text-emerald-300') +
        listBox('conditionalDmgImmunities', 'Conditional Damage Immunity', 3, 'Immune to damage UNLESS a condition is met (silver, magic, a shield generator…).', 'bg-emerald-900/30 border-emerald-800 text-emerald-300') +
        heading('Vulnerabilities') +
        listBox('energyVulnerabilities', 'Energy Vulnerability', -3, 'Takes +5 damage from one Energy damage type (gives back 3 TP).', 'bg-red-900/30 border-red-800 text-red-300');
}

function ncRenderInnateWeapon(w, i, tier) {
    let tab = ncIwTabs[w.id] || 'damage';
    let dieInfo = parseDieStep(NPC_DIE_STEPS[w.dieStepIndex || 0]);
    let perDie = NPC_ADDITIONAL_DIE_COST[dieInfo.type];
    let totalDice = ncIwTotalDice(w);
    // incMaxed: the + is at its limit -- a real disabled button (nothing fires, nothing behind it gets the click)
    let stepper = (label, cur, dec, inc, incMaxed, maxTip) => `
        <div class="flex items-center justify-between bg-slate-800/60 border border-slate-700 rounded px-2 py-1.5">
            <span class="text-[11px] font-bold text-slate-200">${label}</span>
            <div class="flex items-center gap-1">
                <button type="button" onclick="event.stopPropagation();${dec}" class="w-6 h-6 rounded bg-slate-700 hover:bg-slate-600 text-white font-bold">-</button>
                <span class="w-7 text-center text-white font-bold text-xs">${cur}</span>
                <button type="button" ${incMaxed ? `disabled title="${maxTip || 'Maximum reached'}"` : ''} onclick="event.stopPropagation();${inc}" class="w-6 h-6 rounded ${incMaxed ? 'bg-slate-800 text-slate-600 cursor-not-allowed' : 'bg-amber-700 hover:bg-amber-600 text-white'} font-bold">+</button>
            </div>
        </div>`;
    let tabBtn = (key, label) => `<button onclick="window.ncIwTab(${i},'${key}')" class="px-2 py-1 rounded text-[10px] font-bold ${tab === key ? 'bg-purple-700 text-white' : 'bg-slate-800 text-slate-400 hover:text-slate-200'}">${label}</button>`;
    let dmgStr = `${totalDice}${dieInfo.type}`;
    let body = '';
    if (tab === 'damage') {
        body = `
            ${stepper(`Die Step <span class="text-yellow-500 text-[10px]">[1 TP each, max ${tier} steps at Tier ${tier}]</span> — ${NPC_DIE_STEPS[w.dieStepIndex || 0]}`, w.dieStepIndex || 0, `window.ncIwAdjustDie(${i},-1)`, `window.ncIwAdjustDie(${i},1)`, (w.dieStepIndex || 0) >= Math.min(NPC_DIE_STEPS.length - 1, tier), `Die step is capped at ${tier} steps for a Tier ${tier} creature`)}
            ${stepper(`Extra ${dieInfo.type} dice <span class="text-yellow-500 text-[10px]">[${perDie} TP each, max ${2 * tier} dice total]</span>`, w.extraDice || 0, `window.ncIwAdjustDice(${i},-1)`, `window.ncIwAdjustDice(${i},1)`, ncIwTotalDice(w) >= 2 * tier, `Max dice reached (2 x Tier = ${2 * tier})`)}
            <div class="bg-slate-800/60 border border-slate-700 rounded px-2 py-1.5">
                <div class="text-[11px] font-bold text-slate-200 mb-1">Damage Bonus <span class="text-yellow-500 text-[10px]">[2 TP]</span></div>
                <div class="flex flex-wrap items-center gap-3 text-[10px] text-slate-300">
                    ${[['', 'None'], ['STR', '+STR'], ['AGI', '+AGI'], ['energy', 'Add Energy Type']].map(([v, l]) => `<label class="flex items-center gap-1"><input type="radio" name="ncIwBonus_${w.id}" ${(w.dmgBonus || '') === v ? 'checked' : ''} onchange="window.ncIwSetBonus(${i}, '${v}')">${l}</label>`).join('')}
                    ${w.dmgBonus === 'energy' ? `<select onchange="window.ncIwSet(${i},'energyType',this.value)" style="width:auto;" class="bg-slate-800 border-slate-600 text-[10px]">${(window.NPC_ENERGY_TYPES || NPC_ENERGY_TYPES).map(e => `<option ${w.energyType === e ? 'selected' : ''}>${e}</option>`).join('')}</select><span class="text-slate-500">(damage split evenly)</span>` : ''}
                </div>
            </div>`;
    } else if (tab === 'range') {
        body = `${stepper(`Range +1 sq <span class="text-yellow-500 text-[10px]">[2 TP each]</span> — reach ${1 + (w.rangeBonus || 0)} sq`, w.rangeBonus || 0, `window.ncIwAdjustRange(${i},-1)`, `window.ncIwAdjustRange(${i},1)`)}`;
    } else {
        body = `<div class="grid grid-cols-1 sm:grid-cols-2 gap-1">${NPC_WEAPON_PROPERTIES.map(p => `
            <label class="flex items-center gap-2 bg-slate-800/60 border border-slate-700 rounded px-2 py-1.5 cursor-pointer">
                <input type="checkbox" ${(w.properties || []).includes(p.key) ? 'checked' : ''} onchange="window.ncIwToggleProp(${i}, '${p.key}', this.checked)">
                <span class="text-[11px] text-slate-200">${p.label} <span class="text-yellow-500">[${p.tp} TP]</span></span>
            </label>`).join('')}</div>`;
    }
    let esc = v => String(v || '').replace(/&/g,'&amp;').replace(/"/g,'&quot;');
    return `
        <div class="bg-slate-900 border border-slate-700 rounded p-2">
            <div class="flex items-center gap-2 mb-2 flex-wrap">
                <input type="text" value="${esc(w.name)}" onchange="window.ncIwSet(${i},'name',this.value || 'Innate Weapon')" style="flex:1 1 140px;width:auto;min-width:0;" class="bg-slate-800 border-slate-600 text-xs font-bold text-purple-300" placeholder="Claws, Bite, Horns…">
                <select onchange="window.ncIwSet(${i},'dmgType',this.value)" style="width:auto;" class="bg-slate-800 border-slate-600 text-[10px]">
                    ${NPC_PHYS_DMG_TYPES.map(t => `<option ${w.dmgType === t ? 'selected' : ''}>${t}</option>`).join('')}
                </select>
                <span class="text-[10px] font-bold text-slate-300">${dmgStr}</span>
                <span class="text-[10px] font-bold text-yellow-500">${ncInnateWeaponTp(w)} TP</span>
                <button onclick="window.ncRemoveInnateWeapon(${i})" class="text-[10px] text-red-400 hover:text-red-300 font-bold">Remove</button>
            </div>
            <div class="flex gap-1 mb-2">${tabBtn('damage', 'Damage')}${tabBtn('range', 'Range')}${tabBtn('props', 'Properties' + ((w.properties || []).length ? ` (${w.properties.length})` : ''))}</div>
            <div class="space-y-1.5">${body}</div>
        </div>`;
}

function ncRenderStep5() {
    let c = ncActiveCompanion();
    let tier = npcTierForTP(window.companionTotalTp()).tier;
    let stepper = (label, cur, onDec, onInc) => `
        <div class="flex items-center justify-between bg-slate-900 border border-slate-700 rounded px-2 py-1.5">
            <span class="text-xs font-bold text-white">${label}</span>
            <div class="flex items-center gap-1">
                <button onclick="${onDec}" class="w-6 h-6 rounded bg-slate-700 hover:bg-slate-600 text-white font-bold">-</button>
                <span class="w-6 text-center text-white font-bold">${cur}</span>
                <button onclick="${onInc}" class="w-6 h-6 rounded bg-amber-700 hover:bg-amber-600 text-white font-bold">+</button>
            </div>
        </div>`;
    let heading = t => `<div class="text-[10px] font-black text-slate-400 uppercase mt-3 mb-1">${t}</div>`;
    document.getElementById('ncStep5').querySelector('.ncWeaponList').innerHTML = `
        ${heading('Training')}
        ${stepper(`Training Bonus <span class="text-yellow-500 text-[10px]">[2 TP per +1, starts at +2]</span>`, '+' + c.trainingBonus, `window.ncAdjustTrainingBonus(-1)`, `window.ncAdjustTrainingBonus(1)`)}
        <div class="bg-slate-900 border border-slate-700 rounded p-2">
            <div class="text-xs font-bold text-white mb-1">Saving Throw Training <span class="text-yellow-500 text-[10px]">[${NPC_SAVE_TP} TP each]</span></div>
            <div class="flex flex-wrap gap-1">${ATTRIBUTES.map(a => { let on = (c.saveTraining || []).includes(a);
                return `<button type="button" onclick="window.ncToggleSaveTraining('${a}')" class="text-[10px] font-bold px-2 py-0.5 rounded border ${on ? 'bg-emerald-800 border-emerald-500 text-white' : 'bg-slate-800 border-slate-600 text-slate-300 hover:border-amber-600'}">${a}${on ? ' ✓' : ''}</button>`; }).join('')}</div>
            <div class="text-[9px] text-slate-500 mt-1">Grants the Training Bonus (+${c.trainingBonus}) to one saving throw.</div>
        </div>
        <div class="bg-slate-900 border border-slate-700 rounded p-2">
            <div class="flex items-center justify-between mb-1">
                <span class="text-xs font-bold text-white">Other Skill/Weapon Training <span class="text-yellow-500 text-[10px]">[1 TP each]</span></span>
                <button onclick="window.ncAddOtherTraining()" class="text-[10px] text-amber-400 hover:text-amber-300 font-bold">+ Add</button>
            </div>
            <div class="flex flex-wrap gap-1">${c.otherTrainings.map((v, i) => `<span class="text-[9px] bg-slate-800 border border-slate-600 rounded px-1.5 py-0.5 text-slate-300">${v} <button onclick="window.ncRemoveOtherTraining(${i})" class="text-red-400 font-bold ml-1">&times;</button></span>`).join('') || '<span class="text-[9px] text-slate-600">None</span>'}</div>
        </div>
        <div class="flex items-center justify-between mt-3 mb-1">
            <div class="text-[10px] font-black text-slate-400 uppercase">Innate Weapons <span class="normal-case font-bold text-emerald-400">— always trained (+${c.trainingBonus}), no TP for training</span></div>
            <button onclick="window.ncAddInnateWeapon()" class="px-2 py-1 rounded bg-purple-700 hover:bg-purple-600 text-white text-[10px] font-bold">+ Add Innate Weapon</button>
        </div>
        <div class="space-y-2">${(c.innateWeapons || []).map((w, i) => ncRenderInnateWeapon(w, i, tier)).join('') || '<div class="text-[10px] text-slate-600 bg-slate-900 border border-slate-700 rounded p-2">No innate weapons. Add claws, fangs, horns, a tail…</div>'}</div>
        ${heading(`Manufactured Weapons <span class="normal-case">(cost TP like the matching innate weapon${ncTarget === 'gm' ? '' : ', plus the Currency/Crafting Materials to make them'})</span>`)}
        <div class="bg-slate-900 border border-slate-700 rounded p-2">
            <div class="flex items-center justify-between mb-1">
                <span class="text-xs font-bold text-white">Equipped Weapons</span>
                <button onclick="window.openWeaponForge(null, ncTarget === 'summon' ? 'gm' : ncTarget)" class="text-[10px] text-orange-400 hover:text-orange-300 font-bold">+ Forge Weapon</button>
            </div>
            ${c.weapons.length ? c.weapons.map((w, i) => `
                <div class="flex items-center justify-between text-[10px] text-slate-300 py-0.5">
                    <span title="${window.npcWeaponTp(w).parts.map(p => p.label + ': ' + p.tp + ' TP').join('\n')}">${w.name} (${w.dmg}, ${w.ap} AP) <b class="text-yellow-500">${window.npcWeaponTp(w).tp} TP</b></span>
                    <div class="flex gap-1">
                        <button onclick="window.openWeaponForge(${i}, ncTarget === 'summon' ? 'gm' : ncTarget)" class="text-orange-400 hover:text-orange-300 font-bold">Edit</button>
                        <button onclick="window.ncRemoveCompanionWeapon(${i})" class="text-red-400 hover:text-red-300 font-bold">Remove</button>
                    </div>
                </div>`).join('') : '<div class="text-[10px] text-slate-600">None equipped. Add the matching Weapon Type training above so it gets the Training Bonus.</div>'}
        </div>
        ${ncTarget === 'gm' && window.apxNpcLootHtml && ncActiveGmNpcId ? `
        ${heading('Generic Drops <span class="normal-case">(dropped by every creature built from this stat block when defeated; not part of its stat block, no TP. A named NPC\'s own loot goes on it, in its NPC window.)</span>')}
        <div class="bg-slate-900 border border-fuchsia-800/50 rounded p-2" data-npc-loot="${ncActiveGmNpcId}">${window.apxNpcLootHtml(ncActiveGmNpcId)}</div>` : ''}
    `;
}

function ncRenderStep6() {
    let c = ncActiveCompanion();
    let mv = (i, d, ok) => `<button onclick="window.ncMovePower(${i}, ${d})" ${ok ? '' : 'disabled'} title="Move ${d < 0 ? 'up' : 'down'}" class="w-5 h-5 rounded text-[10px] font-bold ${ok ? 'bg-slate-700 hover:bg-slate-600 text-white' : 'bg-slate-800 text-slate-600'}">${d < 0 ? '▲' : '▼'}</button>`;
    let powerRows = c.powers.map((p, i) => `
        <div class="bg-slate-900 border border-slate-700 rounded p-2">
            <div class="flex items-center justify-between">
                <span class="text-xs font-bold text-purple-300">${p.name} <span class="text-slate-500 font-normal">(Lvl ${p.lvl}, ${window.apxPowerApLabel(p)}, ${p.tp} TP)</span>${p.isLairAction ? ' <span class="text-[9px] text-amber-400 font-bold">Lair Action</span>' : ''}${p.isAwakened ? ' <span class="text-[9px] text-amber-300 font-bold">Awakened</span>' : ''}</span>
                <div class="flex gap-2 items-center">
                    ${mv(i, -1, i > 0)}${mv(i, 1, i < c.powers.length - 1)}
                    ${p.draft ? `<button onclick="window.openPowerEditor(${i}, ncTarget)" class="text-[10px] text-purple-400 hover:text-purple-300 font-bold">Edit</button>` : ''}
                    ${p.draft && ((p.draft.utility || {}).major || {}).summonCreature > 0 ? `<button onclick="window.ncEditPowerSummon(${i})" class="text-[10px] text-emerald-400 hover:text-emerald-300 font-bold" title="Change the creature this power summons">Edit Summoned Creature</button>` : ''}
                    <button onclick="window.ncRemoveCompanionPower(${i})" class="text-[10px] text-red-400 hover:text-red-300 font-bold">Remove</button>
                </div>
            </div>
            <div class="text-[9px] text-slate-500 mt-1">${p.desc || ''}</div>
            ${window.apxRecraftBadge ? window.apxRecraftBadge(p, `window.openPowerEditor(${i}, ncTarget)`) : ''}
        </div>
    `).join('');
    let slotRows = [1,2,3,4,5].map(lvl => `
        <div class="flex items-center justify-between bg-slate-900 border border-slate-700 rounded px-2 py-1.5">
            <span class="text-xs font-bold text-white">Slot Level ${lvl} (${NPC_CASTER_SLOT_TP[lvl]} TP each): ${c.casterSlots[lvl]}</span>
            <div class="flex items-center gap-1">
                <button onclick="window.ncAdjustCasterSlot(${lvl}, -1)" class="w-6 h-6 rounded bg-slate-700 hover:bg-slate-600 text-white font-bold">-</button>
                <button onclick="window.ncAdjustCasterSlot(${lvl}, 1)" class="w-6 h-6 rounded bg-amber-700 hover:bg-amber-600 text-white font-bold">+</button>
            </div>
        </div>
    `).join('');
    let sbNow = window.companionStatBlock();
    let attrPicker = ncTarget === 'gm' ? `
        <div class="flex items-center gap-2 flex-wrap bg-slate-900 border border-purple-800/50 rounded px-2 py-1.5 mb-2">
            <span class="text-xs font-bold text-white">Power Casting Attribute</span>
            <select onchange="window.ncSetPowerAttr(this.value)" class="bg-slate-800 border-slate-600 text-xs">
                <option value="" ${!c.powerAttr ? 'selected' : ''}>Auto (best of INT / CHA)</option>
                ${ATTRIBUTES.map(a => `<option value="${a}" ${c.powerAttr === a ? 'selected' : ''}>${a} (${(sbNow?.mods?.[a] ?? 0) >= 0 ? '+' : ''}${sbNow?.mods?.[a] ?? 0})</option>`).join('')}
            </select>
            <span class="text-[10px] text-slate-400">Power Attack <b class="text-white">${sbNow ? (sbNow.powerAttackBonus >= 0 ? '+' : '') + sbNow.powerAttackBonus : '—'}</b> · Save DC <b class="text-white">${sbNow ? sbNow.powerSaveDc : '—'}</b></span>
        </div>` : '';
    document.getElementById('ncStep6').querySelector('.ncPowerList').innerHTML = `
        <p class="text-[10px] text-slate-400 mb-2">Build powers with the Power Crafter. Each power's Level sets its TP cost (Lvl 1: 2 · Lvl 2: 4 · Lvl 3: 8 · Lvl 4: 12 · Lvl 5: 20 TP). Powers default to once per day/combat unless you buy Caster Slots below.</p>
        ${attrPicker}
        <div class="flex flex-wrap gap-2 mb-2">
            <button onclick="window.openPowerCrafter(false, ncTarget)" class="px-3 py-1.5 rounded bg-purple-700 hover:bg-purple-600 text-white text-[10px] font-bold">Craft New Power</button>
            <button onclick="window.ncOpenPowerPicker()" class="px-3 py-1.5 rounded bg-slate-700 hover:bg-slate-600 text-white text-[10px] font-bold">+ Quick Add from Your Powers</button>
        </div>
        ${powerRows || '<div class="text-[10px] text-slate-600">No powers granted yet.</div>'}
        <div class="text-[10px] font-black text-slate-400 uppercase mt-3 mb-1">Caster Slots (uses per Full Rest)</div>
        ${slotRows}
    `;
}

function ncRenderStep7() {
    let c = ncActiveCompanion();
    document.getElementById('ncStep7').querySelector('.ncTraitList').innerHTML = NPC_TRAITS.map(t => {
        let checked = c.traits.includes(t.key);
        let chooseOption = (t.chooseEnergy && checked) ? `
            <div class="mt-1.5 pl-1 border-l-2 border-slate-700 flex items-center gap-2">
                <span class="text-[10px] text-slate-400">Energy type</span>
                <select onclick="event.stopPropagation()" onchange="window.ncSetTraitChoice('${t.key}', this.value)" class="bg-slate-800 border-slate-600 text-[10px]">
                    ${NPC_ENERGY_TYPES.map(e => `<option value="${e}" ${((c.traitChoice || {})[t.key] || 'Fire') === e ? 'selected' : ''}>${e}</option>`).join('')}
                </select>
            </div>` : '';
        let energyOption = (t.hasEnergyTypeOption && checked) ? `
            <div class="mt-1.5 pl-1 border-l-2 border-slate-700">
                <label class="flex items-center gap-1 text-[10px] text-slate-400 mb-1">
                    <input type="checkbox" ${(c.traitEnergyTypes || {})[t.key] ? 'checked' : ''} onchange="window.ncToggleTraitEnergyType('${t.key}', this.checked)">
                    Restrict to one Energy type (+1 TP)
                </label>
                ${(c.traitEnergyTypes || {})[t.key] ? `
                    <select onchange="window.ncSetTraitEnergyType('${t.key}', this.value)" class="bg-slate-800 border-slate-600 text-[10px]">
                        ${NPC_ENERGY_TYPES.map(e => `<option value="${e}" ${(c.traitEnergyTypes || {})[t.key] === e ? 'selected' : ''}>${e}</option>`).join('')}
                    </select>
                ` : ''}
            </div>
        ` : '';
        return `
        <label class="flex items-start gap-2 bg-slate-900 border border-slate-700 rounded p-2 cursor-pointer">
            <input type="checkbox" class="mt-1" ${checked?'checked':''} onchange="window.ncToggleTrait('${t.key}', this.checked)">
            <div class="flex-1"><div class="text-xs font-bold text-slate-200">${t.label} <span class="${t.tp<0?'text-emerald-400':'text-yellow-500'}">[${t.tp} TP]</span></div><div class="text-[10px] text-slate-500 leading-tight">${t.desc}</div>${energyOption}${chooseOption}</div>
        </label>
    `; }).join('');
}
window.ncToggleTraitEnergyType = function(traitKey, checked) {
    let c = ncActiveCompanion();
    if (checked) {
        ncSpend(1, () => { c.traitEnergyTypes[traitKey] = NPC_ENERGY_TYPES[0]; });
    } else {
        ncSpend(-1, () => { delete c.traitEnergyTypes[traitKey]; });
    }
};
window.ncSetTraitChoice = function(traitKey, value) {
    let c = ncActiveCompanion(); if (!c) return;
    (c.traitChoice = c.traitChoice || {})[traitKey] = value;
    ncRenderAll();
};
window.ncSetTraitEnergyType = function(traitKey, value) {
    ncActiveCompanion().traitEnergyTypes[traitKey] = value;
    ncRenderAll();
};

// ---- Step 8: Legendary Features (GM NPCs only) ----
window.ncAdjustLegendaryResistance = function(delta) {
    let c = ncActiveCompanion();
    if (delta < 0 && c.legendaryResistances <= 0) return;
    ncSpend(delta * 4, () => { c.legendaryResistances += delta; });
};
window.ncAdjustLegendaryAp = function(delta) {
    let c = ncActiveCompanion();
    if (delta < 0 && c.legendaryApPool <= 0) return;
    let cost = delta > 0 ? 5 : -5;
    ncSpend(cost, () => {
        c.legendaryApPool = Math.max(0, c.legendaryApPool + delta * 3);
        if (c.legendaryApPool === 0) c.lairActions = false; // prereq no longer met
    });
};
window.ncToggleLairActions = function(checked) {
    let c = ncActiveCompanion();
    if (checked && c.legendaryApPool <= 0) {
        window.showConfirm("Lair Actions require at least one rank of Legendary Actions (Legendary AP) first.", null, true);
        ncRenderStep8();
        return;
    }
    ncSpend(checked ? 10 : -10, () => { c.lairActions = checked; });
};
window.ncToggleMythicAwakening = function(checked) {
    let c = ncActiveCompanion();
    ncSpend(checked ? 20 : -20, () => { c.mythicAwakening = checked; });
};
window.ncSetLairActionsText = function(val) {
    ncActiveCompanion().lairActionsText = val;
    ncRenderPreview();
};
window.ncSetMythicAwakeningText = function(val) {
    ncActiveCompanion().mythicAwakeningText = val;
    ncRenderPreview();
};

function ncRenderStep8() {
    let c = ncActiveCompanion();
    document.getElementById('ncLegendaryBody').innerHTML = `
        <div class="bg-slate-900 border border-slate-700 rounded p-2">
            <div class="flex justify-between items-center">
                <div>
                    <div class="text-xs font-bold text-slate-200">Legendary Resistance <span class="text-yellow-500">[4 TP/rank]</span></div>
                    <div class="text-[10px] text-slate-500 leading-tight">Automatically succeeds on a failed save, a limited number of times per day equal to its ranks.</div>
                </div>
                <div class="flex items-center gap-2 shrink-0 ml-2">
                    <button onclick="window.ncAdjustLegendaryResistance(-1)" class="w-6 h-6 rounded bg-slate-700 hover:bg-slate-600 text-white font-bold">-</button>
                    <span class="w-6 text-center font-black text-white">${c.legendaryResistances}</span>
                    <button onclick="window.ncAdjustLegendaryResistance(1)" class="w-6 h-6 rounded bg-slate-700 hover:bg-slate-600 text-white font-bold">+</button>
                </div>
            </div>
        </div>
        <div class="bg-slate-900 border border-slate-700 rounded p-2">
            <div class="flex justify-between items-center">
                <div>
                    <div class="text-xs font-bold text-slate-200">Legendary Actions (Legendary AP) <span class="text-yellow-500">[5 TP per +3 AP]</span></div>
                    <div class="text-[10px] text-slate-500 leading-tight">A pool of bonus AP this NPC can spend to act during other creatures' turns.</div>
                </div>
                <div class="flex items-center gap-2 shrink-0 ml-2">
                    <button onclick="window.ncAdjustLegendaryAp(-1)" class="w-6 h-6 rounded bg-slate-700 hover:bg-slate-600 text-white font-bold">-</button>
                    <span class="w-6 text-center font-black text-white">${c.legendaryApPool}</span>
                    <button onclick="window.ncAdjustLegendaryAp(1)" class="w-6 h-6 rounded bg-slate-700 hover:bg-slate-600 text-white font-bold">+</button>
                </div>
            </div>
        </div>
        <div class="bg-slate-900 border border-slate-700 rounded p-2">
            <label class="flex items-start gap-2 cursor-pointer ${c.legendaryApPool <= 0 ? 'opacity-50' : ''}">
                <input type="checkbox" class="mt-1" ${c.lairActions ? 'checked' : ''} onchange="window.ncToggleLairActions(this.checked)">
                <div>
                    <div class="text-xs font-bold text-slate-200">Lair Actions <span class="text-yellow-500">[10 TP]</span></div>
                    <div class="text-[10px] text-slate-500 leading-tight">Requires at least one rank of Legendary Actions (Legendary AP).</div>
                </div>
            </label>
            <div class="text-[10px] text-slate-400 bg-slate-800/60 border border-slate-700 rounded p-1.5 mt-2 leading-snug">
                <span class="font-bold text-slate-300">Quick reference:</span> On initiative count 20 (losing ties), the lair itself can take one effect from a
                list you define -- a hazard, terrain shift, or environmental attack. The same effect usually can't be used
                two rounds in a row. This is a general summary to work from, not a verbatim rule -- check your book for
                exact wording.
            </div>
            <div class="mt-2">
                <label class="block text-[9px] text-slate-500 uppercase tracking-wider mb-1">Describe what the lair does</label>
                <textarea id="ncLairActionsText" onchange="window.ncSetLairActionsText(this.value)" rows="3" placeholder="e.g. Cracks spread across the floor, dealing 2d6 damage to all creatures standing over them..." class="w-full bg-slate-800 border-slate-600 text-xs text-slate-200">${c.lairActionsText || ''}</textarea>
            </div>
            <button onclick="window.openLairActionPowerCrafter()" class="mt-2 px-3 py-1.5 rounded bg-purple-700 hover:bg-purple-600 text-white text-[10px] font-bold">
                Build a Power for This Lair Action
            </button>
            <div class="text-[9px] text-slate-500 mt-1">Gives the effect real mechanics (AP cost, damage, range, etc.) alongside your description above -- it'll show up under Powers on the stat block.</div>
            <div class="mt-2 pt-2 border-t border-slate-700">
                <label class="block text-[9px] text-slate-500 uppercase tracking-wider mb-1">Shared Trait (broadcast to every enemy in the fight)</label>
                ${c.lairSharedTraitKey ? `
                    <div class="flex items-center justify-between bg-slate-800 border border-amber-700/50 rounded px-2 py-1">
                        <span class="text-[10px] text-amber-300 font-bold">${(NPC_TRAITS.find(t => t.key === c.lairSharedTraitKey) || {}).label || c.lairSharedTraitKey}</span>
                        <button onclick="window.ncClearLairSharedTrait()" class="text-[9px] text-red-400 hover:text-red-300 font-bold">Clear</button>
                    </div>
                ` : `
                    <button onclick="window.openLairSharedTraitPicker()" class="px-3 py-1.5 rounded bg-slate-700 hover:bg-slate-600 text-white text-[10px] font-bold">Select Shared Trait...</button>
                `}
                <div class="text-[9px] text-slate-500 mt-1">Once this NPC joins the Initiative Tracker, this trait's name is added as a note on every enemy already in the fight -- and on any enemy added afterward, too.</div>
            </div>
        </div>
        <div class="bg-slate-900 border border-slate-700 rounded p-2">
            <label class="flex items-start gap-2 cursor-pointer">
                <input type="checkbox" class="mt-1" ${c.mythicAwakening ? 'checked' : ''} onchange="window.ncToggleMythicAwakening(this.checked)">
                <div>
                    <div class="text-xs font-bold text-slate-200">Mythic Awakening <span class="text-yellow-500">[20 TP]</span></div>
                    <div class="text-[10px] text-slate-500 leading-tight">A second, more dangerous phase once brought to 0 HP.</div>
                </div>
            </label>
            <div class="text-[10px] text-slate-400 bg-slate-800/60 border border-slate-700 rounded p-1.5 mt-2 leading-snug">
                The first time it's reduced to 0 HP it doesn't die: its HP is fully restored, all negative conditions end, it regains its full AP, and initiative skips to its turn.
                It may change its look, gain new attacks (Awakened Powers below), or lose vulnerabilities. Its XP reward doubles, since the party fights it twice.
                In the tracker this happens on its own, or tick <b>Awakened</b> on its row.
            </div>
            ${c.mythicAwakening ? `<div class="mt-2">
                <div class="text-[9px] text-slate-500 uppercase tracking-wider mb-1">Awakened Powers <span class="normal-case">(locked until it Awakens; TP like any power)</span></div>
                ${c.powers.map((p, i) => p.isAwakened ? `<div class="flex items-center justify-between bg-slate-800 border border-amber-800/50 rounded px-2 py-1 mb-1">
                    <span class="text-[10px] font-bold text-amber-200">${p.name} <span class="text-slate-500 font-normal">(Lvl ${p.lvl}, ${p.tp} TP)</span></span>
                    <span class="flex gap-2">${p.draft ? `<button onclick="window.openPowerEditor(${i}, ncTarget)" class="text-[10px] text-purple-400 hover:text-purple-300 font-bold">Edit</button>` : ''}<button onclick="window.ncRemoveCompanionPower(${i})" class="text-[10px] text-red-400 hover:text-red-300 font-bold">Remove</button></span></div>` : '').join('')}
                <button onclick="window.openAwakenedPowerCrafter()" class="mt-1 px-3 py-1.5 rounded bg-amber-700 hover:bg-amber-600 text-white text-[10px] font-bold">+ Build an Awakened Power</button>
            </div>` : ''}
            <div class="mt-2">
                <label class="block text-[9px] text-slate-500 uppercase tracking-wider mb-1">Describe the awakened form</label>
                <textarea id="ncMythicAwakeningText" onchange="window.ncSetMythicAwakeningText(this.value)" rows="3" placeholder="e.g. At 0 HP, the dragon's wounds cauterize into molten scars. It gains 50 temp HP and its breath weapon recharges immediately..." class="w-full bg-slate-800 border-slate-600 text-xs text-slate-200">${c.mythicAwakeningText || ''}</textarea>
            </div>
        </div>
    `;
}


// Summon a Creature (Power Crafter): build the creature in this crafter at the power's Tier.
// opts = { npc (existing, to edit), tier, done(npc) }
window.openSummonCrafter = function(opts) {
    opts = opts || {};
    let tier = Math.max(1, parseInt(opts.tier) || 1);
    let npc = opts.npc ? JSON.parse(JSON.stringify(opts.npc)) : getBlankCompanion();
    if (!opts.npc && !npc.name) npc.name = 'Summoned Creature';
    // Its budget is everything its Tier allows: up to 1 TP short of the next Tier (Tier 1: 29 TP, Tier 2: 49 TP…)
    let tiers = typeof NPC_TIER_TP !== 'undefined' ? NPC_TIER_TP : [];
    let next = tiers.find(t => t.tier === tier + 1);
    npc.gmTpBudget = (next ? next.tp : 100 + (tier - 4) * 20) - 1;
    npc.isSummon = true;   // a hard 3 AP, and it can't summon creatures of its own
    let modal = document.getElementById('npcCrafterModal');
    let outer = { target: ncTarget, gmId: ncActiveGmNpcId, step: ncStep, open: !!(modal && modal.classList.contains('active')) && ncTarget !== 'summon' };
    window._ncSummon = { npc, tier, done: opts.done, outer, existing: !!opts.npc };
    ncTarget = 'summon';
    ncActiveGmNpcId = null;
    ncStep = 1;
    for (let i = 1; i <= 8; i++) { let el = document.getElementById(`ncStep${i}`); if (el) el.classList.toggle('active', i === 1); }
    ncRenderAll();
    window.openModal('npcCrafterModal');
};

// An NPC weapon's Aim toggle (GM Tools stat blocks): remembered for this session, per creature and weapon
window._npcAim = window._npcAim || {};
window.npcToggleAim = function(key, on) {
    if (on) window._npcAim[key] = true; else delete window._npcAim[key];
    document.querySelectorAll('[data-npc-aim] input').forEach(i => { let sp = i.nextElementSibling; if (sp) sp.className = 'text-[9px] font-bold ' + (i.checked ? 'text-amber-400' : 'text-slate-500'); });
};

// A stat block's attack roll (an innate attack, or a weapon it wields), the same wherever it's rolled from:
// the stat block's own buttons and a Loyal Companion's rows in its owner's Attacks table. It names the
// creature (so its AP is spent and the GM's tracker applies the hit to the right attacker) and what a
// hit with it can do (Crushing, Stunning, Flurry, its ammo…).
window.apxSbAtkObj = function(sb, w, innate) {
    let flags = sb._isCompanion ? { omen: true, companion: true, compOwner: sb._compOwner || null } : { npcId: sb._npcId || undefined, initId: sb._initId || undefined };
    let die = (String(w.dmgText || w.dmg || '').match(/\d*d(\d+)/) || [0, 6])[1];
    let hit = { weapon: w.name, props: w.props || [], range: w.range || null, die: die ? '1d' + die : '1d6',
        strMod: (sb.mods || {}).STR || 0, intMod: (sb.mods || {}).INT || 0, elec: w.elemental === 'Electric', dmgType: w.typeText || w.dmgType || '', tier: sb.tier || 0, ammo: w.ammo || null };
    let dis = sb.armorStrShort ? ['Armor (STR requirement not met)'] : undefined;
    let o = innate
        ? { type: 'attack', label: w.name, bonus: w.attackBonus, dice: w.dmgText, dmgType: w.typeText, npcId: sb._npcId || null, initId: sb._initId || null, apCost: 3, disSources: dis, flurry: (w.propNames || []).some(p => /flurry/i.test(p)) || undefined, hit }
        : { type: 'attack', label: w.name, bonus: w.atk, dice: String(w.dmg), critMult: w.critMult || 2, disSources: dis, npcId: sb._npcId || null, initId: sb._initId || null, apCost: parseInt(w.ap) || 3, flurry: w.flurry || undefined, ranged: w.category === 'ranged' || undefined, dmgType: w.dmgType || undefined, hit };
    return Object.assign({ who: sb.name, perks: false, gambleAllowed: false }, flags, o);
};
