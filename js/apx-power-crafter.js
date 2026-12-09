// ============================================================
// APX Character Sheet — Power Crafter Wizard
// 9 steps: Chapter 7's Power Crafter Perk (8 steps), plus a final
// Flavor Text step to turn the mechanical build into prose. Live XP
// total and computed Power Level shown throughout. Two entry points:
const DMG_TYPES = ["Bludgeoning","Piercing","Slashing","Fire","Cold","Electric","Acid","Poison","Sonic","Radiation","Force","Psychic"];
// the normal Power Crafter (costs XP from the unspent pool, capped at
// the character's currently unlocked max Power Level), and a free-
// power mode auto-offered the first time a new Int/Cha Powers rank is
// purchased (per Ch.7: "the first time you take a new Rank of this
// perk, you can make a Power you are capable of using for free").
// ============================================================

let pcDraft = null;
let pcStep = 1;
let pcFreeMode = false;
let pcEditIndex = null; // reserved for future "edit an existing crafted power" support
let pcTarget = 'player'; // 'player', 'companion', 'gm', or 'item' -- whose powers list this session edits
// 'item': a power carried by a custom item (GM Loot Maker). The caller hands over the list in
// window._pcItemPowers and gets told about changes through window._pcItemOnChange(). No TP or XP is spent.
// ('summon' = the creature a Summon a Creature power calls: paid in TP from its Tier's budget, like a companion)
// ('lib' = a power kept in the GM's Library: edited in place, nothing is spent. The caller hands over the
//  list in window._pcLibPowers and is told about changes through window._pcLibOnChange().)
function pcTargetOf(target) { return (target === 'companion' || target === 'gm' || target === 'item' || target === 'summon' || target === 'lib') ? target : 'player'; }
const PC_LAST_STEP = 9;

function getTargetPowers() {
    if (pcTarget === 'item') return (window._pcItemPowers = window._pcItemPowers || []);
    if (pcTarget === 'lib') return (window._pcLibPowers = window._pcLibPowers || []);
    if (pcTarget === 'gm' || pcTarget === 'summon') return ncActiveCompanion().powers;
    return pcTarget !== 'player' ? window.state.companion.powers : window.state.powers;
}

// Companion powers are charged in Threat Points (Ch.15 Step 6's flat
// per-Level table), not XP -- the Power Crafter still builds the power
// using the normal XP-based math to determine its Level, but the actual
// cost charged against the companion's budget comes from that Level.
// Returns false (and applies nothing) if the delta can't be afforded.
function pcApplyCompanionTpDelta(newLevel, oldTp, usageType, maxCharges) {
    let newTp = window.npcPowerTotalTp(newLevel, usageType, maxCharges);
    if (pcTarget === 'item' || pcTarget === 'lib') return newTp;   // item and Library powers: nothing is spent
    let delta = newTp - (oldTp || 0);
    if (delta > 0) {
        if (pcTarget === 'gm') {
            window.ncEnsureTierForSpend(window.companionTpSpent() + delta);
        } else {
            let remaining = window.companionRemainingTp();
            if (delta > remaining) {
                window.showConfirm(`Not enough Threat Points. This costs ${delta} TP, you have ${remaining} remaining.`, null, true);
                return null;
            }
        }
    }
    return newTp;
}

// ── NPC / companion powers are paid in TP, set by the power's Level ──────
// So instead of XP, every option shows what it would change in TP *right now*.
function pcIsNpc() { return pcTarget !== 'player'; }
function pcTpFor(draft) {
    let lvl = window.pcCalcXP(draft).level;
    return window.npcPowerTotalTp ? window.npcPowerTotalTp(lvl, draft.usageType, draft.maxCharges) : 0;
}
// xp: the option's XP cost (players). mutate(d): applies the option to a copy of the draft (NPCs).
// selected: this option is the one currently chosen (radio) / currently on (checkbox).
function pcCost(xp, mutate, selected, suffix) {
    if (!pcIsNpc()) return `${xp} XP${suffix || ''}`;
    if (selected) return 'selected';
    if (!mutate) return '';
    let d = JSON.parse(JSON.stringify(pcDraft)); mutate(d);
    let delta = pcTpFor(d) - pcTpFor(pcDraft);
    return delta > 0 ? `+${delta} TP` : delta < 0 ? `${delta} TP` : '+0 TP';
}
// For checkboxes that are ON: what they're currently costing (TP saved if turned off, shown as a cost)
function pcCostOn(xp, unmutate, suffix) {
    if (!pcIsNpc()) return `${xp} XP${suffix || ''}`;
    let d = JSON.parse(JSON.stringify(pcDraft)); unmutate(d);
    let delta = pcTpFor(pcDraft) - pcTpFor(d);
    return delta > 0 ? `${delta} TP` : delta < 0 ? `${delta} TP` : '0 TP';
}

// The draft as it's saved (without crafter-only notes)
function pcSavedDraft() { let d = JSON.parse(JSON.stringify(pcDraft)); delete d._aoeFrom; delete d._lastAp; return d; }

function getBlankPowerDraft() {
    return {
        step1: 'atkSave', step2: 'touch', aoe: 'single', splitTargets: 1,
        dmg: { d4: 0, d6: 0, d8: 0, d10: 0, d12: 0 },
        isHealing: false, dmgType: 'Fire',
        addSecondType: false, secondDmgType: 'Cold', addFlatDmgPerDie: false, addAttrToDmg: false,
        utility: { minor: {}, moderate: {}, major: {}, master: {}, mythic: {} },
        duration: 'instant', durationMods: { dmgInterrupt: false, actionInterrupt: false },
        apMod: 'ap4',
        refunds: { minorRestriction: 0, concentration: false, overexertion: false, sacrifice: false, costly: 0 },
        durRev: 2,   // (Step 6's current prices; see apxDurationCost)
        sumRev: 2,   // (Summon a Creature's current rules; see apxSummonNewRules)
        flavorText: "",
        usageType: 'unlimited', maxCharges: 1, rechargeOn: 5 // GM/companion powers only
    };
}

// ── Mythic Utility ──────────────────────────────────────────────
// The chosen Mythic Utility (a power can only have one, and nothing else in Step 5)
function pcMythic(draft) {
    let k = Object.keys((draft.utility && draft.utility.mythic) || {}).find(x => draft.utility.mythic[x] > 0);
    return k ? (POWER_UTILITY.mythic || []).find(u => u.key === k) || null : null;
}
function pcStepSkipped(n, draft) { let m = pcMythic(draft || pcDraft); return !!(m && (m.skip || []).includes(n)); }

// The highest Level of Power you can use and craft: the higher of Full Rest / Short Rest Powers
function pcMaxUnlockedLevel() {
    return window.apxPowerMaxLevel ? window.apxPowerMaxLevel() : Math.max(window.state.perks['pwr_int'] || 0, window.state.perks['pwr_cha'] || 0);
}
// A new player power starts on the attribute shown in the Powers header and the power user type you have
function pcDefaultAttr() { let a = window.state && window.state.powerAttr; return ATTRIBUTES.includes(a) ? a : 'INT'; }
function pcDefaultPool() {
    let st = window.state || {}, perks = st.perks || {};
    if (st.powerPoolDefault === 'short' && perks.pwr_cha > 0) return 'short';
    if (st.powerPoolDefault === 'full' && perks.pwr_int > 0) return 'full';
    return perks.pwr_int > 0 ? 'full' : perks.pwr_cha > 0 ? 'short' : 'full';
}
// Core Attribute (and, with both perks, Full or Short Rest) for a player's power, under its name
function pcRenderPlayerAttr() {
    let row = document.getElementById('pcPlayerAttrRow'); if (!row) return;
    let show = pcTarget === 'player' || pcTarget === 'item';
    row.classList.toggle('hidden', !show);
    if (!show) return;
    if (!ATTRIBUTES.includes(pcDraft.coreAttr)) pcDraft.coreAttr = pcDefaultAttr();
    if (pcTarget === 'player' && pcDraft.pool !== 'full' && pcDraft.pool !== 'short') pcDraft.pool = pcDefaultPool();
    let perks = (window.state && window.state.perks) || {};
    let mods = (typeof calc !== 'undefined' && calc && calc.mods) || {};
    let both = perks.pwr_int > 0 && perks.pwr_cha > 0;
    let lbl = 'block text-[10px] text-slate-400 uppercase tracking-wider mb-1';
    row.innerHTML = `<div><label class="${lbl}" title="This power's Attack Bonus and Save DC use this attribute's modifier">Core Attribute</label>
            <select onchange="window.pcSetCoreAttr(this.value)" class="bg-slate-900 border-purple-900/50 text-purple-200 font-bold text-xs w-full">${ATTRIBUTES.map(a => `<option value="${a}" ${pcDraft.coreAttr === a ? 'selected' : ''}>${a}${pcTarget === 'player' && mods[a] !== undefined ? ` (${mods[a] >= 0 ? '+' : ''}${mods[a]})` : ''}</option>`).join('')}</select></div>`
        + (pcTarget === 'player' ? `<div><label class="${lbl}" title="Which of your power user perks this power runs on">Power type</label>
            ${both ? `<select onchange="window.pcSetPool(this.value)" class="bg-slate-900 border-purple-900/50 text-purple-200 font-bold text-xs w-full">
                <option value="full" ${pcDraft.pool === 'full' ? 'selected' : ''}>Full Rest Power (Power Slots)</option>
                <option value="short" ${pcDraft.pool === 'short' ? 'selected' : ''}>Short Rest Power (uses per Short Rest)</option></select>`
            : `<div class="text-xs font-bold text-purple-200 py-1">${pcDraft.pool === 'short' ? 'Short Rest Power' : 'Full Rest Power'}</div>`}</div>` : '');
}
window.pcSetCoreAttr = function(a) { if (ATTRIBUTES.includes(a)) pcDraft.coreAttr = a; pcRenderSummary(); };
window.pcSetPool = function(v) { pcDraft.pool = v === 'short' ? 'short' : 'full'; };

// ------------------------------------------------------------------
// XP calculation, matching the book's step-by-step math exactly.
// ------------------------------------------------------------------
window.pcCalcXP = function(draft) {
    let step1Def = POWER_STEP1.find(s => s.key === draft.step1);
    let aoeDef = window.apxPowerAoe(draft);   // { mult, cost (the AoE shape's XP), ... }

    let step1Cost = step1Def.cost;
    let step2Cost = window.apxPowerRange(draft).cost;   // Touch 0, 1 XP per 5 squares, Line of Sight 15 (older ranges keep their cost)
    let step3Cost = aoeDef.cost;   // Line 0.5 XP per square, Cone 3 XP per square of length, Burst 10 XP per square of radius

    // Step 4: Damage or Healing. Only the die-table cost and Step 5 Utility
    // get multiplied by Area of Effect (Ch.7: "[AoE] applies a multiplier
    // to the cost of Damage Dice and Utility effects").
    let totalDiceCount = POWER_DIE_STEPS.reduce((s, step) => s + (draft.dmg[step] || 0), 0);
    let perDieCost = POWER_DIE_STEPS.reduce((s, step) => s + POWER_DIE_COSTS[step] * (draft.dmg[step] || 0), 0);
    if (draft.step1 === 'guaranteed') perDieCost *= 2;
    let dieCostMultiplied = perDieCost * aoeDef.mult;
    let secondTypeCost = (draft.addSecondType && totalDiceCount > 0) ? 5 : 0;
    // Choose the damage type (both, with a second type) each time it's used: +10 XP
    if (draft.dmgTypeOnUse && totalDiceCount > 0 && !draft.isHealing) secondTypeCost += 10;
    let flatDmgCost = draft.addFlatDmgPerDie ? totalDiceCount : 0;
    let attrToDmgCost = draft.addAttrToDmg ? 10 : 0;
    let step4Cost = dieCostMultiplied + secondTypeCost + flatDmgCost + attrToDmgCost;

    // Step 5: Utility (AoE-multiplied; HP Capacity Pool discounts each
    // tier's per-selection price by 10, floored at 0, before that multiply).
    // Mythic Tier utilities are excluded from both: always a flat 130 XP.
    let step5Cost = 0;
    let step5Count = 0;
    ['minor', 'moderate', 'major', 'master', 'mythic'].forEach(tier => {
        let basePrice = { minor: 5, moderate: 15, major: 30, master: 50, mythic: 130 }[tier];
        // Mythic Utilities are a flat 130 XP: no HP Capacity Pool discount and no AoE multiplier
        if (draft.step1 === 'hpPool' && tier !== 'mythic') basePrice = Math.max(0, basePrice - 10);
        let mult = tier === 'mythic' ? 1 : aoeDef.mult;
        if (pcMythic(draft) && tier !== 'mythic') return;   // Mythic: no other utilities
        Object.keys(draft.utility[tier] || {}).forEach(key => {
            let count = draft.utility[tier][key] || 0;
            step5Cost += count * basePrice * mult;
            step5Count += count;
        });
    });
    // Summon a Creature: +20 XP per Tier above 1 (+15 on a power built before Playtest 7), for each creature summoned
    let sumCount = (draft.utility.major || {}).summonCreature || 0, sumXp = window.apxSummonTierXp ? window.apxSummonTierXp(draft) : 15;
    if (sumCount && !pcMythic(draft)) (window.apxSummonSlots ? window.apxSummonSlots(draft) : []).forEach(x => { step5Cost += sumXp * Math.max(0, (parseInt(x.tier) || 1) - 1); });   // (each copy: its own Tier)
    // Summon a Weapon: +10 XP for each Weapon Property on each summoned weapon
    if (!pcMythic(draft) && window.apxSwXp) step5Cost += window.apxSwXp(draft);

    let mythic = pcMythic(draft);
    let durationDef = POWER_DURATION.find(d => d.key === draft.duration);
    let durCost = window.apxDurationCost ? window.apxDurationCost(draft) : durationDef.cost;   // (an older build keeps its price)
    let step6Cost = durCost;
    if (draft.durationMods.dmgInterrupt) step6Cost -= 5;
    if (draft.durationMods.actionInterrupt) step6Cost -= 10;

    let apKey = window.apxPowerApKey ? window.apxPowerApKey(draft) : draft.apMod;
    let apN = /^ap(\d+)$/.exec(String(apKey || ''));
    let apDef = apN ? null : (POWER_AP_MODS.find(a => a.key === apKey) || POWER_AP_MODS[0]);
    let ap = apN ? parseInt(apN[1]) : apDef.ap;
    let step7Cost = apN ? (window.apxPowerApCost ? window.apxPowerApCost(ap) : (ap < 4 ? (4 - ap) * 10 : -(ap - 4) * 5)) : apDef.cost;

    let step8Cost = 0;
    step8Cost -= 5 * (draft.refunds.minorRestriction || 0);
    if (draft.refunds.concentration && !(window.apxSummonNeedsConc && window.apxSummonNeedsConc(draft))) step8Cost -= 10;   // (a summon's Concentration is part of it)
    if (draft.refunds.overexertion) step8Cost -= 15;
    if (draft.refunds.sacrifice) step8Cost -= 20;
    if (draft.refunds.costly) step8Cost += draft.refunds.costly;

    // Mythic Utility: no XP refunded from Steps 6-8; Duration and AP Modification costs doubled;
    // a step the utility replaces costs nothing.
    if (mythic) {
        step6Cost = (mythic.skip || []).includes(6) ? 0 : Math.max(0, durCost) * 2;
        if ((mythic.skip || []).includes(7)) { step7Cost = 0; ap = POWER_AP_MODS.find(a => a.key === 'ap4')?.ap ?? 4; }
        else step7Cost = Math.max(0, step7Cost) * 2;
        step8Cost = 0;
    }

    let total = Math.max(5, step1Cost + step2Cost + step3Cost + step4Cost + step5Cost + step6Cost + step7Cost + step8Cost);   // every power costs at least 5 XP
    let levelDef = POWER_LEVEL_TABLE.find(l => total >= l.min && total <= l.max) || POWER_LEVEL_TABLE[POWER_LEVEL_TABLE.length - 1];

    return {
        step1Cost, step2Cost, step3Cost, step4Cost, step5Cost, step6Cost, step7Cost, step8Cost, total,
        level: levelDef.level, totalDiceCount, ap, step5Count, mythic: mythic ? mythic.key : null
    };
};

// ------------------------------------------------------------------
// Open / navigate
// ------------------------------------------------------------------
// Shows why a power built under older Power Crafting rules should be rebuilt.
function pcRenderRecraftBanner() {
    let free = document.getElementById('pcFreeBanner');
    if (!free) return;
    let el = document.getElementById('pcRecraftBanner');
    if (!el) {
        el = document.createElement('div');
        el.id = 'pcRecraftBanner';
        el.className = 'apx-recraft-banner';
        el.style.cssText = 'border:1px solid var(--c-amber,#d97706);background:color-mix(in srgb, var(--c-amber,#d97706) 14%, transparent);color:var(--c-text,#fff);border-radius:.5rem;padding:.5rem .7rem;font-size:11px;margin-bottom:.5rem;line-height:1.4';
        free.parentNode.insertBefore(el, free);
    }
    let reasons = pcRecraftReasons;
    if (!reasons.length) { el.style.display = 'none'; return; }
    el.style.display = '';
    el.innerHTML = `<div style="font-weight:800;margin-bottom:.2rem">Rules changed: Recraft this power (Free)</div>
        <ul style="margin:0 0 .25rem 1rem;list-style:disc">${reasons.map(r => `<li>${r}</li>`).join('')}</ul>
        <div style="opacity:.8">Rebuild it under the new rules. If it ends up cheaper, the difference is refunded. Re-saving at the same cost is free.</div>`;
}
let pcRecraftReasons = [];

function pcOpenCommon() {
    pcRenderRecraftBanner();
    pcStep = 1;
    for (let i = 1; i <= PC_LAST_STEP; i++) {
        document.getElementById(`pcStep${i}`).classList.toggle('active', i === 1);
    }
    document.getElementById('pcBtnPrev').style.display = 'none';
    document.getElementById('pcBtnNext').style.display = 'block';
    pcRenderFreeBanner();
    pcRenderUsageSection();
    pcRenderAll();
    window.updateWizardTabs('pcTab', 1, PC_LAST_STEP);
    window.openModal('powerCrafterModal');
}

// Charges/Recharge/Unlimited is a GM-NPC-only concept -- players track
// their own power usage informally during play, so this section only
// shows for companion/GM targets.
function pcRenderUsageSection() {
    let section = document.getElementById('pcUsageTypeSection');
    if (!section) return; // the main character sheet's copy of this modal doesn't have this section -- Charges/Recharge is a GM/companion-only concept
    if (pcTarget === 'player') {
        section.classList.add('hidden');
        return;
    }
    section.classList.remove('hidden');
    if (!pcDraft.usageType) pcDraft.usageType = 'unlimited';

    let level = window.pcCalcXP(pcDraft).level;
    document.querySelector(`input[name="pcUsageType"][value="${pcDraft.usageType}"]`).checked = true;

    document.getElementById('pcChargesFields').classList.toggle('hidden', pcDraft.usageType !== 'charges');
    document.getElementById('pcRechargeFields').classList.toggle('hidden', pcDraft.usageType !== 'recharge');
    document.getElementById('pcMaxCharges').value = pcDraft.maxCharges || 2;
    if (pcDraft.usageType === 'recharge') pcDraft.rechargeOn = 5; // always 5-6 per the book -- not a GM choice

    let extraTp = window.npcPowerUsageExtraTp ? window.npcPowerUsageExtraTp(level, pcDraft.usageType, pcDraft.maxCharges) : 0;
    document.getElementById('pcUsageTpNote').innerText = extraTp > 0 ? `+${extraTp} TP for this usage type (on top of the base Level ${level} cost).` : '';
}

window.pcSetUsageType = function(val) {
    pcDraft.usageType = val;
    pcRenderUsageSection();
    pcRenderSummary();
};
window.pcSetMaxCharges = function(val) {
    pcDraft.maxCharges = Math.max(1, parseInt(val) || 1);
    pcRenderUsageSection();
    pcRenderSummary();
};

let pcIsLairAction = false; // set by the "Build a Power for This Lair Action" button; tags the finished power so it displays under Lair Actions instead of the general Powers list
// Mythic Awakening: a power the creature has only once it Awakens (locked until then)
let pcIsAwakened = false;
window.openAwakenedPowerCrafter = function() {
    window.openPowerCrafter(false, ncTarget);   // resets pcIsAwakened…
    pcIsAwakened = true;                        // …so this comes after
};
window.openLairActionPowerCrafter = function() {
    window.openPowerCrafter(false, ncTarget); // resets pcIsLairAction to false as part of its own normal setup...
    pcIsLairAction = true; // ...so this has to happen after, not before
};

window.openPowerCrafter = function(freeMode, target) {
    pcTarget = pcTargetOf(target);
    pcIsLairAction = false; // only ever true when explicitly set by openLairActionPowerCrafter, right after this call
    pcIsAwakened = false;   // (likewise openAwakenedPowerCrafter)
    if (pcTarget === 'player' && pcMaxUnlockedLevel() < 1) {
        window.showConfirm("You need at least Rank 1 of Full Rest Powers or Short Rest Powers before you can craft a Power.", null, true);
        return;
    }
    pcEditIndex = null;
    pcRecraftReasons = [];
    // Free mode (banked free-power credits) is a player-only concept tied
    // to Int/Cha Powers rank-ups -- companions never have one.
    pcFreeMode = pcTarget === 'player' && !!freeMode && (window.state.freePowersOwed || 0) > 0;
    pcDraft = getBlankPowerDraft();
    if (pcTarget === 'player' || pcTarget === 'item') { pcDraft.coreAttr = pcDefaultAttr(); if (pcTarget === 'player') pcDraft.pool = pcDefaultPool(); }
    pcChaFreeCredit = null; pcChaFreeCreditDeclined = false; // freshly derived by pcRenderFreeBanner() once the modal opens
    document.getElementById('pcName').value = '';
    pcOpenCommon();
};

// A power the GM made for this world (Add Power): the Power Crafter opens on the GM's design,
// as a new power of your own (you pay its XP, and choose its Core Attribute and power type).
window.openPowerCrafterFromGm = function(gp) {
    if (!gp || !gp.draft) return;
    window.openPowerCrafter(false);
    if (!document.getElementById('powerCrafterModal')?.classList.contains('active')) return;   // (no power ranks yet)
    let d = JSON.parse(JSON.stringify(gp.draft));
    if (window.apxPowerAoe && window.apxPowerAoe(d).legacy) { let A = window.apxPowerAoe(d); d.aoe = 'aoe'; d.aoeShape = 'burst'; d.aoeSize = A.size; }
    if (window.apxPowerApKey) { let k = window.apxPowerApKey(d); if (k !== d.apMod) d.apMod = k; delete d.apReaction; }
    if (!ATTRIBUTES.includes(d.coreAttr)) d.coreAttr = pcDefaultAttr();
    d.pool = pcDefaultPool();
    d.durRev = 2;   // (a new power of yours: today's Step 6 prices)
    d.sumRev = 2;   // (and today's Summon a Creature rules)
    pcDraft = d;
    document.getElementById('pcName').value = gp.name || '';
    pcRenderUsageSection();
    pcRenderAll();
};

// "Return to Forge" for an existing crafted Power -- reloads its exact
// original build so edits start from precisely what's already there.
window.openPowerEditor = function(idx, target) {
    pcTarget = pcTargetOf(target);
    let power = getTargetPowers()[idx];
    if (!power || !power.draft) {
        window.showConfirm("This power wasn't built with the Power Crafter (it was added manually, or predates this feature), so it can't be reopened here. You can still edit its fields directly in the table.", null, true);
        return;
    }
    if (pcTarget === 'player' && pcMaxUnlockedLevel() < 1) {
        window.showConfirm("You need at least Rank 1 of Full Rest Powers or Short Rest Powers before you can use the Power Crafter.", null, true);
        return;
    }
    pcEditIndex = idx;
    pcRecraftReasons = window.apxPowerRecraftReasons ? window.apxPowerRecraftReasons(power) : [];
    pcFreeMode = false; // only relevant to the "Save as New" path; "Save Changes" follows the power's own wasFree flag
    pcIsLairAction = !!power.isLairAction; // preserve whichever section this power already belongs to
    pcIsAwakened = !!power.isAwakened;
    pcDraft = JSON.parse(JSON.stringify(power.draft));   // (an older build keeps its Step 6 price until its duration is changed)
    // an area from before Step 3's rework (Small to Massive AoE): start from a Burst of the same radius
    if (window.apxPowerAoe && window.apxPowerAoe(pcDraft).legacy) { let A = window.apxPowerAoe(pcDraft); pcDraft.aoe = 'aoe'; pcDraft.aoeShape = 'burst'; pcDraft.aoeSize = A.size; pcDraft._aoeFrom = A.label; }
    // older Step 7 choices in the current terms ("1 AP or Reaction" set to Reaction, the one-length Lengthy Cast)
    if (window.apxPowerApKey) { let k = window.apxPowerApKey(pcDraft); if (k !== pcDraft.apMod) pcDraft.apMod = k; delete pcDraft.apReaction; }
    // older powers: the attribute and power type they used before each power chose its own
    if (pcTarget === 'player' || pcTarget === 'item') {
        if (!ATTRIBUTES.includes(pcDraft.coreAttr)) pcDraft.coreAttr = power.attr || pcDefaultAttr();
        if (pcTarget === 'player' && pcDraft.pool !== 'full' && pcDraft.pool !== 'short') pcDraft.pool = power.pool || (window.apxPowerPool ? window.apxPowerPool(power) : pcDefaultPool());
    }
    pcChaFreeCredit = null; pcChaFreeCreditDeclined = false; // freshly derived by pcRenderFreeBanner() once the modal opens
    document.getElementById('pcName').value = power.name || '';
    pcOpenCommon();
};

let pcChaFreeCredit = null; // {type:'new', level} or {type:'upgrade', fromLevel, toLevel} -- whichever Charisma Powers credit currently matches this draft, if any
let pcChaFreeCreditDeclined = false; // player explicitly unchecked the "use it" box for this power-building session -- otherwise every re-render would silently re-enable it the moment the level matches again

function pcRenderFreeBanner() {
    let banner = document.getElementById('pcFreeBanner');

    // Banked free-power credits are a player-only concept (granted by
    // Int/Cha Powers rank-ups); a companion session shows the TP cost
    // context instead, handled by pcRenderSummary.
    if (pcTarget !== 'player') {
        banner.classList.add('hidden');
        return;
    }

    let owed = window.state.freePowersOwed || 0;
    let computedLevel = window.pcCalcXP(pcDraft).level;
    pcChaFreeCredit = null;

    if (pcEditIndex !== null) {
        let power = getTargetPowers()[pcEditIndex];
        if (power.wasFree) {
            banner.classList.remove('hidden');
            let alsoUpgrade = window.state.chaFreeUpgrades.some(u => u.fromLevel === power.lvl && u.toLevel === computedLevel);
            let fl = pcFreeLevel(power), allow = pcFreeAllowance(power), tot = window.pcCalcXP(pcDraft).total;
            banner.innerHTML = `<div class="text-center">This Power was free at Level ${fl}: up to ${allow} XP of it is free (the top of Level ${fl}). ${tot > allow ? `This build is ${tot} XP, so saving it costs the ${tot - allow} XP over that${power.paidXP ? ` (${power.paidXP} already paid)` : ''}.` : 'Changes that keep it at or under that cost nothing.'}${alsoUpgrade ? ` (This also spends your free Short Rest Powers upgrade: the Level ${power.lvl} version stays too.)` : ''}</div>`;
            return;
        }
        // A free Charisma Powers upgrade only matches if this power's
        // original Level is exactly one Rank below the credited upgrade,
        // and the build's current (edited) Level exactly matches where
        // that credit lands -- building past that Level doesn't qualify.
        let upgradeIdx = window.state.chaFreeUpgrades.findIndex(u => u.fromLevel === power.lvl && u.toLevel === computedLevel);
        if (upgradeIdx !== -1) {
            if (!pcChaFreeCreditDeclined) pcChaFreeCredit = { type: 'upgrade', fromLevel: power.lvl, toLevel: computedLevel };
            banner.classList.remove('hidden');
            banner.innerHTML = `
                <label class="flex items-center justify-center gap-2 cursor-pointer">
                    <input type="checkbox" ${pcChaFreeCreditDeclined ? '' : 'checked'} onchange="window.pcToggleChaFreeCredit(this.checked)">
                    Use your free Short Rest Powers upgrade (Level ${power.lvl} -> ${computedLevel}): no XP will be spent, and you keep the Level ${power.lvl} version too.
                </label>
            `;
            return;
        }
        if (owed <= 0) { banner.classList.add('hidden'); return; }
        banner.classList.remove('hidden');
        banner.innerHTML = `
            <label class="flex items-center justify-center gap-2 cursor-pointer">
                <input type="checkbox" ${pcFreeMode ? 'checked' : ''} onchange="window.pcToggleFreeMode(this.checked)">
                If you Save as New, use a free Power (${owed} banked) for the copy instead of paying XP.
            </label>
        `;
        return;
    }

    // Brand-new Power: a free Charisma Powers credit only matches if this
    // build's computed Level is exactly the Level that credit unlocked.
    let newIdx = window.state.chaFreePowerLevels.indexOf(computedLevel);
    if (newIdx !== -1) {
        if (!pcChaFreeCreditDeclined) pcChaFreeCredit = { type: 'new', level: computedLevel };
        banner.classList.remove('hidden');
        banner.innerHTML = `
            <label class="flex items-center justify-center gap-2 cursor-pointer">
                <input type="checkbox" ${pcChaFreeCreditDeclined ? '' : 'checked'} onchange="window.pcToggleChaFreeCredit(this.checked)">
                Use your free Short Rest Powers Level ${computedLevel} Power -- no XP will be spent.
            </label>
        `;
        return;
    }

    if (owed <= 0) {
        banner.classList.add('hidden');
        return;
    }
    banner.classList.remove('hidden');
    banner.innerHTML = `
        <label class="flex items-center justify-center gap-2 cursor-pointer">
            <input type="checkbox" ${pcFreeMode ? 'checked' : ''} onchange="window.pcToggleFreeMode(this.checked)">
            Use a free Power (${owed} banked) -- no XP will be spent for this one.
        </label>
    `;
}
window.pcToggleChaFreeCredit = function(checked) {
    pcChaFreeCreditDeclined = !checked;
    pcRenderFreeBanner();
    pcRenderSummary();
};

window.pcToggleFreeMode = function(checked) {
    pcFreeMode = checked && (window.state.freePowersOwed || 0) > 0;
    pcRenderFreeBanner();
    pcRenderSummary();
};

window.navPowerCrafter = function(dir) {
    let n = pcStep + dir;
    while (n > 1 && n < PC_LAST_STEP && pcStepSkipped(n)) n += dir;   // Mythic Utilities skip Step 6 or 7
    window.jumpToPcStep(n);
};

window.jumpToPcStep = function(n) {
    if (n < 1 || n > PC_LAST_STEP) return;
    document.getElementById(`pcStep${pcStep}`).classList.remove('active');
    pcStep = n;
    document.getElementById(`pcStep${pcStep}`).classList.add('active');
    document.getElementById('pcBtnPrev').style.display = pcStep > 1 ? 'block' : 'none';
    document.getElementById('pcBtnNext').style.display = pcStep < PC_LAST_STEP ? 'block' : 'none';
    if (pcStep === PC_LAST_STEP) pcRenderStep9();
    pcRenderFreeBanner();
    pcRenderSummary();
    window.updateWizardTabs('pcTab', pcStep, PC_LAST_STEP);
};

// ------------------------------------------------------------------
// Field setters
// ------------------------------------------------------------------
window.pcSetStep1 = function(val) {
    pcDraft.step1 = val;
    if (val === 'hpPool' && pcDraft.addSecondType) {
        // HP Capacity Pool doesn't deal typed damage at all, so a second
        // damage type makes no sense while it's selected -- clear it
        // rather than just visually disabling the (still-checked) box.
        pcDraft.addSecondType = false;
    }
    pcRenderAll();
};
window.pcSetStep2 = function(val) { if (val === 'range' && pcDraft.step2 !== 'range') pcDraft.rangeSq = 10; pcDraft.step2 = val; pcRenderAll(); };
window.pcRangeSq = function(delta, val) { window.apxRangeSqMutate(pcDraft, delta, val); pcRenderAll(); };
window.pcSetAoe = function(val) { window.apxAoeMutate(pcDraft, 'aoe', val); pcRenderAll(); };
window.pcSplitTargets = function(d) { pcDraft.splitTargets = Math.max(1, Math.min(50, (window.apxSplitTargets ? window.apxSplitTargets(pcDraft) : 1) + d)); pcRenderAll(); };
window.pcSetAoeShape = function(val) { window.apxAoeMutate(pcDraft, 'shape', val); pcRenderAll(); };
window.pcAoeSize = function(d, val) { window.apxAoeMutate(pcDraft, val != null ? 'size' : 'step', val != null ? val : d); pcRenderAll(); };
window.pcSetDie = function(step, delta) {
    let cur = pcDraft.dmg[step] || 0;
    // One die size per power: another size already in it can't be added to
    let other = POWER_DIE_STEPS.find(st => st !== step && (pcDraft.dmg[st] || 0) > 0);
    if (delta > 0 && other) { window.APXDice?.notify(`A power uses one die size: remove its ${other} dice first.`, { kind: 'warn' }); return; }
    // Max 8 dice per die step. A power built under the old 12-dice rule can
    // still step DOWN from above 8, it just can't go up.
    let next = delta > 0 ? Math.min(POWER_MAX_DICE_PER_STEP, cur + delta) : Math.max(0, cur + delta);
    if (delta > 0 && cur >= POWER_MAX_DICE_PER_STEP) next = cur;
    pcDraft.dmg[step] = next;
    pcRenderAll();
};
window.pcSetHealing = function(checked) { pcDraft.isHealing = checked; pcRenderAll(); };
window.pcSetDmgType = function(val) { pcDraft.dmgType = val; if (pcDraft.addSecondType) pcRenderAll(); };
window.pcSetSecondDmgType = function(val) { pcDraft.secondDmgType = val; pcRenderAll(); };
// A second damage type splits the dice: you pick how many of them deal it (the largest dice go first)
function pcDiceTotal(d) { return POWER_DIE_STEPS.reduce((t, st) => t + (parseInt(d.dmg[st]) || 0), 0); }
window.pcToggleSecondType = function(checked) {
    if (checked) {
        let total = pcDiceTotal(pcDraft);
        if (total < 2) { window.showConfirm('Splitting needs at least 2 damage dice: add dice in this step first.', null, true); pcRenderAll(); return; }
        pcDraft.secondSplit = window.apxSplitCounts(pcDraft);   // half the dice (the largest) to start; change it per die size
    }
    pcDraft.addSecondType = checked; pcRenderAll();
};
// Move one die of a size between the two types (+1: to the second type, -1: back to the first)
window.pcSetSplitDie = function(st, delta) {
    let sc = window.apxSplitCounts(pcDraft), c = parseInt(pcDraft.dmg[st]) || 0;
    sc[st] = Math.max(0, Math.min(c, (sc[st] || 0) + delta));
    pcDraft.secondSplit = sc;
    pcDraft.secondDice = Object.values(sc).reduce((t, n) => t + n, 0);
    pcRenderAll();
};
window.pcToggleTypeOnUse = function(checked) { pcDraft.dmgTypeOnUse = !!checked; pcRenderAll(); };
window.pcSetReactionTrigger = function(val) { pcDraft.reactionTrigger = val; pcRenderSummary(); };
window.pcToggleFlatDmg = function(checked) { pcDraft.addFlatDmgPerDie = checked; pcRenderAll(); };
window.pcToggleAttrToDmg = function(checked) { pcDraft.addAttrToDmg = checked; pcRenderAll(); };

// Summon rules: a summoned creature can't summon; a Loyal Companion's summons can't be of a higher
// Tier than itself (so it needs Tier 1 to summon at all)
// (only a Loyal Companion is capped at its own Tier; other NPCs can summon higher-Tier creatures)
function pcSummonOwnerTier() { return pcTarget === 'companion' && typeof npcTierForTP === 'function' ? npcTierForTP(window.companionTotalTp()).tier : null; }
function pcSummonBlock() {
    if (pcTarget === 'summon') return 'A summoned creature can\'t summon creatures of its own.';
    let t = pcSummonOwnerTier();
    if (t !== null && t < 1) return 'This creature needs to be at least Tier 1 to summon (its summons can\'t be a higher Tier than it).';
    return '';
}
// The highest Tier copy i of this power can summon: one below the power's own Level, Tier 1 at least (a power built
// before Playtest 7: its Level; see apxSummonTierCap). Each Tier above 1 adds XP, so a higher Tier can lift the power
// to the Level it needs. Never above Tier 5, and for a creature's own power its Tier
const pcSlots = () => window.apxSummonSlots ? window.apxSummonSlots(pcDraft) : [];
function pcSummonMaxTier(i) {
    i = i || 0;
    let t = pcSummonOwnerTier(), cap = Math.min(5, t === null ? 5 : Math.max(1, t)), best = 1;
    for (let k = 1; k <= cap; k++) {
        let lv = 1;
        try { let d = Object.assign({}, pcDraft, { summonExtra: Array.isArray(pcDraft.summonExtra) ? pcDraft.summonExtra.map(x => Object.assign({}, x)) : pcDraft.summonExtra }); window.apxSummonSet(d, i, { tier: k }); lv = window.pcCalcXP(d).level; } catch (e) { }
        if ((window.apxSummonTierCap ? window.apxSummonTierCap(pcDraft, lv) : lv) >= k) best = k;
    }
    return best;
}
// NPCs a copy can summon instead of building a new creature: GM powers pick from the GM's saved NPCs; a player's
// (or their companion's) from the NPCs their GM lets players summon in this world. Only ones at or below the copy's
// Tier, never one that summons creatures of its own (or the creature itself).
function pcSummonSource() {
    if ((pcTarget === 'gm' || pcTarget === 'lib') && Array.isArray(window.gmNpcs) && typeof npcTierForTP === 'function') {
        let self = typeof ncActiveGmNpcId !== 'undefined' ? ncActiveGmNpcId : null;
        let summons = n => (n.powers || []).some(p => ((p.draft && p.draft.utility && p.draft.utility.major) || {}).summonCreature > 0);
        return window.gmNpcs.filter(e => e && e.npc && e.id !== self && !e.summonOf && !e.npc.isSummon && !summons(e.npc) && (typeof window.apxNpcInActiveWorld !== 'function' || window.apxNpcInActiveWorld(e)))
            .map(e => ({ id: e.id, npc: e.npc, tier: npcTierForTP(e.npc.gmTpBudget || 0).tier, name: e.npc.name || 'Unnamed NPC' }));
    }
    if (pcTarget === 'player' || pcTarget === 'companion') {
        let w = window._playerWorldData;
        return (w && Array.isArray(w.summonNpcs) ? w.summonNpcs : []).filter(x => x && x.npc)
            .map(x => ({ id: 'w:' + x.id, npc: x.npc, tier: Number.isFinite(parseInt(x.tier)) ? parseInt(x.tier) : 1, name: x.name || x.npc.name || 'Creature', shared: true }));
    }
    return [];
}
function pcSummonPickable(i) { let t = (pcSlots()[i || 0] || {}).tier || 1; return pcSummonSource().filter(e => e.tier <= t); }
function pcSummonPickHtml(i) {
    i = i || 0;
    let list = pcSummonPickable(i), slot = pcSlots()[i] || {};
    let gmSide = pcTarget === 'gm' || pcTarget === 'lib';
    if (!list.length) return gmSide ? `<div class="text-slate-500">None of your saved NPCs are Tier ${slot.tier || 1} or lower (and free of summons of their own).</div>` : '';
    let esc = t => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
    return `<select data-pc-summonpick="${i}" onchange="window.pcPickSummon(this.value, ${i})" class="mt-1 w-full bg-slate-800 border-slate-600 text-[10px] py-0.5">
        <option value="">${slot.fromId ? (gmSide ? 'Change to another saved NPC…' : 'Change to another of your GM\'s creatures…') : (gmSide ? 'Summon one of your saved NPCs…' : 'Summon one of your GM\'s creatures…')}</option>
        ${list.map(e => `<option value="${esc(e.id)}" ${slot.fromId === e.id ? 'selected' : ''}>${esc(e.name)} (Tier ${e.tier})</option>`).join('')}</select>`;
}
window.pcPickSummon = function(id, i) {
    i = i || 0;
    let e = id && pcSummonSource().find(x => x.id === id); if (!e) return;
    let npc = JSON.parse(JSON.stringify(e.npc));
    delete npc.portraitFull;
    npc.isSummon = true;   // a hard 3 AP, and it can't summon creatures of its own
    npc.apBonus = 0;       // (so AP it bought as a standalone NPC doesn't count)
    window.apxSummonSet(pcDraft, i, { npc, npcTier: (pcSlots()[i] || {}).tier || 1, fromId: e.id });
    pcRenderAll();
};
window.pcSetSummonTier = function(d, i) {
    i = i || 0;
    let slot = pcSlots()[i]; if (!slot) return;
    pcDraft.sumRev = 2;   // (a power built before Playtest 7 moves to today's summon rules once its summons change)
    let tier = Math.max(1, Math.min(pcSummonMaxTier(i), (slot.tier || 1) + d));
    window.apxSummonSet(pcDraft, i, { tier });
    // A saved NPC picked to summon: still fine at the new Tier, or it no longer fits
    if (slot.fromId) {
        let e = pcSummonSource().find(x => x.id === slot.fromId);
        if (e && e.tier <= tier) window.apxSummonSet(pcDraft, i, { npcTier: tier });
        else window.apxSummonSet(pcDraft, i, { npc: null, npcTier: null, fromId: null });
    }
    pcRenderAll();
};
// Opens the NPC Crafter on copy i's summoned creature (at its Tier); cb runs after it closes
window.pcEditSummon = function(cb, i) {
    i = i || 0;
    if (typeof window.openSummonCrafter !== 'function') { if (cb) cb(); return; }
    let modal = document.getElementById('powerCrafterModal');
    let wasOpen = modal && modal.classList.contains('active');
    // The creature can have powers of its own, crafted in this same Power Crafter: put this power's
    // session aside while it's built, and pick it back up afterward
    let saved = { draft: pcDraft, step: pcStep, free: pcFreeMode, edit: pcEditIndex, target: pcTarget, lair: pcIsLairAction, awake: pcIsAwakened,
        name: (document.getElementById('pcName') || {}).value, cha: pcChaFreeCredit, chaDecl: pcChaFreeCreditDeclined };
    let slot = (window.apxSummonSlots(saved.draft)[i]) || {};
    if (wasOpen) window.closeModal('powerCrafterModal');
    window.openSummonCrafter({ npc: slot.npc || null, tier: slot.tier || 1, done: npc => {
        pcDraft = saved.draft; pcStep = saved.step; pcFreeMode = saved.free; pcEditIndex = saved.edit; pcTarget = saved.target; pcIsLairAction = saved.lair; pcIsAwakened = !!saved.awake;
        pcChaFreeCredit = saved.cha; pcChaFreeCreditDeclined = saved.chaDecl;
        window.apxSummonSet(pcDraft, i, { npc: JSON.parse(JSON.stringify(npc)), npcTier: slot.tier || 1, fromId: null });
        if (cb) cb(npc);
        else if (wasOpen) { window.openModal('powerCrafterModal'); let nm = document.getElementById('pcName'); if (nm && saved.name != null) nm.value = saved.name; pcRenderAll(); }
    } });
};
// The per-copy rows under Summon a Creature (Step 5): each copy's Tier, and its creature
function pcSummonRows() {
    let esc = t => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
    let slots = pcSlots(), many = slots.length > 1;
    return slots.map((sl, i) => {
        let max = pcSummonMaxTier(i);
        let shared = sl.fromId && String(sl.fromId).startsWith('w:');
        let who = sl.npc ? `<div class="text-emerald-400">${sl.fromId ? 'Summons' : 'Built'}: ${esc(sl.npc.name || 'Creature')}${shared ? ' <span class="text-slate-500">(your GM\'s creature)</span>' : ` <button onclick="window.pcEditSummon(null, ${i})" class="underline text-purple-300 hover:text-white">Edit creature</button>`}</div>`
            : '<div class="text-slate-500">' + (pcSummonPickable(i).length ? 'Pick one below, or build' : 'You build') + ' the creature in the NPC Crafter when you save this power.</div>';
        return `
            <div class="flex items-center justify-between bg-slate-950 border border-purple-700/60 rounded px-2 py-1.5 gap-2 ml-3" data-pc-summonslot="${i}">
                <div class="flex-1 text-[10px] text-purple-200 leading-tight">${many ? `<b class="text-purple-300">#${i + 1}</b> ` : ''}Creature Tier <span class="text-slate-500">(+${window.apxSummonTierXp ? window.apxSummonTierXp(pcDraft) : 15} XP per Tier above 1; up to ${window.apxSummonNewRules && !window.apxSummonNewRules(pcDraft) ? 'this power\'s Level' : 'one below this power\'s Level (Tier 1 at least)'}${pcSummonOwnerTier() !== null ? ' and this creature\'s own Tier' : ''}: Tier ${max} for now)</span>${who}${pcSummonPickHtml(i)}</div>
                <div class="flex items-center gap-1 shrink-0">
                    <button onclick="window.pcSetSummonTier(-1, ${i})" class="w-5 h-5 rounded bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold">-</button>
                    <span class="w-5 text-center text-xs font-bold text-white">${sl.tier || 1}</span>
                    <button onclick="window.pcSetSummonTier(1, ${i})" ${(sl.tier || 1) >= max ? 'disabled' : ''} class="w-5 h-5 rounded ${(sl.tier || 1) >= max ? 'bg-slate-800 text-slate-600' : 'bg-purple-700 hover:bg-purple-600 text-white'} text-xs font-bold">+</button>
                </div>
            </div>`;
    }).join('') + (window.apxSummonNewRules && !window.apxSummonNewRules(pcDraft) ? `
            <div class="ml-3 bg-slate-950 border border-amber-700/60 rounded px-2 py-1.5 text-[10px] text-amber-200 leading-tight" data-pc-sumold>Built under the older summon rules (15 XP per Tier above 1, up to the power's Level, Concentration optional). It keeps them until its summons change.
                <button onclick="window.pcSummonNewRules()" class="underline text-amber-300 hover:text-white font-bold">Use the new rules</button> <span class="text-slate-500">(20 XP per Tier, up to one below its Level, Concentration required)</span></div>` : '')
        + `<div class="ml-3 text-[10px] text-slate-500 leading-tight">${window.apxSummonNeedsConc && window.apxSummonNeedsConc(pcDraft) ? 'Needs Concentration (Step 8, which refunds nothing on a summon). You can have one summoning power going at a time, and its creatures leave when it ends.' : ''}</div>`;
}
window.pcSummonNewRules = function() { pcDraft.sumRev = 2; pcRenderAll(); };
// After a player power with Summon a Creature is saved: build (or rebuild) each copy's creature that needs it
function pcAfterSummonSave(power) {
    if (!power || !((power.draft?.utility?.major || {}).summonCreature > 0)) return;
    let todo = window.apxSummonSlots(power.draft).map((x, i) => ({ x, i })).filter(o => !(o.x.npc && o.x.npcTier === o.x.tier));
    let next = () => {
        let o = todo.shift(); if (!o) return;
        setTimeout(() => window.openSummonCrafter && window.openSummonCrafter({ npc: o.x.npc || null, tier: o.x.tier, done: npc => {
            window.apxSummonSet(power.draft, o.i, { npc: JSON.parse(JSON.stringify(npc)), npcTier: o.x.tier });
            window.recalculateMath();
            if (typeof ncRenderAll === 'function' && document.getElementById('npcCrafterModal')?.classList.contains('active')) ncRenderAll();
            next();
        } }), 50);
    };
    next();
}
window.pcSetUtilityCount = function(tier, key, delta) {
    if (!pcDraft.utility[tier]) pcDraft.utility[tier] = {};
    let cur = pcDraft.utility[tier][key] || 0;
    let entry = POWER_UTILITY[tier].find(u => u.key === key);
    // A repeatable (*) Utility can be taken up to the power's Level in times. You can add copies up to the highest
    // Level of power you can make; a note under the summary says how much more XP the power needs to reach that Level.
    let max = entry.rep ? pcRepCap() : 1;
    if (delta > 0 && tier !== 'mythic' && pcMythic(pcDraft)) return;   // a Mythic power can't have other utilities
    if (delta > 0 && entry.rep && cur >= max) { window.APXDice?.notify(`A power can take a Utility at most as many times as its Level, and the highest Level of power ${pcTarget === 'player' ? 'you can make' : 'there is'} is ${max}.`, { kind: 'warn' }); return; }
    let next = Math.max(0, Math.min(max, cur + delta));
    if (delta > 0 && key === 'summonCreature' && pcSummonBlock()) { window.showConfirm(pcSummonBlock(), null, true); return; }
    // Immune to Damage (Master): no Damage Interrupt on the same power
    if (next > 0 && (entry || {}).noDmgInterrupt && pcDraft.durationMods && pcDraft.durationMods.dmgInterrupt) {
        pcDraft.durationMods.dmgInterrupt = false;
        window.APXDice?.notify('Damage Interrupt was taken off: it can\'t go on a power with that Utility.', { kind: 'note' });
    }
    if (tier === 'mythic' && next > 0) {
        // Taking a Mythic Utility replaces everything else in Step 5
        Object.keys(pcDraft.utility).forEach(t => { pcDraft.utility[t] = {}; });
    }
    // Summon a Creature: each copy has its own Tier and creature. A new copy starts like the one before it.
    if (key === 'summonCreature' && next !== cur) {
        pcDraft.sumRev = 2;   // (today's summon rules: see apxSummonNewRules)
        let slots = window.apxSummonSlots(pcDraft);
        let extra = slots.slice(1).map(x => Object.assign({}, x));
        if (next > cur && cur > 0) for (let k = cur; k < next; k++) { let prev = k === 1 ? slots[0] : extra[k - 2]; extra.push(Object.assign({}, prev)); }
        pcDraft.summonExtra = extra.slice(0, Math.max(0, next - 1));
    }
    // Summon a Weapon: each copy is its own weapon (a new one starts like the one before it)
    if (key === 'summonWeapon' && next !== cur && window.apxSwResize) { pcDraft.utility[tier][key] = cur; window.apxSwResize(pcDraft, next); }
    if (next === 0) delete pcDraft.utility[tier][key];
    else pcDraft.utility[tier][key] = next;
    pcRenderAll();
};

// How many copies of a repeatable Utility can be added: the highest Level of power this crafter can make (a player's
// unlocked Level; 5 for NPCs, companions, summons, items and the Library)
function pcRepCap() { return Math.max(1, pcTarget !== 'player' ? 5 : (pcMaxUnlockedLevel() || 1)); }
window.pcSetChannelStep = function(val) { pcDraft.channelStep = val; pcRenderAll(); };
window.pcSetDuration = function(val) {
    if (val !== pcDraft.duration) pcDraft.durRev = 2;   // a new duration: today's price
    pcDraft.duration = val;
    // Interrupts only make sense for durations of 1 minute or longer --
    // silently clear them rather than leaving a disabled-but-checked box.
    if (!pcDurationAllowsInterrupts(val)) {
        pcDraft.durationMods.dmgInterrupt = false;
        pcDraft.durationMods.actionInterrupt = false;
    }
    pcRenderAll();
};
function pcDurationAllowsInterrupts(durationKey) {
    return durationKey !== 'instant';
}
window.pcToggleDurationMod = function(key, checked) {
    if (checked && !pcDurationAllowsInterrupts(pcDraft.duration)) return; // guard, mirrors disabled UI state
    if (checked && key === 'actionInterrupt' && pcSaveInfo().incap.length) return;
    if (checked && key === 'dmgInterrupt' && window.apxNoDmgInterrupt(pcDraft).length) return;
    pcDraft.durationMods[key] = checked;
    pcRenderAll();
};
window.pcSetApMod = function(val) { if (!val) return; pcDraft.apMod = val; delete pcDraft.apReaction; pcRenderAll(); };
// AP cost − / +: from 1 AP up to the caster's own AP
// The AP the caster gains at the start of its turn (a summoned creature: a hard 3)
function pcTurnAp() {
    try {
        if (pcTarget === 'summon') return 3;
        if (pcTarget === 'player' || pcTarget === 'item') {
            let ap = (window.state && window.state.derived && window.state.derived.ap) || (typeof calc !== 'undefined' && calc && calc.maxAp);
            return parseInt(ap) || 6;
        }
        if (pcTarget === 'lib') return 6;
        let sb = typeof window.companionStatBlock === 'function' ? window.companionStatBlock() : null;
        return parseInt(sb && sb.ap) || 6;
    } catch (e) { return 6; }
}
// A power costs at most twice that: AP can be banked, so a big power is worth waiting a turn for, but no more
function pcCasterApCap() { return Math.max(4, 2 * pcTurnAp()); }
window.pcSetApCount = function(d) {
    let k = window.apxPowerApKey ? window.apxPowerApKey(pcDraft) : pcDraft.apMod;
    let m = /^ap(\d+)$/.exec(k || ''), n = m ? parseInt(m[1]) : 4;
    n = Math.max(1, Math.min(pcCasterApCap(), n + d));
    pcDraft.apMod = 'ap' + n; pcDraft._lastAp = n; delete pcDraft.apReaction;
    pcRenderAll();
};
window.pcToggleRefund = async function(key, checked) {
    if (key === 'concentration' && !checked && window.apxSummonNeedsConc && window.apxSummonNeedsConc(pcDraft)) { window.APXDice?.notify('A summoning power needs Concentration.', { kind: 'warn' }); pcRenderAll(); return; }
    pcDraft.refunds[key] = checked;
    // Overexertion: who gains the Fatigue (only a power with beneficial Utilities or healing can give it to its target)
    if (key === 'overexertion' && checked) {
        let good = window.apxPowerBeneficial ? window.apxPowerBeneficial(pcDraft) : false;
        if (!good) pcDraft.oxWho = 'self';
        else if (window.APXDice && APXDice.ask) {
            let who = pcIsNpc() ? 'The creature using it' : 'You (the power\'s user)';
            let a = await APXDice.ask('Overexertion', 'Who gains the level of Fatigue when the power ends? Only a power with beneficial Utilities or healing can give it to its target (not damage or debuffs).',
                [['self', who, pcDraft.oxWho === 'target' ? '' : 'pri'], ['target', 'Its target (each target it affects)', pcDraft.oxWho === 'target' ? 'pri' : '']]);
            if (a === 'self' || a === 'target') pcDraft.oxWho = a;
            else if (!pcDraft.oxWho) pcDraft.oxWho = 'self';
        }
    }
    pcRenderAll();
};
window.pcSetOxWho = function(v) { pcDraft.oxWho = v === 'target' ? 'target' : 'self'; pcRenderAll(); };
window.pcSetMinorRestriction = function(delta) {
    let next = Math.max(0, Math.min(10, (pcDraft.refunds.minorRestriction || 0) + delta));
    pcDraft.refunds.minorRestriction = next;
    pcRenderAll();
};
window.pcSetCostly = function(val) { pcDraft.refunds.costly = parseInt(val) || 0; pcRenderAll(); };
window.pcSetFlavorText = function(val) { pcDraft.flavorText = val; };

// ------------------------------------------------------------------
// Rendering
// ------------------------------------------------------------------
function pcRenderAll() {
    // Summon a Creature (today's rules) needs Concentration
    if (window.apxSummonNeedsConc && window.apxSummonNeedsConc(pcDraft) && pcDraft.refunds && !pcDraft.refunds.concentration) pcDraft.refunds.concentration = true;
    pcRenderPlayerAttr();
    pcRenderStep1();
    pcRenderStep2();
    pcRenderStep3();
    pcRenderStep4();
    pcRenderStep5();
    pcRenderStep6();
    pcRenderStep7();
    pcRenderStep8();
    pcRenderStep9();
    pcRenderFreeBanner();
    pcRenderSummary();
}

// The weapons a martial power can ride: the player's attacks, or the NPC's (innate attacks and weapons)
function pcMartialOk() { return pcTarget === 'player' || pcTarget === 'gm' || pcTarget === 'companion' || pcTarget === 'summon'; }
function pcMartialOptions() {
    if (pcTarget === 'player') return typeof window.apxWeaponAttackOptions === 'function' ? window.apxWeaponAttackOptions() : [];
    if (!pcMartialOk() || typeof window.apxNpcMartialOptions !== 'function' || typeof window.companionStatBlock !== 'function') return [];
    try { return window.apxNpcMartialOptions(window.companionStatBlock()); } catch (e) { return []; }
}
// Attack Roll / Save Negates: which one this power uses. An Attack Roll is a Power Attack
// (d20 + Power Atk) or a martial improvement (the power rides a normal weapon attack).
function pcStep1Extra() {
    if (pcDraft.step1 !== 'atkSave') return '';
    let mode = pcDraft.atkMode === 'save' ? 'save' : 'attack';
    let kind = pcDraft.atkKind === 'martial' ? 'martial' : 'power';
    let esc = t => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
    let seg = (on, onclick, label, tip) => `<button type="button" onclick="${onclick}" title="${esc(tip)}" class="px-2 py-1 text-[10px] font-bold rounded border transition ${on ? 'bg-purple-700 border-purple-500 text-white' : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-500'}">${label}</button>`;
    let html = `<div class="bg-slate-900/60 border border-purple-800/60 rounded p-2 mt-1 space-y-1.5">
        <div class="flex flex-wrap items-center gap-1"><span class="text-[10px] text-slate-400 font-bold mr-1 w-20 shrink-0">Resolved by</span>
            ${seg(mode === 'attack', "window.pcSetAtkOpt('atkMode','attack')", 'Attack Roll', 'You roll a d20 attack against the target')}
            ${seg(mode === 'save', "window.pcSetAtkOpt('atkMode','save')", 'Save Negates', 'The target rolls a save against your Power DC; success negates it')}</div>`;
    if (mode === 'save') html += pcSaveAttrRow();
    if (mode === 'attack' && pcMartialOk()) {
        let npc = pcTarget !== 'player';
        html += `<div class="flex flex-wrap items-center gap-1"><span class="text-[10px] text-slate-400 font-bold mr-1 w-20 shrink-0">Attack</span>
            ${seg(kind === 'power', "window.pcSetAtkOpt('atkKind','power')", 'Power Attack', npc ? 'd20 + the creature\'s Power Atk bonus' : 'd20 + your Power Atk bonus')}
            ${seg(kind === 'martial', "window.pcSetAtkOpt('atkKind','martial')", 'Martial Improvement', npc ? 'The power rides one of the creature\'s own attacks: d20 + that attack\'s bonus, its damage plus the power\'s. The weapon\'s TP is already paid, so the power costs only its own TP.' : 'The power triggers with a normal weapon attack: d20 + that weapon\'s attack bonus')}</div>`;
        if (kind === 'martial') {
            let opts = pcMartialOptions();
            let cur = opts.find(o => o.key === pcDraft.atkWeapon) ? pcDraft.atkWeapon : (opts[0] && opts[0].key) || '';
            if (cur && pcDraft.atkWeapon !== cur) pcDraft.atkWeapon = cur;
            pcSyncMartialRanged(opts);
            html += `<div class="flex items-center gap-1"><span class="text-[10px] text-slate-400 font-bold mr-1 w-20 shrink-0">Weapon</span>
                ${opts.length ? `<select onchange="window.pcSetAtkOpt('atkWeapon', this.value)" class="flex-1 min-w-0 bg-slate-800 border-slate-600 text-[10px] py-0.5">${opts.map(o => `<option value="${esc(o.key)}" ${o.key === cur ? 'selected' : ''}>${esc(o.label)} (${o.bonus >= 0 ? '+' : ''}${o.bonus})${o.unarmed ? ' · unarmed' : o.innate ? ' · innate' : ''}</option>`).join('')}</select>`
                    : `<span class="text-[10px] text-slate-500 italic">${npc ? 'This creature has no weapons or innate attacks yet. Add one in the NPC Crafter (it rolls as a Power Attack until then).' : 'No weapons equipped. Add one in Weapons and Attacks.'}</span>`}</div>
            <div class="text-[9px] text-slate-500">${npc ? 'Its attack roll uses that attack\'s bonus, and a hit deals that attack\'s damage plus the power\'s. The weapon\'s TP is already paid: the power costs only its own TP.' : 'You can switch the weapon later on the power itself.'}</div>`;
        }
    }
    return html + '</div>';
}
window.pcSetAtkOpt = function(key, val) {
    pcDraft[key] = val;
    pcSyncMartialRanged();
    pcRenderAll();
};
// A Martial Improvement on a ranged weapon uses the weapon's range (Step 2 skipped): remember which kind it rides
function pcSyncMartialRanged(opts) {
    if (pcDraft.step1 !== 'atkSave' || pcDraft.atkMode === 'save' || pcDraft.atkKind !== 'martial') { delete pcDraft.martialRanged; return; }
    opts = opts || pcMartialOptions();
    let o = opts.find(x => x.key === pcDraft.atkWeapon) || opts[0];
    if (o && (o.ranged || o.wcat === 'ranged')) pcDraft.martialRanged = true; else delete pcDraft.martialRanged;
}
// ── Saving throws and Escape Saves ──────────────────────────────
function pcSaveInfo() { return window.apxPowerSaveInfo ? window.apxPowerSaveInfo(pcDraft) : { problems: [], forbid: [], why: {}, inflicts: [], incap: [] }; }
// A row of Core Attribute buttons. forbid: attributes that can't be picked (with why[attr] = reasons)
function pcAttrButtons(cur, onclickFn, forbid, why) {
    let esc = t => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
    return (window.APX_SAVE_ATTRS || []).map(a => {
        let no = (forbid || []).includes(a), on = cur === a;
        let names = (why && why[a]) || [];
        let tip = no ? `${names.join(' and ')} automatically ${names.length > 1 ? 'make' : 'makes'} a creature fail ${a} saves, so it can't escape with one` : ((window.APX_SAVE_ATTR_TIPS || {})[a] || a);
        return `<button type="button" ${no ? 'disabled' : `onclick="${onclickFn}('${a}')"`} title="${esc(tip)}" data-attr="${a}" class="px-2 py-1 text-[10px] font-bold rounded border transition ${no ? 'bg-slate-900 border-slate-800 text-slate-600 line-through cursor-not-allowed' : on ? 'bg-purple-700 border-purple-500 text-white' : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-500'}">${a}</button>`;
    }).join('');
}
// Step 1: which Core Attribute targets save with
function pcSaveAttrRow() {
    let ok = (window.APX_SAVE_ATTRS || []).includes(pcDraft.saveAttr);
    return `<div class="flex flex-wrap items-center gap-1" data-pc-saveattr><span class="text-[10px] ${ok ? 'text-slate-400' : 'text-red-400'} font-bold mr-1 w-20 shrink-0">Save</span>
        ${pcAttrButtons(pcDraft.saveAttr, 'window.pcSetSaveAttr')}</div>
        <div class="text-[9px] ${ok ? 'text-slate-500' : 'text-red-400'}">${ok ? 'Targets make a' + (/^[AEIOU]/.test(pcDraft.saveAttr) ? 'n ' : ' ') + pcDraft.saveAttr + ' saving throw against your Power DC.' : 'Choose which Core Attribute targets use to resist this power.'}</div>`;
}
window.pcSetSaveAttr = function(a) { pcDraft.saveAttr = a; pcRenderAll(); };
window.pcSetEscapeAttr = function(a) { pcDraft.escapeAttr = a; pcRenderAll(); };
// Step 5: an "Inflict or end …" utility says which Condition, and whether it inflicts or ends it
// (key: the utility's key, or 'key#2', 'key#3'… for a second or third copy of it)
window.pcSetCondPick = function(key, field, val) {
    pcDraft.condPicks = pcDraft.condPicks || {};
    let p = pcDraft.condPicks[key] = Object.assign({}, pcDraft.condPicks[key] || {});
    p[field] = val;
    // Action Interrupt can't go with a Condition that leaves its target unable to spend AP
    if (pcSaveInfo().incap.length && pcDraft.durationMods && pcDraft.durationMods.actionInterrupt) pcDraft.durationMods.actionInterrupt = false;
    pcRenderAll();
};
function pcCondPickRows(key, count) { return window.apxCondPickKeys(key, count).map((pk, i) => pcCondPickRow(pk, count > 1 ? i + 1 : 0)).join(''); }
function pcCondPickRow(key, nth) {
    let conds = (window.APX_POWER_COND_UTILS || {})[key.split('#')[0]];
    let p = (pcDraft.condPicks || {})[key] || {};
    let seg = (on, onclick, label) => `<button type="button" onclick="${onclick}" class="px-2 py-0.5 text-[10px] font-bold rounded border transition ${on ? 'bg-purple-700 border-purple-500 text-white' : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-500'}">${label}</button>`;
    let name = id => ((typeof CONDITIONS !== 'undefined' ? CONDITIONS : []).find(c => c.id === id) || {}).name || id;
    let done = p.mode && (!conds || conds.includes(p.cond));
    return `<div class="flex flex-wrap items-center gap-1 bg-slate-950 border ${done ? 'border-purple-700/60' : 'border-red-500/70'} rounded px-2 py-1.5 ml-3" data-pc-condpick="${key}">
        ${nth ? `<span class="text-[10px] font-black text-purple-300 mr-1">#${nth}</span>` : ''}
        ${seg(p.mode === 'inflict', `window.pcSetCondPick('${key}','mode','inflict')`, 'Inflict')}
        ${seg(p.mode === 'end', `window.pcSetCondPick('${key}','mode','end')`, 'End')}
        ${conds ? `<select onchange="window.pcSetCondPick('${key}','cond',this.value)" class="bg-slate-800 border-slate-600 text-[10px] py-0.5">
            <option value="" ${conds.includes(p.cond) ? '' : 'selected'}>Which Condition?</option>
            ${conds.map(c => `<option value="${c}" ${p.cond === c ? 'selected' : ''}>${name(c)}</option>`).join('')}</select>` : '<span class="text-[10px] text-slate-400">the Wounded condition on one limb</span>'}
        ${done ? '' : '<span class="text-[10px] text-red-400 w-full">Choose whether it inflicts or ends a Condition, and which one.</span>'}</div>`;
}
// Step 6: the Escape Save a lasting effect needs (shown even when a Mythic Utility replaces Step 6)
function pcRenderEscapeSave() {
    let box = document.getElementById('pcStep6Escape');
    if (!box) { let o = document.getElementById('pcStep6Options'); if (!o) return; box = document.createElement('div'); box.id = 'pcStep6Escape'; o.parentNode.insertBefore(box, o); }
    let info = pcSaveInfo();
    if (!info.lasting) { box.innerHTML = ''; return; }
    let ok = (window.APX_SAVE_ATTRS || []).includes(pcDraft.escapeAttr) && !info.forbid.includes(pcDraft.escapeAttr);
    let cname = c => ((typeof CONDITIONS !== 'undefined' ? CONDITIONS : []).find(x => x.id === c) || { name: c === 'wounded' ? 'Wounded' : c }).name;
    let what = info.inflicts.length ? info.inflicts.map(cname).join(', ') : 'its effect';
    let byCond = {};
    Object.keys(info.why).forEach(a => info.why[a].forEach(c => (byCond[c] = byCond[c] || []).push(a)));
    let forbidTxt = info.forbid.length ? ` It can't be ${info.forbid.join(' or ')}: ${Object.keys(byCond).map(c => `a ${c} creature automatically fails ${byCond[c].join(' and ')} saves`).join(', and ')}.` : '';
    let step1Note = info.saveKind && pcDraft.saveAttr && info.forbid.includes(pcDraft.saveAttr) ? ` (The ${pcDraft.saveAttr} save to avoid it in Step 1 is fine.)` : '';
    box.innerHTML = `<div class="bg-slate-900/70 border ${ok ? 'border-purple-700/60' : 'border-red-500/70'} rounded p-2 mb-2" data-pc-escape>
        <div class="text-xs font-black ${ok ? 'text-purple-300' : 'text-red-300'} mb-1">Escape Save</div>
        <div class="text-[10px] text-slate-400 leading-tight mb-1.5">This power leaves a lasting effect (${what}) on an unwilling target, so the target gets to break free: at the end of each of its turns it makes this saving throw against your Power DC, ending the effect on a success.${forbidTxt}${step1Note}</div>
        <div class="flex flex-wrap items-center gap-1">${pcAttrButtons(pcDraft.escapeAttr, 'window.pcSetEscapeAttr', info.forbid, info.why)}</div>
        ${ok ? '' : '<div class="text-[10px] text-red-400 mt-1">Choose an Escape Save.</div>'}</div>`;
}
// Problems that stop this power being saved (the rules for saves and Escape Saves)
function pcRulesProblems() {
    let info = pcSaveInfo();
    let out = info.problems.map(k => window.apxPowerSaveProblemText ? window.apxPowerSaveProblemText(info, k) : k);
    if ((window.apxPowerApKey ? window.apxPowerApKey(pcDraft) : pcDraft.apMod) === 'reaction' && !pcStepSkipped(7) && !String(pcDraft.reactionTrigger || '').trim())
        out.push('A Reaction power needs its trigger: the specific condition for using it (Step 7).');
    if (pcDraft.duration === 'channel' && !pcStepSkipped(6)) {
        let co = window.apxChannelOptions(pcDraft);
        if (co.dmg && co.util && !['dmg', 'util'].includes(pcDraft.channelStep)) out.push('Choose what Channeling repeats (Step 6): its Damage (Step 4) or its Utility (Step 5).');
        else if (!co.dmg && !co.util) out.push('Channeling repeats a power\'s Damage (Step 4) or Utility (Step 5): give it one, or pick another Duration (Step 6).');
    }
    if (pcDraft.durationMods && pcDraft.durationMods.dmgInterrupt && window.apxNoDmgInterrupt(pcDraft).length)
        out.push(`Damage Interrupt can't be taken on a power with the ${window.apxNoDmgInterrupt(pcDraft).join(' or ')} Utility: remove it (Step 6).`);
    // A second damage type needs dice of its own, and so does the first
    if (pcDraft.addSecondType && !pcDraft.isHealing && pcDiceTotal(pcDraft) >= 2 && window.apxDmgSplit && !window.apxDmgSplit(pcDraft))
        out.push('Each damage type needs at least one die: move a die to each side in Step 4\'s split.');
    // Repeatable Utilities: at most as many copies as the power's Level
    {
        let lvl = window.pcCalcXP(pcDraft).level;
        ['minor', 'moderate', 'major', 'master'].forEach(tier => Object.keys(pcDraft.utility[tier] || {}).forEach(key => {
            let u = (POWER_UTILITY[tier] || []).find(x => x.key === key), n = pcDraft.utility[tier][key] || 0;
            if (u && u.rep && n > lvl) {
                // (how much more it needs to reach the Level that many copies take)
                let need = (POWER_LEVEL_TABLE.find(l => l.level === n) || {}).min, more = need != null ? need - window.pcCalcXP(pcDraft).total : null;
                out.push(`"${String(u.label).replace(/\.$/, '').replace(/^\*/, '')}" is taken ${n} times, which needs a Level ${n} power: this one is Level ${lvl}. ${pcIsNpc() ? 'Add more to the power' : `Spend ${more > 0 ? more + ' more XP' : 'more XP'} on the power`} (anywhere) to bring it to Level ${n}, or take fewer copies (Step 5).`);
            }
        }));
    }
    // Summon a Creature (today's rules): a lasting power (it needs Concentration), its creatures' Tier at most its Level - 1
    if (window.apxSummonNeedsConc && window.apxSummonNeedsConc(pcDraft) && !pcMythic(pcDraft)) {
        if ((pcDraft.duration || 'instant') === 'instant') out.push('A summoning power needs Concentration, so it needs a Duration longer than Instant (Step 6).');
        let lvl = window.pcCalcXP(pcDraft).level, cap = window.apxSummonTierCap(pcDraft, lvl);
        window.apxSummonSlots(pcDraft).forEach((x, i, all) => { if ((parseInt(x.tier) || 1) > cap) out.push(`${all.length > 1 ? 'Summoned creature #' + (i + 1) : 'The summoned creature'} is Tier ${x.tier}, but a Level ${lvl} power summons up to Tier ${cap} (one below its Level): lower its Tier or add to the power (Step 5).`); });
    }
    // Extra weapon damage: 1 die per 2 Power Levels (3 at most), no d12s
    if (window.apxWpnDmgProblems) out.push(...window.apxWpnDmgProblems(pcDraft, window.pcCalcXP(pcDraft).level));
    // Summon a Weapon: damage dice (1 per Power Level), no healing, properties it qualifies for
    if (window.apxSwProblems) out.push(...window.apxSwProblems(pcDraft, window.pcCalcXP(pcDraft).level));
    // Overexertion on the target: only a power with beneficial Utilities or healing
    if (pcDraft.refunds && pcDraft.refunds.overexertion && pcDraft.oxWho === 'target' && window.apxPowerBeneficial && !window.apxPowerBeneficial(pcDraft) && !pcStepSkipped(8))
        out.push('Overexertion can only give its Fatigue to the target on a power with beneficial Utilities or healing: pick the power\'s user in Step 8.');
    // No power costs more than 200 XP (the top of Level 5), free or not
    let tot = window.pcCalcXP(pcDraft).total;
    if (tot > window.APX_POWER_MAX_XP) {
        if (pcIsNpc()) {
            // NPC powers are priced in TP by Level: the cap is the top of Level 5, in TP for this power's usage
            let capTp = window.npcPowerTotalTp ? window.npcPowerTotalTp(5, pcDraft.usageType, pcDraft.maxCharges) : null;
            let over = Math.round((tot - window.APX_POWER_MAX_XP) / window.APX_POWER_MAX_XP * 100);
            out.push(`Powers cap at the top of Level 5${capTp != null ? ` (${capTp} TP with this usage)` : ''}. This one is built about ${over}% past it: remove or lower options until it fits.`);
        } else out.push(`Powers cap at ${window.APX_POWER_MAX_XP} XP (the top of Level 5). This one is ${tot} XP: lower it by ${tot - window.APX_POWER_MAX_XP} XP to save it.`);
    }
    return out;
}

function pcRenderStep1() {
    document.getElementById('pcStep1Options').innerHTML = POWER_STEP1.map(s => `
        <label class="flex items-start gap-2 bg-slate-900 border ${pcDraft.step1 === s.key ? 'border-purple-500' : 'border-slate-700'} rounded p-2 cursor-pointer">
            <input type="radio" name="pcStep1" class="mt-1" ${pcDraft.step1 === s.key ? 'checked' : ''} onchange="window.pcSetStep1('${s.key}')">
            <div><div class="text-xs font-bold text-slate-200">${s.label} <span class="text-yellow-500">[${pcCost(s.cost, d => { d.step1 = s.key; if (s.key === 'hpPool') d.addSecondType = false; }, pcDraft.step1 === s.key)}]</span></div><div class="text-[10px] text-slate-500 leading-tight">${pcIsNpc() ? String(s.desc).replace(/ XP\b/g, '') : s.desc}</div></div>
        </label>
        ${s.key === 'atkSave' ? pcStep1Extra() : ''}
        ${s.key === 'saveHalves' && pcDraft.step1 === 'saveHalves' ? `<div class="bg-slate-900/60 border border-purple-800/60 rounded p-2 mt-1 space-y-1.5">${pcSaveAttrRow()}</div>` : ''}
    `).join('');
}

function pcRenderStep2() {
    document.getElementById('pcStep2Options').innerHTML = window.apxStep2Html(pcDraft, { pre: 'pc', price: (xp, mut, sel) => pcCost(xp, mut, sel) });
}

function pcRenderStep3() {
    let t = window.pcCalcXP(pcDraft);
    let total = pcIsNpc() ? `Power: Lvl ${t.level} · ${pcTpFor(pcDraft)} TP` : `Power total: ${t.total} XP (Lvl ${t.level})`;
    document.getElementById('pcStep3Options').innerHTML = window.apxStep3Html(pcDraft, { pre: 'pc', price: x => x + ' XP', total });
}

function pcRenderStep4() {
    let t = window.pcCalcXP(pcDraft);
    let dieRows = POWER_DIE_STEPS.map(step => `
        <div class="flex items-center justify-between bg-slate-900 border border-slate-700 rounded px-3 py-1.5">
            <span class="text-xs font-bold text-white">${step} <span class="text-[10px] text-slate-500">(${pcIsNpc() ? 'next die: ' + pcCost(0, d => { d.dmg[step] = (d.dmg[step] || 0) + 1; }) : POWER_DIE_COSTS[step] + ' XP/die' + (pcDraft.step1 === 'guaranteed' ? ', x2 Guaranteed Hit' : '')})</span></span>
            <div class="flex items-center gap-2">
                <button onclick="window.pcSetDie('${step}', -1)" class="w-6 h-6 rounded bg-slate-700 hover:bg-slate-600 text-white font-bold">-</button>
                <span class="w-6 text-center font-bold text-sm ${pcDraft.dmg[step] > POWER_MAX_DICE_PER_STEP ? 'text-red-400' : 'text-white'}" ${pcDraft.dmg[step] > POWER_MAX_DICE_PER_STEP ? `data-tip="Max ${POWER_MAX_DICE_PER_STEP} dice per die step. Lower this to save."` : ''}>${pcDraft.dmg[step]}</span>
                ${(o => o ? `<button disabled title="A power uses one die size: remove its ${o} dice first" class="w-6 h-6 rounded bg-slate-800 text-slate-600 font-bold">+</button>` : `<button onclick="window.pcSetDie('${step}', 1)" class="w-6 h-6 rounded bg-amber-700 hover:bg-amber-600 text-white font-bold">+</button>`)(POWER_DIE_STEPS.find(st => st !== step && (pcDraft.dmg[st] || 0) > 0))}
            </div>
        </div>
    `).join('');

    let verb = pcDraft.isHealing ? 'healing' : 'damage';
    document.getElementById('pcStep4Dice').innerHTML = dieRows;
    document.getElementById('pcStep4Extras').innerHTML = (window.pcSwStep4Note ? window.pcSwStep4Note(t.level) : '') + `
        <label class="flex items-center gap-2 bg-slate-900 border border-slate-700 rounded p-2 text-xs text-white cursor-pointer">
            <input type="checkbox" ${pcDraft.isHealing ? 'checked' : ''} onchange="window.pcSetHealing(this.checked)"> This power Heals instead of dealing Damage
        </label>
        ${!pcDraft.isHealing ? `
        <div class="flex items-center gap-2 bg-slate-900 border border-slate-700 rounded p-2">
            <span class="text-xs text-white font-bold">Damage Type:</span>
            <select onchange="window.pcSetDmgType(this.value)" ${pcDraft.step1 === 'hpPool' ? 'disabled' : ''} class="bg-slate-800 text-xs ${pcDraft.step1 === 'hpPool' ? 'opacity-50 cursor-not-allowed' : ''}">
                ${DMG_TYPES.map(t => `<option value="${t}" ${pcDraft.dmgType===t?'selected':''}>${t}</option>`).join('')}
            </select>
            ${pcDraft.step1 === 'hpPool' ? '<span class="text-[9px] text-slate-500">(HP Capacity Pool doesn\'t deal typed damage)</span>' : pcDraft.dmgTypeOnUse ? '<span class="text-[9px] text-slate-500">(the type offered first)</span>' : ''}
        </div>
        <label class="flex items-center gap-2 bg-slate-900 border border-slate-700 rounded p-2 text-xs text-white cursor-pointer" ${pcDraft.step1 === 'hpPool' ? 'style="opacity:.4"' : ''}>
            <input type="checkbox" data-pc-typeonuse ${pcDraft.dmgTypeOnUse ? 'checked' : ''} ${pcDraft.step1 === 'hpPool' ? 'disabled' : ''} onchange="window.pcToggleTypeOnUse(this.checked)"> Choose the damage type each time it's used${pcDraft.addSecondType ? ' (both types)' : ''} [${pcDraft.dmgTypeOnUse ? pcCostOn('+10', d => { d.dmgTypeOnUse = false; }) : pcCost('+10', d => { d.dmgTypeOnUse = true; })}]
        </label>
        <label class="flex items-center gap-2 bg-slate-900 border border-slate-700 rounded p-2 text-xs text-white cursor-pointer">
            <input type="checkbox" ${pcDraft.addSecondType ? 'checked' : ''} ${pcDraft.step1 === 'hpPool' ? 'disabled' : ''} onchange="window.pcToggleSecondType(this.checked)"> Add a second damage type, splitting the dice [${pcDraft.addSecondType ? pcCostOn('+5', d => { d.addSecondType = false; }) : pcCost('+5', d => { d.addSecondType = true; })}]
        </label>
        ${pcDraft.addSecondType ? (() => {
            let total = pcDiceTotal(pcDraft), split = window.apxDmgSplit ? window.apxDmgSplit(pcDraft) : null;
            return `
        <div class="flex flex-wrap items-center gap-2 bg-slate-900 border border-slate-700 rounded p-2">
            <span class="text-xs text-white font-bold">Second Damage Type:</span>
            <select onchange="window.pcSetSecondDmgType(this.value)" class="bg-slate-800 text-xs">
                ${DMG_TYPES.map(t => `<option value="${t}" ${pcDraft.secondDmgType===t?'selected':''}>${t}</option>`).join('')}
            </select>
            <div class="w-full text-[10px] text-slate-400">Which dice deal which type: ◀ ▶ moves one die of that size between them.</div>
            ${window.apxSplitRowsHtml(pcDraft, 'window.pcSetSplitDie')}
            <div class="w-full text-[10px] ${split ? 'text-emerald-300' : 'text-red-400'}">${split ? 'Rolls as ' + window.apxDmgSplitText(split) + ' (each type rolled separately)' : total < 2 ? 'Add at least 2 damage dice to split them.' : 'Each damage type needs at least one die.'}</div>
        </div>`; })() : ''}` : ''}
        <label class="flex items-center gap-2 bg-slate-900 border border-slate-700 rounded p-2 text-xs text-white cursor-pointer">
            <input type="checkbox" ${pcDraft.addFlatDmgPerDie ? 'checked' : ''} onchange="window.pcToggleFlatDmg(this.checked)"> +1 ${verb} per die [${pcIsNpc() ? (pcDraft.addFlatDmgPerDie ? pcCostOn(0, d => { d.addFlatDmgPerDie = false; }) : pcCost(0, d => { d.addFlatDmgPerDie = true; })) : `1 XP/die -- ${t.totalDiceCount} XP`}]
        </label>
        <label class="flex items-center gap-2 bg-slate-900 border border-slate-700 rounded p-2 text-xs text-white cursor-pointer">
            <input type="checkbox" ${pcDraft.addAttrToDmg ? 'checked' : ''} onchange="window.pcToggleAttrToDmg(this.checked)"> Add Power Attribute modifier to ${verb} [${pcDraft.addAttrToDmg ? pcCostOn('+10', d => { d.addAttrToDmg = false; }) : pcCost('+10', d => { d.addAttrToDmg = true; })}]
        </label>
    `;
}

function pcRenderUtilityTier(tier, label, colorClass) {
    if (!(POWER_UTILITY[tier] || []).length) return '';
    if (!pcDraft.utility[tier]) pcDraft.utility[tier] = {};
    let mythicOn = !!pcMythic(pcDraft);
    let rows = POWER_UTILITY[tier].filter(u => !u.legacy || ((pcDraft.utility[tier] || {})[u.key] || 0) > 0).map(u => {
        let count = pcDraft.utility[tier][u.key] || 0;
        let sumBlock = u.key === 'summonCreature' ? pcSummonBlock() : '';
        if (u.key === 'summonCreature' && count > 0) pcSlots().forEach((x, i) => { let m = pcSummonMaxTier(i); if ((x.tier || 1) > m) window.apxSummonSet(pcDraft, i, { tier: m }); });
        let blocked = (mythicOn && tier !== 'mythic') || !!sumBlock;
        return `
            <div class="flex items-center justify-between bg-slate-900 border ${count && tier === 'mythic' ? 'border-amber-400' : 'border-slate-700'} rounded px-2 py-1.5 gap-2 ${blocked ? 'opacity-40' : ''}">
                <div class="flex-1 text-[10px] text-slate-300 leading-tight">${u.rep ? '<b class="text-amber-400">*</b>' : ''}${u.label}${u.rep ? ` <span class="text-slate-500">(repeatable, up to its Level${count ? `: ${count} of ${pcRepCap()}` : ''})</span>${count > window.pcCalcXP(pcDraft).level ? ` <span class="text-amber-400 font-bold">needs Level ${count}</span>` : ''}` : ''}${sumBlock ? `<div class="text-red-400">${sumBlock}</div>` : ''}${pcIsNpc() && (u.rep || count < 1) ? ` <span class="text-yellow-500 font-bold">[${pcCost(0, d => { d.utility[tier][u.key] = (d.utility[tier][u.key] || 0) + 1; })}]</span>` : ''}</div>
                <div class="flex items-center gap-1 shrink-0">
                    <button onclick="window.pcSetUtilityCount('${tier}','${u.key}', -1)" ${count<=0?'disabled':''} class="w-5 h-5 rounded ${count<=0?'bg-slate-800 text-slate-600':'bg-slate-700 hover:bg-slate-600 text-white'} text-xs font-bold">-</button>
                    <span class="w-5 text-center text-xs font-bold text-white">${count}</span>
                    <button onclick="window.pcSetUtilityCount('${tier}','${u.key}', 1)" ${((!u.rep && count>=1) || blocked)?'disabled':''} class="w-5 h-5 rounded ${((!u.rep && count>=1) || blocked)?'bg-slate-800 text-slate-600':'bg-amber-700 hover:bg-amber-600 text-white'} text-xs font-bold" ${sumBlock ? `title="${sumBlock.replace(/"/g, '&quot;')}"` : blocked ? 'title="A power with a Mythic Utility can\'t contain any other utilities"' : tier === 'mythic' && !count ? 'title="Replaces any other utilities in this power"' : ''}>+</button>
                </div>
            </div>
        ` + (count > 0 && ((window.APX_POWER_COND_UTILS || {})[u.key] || u.key === 'woundOneLimb') ? pcCondPickRows(u.key, count) : '') + (u.key === 'summonCreature' && count > 0 ? pcSummonRows() : '') + (u.key === 'summonWeapon' && count > 0 && window.pcSwRowsHtml ? window.pcSwRowsHtml() : '') + (count > 0 && window.pcUtilPickRows ? window.pcUtilPickRows(u.key, count) : '');
    }).join('');
    return `<div class="mb-3" style="break-inside:avoid-column"><div class="text-xs font-black ${colorClass} mb-1.5">${label}</div><div class="space-y-1">${rows}</div></div>`;
}

function pcRenderStep5() {
    let npc = pcIsNpc();
    let discountNote = pcDraft.step1 === 'hpPool' ? `<div class="text-[10px] text-emerald-400 mb-2">HP Capacity Pool: each Utility selection (except Mythic) is ${npc ? 'cheaper' : 'costs 10 XP less (min 0)'} before the AoE multiplier.</div>` : '';
    // Two columns: Minor and Moderate on the left; Major, Master and Mythic on the right
    document.getElementById('pcStep5List').innerHTML = discountNote +
        `<div class="grid grid-cols-1 md:grid-cols-2 gap-x-3 items-start"><div>` +
        pcRenderUtilityTier('minor', npc ? 'Minor Utility' : 'Minor Utility (5 XP each)', 'text-emerald-400') +
        pcRenderUtilityTier('moderate', npc ? 'Moderate Utility' : 'Moderate Utility (15 XP each)', 'text-blue-400') +
        `</div><div>` +
        pcRenderUtilityTier('major', npc ? 'Major Utility' : 'Major Utility (30 XP each)', 'text-purple-400') +
        pcRenderUtilityTier('master', npc ? 'Master Utility' : 'Master Utility (50 XP each)', 'text-red-400') +
        pcRenderUtilityTier('mythic', npc ? 'Mythic Utility' : 'Mythic Utility (130 XP)', 'text-amber-300') +
        `<div class="text-[10px] text-amber-200/80 -mt-2 mb-2 leading-tight">A flat 130 XP (not multiplied by Area of Effect or discounted by HP Capacity Pool). A Mythic power can't contain any other utilities, gets no XP refunded from Steps 6, 7 or 8, and pays double for Duration and AP Modifications.</div>` +
        `</div></div>`;
}

// Banner shown at the top of Steps 6-8 while a Mythic Utility is chosen
function pcMythicBanner(step) {
    let m = pcMythic(pcDraft); if (!m) return '';
    let skipped = (m.skip || []).includes(step);
    let txt = skipped
        ? (step === 6 ? `Skipped: this power's Mythic Utility sets its duration (${m.durationText}). Nothing here costs or refunds anything.` : `Skipped: this power's Mythic Utility replaces AP Modifications (${m.castText}). Nothing here costs or refunds anything.`)
        : step === 8 ? 'Mythic Utility: restrictions can still be part of the power, but they refund no XP.'
        : step === 6 ? 'Mythic Utility: Duration costs are doubled, and Interrupts refund no XP.'
        : 'Mythic Utility: AP Modification costs are doubled, and taking more AP refunds no XP.';
    return `<div class="text-[11px] font-bold text-amber-200 border border-amber-500/60 bg-amber-900/20 rounded p-2 mb-2">${txt}</div>`;
}
// Displayed price of a Step 6/7 option under the Mythic rules (players)
function pcMythicPrice(cost) { return pcMythic(pcDraft) && !pcIsNpc() ? Math.max(0, cost) * 2 : cost; }

function pcRenderStep6() {
    let banner = document.getElementById('pcStep6Mythic');
    if (!banner) { banner = document.createElement('div'); banner.id = 'pcStep6Mythic'; let o = document.getElementById('pcStep6Options'); o.parentNode.insertBefore(banner, o); }
    banner.innerHTML = pcMythicBanner(6);
    pcRenderEscapeSave();
    let skip6 = pcStepSkipped(6);
    document.getElementById('pcStep6Options').style.display = skip6 ? 'none' : '';
    document.getElementById('pcStep6Mods').style.display = skip6 ? 'none' : '';
    document.getElementById('pcStep6Options').innerHTML = POWER_DURATION.map(d => `
        <label class="flex items-start gap-2 bg-slate-900 border ${pcDraft.duration === d.key ? 'border-purple-500' : 'border-slate-700'} rounded p-2 cursor-pointer">
            <input type="radio" name="pcDuration" class="mt-1" ${pcDraft.duration === d.key ? 'checked' : ''} onchange="window.pcSetDuration('${d.key}')">
            <div><div class="text-xs font-bold text-slate-200">${d.label} <span class="text-yellow-500">[${pcCost(pcMythicPrice(pcDraft.duration === d.key && window.apxDurationCost ? window.apxDurationCost(pcDraft) : d.cost), x => { x.duration = d.key; x.durRev = 2; if (d.key === 'instant') { x.durationMods.dmgInterrupt = false; x.durationMods.actionInterrupt = false; } }, pcDraft.duration === d.key)}]</span></div>${d.desc ? `<div class="text-[10px] text-slate-500 leading-tight">${d.desc}</div>` : ''}</div>
        </label>
    `).join('');
    // Channeling: which step it repeats (asked only when the power has both)
    let chanHtml = '';
    if (pcDraft.duration === 'channel') {
        let co = window.apxChannelOptions(pcDraft), cur = window.apxChannelStep(pcDraft);
        if (cur && pcDraft.channelStep !== cur && !(co.dmg && co.util)) pcDraft.channelStep = cur;   // only one to repeat
        let opt = (k, label, ok) => `<label class="flex items-center gap-1.5 text-xs ${ok ? 'cursor-pointer text-slate-200' : 'opacity-40'}"><input type="radio" name="pcChannelStep" ${pcDraft.channelStep === k && ok ? 'checked' : ''} ${ok ? '' : 'disabled'} onchange="window.pcSetChannelStep('${k}')"> ${label}</label>`;
        chanHtml = `<div class="bg-slate-900 border ${co.dmg && co.util && !['dmg', 'util'].includes(pcDraft.channelStep) ? 'border-red-500' : 'border-purple-700'} rounded p-2 mb-1">
            <div class="text-xs font-bold text-purple-200 mb-1">Channeling repeats</div>
            <div class="flex flex-wrap gap-3">${opt('dmg', `Damage${pcDraft.isHealing ? ' / Healing' : ''} (Step 4)`, co.dmg)}${opt('util', 'Utility (Step 5)', co.util)}</div>
            <div class="text-[10px] text-slate-500 leading-tight mt-1">Each turn while it lasts, Channel (half its AP, rounded down, at least 1) reapplies this to the same target, without another Power Slot.</div></div>`;
    }
    let interruptsAllowed = pcDurationAllowsInterrupts(pcDraft.duration);
    let incap = pcSaveInfo().incap, noDi = window.apxNoDmgInterrupt(pcDraft);
    document.getElementById('pcStep6Mods').innerHTML = chanHtml + POWER_DURATION_MODS.map(m => {
        let ok = interruptsAllowed && !(m.key === 'actionInterrupt' && incap.length) && !(m.key === 'dmgInterrupt' && noDi.length);
        let why = m.key === 'actionInterrupt' && incap.length ? `<div class="text-[10px] text-amber-400 leading-tight">Not with ${incap.map(c => c.charAt(0).toUpperCase() + c.slice(1)).join(' or ')}: an Incapacitated creature can't spend AP.</div>`
            : m.key === 'dmgInterrupt' && noDi.length ? `<div class="text-[10px] text-amber-400 leading-tight">Not on a power with the ${noDi.join(' or ')} Utility (Step 5).</div>` : '';
        return `
        <label class="flex items-start gap-2 bg-slate-900 border border-slate-700 rounded p-2 ${ok ? 'cursor-pointer' : 'opacity-40'}">
            <input type="checkbox" class="mt-1" ${pcDraft.durationMods[m.key] ? 'checked' : ''} ${ok ? '' : 'disabled'} onchange="window.pcToggleDurationMod('${m.key}', this.checked)">
            <div><div class="text-xs font-bold text-slate-200">${m.label} <span class="text-emerald-400">[${pcDraft.durationMods[m.key] ? pcCostOn(pcMythicPrice(m.cost), x => { x.durationMods[m.key] = false; }) : pcCost(pcMythicPrice(m.cost), x => { x.durationMods[m.key] = true; })}]</span></div><div class="text-[10px] text-slate-500 leading-tight">${m.desc}</div>${why}</div>
        </label>`;
    }).join('');
    if (!interruptsAllowed) {
        document.getElementById('pcStep6Mods').innerHTML += '<div class="text-[10px] text-amber-400 mt-1">Interrupts require a Duration of 1 Minute or longer.</div>';
    }
}

function pcRenderStep7() {
    let banner = document.getElementById('pcStep7Mythic');
    if (!banner) { banner = document.createElement('div'); banner.id = 'pcStep7Mythic'; let o = document.getElementById('pcStep7Options'); o.parentNode.insertBefore(banner, o); }
    banner.innerHTML = pcMythicBanner(7);
    document.getElementById('pcStep7Options').style.display = pcStepSkipped(7) ? 'none' : '';
    let cur = window.apxPowerApKey ? window.apxPowerApKey(pcDraft) : pcDraft.apMod;
    let esc = t => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
    let row = a => `
        <label class="flex items-start gap-2 bg-slate-900 border ${cur === a.key ? 'border-purple-500' : 'border-slate-700'} rounded p-2 cursor-pointer" data-apmod="${a.key}">
            <input type="radio" name="pcApMod" class="mt-0.5" ${cur === a.key ? 'checked' : ''} onchange="window.pcSetApMod('${a.key}')">
            <div class="flex-1 min-w-0"><span class="text-xs font-bold text-slate-200">${a.label}</span>${a.desc ? `<div class="text-[10px] text-slate-500 leading-tight">${a.desc}</div>` : ''}</div>
            <span class="text-[10px] ${a.cost < 0 ? 'text-slate-500' : 'text-yellow-500'} ml-auto shrink-0">${pcCost(pcMythicPrice(a.cost), x => { x.apMod = a.key; delete x.apReaction; }, cur === a.key)}</span>
        </label>
        ${a.reaction && cur === a.key ? `<div class="bg-slate-900/60 border ${String(pcDraft.reactionTrigger || '').trim() ? 'border-purple-800/60' : 'border-red-500/70'} rounded p-2 -mt-1">
            <div class="text-[10px] ${String(pcDraft.reactionTrigger || '').trim() ? 'text-slate-400' : 'text-red-400'} font-bold mb-1">Trigger: when can it be used?</div>
            <input type="text" data-pc-trigger value="${esc(pcDraft.reactionTrigger || '')}" oninput="window.pcSetReactionTrigger(this.value)" placeholder="When a creature within 3 squares attacks me…" class="w-full bg-slate-800 border-slate-600 text-xs">
            <div class="text-[9px] text-slate-500 mt-1">It can't be changed without making a new power.</div></div>` : ''}`;
    // AP cost: − and + (1 AP up to the caster's own AP); or Reaction; or a Lengthy Cast Time (dropdown)
    let apN = /^ap(\d+)$/.exec(cur), n = apN ? parseInt(apN[1]) : (pcDraft._lastAp || 4), cap = pcCasterApCap();
    let lengthy = POWER_AP_MODS.filter(a => a.alt && a.cast), lenCur = lengthy.find(a => a.key === cur);
    let btn = (d, ok) => `<button type="button" onclick="window.pcSetApCount(${d})" ${ok ? '' : 'disabled'} class="w-6 h-6 rounded text-sm font-bold ${ok ? (d < 0 ? 'bg-slate-700 hover:bg-slate-600' : 'bg-amber-700 hover:bg-amber-600') + ' text-white' : 'bg-slate-800 text-slate-600'}" title="${d < 0 ? 'One AP less (costs 10 XP below 4)' : 'One AP more (refunds 5 XP above 4)'}">${d < 0 ? '−' : '+'}</button>`;
    let apCostTxt = pcCost(pcMythicPrice(window.apxPowerApCost ? window.apxPowerApCost(n) : 0), x => { x.apMod = 'ap' + n; delete x.apReaction; }, !!apN);
    let box = (on, inner) => `<div class="flex items-start gap-2 bg-slate-900 border ${on ? 'border-purple-500' : 'border-slate-700'} rounded p-2">${inner}</div>`;
    document.getElementById('pcStep7Options').innerHTML =
        box(!!apN, `<input type="radio" name="pcApMod" class="mt-1" ${apN ? 'checked' : ''} onchange="window.pcSetApMod('ap${n}')">
            <div class="flex-1 min-w-0"><div class="flex items-center gap-2 flex-wrap" data-pc-apcount>
                <span class="text-xs font-bold text-slate-200">AP cost</span>${btn(-1, n > 1)}<span class="w-12 text-center text-sm font-black text-white">${n} AP</span>${btn(1, n < cap)}
                <span class="text-[10px] ${(window.apxPowerApCost ? window.apxPowerApCost(n) : 0) < 0 ? 'text-slate-500' : 'text-yellow-500'} ml-auto">${apN ? (pcIsNpc() ? '' : (n === 4 ? 'default' : (n < 4 ? `+${(4 - n) * 10} XP` : `-${(n - 4) * 5} XP`))) : apCostTxt}</span></div>
            <div class="text-[10px] text-slate-500 leading-tight mt-0.5" data-pc-apcap>4 AP by default. Each AP less costs 10 XP; each AP over 4 refunds 5 XP. Up to ${cap} AP: twice the ${pcTurnAp()} AP ${pcTarget === 'player' ? 'you gain' : pcTarget === 'item' || pcTarget === 'lib' ? 'a caster gains' : 'the creature gains'} at the start of a turn (AP can be banked, so a big power is worth waiting for).${n > cap ? ` <b class="text-red-400">This power costs ${n} AP: lower it to ${cap} AP or less.</b>` : ''}</div></div>`)
        + `<div class="text-[10px] text-slate-400 font-bold mt-3 mb-1">Or one of these instead</div>`
        + POWER_AP_MODS.filter(a => a.alt && a.reaction).map(row).join('')
        + box(!!lenCur, `<input type="radio" name="pcApMod" class="mt-1" ${lenCur ? 'checked' : ''} onchange="window.pcSetApMod('${(lenCur || lengthy[0]).key}')">
            <div class="flex-1 min-w-0"><div class="flex items-center gap-2 flex-wrap"><span class="text-xs font-bold text-slate-200">Lengthy Cast Time</span>
                <select data-pc-lengthy onchange="window.pcSetApMod(this.value)" class="bg-slate-800 border-slate-600 text-xs">
                    ${lenCur ? '' : '<option value="" selected>Choose a length…</option>'}${lengthy.map(a => `<option value="${a.key}" ${cur === a.key ? 'selected' : ''}>${a.label.replace(/^Lengthy Cast Time:\s*/, '')} (${pcIsNpc() ? pcCost(pcMythicPrice(a.cost), x => { x.apMod = a.key; delete x.apReaction; }, cur === a.key) : a.cost + ' XP'})</option>`).join('')}</select>
                <span class="text-[10px] text-slate-500">the power's AP cost stays 4</span></div>
            <div class="text-[10px] text-slate-500 leading-tight mt-0.5">${POWER_LENGTHY_DESC}</div></div>`);
}

// Overexertion: who gains the Fatigue when the power ends
function pcOxWhoRow() {
    let good = window.apxPowerBeneficial ? window.apxPowerBeneficial(pcDraft) : false, cur = pcDraft.oxWho === 'target' && good ? 'target' : 'self';
    let opt = (v, txt, dis) => `<label class="inline-flex items-center gap-1 mr-3 ${dis ? 'opacity-40' : 'cursor-pointer'}" onclick="event.stopPropagation()"><input type="radio" name="pcOxWho" value="${v}" ${cur === v ? 'checked' : ''} ${dis ? 'disabled' : ''} onchange="window.pcSetOxWho('${v}')"> ${txt}</label>`;
    return `<div class="mt-1 text-[10px] text-slate-300" data-ox-who><b class="text-amber-300">Who gains the Fatigue:</b> ${opt('self', pcIsNpc() ? 'the creature using it' : 'you (the power\'s user)', false)}${opt('target', 'its target (each one)', !good)}
        <div class="text-[9px] text-slate-500">${good ? 'Its target gains the level of Fatigue when the power ends (an Instant power: once it\'s used).' : 'Only a power with beneficial Utilities or healing can give its target the Fatigue, not one that only deals damage, debuffs or harms.'}</div></div>`;
}
function pcRenderStep8() {
    let mrDef = POWER_REFUNDS.find(r => r.key === 'minorRestriction');
    let mrCount = pcDraft.refunds.minorRestriction || 0;
    let minorRestrictionRow = `
        <div class="flex items-center justify-between bg-slate-900 border border-slate-700 rounded p-2 gap-2">
            <div class="flex-1"><div class="text-xs font-bold text-slate-200">${mrDef.label} <span class="text-emerald-400">[${pcIsNpc() ? 'next: ' + pcCost(0, x => { x.refunds.minorRestriction = (x.refunds.minorRestriction || 0) + 1; }) : mrDef.cost + ' XP each'}]</span> <span class="text-slate-600">(repeatable -- stack distinct clauses like Verbal, Somatic, etc.)</span></div><div class="text-[10px] text-slate-500 leading-tight">${mrDef.desc}</div></div>
            <div class="flex items-center gap-1 shrink-0">
                <button onclick="window.pcSetMinorRestriction(-1)" ${mrCount<=0?'disabled':''} class="w-6 h-6 rounded ${mrCount<=0?'bg-slate-800 text-slate-600':'bg-slate-700 hover:bg-slate-600 text-white'} font-bold">-</button>
                <span class="w-6 text-center font-bold text-sm text-white">${mrCount}</span>
                <button onclick="window.pcSetMinorRestriction(1)" class="w-6 h-6 rounded bg-amber-700 hover:bg-amber-600 text-white font-bold">+</button>
            </div>
        </div>
    `;
    let sumConc = !!(window.apxSummonNeedsConc && window.apxSummonNeedsConc(pcDraft));   // (a summon's Concentration: required, refunds nothing)
    let checkboxRows = POWER_REFUNDS.filter(r => r.key !== 'minorRestriction').map(r => r.key === 'concentration' && sumConc ? `
        <label class="flex items-start gap-2 bg-slate-900 border border-slate-700 rounded p-2" data-pc-sumconc>
            <input type="checkbox" class="mt-1" checked disabled>
            <div><div class="text-xs font-bold text-slate-200">${r.label} <span class="text-slate-400">[Required by Summon a Creature: refunds nothing]</span></div><div class="text-[10px] text-slate-500 leading-tight">${r.desc}</div></div>
        </label>` : `
        <label class="flex items-start gap-2 bg-slate-900 border border-slate-700 rounded p-2 cursor-pointer">
            <input type="checkbox" class="mt-1" ${pcDraft.refunds[r.key] ? 'checked' : ''} onchange="window.pcToggleRefund('${r.key}', this.checked)">
            <div><div class="text-xs font-bold text-slate-200">${r.label} <span class="text-emerald-400">[${pcDraft.refunds[r.key] ? pcCostOn(r.cost, x => { x.refunds[r.key] = false; }) : pcCost(r.cost, x => { x.refunds[r.key] = true; })}]</span></div><div class="text-[10px] text-slate-500 leading-tight">${r.desc}</div>${r.key === 'overexertion' && pcDraft.refunds.overexertion ? pcOxWhoRow() : ''}</div>
        </label>
    `).join('');
    let costlyRow = `
        <label class="flex items-center gap-2 bg-slate-900 border border-slate-700 rounded p-2">
            <span class="text-xs font-bold text-slate-200">Costly (requires a rare/expensive item):</span>
            <select onchange="window.pcSetCostly(this.value)" class="bg-slate-800 text-xs ml-auto">
                <option value="0" ${pcDraft.refunds.costly===0?'selected':''}>Not Costly</option>
                ${[[-5,'minor item'],[-10,''],[-15,''],[-20,'rare item']].map(([v, note]) =>
                    `<option value="${v}" ${pcDraft.refunds.costly===v?'selected':''}>${pcIsNpc() ? (note || 'Costly ' + (-v/5)) + ' — ' + pcCost(v, x => { x.refunds.costly = v; }, pcDraft.refunds.costly === v) : v + ' XP' + (note ? ' (' + note + ')' : '')}</option>`).join('')}
            </select>
        </label>
    `;
    document.getElementById('pcStep8Options').innerHTML = pcMythicBanner(8) + minorRestrictionRow + checkboxRows + costlyRow;
}

function pcRenderStep9() {
    let summary = pcBuildTextSummary();
    document.getElementById('pcStep9Reference').innerHTML = `
        A/S: ${summary.atk} | R/A: ${summary.rng} | D/H: ${summary.dmg} | Duration: ${summary.durationText}${summary.restrictionText ? ' | Restrictions: ' + summary.restrictionText : ''}${summary.utilityText ? '<br>Effects: ' + summary.utilityText : ''}
    `;
    let ta = document.getElementById('pcFlavorText');
    if (ta && ta.value !== pcDraft.flavorText) ta.value = pcDraft.flavorText;
}

function pcStyleBtn(btn) {
    btn.className = btn.disabled
        ? 'px-4 py-2 rounded bg-slate-700 text-slate-500 cursor-not-allowed text-sm font-bold transition'
        : 'px-4 py-2 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold transition shadow-lg';
}

function pcRenderSummary() {
    pcRenderSummaryCore();
    // The saving throw rules: a power missing its save attribute, Condition choice or a passable
    // Escape Save can't be saved until that's fixed
    let probs = pcRulesProblems();
    let host = document.getElementById('pcCapNote');
    let box = document.getElementById('pcRulesNote');
    if (!box && host) {
        box = document.createElement('div'); box.id = 'pcRulesNote';
        box.style.cssText = 'border:1px solid #ef4444;background:rgba(239,68,68,.12);color:#fecaca;border-radius:.4rem;padding:.4rem .6rem;font-size:11px;font-weight:700;margin-top:.4rem;line-height:1.35';
        host.parentNode.insertBefore(box, host.nextSibling);
    }
    if (box) { box.style.display = probs.length ? '' : 'none'; box.innerHTML = probs.map(x => '• ' + String(x).replace(/</g, '&lt;')).join('<br>'); }
    if (probs.length) ['pcBtnFinish', 'pcBtnSaveChanges', 'pcBtnSaveAsNew'].forEach(id => { let b = document.getElementById(id); if (b) { b.disabled = true; pcStyleBtn(b); } });
}
function pcRenderSummaryCore() {
    let t = window.pcCalcXP(pcDraft);
    let maxLevel = pcTarget !== 'player' ? 5 : pcMaxUnlockedLevel();
    let diceOver = POWER_DIE_STEPS.filter(st => (pcDraft.dmg[st] || 0) > POWER_MAX_DICE_PER_STEP);
    // One die size per power (no more 4d4 + 2d6)
    let mixed = POWER_DIE_STEPS.filter(st => (pcDraft.dmg[st] || 0) > 0);
    if (mixed.length > 1) diceOver.push('mixed');
    // AP cost over twice the caster's turn AP (Step 7) blocks saving too
    let apMatch = /^ap(\d+)$/.exec(String(window.apxPowerApKey ? window.apxPowerApKey(pcDraft) : pcDraft.apMod || ''));
    let apOver = apMatch && parseInt(apMatch[1]) > pcCasterApCap() ? parseInt(apMatch[1]) : 0;
    if (apOver) diceOver.push('ap');
    let overCap = t.level > maxLevel || diceOver.length > 0;
    let sumXpEl = document.getElementById('pcSumXp');
    let sumXpLbl = sumXpEl.previousElementSibling;
    if (pcIsNpc()) {
        sumXpEl.innerText = pcTpFor(pcDraft) + ' TP';
        if (sumXpLbl) sumXpLbl.innerText = pcTarget === 'item' ? 'TP Value (free on an item)' : pcTarget === 'lib' ? 'TP Cost (on an NPC)' : 'TP Cost';
    } else {
        sumXpEl.innerText = t.total + ' XP';
        if (sumXpLbl) sumXpLbl.innerText = 'Total XP Cost';
    }
    // Step intro text: no XP wording for NPC powers
    [['pcStep7', 'Powers cost 4 AP by default. Spend XP to lower it, or take more AP to refund some.', 'Powers cost 4 AP by default. Lower it (raises the TP cost), take more AP (can lower it), or make it a Reaction or give it a Lengthy Cast Time.'],
     ['pcStep8', 'Add restrictions and hindrances to refund XP and increase potency elsewhere.', 'Add restrictions and hindrances to lower the power\'s Level and TP cost.']]
        .forEach(([id, playerTxt, npcTxt]) => {
            let p = document.querySelector('#' + id + ' p'); if (!p) return;
            if (!p.dataset.playerText) p.dataset.playerText = p.textContent.trim() || playerTxt;
            p.textContent = pcIsNpc() ? npcTxt : p.dataset.playerText;
        });
    document.getElementById('pcSumLevel').innerText = 'Level ' + t.level;
    document.getElementById('pcSumLevel').className = t.level > maxLevel ? 'text-lg font-black text-red-400' : 'text-lg font-black text-white';
    let apK = window.apxPowerApKey ? window.apxPowerApKey(pcDraft) : pcDraft.apMod;
    let apM = POWER_AP_MODS.find(a => a.key === apK) || {};
    document.getElementById('pcSumAp').innerText = pcStepSkipped(7) ? '1 min cast' : apM.reaction ? 'Reaction' : apM.cast ? `${t.ap} AP · ${apM.cast} cast` : t.ap + ' AP';

    // Sacrifice + healing: legal, but the caster can't be healed by it
    let warn = document.getElementById('pcWarnNote');
    let capHost = document.getElementById('pcCapNote');
    if (!warn && capHost) {
        warn = document.createElement('div');
        warn.id = 'pcWarnNote';
        warn.style.cssText = 'border:1px solid #d97706;background:rgba(217,119,6,.14);color:#fde68a;border-radius:.4rem;padding:.4rem .6rem;font-size:11px;font-weight:700;margin-top:.4rem;line-height:1.35';
        capHost.parentNode.insertBefore(warn, capHost.nextSibling);
    }
    if (warn) {
        let clash = pcDraft.isHealing && pcDraft.refunds && pcDraft.refunds.sacrifice;
        warn.style.display = clash ? '' : 'none';
        warn.textContent = clash ? 'Heads up: this power heals but has the Sacrifice refund. Sacrifice stops the caster regaining HP from any source (including this power) until the start of their next turn, so it can heal others, but not the caster.' : '';
    }
    let capNote = document.getElementById('pcCapNote');
    if (diceOver.length) {
        capNote.classList.remove('hidden');
        let dOver = diceOver.filter(st => st !== 'ap' && st !== 'mixed');
        capNote.innerText = [dOver.length ? `Max ${POWER_MAX_DICE_PER_STEP} dice per die step. Lower ${dOver.map(st => pcDraft.dmg[st] + st).join(', ')} in Step 4 to save this power.` : '',
            diceOver.includes('mixed') ? `A power uses one die size. It has ${mixed.map(st => pcDraft.dmg[st] + st).join(' + ')}: keep one of them in Step 4 to save this power.` : '',
            apOver ? `This power costs ${apOver} AP; the most is ${pcCasterApCap()} AP (twice the ${pcTurnAp()} AP gained each turn). Lower it in Step 7 to save this power.` : ''].filter(Boolean).join(' ');
    } else if (overCap) {
        capNote.classList.remove('hidden');
        capNote.innerText = `This power is Level ${t.level}, but you can only use up to Level ${maxLevel} Powers. Reduce its XP total to ${POWER_LEVEL_TABLE[maxLevel-1] ? POWER_LEVEL_TABLE[maxLevel-1].max : 0} or less.`;
    } else {
        capNote.classList.add('hidden');
    }

    let atLastStep = pcStep === PC_LAST_STEP;
    let finishBtn = document.getElementById('pcBtnFinish');
    let saveChangesBtn = document.getElementById('pcBtnSaveChanges');
    let saveAsNewBtn = document.getElementById('pcBtnSaveAsNew');

    let showFinish = atLastStep && pcEditIndex === null;
    let showEditPair = atLastStep && pcEditIndex !== null;
    finishBtn.style.display = showFinish ? 'block' : 'none';
    saveChangesBtn.style.display = showEditPair ? 'block' : 'none';
    saveAsNewBtn.style.display = showEditPair ? 'block' : 'none';

    if (pcTarget !== 'player') {
        if (pcTarget === 'item' || pcTarget === 'lib') {
            // Item and Library powers: nothing to pay, just save it onto the item (or into the Library)
            if (showFinish) { finishBtn.innerText = pcTarget === 'lib' ? 'Add to Library' : 'Add Power to Item'; finishBtn.disabled = diceOver.length > 0; pcStyleBtn(finishBtn); }
            if (showEditPair) {
                saveChangesBtn.innerText = pcTarget === 'lib' ? 'Save to Library' : 'Save Changes'; saveChangesBtn.disabled = diceOver.length > 0; pcStyleBtn(saveChangesBtn);
                saveAsNewBtn.innerText = 'Save as New'; saveAsNewBtn.disabled = diceOver.length > 0; pcStyleBtn(saveAsNewBtn);
            }
            return;
        }
        let tpCost = window.npcPowerTotalTp(t.level, pcDraft.usageType, pcDraft.maxCharges);
        let remaining = window.companionRemainingTp();
        // GM NPCs auto-expand their budget to cover whatever's spent
        // (see ncEnsureTierForSpend), so these buttons are never blocked
        // by "not enough TP" the way a Loyal Companion's are.
        let tpGates = pcTarget !== 'gm';
        if (showFinish) {
            finishBtn.innerText = `Add Power (${tpCost} TP)`;
            finishBtn.disabled = (tpGates && tpCost > remaining) || diceOver.length > 0;
            pcStyleBtn(finishBtn);
        }
        if (showEditPair) {
            let power = getTargetPowers()[pcEditIndex];
            let delta = tpCost - (power.tp || 0);
            let verb = pcRecraftReasons.length ? 'Recraft' : 'Save Changes';
            if (delta > 0) saveChangesBtn.innerText = `${verb} (+${delta} TP)`;
            else if (delta < 0) saveChangesBtn.innerText = `${verb} (${-delta} TP refund)`;
            else saveChangesBtn.innerText = pcRecraftReasons.length ? 'Recraft (Free)' : 'Save Changes (No Cost Change)';
            saveChangesBtn.disabled = (tpGates && delta > remaining) || diceOver.length > 0;
            pcStyleBtn(saveChangesBtn);
            saveAsNewBtn.innerText = `Save as New (${tpCost} TP)`;
            saveAsNewBtn.disabled = (tpGates && tpCost > remaining) || diceOver.length > 0;
            pcStyleBtn(saveAsNewBtn);
        }
        return;
    }

    let unspent = parseInt(document.getElementById('unspentXp') ? document.getElementById('unspentXp').value : 0) || 0;

    if (showFinish) {
        if (pcFreeMode || pcChaFreeCredit?.type === 'new') {
            finishBtn.innerText = 'Claim Free Power';
            finishBtn.disabled = overCap;
        } else {
            finishBtn.innerText = `Learn Power (${t.total} XP)`;
            finishBtn.disabled = overCap || unspent < t.total;
        }
        pcStyleBtn(finishBtn);
    }

    if (showEditPair) {
        let power = getTargetPowers()[pcEditIndex];

        if (power.wasFree && pcChaFreeCredit?.type !== 'upgrade') {
            // free up to the top of the Level it was free at; anything past that is paid (and refunded if it comes back down)
            let delta = Math.max(0, t.total - pcFreeAllowance(power)) - (power.paidXP || 0);
            saveChangesBtn.innerText = delta > 0 ? `Save Changes (+${delta} XP)` : delta < 0 ? `Save Changes (${-delta} XP refund)` : 'Save Changes (Free)';
            saveChangesBtn.disabled = overCap || (delta > 0 && unspent < delta);
        } else if (pcChaFreeCredit?.type === 'upgrade') {
            saveChangesBtn.innerText = `Save Changes (Free Upgrade to Lvl ${pcChaFreeCredit.toLevel})`;
            saveChangesBtn.disabled = overCap;
        } else {
            let delta = t.total - (power.paidXP || 0);
            let verb = pcRecraftReasons.length ? 'Recraft' : 'Save Changes';
            if (delta > 0) saveChangesBtn.innerText = `${verb} (+${delta} XP)`;
            else if (delta < 0) saveChangesBtn.innerText = `${verb} (${-delta} XP refund)`;
            else saveChangesBtn.innerText = pcRecraftReasons.length ? 'Recraft (Free)' : 'Save Changes (No Cost Change)';
            saveChangesBtn.disabled = overCap || (delta > 0 && unspent < delta);
        }
        pcStyleBtn(saveChangesBtn);

        if (pcFreeMode || pcChaFreeCredit?.type === 'upgrade') {
            saveAsNewBtn.innerText = 'Save as New (Free)';
            saveAsNewBtn.disabled = overCap;
        } else {
            saveAsNewBtn.innerText = `Save as New (${t.total} XP)`;
            saveAsNewBtn.disabled = overCap || unspent < t.total;
        }
        pcStyleBtn(saveAsNewBtn);
    }
}

// ------------------------------------------------------------------
// Text summaries for the existing {atk, rng, dmg, desc} power fields
// ------------------------------------------------------------------
function pcBuildTextSummary() {
    let t = window.pcCalcXP(pcDraft);
    let step1Def = POWER_STEP1.find(s => s.key === pcDraft.step1);
    let aoeDef = window.apxPowerAoe(pcDraft);

    let atk = step1Def.label;
    let sAttr = (window.APX_SAVE_ATTRS || []).includes(pcDraft.saveAttr) ? pcDraft.saveAttr + ' ' : '';
    if (pcDraft.step1 === 'saveHalves') atk = sAttr + 'Save Halves';
    if (pcDraft.step1 === 'atkSave') {
        if (pcDraft.atkMode === 'save') atk = sAttr + 'Save Negates';
        else if (pcDraft.atkKind === 'martial' && pcMartialOk()) {
            let w = pcMartialOptions().find(o => o.key === pcDraft.atkWeapon);
            atk = 'Attack Roll (Martial' + (w ? ': ' + w.label : '') + ')';
        } else atk = pcIsNpc() && !pcDraft.atkMode ? step1Def.label : 'Attack Roll (Power Attack)';
    }

    let rng = window.apxPowerRange(pcDraft).label;
    if (aoeDef.key !== 'single') rng += ' / ' + aoeDef.label;

    let dmg = '-';
    if (t.totalDiceCount > 0) {
        let diceStr = POWER_DIE_STEPS.filter(s => pcDraft.dmg[s] > 0).map(s => `${pcDraft.dmg[s]}${s}`).join('+');
        let flat = pcDraft.addFlatDmgPerDie ? `+${t.totalDiceCount}` : '';
        dmg = `${diceStr}${flat} ${pcDraft.isHealing ? '(Heal)' : pcDraft.dmgType}`;
        let split = window.apxDmgSplit ? window.apxDmgSplit(pcDraft) : null;
        if (split) dmg = window.apxDmgSplitText(split);
        else if (pcDraft.addSecondType) dmg += ` + ${pcDraft.secondDmgType}`;
        if (pcDraft.addAttrToDmg) dmg += ' +Attr';
        if (pcDraft.dmgTypeOnUse && !pcDraft.isHealing) dmg += ' (type chosen on use)';
    }

    let utilityBits = [];
    ['minor', 'moderate', 'major', 'master', 'mythic'].forEach(tier => {
        Object.keys(pcDraft.utility[tier] || {}).forEach(key => {
            let entry = (POWER_UTILITY[tier] || []).find(u => u.key === key);
            if (!entry) return;
            let count = pcDraft.utility[tier][key];
            if (!count) return;
            if ((window.APX_POWER_COND_UTILS || {})[key] || key === 'woundOneLimb') {
                // each copy: what it inflicts or ends
                window.apxCondPickKeys(key, count).forEach(pk => {
                    let pick = (pcDraft.condPicks || {})[pk];
                    if (!(pick && pick.mode)) { utilityBits.push(entry.label); return; }
                    let cn = key === 'woundOneLimb' ? 'Wounded (one limb)' : (((typeof CONDITIONS !== 'undefined' ? CONDITIONS : []).find(c => c.id === pick.cond) || {}).name || pick.cond);
                    utilityBits.push((pick.mode === 'end' ? 'Ends ' : 'Inflicts ') + cn);
                });
                return;
            }
            if (key === 'summonWeapon' && window.apxSwSummaryBits) { utilityBits.push(...window.apxSwSummaryBits(pcDraft)); return; }
            // (a Utility with a pick for each copy, e.g. DR or ER: what was picked)
            let pickBits = window.apxUtilPickBits ? window.apxUtilPickBits(pcDraft, key, count) : null;
            if (pickBits) { utilityBits.push(...pickBits); return; }
            utilityBits.push(count > 1 ? `${entry.label} (x${count})` : entry.label);
        });
    });

    let durationDef = POWER_DURATION.find(d => d.key === pcDraft.duration);
    let durationBits = [durationDef.label];
    if (pcDraft.durationMods.dmgInterrupt) durationBits.push('Damage Interrupt');
    if (pcDraft.durationMods.actionInterrupt) durationBits.push('Action Interrupt');
    let mythic = pcMythic(pcDraft);
    if (mythic && (mythic.skip || []).includes(6)) durationBits = [mythic.durationText];
    let sInfo = pcSaveInfo();
    if (sInfo.lasting && sInfo.escapeAttr) durationBits.push('Escape Save: ' + sInfo.escapeAttr);
    if (pcDraft.duration === 'channel' && window.apxChannelStep(pcDraft)) durationBits.push('Channels its ' + (window.apxChannelStep(pcDraft) === 'dmg' ? (pcDraft.isHealing ? 'Healing' : 'Damage') : 'Utility'));
    if (mythic && mythic.castText) utilityBits.push('Casting time: ' + mythic.castText);
    if (!pcStepSkipped(7)) {
        let am = POWER_AP_MODS.find(a => a.key === (window.apxPowerApKey ? window.apxPowerApKey(pcDraft) : pcDraft.apMod)) || {};
        if (am.reaction && String(pcDraft.reactionTrigger || '').trim()) utilityBits.push('Reaction: ' + String(pcDraft.reactionTrigger).trim());
        if (am.cast) utilityBits.push('Lengthy Cast Time: ' + am.cast);
    }

    let refundBits = [];
    let mrCount = pcDraft.refunds.minorRestriction || 0;
    if (mrCount > 0) refundBits.push(mrCount > 1 ? `Minor Restriction (x${mrCount})` : 'Minor Restriction');
    POWER_REFUNDS.filter(r => r.key !== 'minorRestriction').forEach(r => { if (pcDraft.refunds[r.key]) refundBits.push(r.key === 'sacrifice' && pcDraft.isHealing ? 'Sacrifice (cannot heal the caster)' : r.key === 'overexertion' && window.apxOxWho && window.apxOxWho(pcDraft) === 'target' ? 'Overexertion (the target gains the Fatigue)' : r.label); });
    if (pcDraft.refunds.costly) refundBits.push(`Costly (${pcDraft.refunds.costly} XP)`);

    let utilityText = utilityBits.join('; ');
    let durationText = durationBits.join(', ');
    let restrictionText = refundBits.join(', ');

    let descParts = [];
    if (utilityText) descParts.push(utilityText);
    descParts.push('Duration: ' + durationText);
    if (restrictionText) descParts.push('Restrictions: ' + restrictionText);

    return { atk, rng, dmg, desc: descParts.join(' | '), utilityText, durationText, restrictionText };
}

// Applies a Currency-of-XP delta to the unspent pool. Positive = charge,
// negative = refund. Returns false (and applies nothing) if a positive
// charge can't be afforded.
function pcApplyXpDelta(delta) {
    if (delta === 0) return true;
    let unspentEl = document.getElementById('unspentXp');
    let spentEl = document.getElementById('spentXp');
    let unspent = parseInt(unspentEl.value) || 0;
    let spent = parseInt(spentEl.value) || 0;
    if (delta > 0 && unspent < delta) return false;
    unspentEl.value = unspent - delta;
    if (spentEl) spentEl.value = Math.max(0, spent + delta);
    window.updateState('unspentXp', unspent - delta);
    window.updateState('spentXp', Math.max(0, spent + delta));
    let pname = (document.getElementById('pcName')?.value || '').trim() || 'a Power';
    window.apxLogXpSpend?.(delta, delta > 0 ? `Power: ${pname}` : `Power refund: ${pname}`);
    return true;
}

// After an NPC / companion / item power is saved
function pcAfterNpcSave(power) {
    if (pcTarget === 'item') { if (typeof window._pcItemOnChange === 'function') window._pcItemOnChange(); return; }
    if (pcTarget === 'lib') { if (typeof window._pcLibOnChange === 'function') window._pcLibOnChange(power); return; }
    if (pcTarget === 'gm' && window.apxAuth?.enabled && window.apxAuth.saveGmNpcs) window.apxAuth.saveGmNpcs(window.gmNpcs || []).catch(e => console.warn('NPC save failed:', e.message));
    window.recalculateMath();
    if (typeof ncRenderAll === 'function') ncRenderAll();
    // A companion's (or GM NPC's) Summon a Creature power: build its creature next, in the NPC Crafter
    if ((pcTarget === 'companion' || pcTarget === 'gm') && power) pcAfterSummonSave(power);
}

window.finishPowerCrafter = function() {
    if (pcRulesProblems().length) { pcRenderAll(); return; }
    let t = window.pcCalcXP(pcDraft);
    if (pcTarget === 'player') {
        let maxLevel = pcMaxUnlockedLevel();
        if (t.level > maxLevel) return; // guarded by disabled button, but double-check
    }

    let name = document.getElementById('pcName').value || `Crafted Power (Lvl ${t.level})`;
    let summary = pcBuildTextSummary();
    let finalDesc = (pcDraft.flavorText || '').trim() || summary.desc;

    if (pcTarget !== 'player') {
        let tp = pcApplyCompanionTpDelta(t.level, 0, pcDraft.usageType, pcDraft.maxCharges);
        if (tp === null) return;
        getTargetPowers().push({
            name, lvl: t.level, ap: t.ap, atk: summary.atk, rng: summary.rng, dmg: summary.dmg, desc: finalDesc,
            draft: pcSavedDraft(), rulesRev: window.APX_POWER_RULES_REV || 1, tp, isLairAction: pcIsLairAction, isAwakened: pcIsAwakened || undefined,
            usageType: pcDraft.usageType, maxCharges: pcDraft.maxCharges, rechargeOn: pcDraft.rechargeOn,
            attr: pcTarget === 'item' ? (pcDraft.coreAttr || undefined) : undefined
        });
        pcIsLairAction = false; pcIsAwakened = false;
        // A GM NPC's power is kept in the Library too, to give to other NPCs (or put on items)
        if (pcTarget === 'gm' && window.apxLibAdd) { let made = getTargetPowers()[getTargetPowers().length - 1]; try { window.apxLibAdd('power', made, { quiet: true }); } catch (e) { } }
        window.closeModal('powerCrafterModal');
        pcAfterNpcSave(getTargetPowers()[getTargetPowers().length - 1]);
        return;
    }

    // Defense in depth: only actually spend a banked credit if one still
    // exists at the moment of Finish (it could only have changed via a
    // rank-up while this modal was open, which is an edge case, but never
    // silently grant a power for free without a credit to back it).
    let useFree = pcFreeMode && (window.state.freePowersOwed || 0) > 0;
    let useChaFree = pcChaFreeCredit?.type === 'new' && window.state.chaFreePowerLevels.includes(t.level);
    let paidXP = 0;

    if (useChaFree) {
        let idx = window.state.chaFreePowerLevels.indexOf(t.level);
        window.state.chaFreePowerLevels.splice(idx, 1);
    } else if (useFree) {
        window.state.freePowersOwed = Math.max(0, (window.state.freePowersOwed || 0) - 1);
    } else {
        if (!pcApplyXpDelta(t.total)) return;
        paidXP = t.total;
    }

    window.state.powers.push({
        name, lvl: t.level, ap: t.ap, atk: summary.atk, rng: summary.rng, dmg: summary.dmg, desc: finalDesc,
        attr: pcDraft.coreAttr || pcDefaultAttr(), pool: pcDraft.pool || pcDefaultPool(),
        draft: pcSavedDraft(), rulesRev: window.APX_POWER_RULES_REV || 1, wasFree: useFree || useChaFree, paidXP, freeLevel: useFree || useChaFree ? t.level : undefined
    });

    window.closeModal('powerCrafterModal');
    window.recalculateMath();
    pcAfterSummonSave(window.state.powers[window.state.powers.length - 1]);

    // "When done it then asks which Level [X-1] Power to upgrade for
    // free" -- the upgrade offer comes right after finishing the new
    // free Power that unlocked it, not before.
    if (useChaFree) window.pcOfferChaFreeUpgradeIfAny(t.level);
};

window.pcOfferChaFreeUpgradeIfAny = function(justCreatedLevel) {
    let upgradeIdx = window.state.chaFreeUpgrades.findIndex(u => u.toLevel === justCreatedLevel);
    if (upgradeIdx === -1) return; // Rank 1 grants no upgrade; nothing to offer
    let upgrade = window.state.chaFreeUpgrades[upgradeIdx];
    let eligiblePowers = window.state.powers.map((p, idx) => ({ p, idx })).filter(x => x.p.lvl === upgrade.fromLevel);
    if (!eligiblePowers.length) {
        window.showConfirm(`You also have a free upgrade from Level ${upgrade.fromLevel} to Level ${upgrade.toLevel}, but you don't have any Level ${upgrade.fromLevel} Powers yet to upgrade. It'll stay available until you do.`, null, true);
        return;
    }
    document.getElementById('chaUpgradePickerBody').innerHTML = eligiblePowers.map(x => `
        <button onclick="window.pcSelectChaFreeUpgradeTarget(${x.idx})" class="w-full text-left text-xs px-2 py-1.5 rounded border bg-slate-900 text-slate-200 border-slate-700 hover:border-purple-500 mb-1">
            ${x.p.name} (Level ${x.p.lvl})
        </button>
    `).join('');
    window.openModal('chaUpgradePickerModal');
};
window.pcSelectChaFreeUpgradeTarget = function(idx) {
    window.closeModal('chaUpgradePickerModal');
    window.openPowerEditor(idx, 'player');
};

// A power that was free is free up to the top of the Level it was free at (a free Level 1 power: 25 XP). Older free
// powers count from the Level they're at now. Its paidXP is what was paid past that.
function pcFreeLevel(power) { return Math.max(1, Math.min(5, parseInt(power && (power.freeLevel || power.lvl)) || 1)); }
function pcFreeAllowance(power) { let L = pcFreeLevel(power); return (POWER_LEVEL_TABLE.find(l => l.level === L) || POWER_LEVEL_TABLE[0]).max; }
window.pcFreeAllowance = pcFreeAllowance;
// Editing in place. A power that was free stays free up to the top of the Level it was free at; building it past that
// costs the XP over it (and coming back down refunds it). A power that was paid charges (or refunds) only the
// difference between its old and new cost.
window.savePowerChanges = function() {
    if (pcEditIndex === null) return;
    if (pcRulesProblems().length) { pcRenderAll(); return; }
    let t = window.pcCalcXP(pcDraft);
    let targetPowers = getTargetPowers();
    let power = targetPowers[pcEditIndex];

    if (pcTarget !== 'player') {
        let name = document.getElementById('pcName').value || power.name;
        let summary = pcBuildTextSummary();
        let finalDesc = (pcDraft.flavorText || '').trim() || summary.desc;
        let tp = pcApplyCompanionTpDelta(t.level, power.tp || 0, pcDraft.usageType, pcDraft.maxCharges);
        if (tp === null) return;
        power.tp = tp;
        power.name = name;
        power.lvl = t.level; power.ap = t.ap;
        power.atk = summary.atk; power.rng = summary.rng; power.dmg = summary.dmg; power.desc = finalDesc;
        power.draft = pcSavedDraft();
        power.rulesRev = window.APX_POWER_RULES_REV || 1;
        power.usageType = pcDraft.usageType; power.maxCharges = pcDraft.maxCharges; power.rechargeOn = pcDraft.rechargeOn;
        window.closeModal('powerCrafterModal');
        pcAfterNpcSave(power);
        return;
    }

    let maxLevel = pcMaxUnlockedLevel();
    if (t.level > maxLevel) return;

    let name = document.getElementById('pcName').value || power.name;
    let summary = pcBuildTextSummary();
    let finalDesc = (pcDraft.flavorText || '').trim() || summary.desc;
    let oldLevel = power.lvl; // capture before it gets overwritten below

    // Defense in depth, same idea as the free-power check in
    // finishPowerCrafter: re-verify the credit is still actually there
    // rather than trusting whatever pcChaFreeCredit was computed as
    // earlier in the session. An already-free power has no checkbox to
    // decline with (see pcRenderFreeBanner), so it always consumes a
    // matching credit; a normal power respects pcChaFreeCreditDeclined
    // the same way the other free-credit types do.
    let matchesUpgrade = window.state.chaFreeUpgrades.some(u => u.fromLevel === oldLevel && u.toLevel === t.level);
    let useChaFreeUpgrade = matchesUpgrade && (power.wasFree || !pcChaFreeCreditDeclined);
    // The free Short Rest upgrade makes a new, higher-Level copy: the lower-Level power stays as it was
    let keptOriginal = null;
    if (useChaFreeUpgrade) {
        let idx = window.state.chaFreeUpgrades.findIndex(u => u.fromLevel === oldLevel && u.toLevel === t.level);
        window.state.chaFreeUpgrades.splice(idx, 1);
        keptOriginal = JSON.parse(JSON.stringify(power));
    }

    if (useChaFreeUpgrade) {
        power.wasFree = true; power.freeLevel = t.level;
        power.paidXP = 0;
    } else if (power.wasFree) {
        // free up to the top of the Level it was free at
        if (!power.freeLevel) power.freeLevel = pcFreeLevel(Object.assign({}, power, { lvl: oldLevel }));
        let owed = Math.max(0, t.total - pcFreeAllowance(power)), delta = owed - (power.paidXP || 0);
        if (delta && !pcApplyXpDelta(delta)) return;
        power.paidXP = owed;
    } else {
        let delta = t.total - (power.paidXP || 0);
        if (!pcApplyXpDelta(delta)) return;
        power.paidXP = t.total;
    }

    power.name = name;
    power.lvl = t.level; power.ap = t.ap;
    power.atk = summary.atk; power.rng = summary.rng; power.dmg = summary.dmg; power.desc = finalDesc;
    power.attr = pcDraft.coreAttr || power.attr || pcDefaultAttr(); power.pool = pcDraft.pool || power.pool || pcDefaultPool();
    power.draft = pcSavedDraft();
    power.rulesRev = window.APX_POWER_RULES_REV || 1;
    if (keptOriginal) targetPowers.splice(pcEditIndex, 0, keptOriginal);

    window.closeModal('powerCrafterModal');
    window.recalculateMath();
    pcAfterSummonSave(power);
};

// Leaves the original power untouched and creates a separate new one from
// the current (possibly edited) draft. Can spend a banked free credit for
// the copy if the player opts in via the free-mode toggle.
window.savePowerAsNew = function() {
    if (pcRulesProblems().length) { pcRenderAll(); return; }
    let t = window.pcCalcXP(pcDraft);
    let name = document.getElementById('pcName').value || `Crafted Power (Lvl ${t.level})`;
    let summary = pcBuildTextSummary();
    let finalDesc = (pcDraft.flavorText || '').trim() || summary.desc;

    if (pcTarget !== 'player') {
        let tp = pcApplyCompanionTpDelta(t.level, 0, pcDraft.usageType, pcDraft.maxCharges);
        if (tp === null) return;
        getTargetPowers().push({
            name, lvl: t.level, ap: t.ap, atk: summary.atk, rng: summary.rng, dmg: summary.dmg, desc: finalDesc,
            draft: pcSavedDraft(), rulesRev: window.APX_POWER_RULES_REV || 1, tp, isLairAction: pcIsLairAction, isAwakened: pcIsAwakened || undefined,
            usageType: pcDraft.usageType, maxCharges: pcDraft.maxCharges, rechargeOn: pcDraft.rechargeOn
        });
        if (pcTarget === 'gm' && window.apxLibAdd) { try { window.apxLibAdd('power', getTargetPowers()[getTargetPowers().length - 1], { quiet: true }); } catch (e) { } }
        window.closeModal('powerCrafterModal');
        pcAfterNpcSave(getTargetPowers()[getTargetPowers().length - 1]);
        return;
    }

    let maxLevel = pcMaxUnlockedLevel();
    if (t.level > maxLevel) return;

    let originalPower = pcEditIndex !== null ? getTargetPowers()[pcEditIndex] : null;
    let useChaFreeUpgrade = originalPower && !originalPower.wasFree && !pcChaFreeCreditDeclined &&
        window.state.chaFreeUpgrades.some(u => u.fromLevel === originalPower.lvl && u.toLevel === t.level);

    let useFree = pcFreeMode && (window.state.freePowersOwed || 0) > 0;
    let paidXP = 0;
    if (useChaFreeUpgrade) {
        let idx = window.state.chaFreeUpgrades.findIndex(u => u.fromLevel === originalPower.lvl && u.toLevel === t.level);
        window.state.chaFreeUpgrades.splice(idx, 1);
    } else if (useFree) {
        window.state.freePowersOwed = Math.max(0, (window.state.freePowersOwed || 0) - 1);
    } else {
        if (!pcApplyXpDelta(t.total)) return;
        paidXP = t.total;
    }

    window.state.powers.push({
        name, lvl: t.level, ap: t.ap, atk: summary.atk, rng: summary.rng, dmg: summary.dmg, desc: finalDesc,
        attr: pcDraft.coreAttr || pcDefaultAttr(), pool: pcDraft.pool || pcDefaultPool(),
        draft: pcSavedDraft(), rulesRev: window.APX_POWER_RULES_REV || 1, wasFree: useFree || useChaFreeUpgrade, paidXP, freeLevel: useFree || useChaFreeUpgrade ? t.level : undefined
    });

    window.closeModal('powerCrafterModal');
    window.recalculateMath();
    pcAfterSummonSave(window.state.powers[window.state.powers.length - 1]);
};
