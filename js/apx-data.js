// ============================================================
// APX Character Sheet — Static Game Data
// Core attribute list, skill list, and the default blank-character
// state shape. Ancestry traits/flaws live here too since they're
// static reference data, same as PERKS_DB (kept in its own file).
// ============================================================
        const ATTRIBUTES = ['STR', 'AGI', 'CON', 'PER', 'INT', 'CHA', 'LUC'];
        const CRAFTING_MATERIAL_INFO = {
            common:   { label: "Common",   wt: 1, val: 1 },
            uncommon: { label: "Uncommon", wt: 2, val: 5 },
            rare:     { label: "Rare",     wt: 5, val: 10 }
        };

        // ------------------------------------------------------------------
        // Conditions, matching the rulebook's Conditions chapter exactly.
        // Fields drive what the sheet automates:
        //   atkDisadvantage: 'general' | 'melee' | undefined
        //   rangedAtkAdvantage: true | undefined     (Prone)
        //   saveDisadvantage: 'all' | ['STR',...] | undefined
        //   checkDisadvantage: 'all' | ['PER','INT'] | undefined
        //   autoFailSaves: ['STR','AGI'] | undefined
        //   speedZero: true | undefined
        //   apZero: true | undefined
        // Anything not automatable this way (ongoing damage, AP-cost
        // doubling, conditional saves against DCs that escalate hourly,
        // etc.) is left as reference text only, same as the sheet has
        // always done for turn-by-turn combat detail.
        // ------------------------------------------------------------------
        const CONDITIONS = [
            { id: "bleedingout", name: "Bleeding Out", desc: "Also Unconscious. Make a CON (Survive) check; you survive half the result (rounded down, min 1) in rounds unless stabilized or healed.",
              apZero: true, autoFailSaves: ['STR','AGI'] },
            { id: "blinded", name: "Blinded", desc: "Auto-fail checks/saves relying on sight. Disadvantage on your own attack rolls; attacks against you have Advantage.",
              atkDisadvantage: 'general' },
            { id: "burning", name: "Burning", desc: "1d10 Fire damage at the start of each of your turns, bypassing ER. 3 AP to extinguish (yourself or an adjacent ally)." },
            { id: "charmed", name: "Charmed", desc: "Regards its charmer as a trusted friend: can't attack its charmer or target them with harmful powers, abilities or areas, and the charmer has Advantage on CHA checks against it. Ends at once if the charmer or one of their allies damages it or targets it with a harmful power. When it ends, the creature knows it was charmed." },
                        { id: "deafened", name: "Deafened", desc: "Auto-fail hearing-based checks; can't perceive spoken language without another means." },
            { id: "dehydrated", name: "Dehydrated", desc: "Past 3x your CON score in hours without water: DC 10+ CON save each hour (DC +2/hour) or gain 1 Fatigue." },
            { id: "diseased", name: "Diseased", desc: "Also Infected. Disadvantage on all attack rolls and attribute checks. Symptoms/progression vary by disease.",
              atkDisadvantage: 'general', checkDisadvantage: 'all' },
            { id: "freezing", name: "Freezing", desc: "2x AP to move. +5 damage taken from Bludgeoning. Past your CON score in hours, gain 1 Fatigue/hour until warmed." },
            { id: "frightened", name: "Frightened", desc: "Disadvantage on all attribute checks and attack rolls while the fear source is visible/audible. Can't willingly move toward it.",
              atkDisadvantage: 'general', checkDisadvantage: 'all' },
            { id: "grappled", name: "Grappled", desc: "Held by another creature: Speed 0, and Disadvantage on attack rolls against anyone other than the grappler. Escape (4 AP): contested STR (Athletics) or AGI (Acrobatics) against the grappler's STR (Athletics). The grappler is Staggered while it holds you.",
              speedZero: true },
            { id: "incapacitated", name: "Incapacitated", desc: "Your AP is reduced to 0, and you don't gain AP at the start of your turn. You can't take actions, Free Actions or Reactions, and you can't move. You automatically fail STR and AGI saving throws. Attacks against you have Advantage, and any hit against you is a Critical Hit that bypasses your DR and ER (your natural Resistances and Immunities still apply).",
              apZero: true, noActions: true, speedZero: true, autoFailSaves: ['STR','AGI'] },
            { id: "infected", name: "Infected", desc: "Carries a disease with no symptoms or penalties yet. Becomes Diseased after the incubation period." },
            { id: "paralyzed", name: "Paralyzed", desc: "Also Incapacitated. You can't speak.",
              apZero: true },
            { id: "pinned", name: "Pinned", desc: "Also Grappled, Restrained and Prone. The grappler can Choke you (2 AP): unarmed strike damage with no attack roll, lethal or non-lethal (0 HP from non-lethal damage is Unconscious, not Bleeding Out). Escape (4 AP) ends the Pin and the Grapple." },
            { id: "poisoned", name: "Poisoned", desc: "Disadvantage on all attack rolls and attribute checks. Specific poisons may add further effects.",
              atkDisadvantage: 'general', checkDisadvantage: 'all' },
            { id: "prone", name: "Prone", desc: "Disadvantage on melee attack rolls, Advantage on ranged attack rolls. Crawling costs 2x AP; standing costs 2 AP and ends this.",
              atkDisadvantage: 'melee', rangedAtkAdvantage: true },
            { id: "provoked", name: "Provoked", desc: "Can't willingly move except toward the source of your anger; can't target anyone else with an attack." },
            { id: "restrained", name: "Restrained", desc: "Speed 0; can't spend AP to move. Disadvantage on your own attack rolls and all AGI saves. Attacks against you have Advantage.",
              atkDisadvantage: 'general', saveDisadvantage: ['AGI'], speedZero: true },
            { id: "staggered", name: "Staggered", desc: "2x AP to move. Can't spend AP to Aim. (No Disadvantage.)" },
            { id: "starving", name: "Starving", desc: "Past your CON mod in days without food (min 1 day): DC 10+ CON save each day (DC +2/day) or gain 1 Fatigue." },
            { id: "stunned", name: "Stunned", desc: "Also Incapacitated. You can only speak in brief, confused sentences.",
              apZero: true },
            { id: "noheal", name: "Can't Regain HP", desc: "Can't regain Hit Points from any source. Temporary Hit Points can still be gained." },
                        { id: "suffocating", name: "Suffocating", desc: "You've gone past your Breath Capacity: you can't regain Hit Points, and you gain 1 level of Fatigue at the start of each of your turns." },
            { id: "unconscious", name: "Unconscious", desc: "You drop whatever you're holding and fall Prone. Also Incapacitated.",
              apZero: true }
        ];

        // Base 6 body parts for the Wounded condition. Traits that grant
        // extra limbs add matching extra slots (see calcWoundedSlots()).
        const WOUND_LIMBS_BASE = ["Head", "Torso", "Left Arm", "Right Arm", "Left Leg", "Right Leg"];
        // Every limb a character can have Wounded: the base 6, plus Left Arm 2 / Right Arm 2 (and so on)
        // for traits with extra arms (Polymelia), and Extra Leg N for extra legs.
        function apxWoundSlotsFor(st) {
            let slots = WOUND_LIMBS_BASE.slice(), extraArms = 0, extraLegs = 0;
            ((st && st.ancestry && st.ancestry.traits) || []).forEach(tId => {
                let tDef = (typeof ANCESTRY_TRAITS !== 'undefined' ? ANCESTRY_TRAITS : []).find(t => t.id === tId);
                if (tDef && tDef.extraArms) extraArms = Math.max(extraArms, tDef.extraArms);
                if (tDef && tDef.extraLegs) extraLegs = Math.max(extraLegs, tDef.extraLegs);
                // Stable Locomotion: treated as having 4 legs (2 extra Leg Wound slots)
                if (tDef && tDef.minLegs) extraLegs = Math.max(extraLegs, tDef.minLegs - 2);
            });
            for (let i = 0; i < extraArms; i++) slots.push(`${i % 2 ? 'Right' : 'Left'} Arm ${2 + Math.floor(i / 2)}`);
            for (let i = 0; i < extraLegs; i++) slots.push(`Extra Leg ${i + 1}`);
            return slots;
        }
        window.apxWoundSlotsFor = apxWoundSlotsFor;
        // Hands a character can hold things in: Main Hand and Off Hand, plus an Off Hand for each extra arm.
        // Each hand belongs to an arm (a Wounded arm drops what that hand holds).
        const APX_HAND_LABEL = { main: 'Main Hand', off: 'Off Hand', off2: 'Off Hand 2', off3: 'Off Hand 3', off4: 'Off Hand 4', off5: 'Off Hand 5' };
        const APX_HAND_ARM = { main: 'Right Arm', off: 'Left Arm', off2: 'Left Arm 2', off3: 'Right Arm 2', off4: 'Left Arm 3', off5: 'Right Arm 3' };
        window.APX_HAND_LABEL = APX_HAND_LABEL; window.APX_HAND_ARM = APX_HAND_ARM;

        // Per-limb-type Wounded penalties (Ch: Conditions -> Wounded).
        // "Leg" also triggers Staggered (no automatable effect) and, if 2+
        // legs are Wounded, Prone -- handled dynamically in calcWoundEffects().
        const WOUND_LIMB_EFFECTS = {
            Head:  { desc: "Disadvantage on all attack rolls, and on PER and INT attribute checks.",
                     atkDisadvantage: 'general', checkDisadvantage: ['PER','INT'] },
            Torso: { desc: "Whenever you are dealt damage, you take one additional die of damage from the attacking source. The Torso can be Wounded more than once without a Permanent Injury: each Torso Wound adds another die. (Added automatically when the GM's tracker records the hit: one more of the largest die the attack rolled, per Torso Wound.)" },
            Arm:   { desc: "Drop whatever's held in that arm. Can't wield two-handed weapons or dual wield. Disadvantage on all attack rolls.",
                     atkDisadvantage: 'general' },
            Leg:   { desc: "Gain the Staggered condition. If all of your legs are Wounded, you fall Prone and can't Stand Up until at least one leg heals." }
        };

        // ------------------------------------------------------------------
        // NPC Crafter (Chapter 15) -- scoped to the Loyal Companion perk.
        // Threat Points (TP) build a companion's stat block. TP budget and
        // which Steps are unlocked come entirely from the perk's rank
        // (companionStepUnlocks on cha_loyalcompanion), not a free choice.
        // ------------------------------------------------------------------
        const NPC_TIER_TP = [
            { tier: 0, tp: 5, hp: 5 },
            { tier: 1, tp: 10, hp: 10 },
            { tier: 2, tp: 30, hp: 20 },
            { tier: 3, tp: 50, hp: 40 },
            { tier: 4, tp: 80, hp: 70 },
            { tier: 5, tp: 100, hp: 100 }
        ];
        // Beyond Tier 5: +20 TP and +50 HP per additional tier.
        function npcTierForTP(totalTp) {
            let tier = 0, hp = 5;
            NPC_TIER_TP.forEach(t => { if (totalTp >= t.tp) { tier = t.tier; hp = t.hp; } });
            if (totalTp >= 100) {
                let extraTiers = Math.floor((totalTp - 100) / 20);
                tier = 5 + extraTiers;
                hp = 100 + extraTiers * 50;
            }
            return { tier, hp };
        }
        window.npcTierForTP = npcTierForTP;

        // XP awarded for defeating an NPC scales by Tier, not TP -- a
        // separate progression from the TP-budget table above. Straight
        // from the book's Threat System table.
        // (Playtest 7, Dec 2026: 1 / 2 / 3 / 5 / 10 / 15, then +5 per Tier above 5.)
        const NPC_TIER_XP = [1, 2, 3, 5, 10, 15];
        function npcXpForTier(tier) {
            if (tier <= 5) return NPC_TIER_XP[Math.max(0, tier)];
            return 15 + 5 * (tier - 5);
        }
        window.npcXpForTier = npcXpForTier;

        // fx: what the size does, applied automatically to the stat block (a Swarm ignores its size's fx)
        //   ac, skill: { Name: bonus }, adv / dis: [skill names], reach (melee reach change), noHeavy
        const NPC_SIZES = [
            { key: "tiny", label: "Tiny or Smaller (1x1)", tp: 3, hp: 0, desc: "Advantage on AGI (Stealth) checks, +2 AC, can't wield Heavy weapons, and its melee reach is 0 squares.",
              fx: { ac: 2, adv: ['Stealth'], reach: -1, noHeavy: true } },
            { key: "small", label: "Small (1x1)", tp: 0, hp: 0, desc: "+2 to AGI (Stealth).", fx: { skill: { Stealth: 2 } } },
            { key: "medium", label: "Medium (1x1)", tp: 0, hp: 0, desc: "No bonuses or penalties.", fx: {} },
            { key: "large", label: "Large (2x2)", tp: 3, hp: 15, desc: "+15 HP, +2 STR (Athletics), -2 AGI (Stealth).", fx: { skill: { Athletics: 2, Stealth: -2 } } },
            { key: "huge", label: "Huge (3x3)", tp: 6, hp: 20, desc: "+20 HP, +4 STR (Athletics), -4 AGI (Stealth).", fx: { skill: { Athletics: 4, Stealth: -4 } } },
            { key: "gargantuan", label: "Gargantuan (4x4+)", tp: 10, hp: 30, desc: "+30 HP, -2 AC, Advantage on STR (Athletics), Disadvantage on AGI (Stealth).", fx: { ac: -2, adv: ['Athletics'], dis: ['Stealth'] } }
        ];

        const NPC_SENSES = [
            { key: "nightvision", label: "Nightvision", tp: 1, rep: false, desc: "Low light as bright light; darkness as low light. No color in darkness." },
            { key: "keensenses", label: "Keen Senses (choose a sense)", tp: 1, rep: true, desc: "Advantage on PER (Notice) for one specific sense (Sight, Hearing, or Smell)." },
            { key: "vibration", label: "Vibration Senses", tp: 3, rep: false, desc: "Perceive surroundings without sight, range 8 sq, requires a shared surface." },
            { key: "supernatural", label: "Supernatural Senses", tp: 4, rep: false, desc: "Perceive surroundings without sight, range 8 sq." },
            { key: "blinddeaf", label: "Blind/Deaf", tp: -2, rep: false, desc: "Lacks that sense; auto-fails PER (Notice) checks relying on it." }
        ];

        const NPC_WEAPON_PROPERTIES = [
            { key: "tearing", label: "Tearing", tp: 2 },
            { key: "grappling", label: "Grappling", tp: 2 },
            { key: "ignoreX", label: "Ignore X DR/ER (X = Tier)", tp: 2, tierCalc: (tier) => `At Tier ${tier}: ignores ${tier} DR/ER.` },
            { key: "crushing", label: "Crushing", tp: 4 },
            { key: "flurry", label: "Flurry", tp: 4 },
            { key: "stunning", label: "Stunning", tp: 4 },
            { key: "ignorehalf", label: "Ignore half DR/ER (rounded down)", tp: 4 },
            { key: "ignoreall", label: "Ignore all DR/ER", tp: 8 }
        ];

        const NPC_DIE_STEPS = ["1d4","1d6","1d8","1d10","1d12","2d6","2d8","2d10"];
        const NPC_ADDITIONAL_DIE_COST = { d4: 1, d6: 2, d8: 3, d10: 4, d12: 5 };

        // A reasonable standard set of energy damage types for traits like
        // Regeneration's optional "restrict to one type" option -- not
        // pulled from a specific in-book list, since there isn't a single
        // fixed one already defined elsewhere in this data file.
        const NPC_ENERGY_TYPES = ["Fire", "Cold", "Electric", "Acid", "Poison", "Sonic", "Radiation", "Force", "Psychic"]; // the rulebook's Energy Damage types (Ch.1 / Resistances)

        // Death Burst's die by the creature's Tier (Playtest 7)
        window.apxDeathBurstDie = t => (t = parseInt(t) || 0) >= 7 ? 'd12' : t >= 5 ? 'd10' : t >= 3 ? 'd8' : 'd6';
        const NPC_TRAITS = [
            { key: "quantumlocked", label: "Quantum Locked", tp: -4, desc: "While seen by a conscious hostile creature, turns to stone/phases out: immune to damage/conditions, Speed 0, no AP." },
            { key: "tricky", label: "Tricky", tp: 2, desc: "Movement doesn't provoke attacks of opportunity." },
            { key: "ambusher", label: "Ambusher", tp: 2, desc: "Advantage on attacks against Surprised creatures and on AGI (Stealth) checks." },
            { key: "packtactics", label: "Pack Tactics", tp: 2, desc: "Advantage on attack rolls with a conscious ally within 1 square of the target." },
            { key: "deathburst", chooseEnergy: true, label: "Death Burst", tp: 2, desc: "On 0 HP, explodes: creatures within 2 sq make an AGI save (DC 10+X) or take X dice of chosen Energy damage (X = Tier, min 1, + innate weapon dice; at most 8 dice). The die grows with its Tier: d6 at Tiers 0-2, d8 at 3-4, d10 at 5-6, d12 at 7+.", tierCalc: (tier, c) => {
                // (Playtest 7: a bigger die at higher Tiers instead of ever more d6s, and never more than 8 dice)
                let inn = Math.max(0, ...((c && c.innateWeapons) || []).map(w => { let d = typeof NPC_DIE_STEPS !== 'undefined' && typeof parseDieStep === 'function' ? parseDieStep(NPC_DIE_STEPS[w.dieStepIndex || 0]) : null; return (d ? d.count : 1) + (w.extraDice || 0); }));
                let x = Math.max(1, tier) + inn, n = Math.min(8, x), die = window.apxDeathBurstDie(tier);
                return `At Tier ${tier}: ${n}${die} damage${x > 8 ? ' (8 dice at most)' : ''}, DC ${10 + x} AGI save (X = ${Math.max(1, tier)}${inn ? ` + ${inn} innate weapon dice` : ''}).`; } },
            { key: "maul", label: "Maul", tp: 2, desc: "Deals an additional die of damage to a creature it has grappled with the same innate weapon." },
            { key: "energyblood", chooseEnergy: true, label: "Energy Blood", tp: 2, desc: "Melee attackers within 1 sq make an AGI save (DC 10+X) or take Xd6 Energy damage (X = Tier, min 1); a mundane weapon used also takes this damage.", tierCalc: (tier) => { let x = Math.max(1, tier); return `At Tier ${tier}: ${x}d6 damage, DC ${10 + x} AGI save.`; } },
            { key: "vampiric", label: "Vampiric", tp: 3, desc: "Regains HP equal to half the damage dealt (rounded down) with innate melee weapons." },
            { key: "damageaura", chooseEnergy: true, label: "Damage Aura", tp: 3, desc: "Creatures ending their turn within 1 sq take Xd6 chosen Energy damage (X = Tier, min 1).", tierCalc: (tier) => { let x = Math.max(1, tier); return `At Tier ${tier}: ${x}d6 damage.`; } },
            { key: "incorporeal", label: "Incorporeal Movement", tp: 3, desc: "Moves through solid objects/creatures as difficult terrain. Ending its turn inside an object deals 1d10 Force damage to it." },
            { key: "shapechanger", label: "Shapechanger", tp: 3, desc: "4 AP: mimic any creature/object of its Size. Advantage on AGI (Stealth)/CHA (Deceive) to pass as that form." },
            { key: "bloodiedfrenzy", label: "Bloodied Frenzy", tp: 4, desc: "At or below half HP: +2 AP at the start of its turn, weapon attacks gain Flurry. A summoned creature's hard 3 AP rises to 5 while it lasts." },
            { key: "regeneration", label: "Regeneration", tp: 4, desc: "Heals 5 HP per Tier at the start of its turn unless it took Energy damage (+1 TP to restrict to one Energy type).", hasEnergyTypeOption: true, tierCalc: (tier) => `At Tier ${tier}: heals ${5 * tier} HP.` },
            { key: "swallowwhole", label: "Swallow Whole", tp: 4, desc: "Large+ only: 2 AP to swallow a grappled smaller target (Blinded, Restrained, Xd6 Acid/turn, X=Tier). Regurgitates if WT is exceeded.", tierCalc: (tier) => `At Tier ${tier}: ${Math.max(1, tier)}d6 Acid/turn.` },
            { key: "hivemind", label: "Hive Mind", tp: 4, desc: "Telepathic link to others with this trait within 20 sq; shares Surprise and up to 3 banked AP; shares damage evenly among linked creatures." },
            { key: "energyabsorption", label: "Energy Absorption", tp: 5, desc: "Choose an Energy type it's already immune to; regains HP equal to that damage instead." },
            { key: "undead", label: "Undead", tp: 4, auto: { immuneEnergy: ["Poison"], vulnEnergy: ["Fire"], immuneConds: ["Bleeding Out", "Dehydrated", "Diseased", "Infected", "Poisoned", "Starving", "Suffocating"] }, desc: "This creature is reanimated and lacks a living metabolism. It is immune to Energy (Poison) damage and the Bleeding Out, Dehydrated, Diseased, Infected, Poisoned, Starving, and Suffocating conditions. Additionally, if this creature is reduced to 0 HP by non-critical Physical damage or Energy damage (other than Fire), it falls Prone and Incapacitated instead of being destroyed. At the start of its next turn, it must make a CON saving throw with a DC equal to the damage taken from the final blow. On a success, it revives and stands up with 1 HP. On a failure, it is permanently destroyed. Additionally, it is Vulnerability to Energy (Fire) damage and if it gains the Burning condition, it cannot spend AP to extinguish itself (another creature can still spend AP to extinguish it.)." },
            { key: "unalive", label: "Unalive Structure", tp: 5, auto: { immuneEnergy: ["Poison", "Psychic"], vulnEnergy: ["Electric"], immuneConds: ["Bleeding Out", "Dehydrated", "Diseased", "Fatigue", "Frightened", "Infected", "Poisoned", "Provoked", "Starving", "Suffocating"] }, desc: "This creature is an inorganic machine or animated object. It is immune to Energy (Poison) and Energy (Psychic) damage. It is also completely immune to the Bleeding Out, Dehydrated, Diseased, Fatigue, Frightened, Infected, Poisoned, Provoked, Starving, and Suffocating conditions. Because it has no natural biology, an Unalive creature cannot regain HP from standard resting or biological healing effects. It can only be healed when an adjacent creature spends 3 AP to perform mechanical repairs, which restores Xd6 HP, where X is the repairing creature's INT modifier (minimum 1). Additionally, it is Vulnerable to Energy (Electric) damage. Whenever it takes Energy (Electric) damage, it must succeed on a CON saving throw (DC 10 + half the damage taken) or gain the Stunned condition until the end of its next turn." },
            { key: "multiheaded", label: "Multi-Headed", tp: 5, desc: "Large+ only: a Critical Hit/WT-exceeded severs a head; two regrow next turn unless it took Energy damage. +1 AP per head." }
        ];

        // ------------------------------------------------------------------
        // Adventuring Gear (Chapter 8) -- offered as a pick-list when adding
        // an inventory item, alongside Add Custom Item / Add Consumable Item.
        // ------------------------------------------------------------------
        const ADVENTURING_GEAR = [
            // Storage
            { cat: "Storage", name: "Canteen", cost: 5, wt: 5, desc: "Holds sufficient daily water to avoid Dehydration for one creature." },
            { cat: "Storage", name: "Backpack", cost: 20, wt: 5, desc: "Holds 50 lbs within 1 cubic foot of space." },
            { cat: "Storage", name: "Bandolier/Utility Belt", cost: 10, wt: 2, desc: "10 slots for small items. Halves the AP required to draw or stow an item on the belt." },
            // Ammo (20-round bundles)
            { cat: "Ammo", name: "Light Ammo (20)", stack: "Light Ammo", cost: 5, wt: 1, desc: "For pistols, short bows, hand crossbows, and small throwers." },
            { cat: "Ammo", name: "Medium Ammo (20)", stack: "Medium Ammo", cost: 10, wt: 2, desc: "For hunting rifles, longbows, and tactical carbines." },
            { cat: "Ammo", name: "Heavy Ammo (20)", stack: "Heavy Ammo", cost: 20, wt: 4, desc: "For heavy machine guns, massive crossbows, and anti-material rifles." },
            // Survival and Travel
            { cat: "Survival & Travel", name: "Bedroll", cost: 10, wt: 7, desc: "Sleeps a creature. Automatically succeed on saves against extreme cold while resting in it." },
            { cat: "Survival & Travel", name: "Blanket", cost: 5, wt: 3, desc: "Advantage on saves against extreme cold while wrapped in it." },
            { cat: "Survival & Travel", name: "Ration", cost: 5, wt: 2, desc: "Feeds one creature for one day and prevents the Starving condition." },
            { cat: "Survival & Travel", name: "Med Kit", cost: 25, wt: 3, desc: "Advantage on the Help action to stabilize a Bleeding Out creature." },
            { cat: "Survival & Travel", name: "Fire Starter", cost: 10, wt: 1, desc: "1 AP to ignite a small flammable source; 1 minute for larger sources." },
            { cat: "Survival & Travel", name: "Tool Kit", cost: 50, wt: 10, desc: "Required to craft away from a Workbench. Disadvantage on the Craft check." },
            { cat: "Survival & Travel", name: "Breaching Tool", cost: 15, wt: 4, desc: "Advantage on STR (Athletics) to force open doors, windows, or containers." },
            { cat: "Survival & Travel", name: "Portable Shelter", cost: 30, wt: 15, desc: "Safe, enclosed resting space for up to 4 Medium creatures against extreme weather." },
            { cat: "Survival & Travel", name: "Breathing Filter", cost: 30, wt: 2, desc: "Advantage on CON saves to resist airborne toxins, diseases, or gases." },
            { cat: "Survival & Travel", name: "Navigation Aid", cost: 20, wt: 1, desc: "Advantage on CON (Survive) checks to navigate or avoid getting lost." },
            { cat: "Survival & Travel", name: "Magnifying Optics", cost: 40, wt: 2, desc: "Clear vision to 1 mile. Advantage on PER (Notice) or INT (Investigation) for fine/distant detail." },
            { cat: "Survival & Travel", name: "Signal Device", cost: 10, wt: 1, desc: "Visual or auditory signal, noticeable up to 1 mile away." },
            { cat: "Survival & Travel", name: "Climbing Gear", cost: 250, wt: 12, desc: "2 AP to anchor yourself; can't fall more than 5 squares while anchored." },
            { cat: "Survival & Travel", name: "Grappling Hook", cost: 30, wt: 9, desc: "2 AP to throw at a surface within 10 squares; DC 15 AGI (Acrobatics) to secure with rope/cable." },
            { cat: "Survival & Travel", name: "Rope/Cable", cost: 10, wt: 4, desc: "10-square length. 2 AP to tie a knot. DC 20 STR (Athletics), 3 AP to break." },
            { cat: "Survival & Travel", name: "Shield", cost: 50, wt: 6, desc: "+2 AC, DR, ER. One hand. Can perform the Block Combat Maneuver." },
            { cat: "Survival & Travel", name: "Helmet", cost: 30, wt: 3, desc: "+1 AC, DR, ER. Reaction: destroy it to turn a Critical Hit into a normal hit." },
            { cat: "Survival & Travel", name: "Traveling Clothes", cost: 5, wt: 4, desc: "Advantage on checks to endure weather conditions." },
            { cat: "Survival & Travel", name: "Costume Clothes", cost: 30, wt: 4, desc: "Required to make disguises." },
            { cat: "Survival & Travel", name: "Dress Clothes", cost: 50, wt: 3, desc: "Advantage on CHA (Persuade) when negotiating with nobility or the upper class." },
            { cat: "Survival & Travel", name: "Perimeter Alarm", cost: 20, wt: 2, desc: "1 minute to set across a 4-square line. Alerts resting characters if crossed." },
            // Illumination
            { cat: "Illumination", name: "Minor Light", cost: 1, wt: 1, desc: "Bright light 1-sq radius, low light +1 sq. Lasts 8 hours." },
            { cat: "Illumination", name: "Area Light", cost: 50, wt: 6, desc: "Bright light 6-sq radius, low light +6 sq. Fuel (10 Cu) lasts 8 hours." },
            { cat: "Illumination", name: "Directional Light", cost: 200, wt: 2, desc: "6-sq cone bright light, 12-sq cone low light. Fuel (10 Cu) lasts 8 hours." },
            // Security
            { cat: "Security", name: "Restraints", cost: 20, wt: 3, desc: "2 AP to bind a Restrained/Unconscious creature. DC 20 Security or DC 25 Athletics, 3 AP to escape." },
            { cat: "Security", name: "Bypass Kit", cost: 15, wt: 0, desc: "For bypassing mechanical or electronic locks with precision. Breaks on a Critical Failure." }
        ];
        
        const WEAPON_TYPE_TRAININGS = [
            "Light Melee Weapons", "Light Ranged Weapons",
            "Medium Melee Weapons", "Medium Ranged Weapons",
            "Heavy Melee Weapons", "Heavy Ranged Weapons"
        ];

        const SKILLS = [
            { id: "Athletics", name: "Athletics", attr: "STR", pass: true, reqTr: true },
            { id: "Acrobatics", name: "Acrobatics", attr: "AGI", pass: true, reqTr: true },
            { id: "Stealth", name: "Stealth", attr: "AGI", pass: true, reqTr: true },
            { id: "Vehicles", name: "Vehicles", attr: "AGI", pass: true, reqTr: true },
            { id: "Survive", name: "Survive", attr: "CON", pass: true, reqTr: false },
            { id: "Demolitions", name: "Demolitions", attr: "PER", pass: false, reqTr: false },
            { id: "Insight", name: "Insight", attr: "PER", pass: true, reqTr: false },
            { id: "Notice", name: "Notice", attr: "PER", pass: true, reqTr: false },
            { id: "Pickpocket", name: "Pickpocket", attr: "PER", pass: false, reqTr: false },
            { id: "Security", name: "Security", attr: "PER", pass: false, reqTr: false },
            { id: "Craft", name: "Craft", attr: "INT", pass: false, reqTr: false },
            { id: "Investigation", name: "Investigation", attr: "INT", pass: true, reqTr: false },
            { id: "AnimalHandling", name: "Animal Handling", attr: "CHA", pass: true, reqTr: true },
            { id: "Barter", name: "Barter", attr: "CHA", pass: false, reqTr: false },
            { id: "Bribe", name: "Bribe", attr: "CHA", pass: false, reqTr: false },
            { id: "Deceive", name: "Deceive", attr: "CHA", pass: true, reqTr: true },
            { id: "Disguise", name: "Disguise", attr: "CHA", pass: false, reqTr: false },
            { id: "Intimidate", name: "Intimidate", attr: "CHA", pass: true, reqTr: true },
            { id: "Perform", name: "Perform", attr: "CHA", pass: false, reqTr: false },
            { id: "Persuade", name: "Persuade", attr: "CHA", pass: true, reqTr: true },
            { id: "Provoke", name: "Provoke", attr: "CHA", pass: false, reqTr: false },
            { id: "Gamble", name: "Gamble", attr: "LUC", pass: false, reqTr: false },
            { id: "Loot", name: "Loot", attr: "LUC", pass: false, reqTr: false }
        ];

        const getInitialState = () => ({
            name: "",
            languages: "",
            currency: 0,
            unspentXp: 25,
            spentXp: 0,
            currentHp: 25,
            tempHp: 0,
            fatigue: 0,
            restDice: 5,
            luckPts: 1,
            wounds: "",
            charAge: "",          // Character age (replaced the Languages text field)
            charPortrait: "",     // base64 portrait; empty = show default icon (safe for existing users)
            charNotes: [], // [{id, title, session, date, content}] — personal character notes
            conditions: [], // array of active condition ids from CONDITIONS
            woundedLimbs: [], // array of active limb names (Head, Torso, Left Arm, ...)
            savesTrained: { STR: false, AGI: false, CON: false, PER: false, INT: false, CHA: false, LUC: false },
            companion: null, // built via the NPC Crafter, gated by the Loyal Companion perk's rank
            initStat: "AGI",
            powerAttr: "INT",
            baseStats: { STR: 5, AGI: 5, CON: 5, PER: 5, INT: 5, CHA: 5, LUC: 5 },
            ancestry: {
                name: "Human", gpUsed: 0, size: 30, speed: 3, lifespan: "Average",
                bonuses: { STR: 0, AGI: 0, CON: 0, PER: 0, INT: 0, CHA: 0, LUC: 0 },
                traits: [], flaws: [], bonusPerk: null, bonusPerkChoice: null
            },
            origin: {
                name: "", feature: "", wealthApplied: false, commonLanguage: "",
                comps: [
                    { type: null, value: '', skillId: null, customValue: '' },
                    { type: null, value: '', skillId: null, customValue: '' },
                    { type: null, value: '', skillId: null, customValue: '' },
                    { type: null, value: '', skillId: null, customValue: '' }
                ]
            },
            equippedArmor: {
                name: "", wt: 0, ac: 0, dr: 0, er: 0,
                stealthMod: 0, athleticsMod: 0, speedMod: 0,
                mods: { acBonus: 0, drBonus: 0, erBonus: 0, wtReduction: 0, wtIncrease: 0, stealthBonus: 0, athleticsBonus: 0, stealthPenalty: 0, athleticsPenalty: 0, speedPenalty: 0 },
                craftBatches: {}, // per mod key: LIFO stack of {qty, common, uncommon, rare} for material refunds on removal
                paidCost: 0
            },
            craftSkillPref: "INT", // "STR" or "INT" -- which attribute governs Craft checks (requires Black Smith perk)
            freePowersOwed: 0, // banked "make a Power for free" credits from Intelligence Powers rank-ups specifically, not yet spent
            chaFreePowerLevels: [], // Charisma Powers: one entry per Level owed for a brand-new free Power (separate system from freePowersOwed above)
            chaFreeUpgrades: [], // Charisma Powers: [{fromLevel, toLevel}] -- free upgrades owed for an existing Power
            ancestryBonusPerks: [], // [{perkId, choice}] -- one entry per Bonus Perk trait purchase (max 2)
            ancestrySkillAptitudeSkills: [], // one skill id per Skill Aptitude trait purchase, in purchase order -- so removing one instance untrains the right skill
            ancestryEnvResistances: [], // one entry per Environmental Resistance purchase: { type: 'Fire', immune: false } for a new energy type, or { upgradesIndex: N } marking that this purchase upgraded an earlier entry to immunity instead of adding a new type
            ancestryEnvVulnerabilities: [], // one entry per Environmental Vulnerability purchase: { type: 'Fire' } -- simpler than resistance, no immunity-upgrade concept, just a fixed +5 damage per chosen type
            ancestryInnateWeapons: [], // one entry per DISTINCT innate weapon (not per purchase): { name: 'Claws', dmg: '1d6' } -- multiple Innate Weapon purchases can either add a new one of these or upgrade an existing one's die step
            ancestryInnateWeaponLog: [], // one entry per Innate Weapon purchase, in order, so decrementing knows whether to undo a brand-new weapon or a die-step upgrade: { action: 'new', idx: N } or { action: 'upgrade', idx: N } (idx into ancestryInnateWeapons)
            equippedShield: { equipped: false, name: "Shield", ac: 2, dr: 2, er: 2, wt: 6, cost: 50 },
            equippedHelmet: { equipped: false, broken: false, name: "Helmet", ac: 1, dr: 1, er: 1, wt: 3, cost: 30 },
            ancestryFinalTraining: { skills: [], saves: [] }, // the final Ancestry step's 4+INT skills and 2 saving throws
            trainingBonus: 2,
            perks: {},
            perkChoices: {}, 
            pwrIntRanks: {1:0, 2:0, 3:0, 4:0, 5:0},
            customSkills: [],
            items: [
                { name: "Common Crafting Materials", wt: CRAFTING_MATERIAL_INFO.common.wt, ct: 0, val: CRAFTING_MATERIAL_INFO.common.val, isLocked: true },
                { name: "Uncommon Crafting Materials", wt: CRAFTING_MATERIAL_INFO.uncommon.wt, ct: 0, val: CRAFTING_MATERIAL_INFO.uncommon.val, isLocked: true },
                { name: "Rare Crafting Materials", wt: CRAFTING_MATERIAL_INFO.rare.wt, ct: 0, val: CRAFTING_MATERIAL_INFO.rare.val, isLocked: true }
            ],
            craftingMatWeightEnabled: true, // optional rule: untick to ignore Crafting Material weight entirely
            weapons: [{ name: "Unarmed Strike", attr: "STR", tr: true, dmg: "1d4", ap: 2, isUnarmed: true, category: 'melee' }],
            powers: [],
            skillsTrained: {},
            skillSource: {}, // skillId -> 'Origin' | 'Ancestry (Skill Aptitude)' | 'Ancestry (Final Training)' | 'Spend XP' -- purely for the "where did this training come from" tooltip
            trainedWeaponTypes: [], // e.g. "Light Melee Weapons" -- auto-applies training to any equipped weapon of that type
            usedPowerSlots: {1:0, 2:0, 3:0, 4:0, 5:0, 'CHA':0},
            xpHpBought: 0
        });

        const ANCESTRY_TRAITS = [
            { id: "t_innwpn", cost: 1, name: "Innate Weapon", desc: "Claws, fangs, horns or built-in blades: an innate melee weapon (1d6, Light). It's a weapon, not an unarmed strike: always trained, needs no hands, and unarmed strike boosts (like Martial Arts) don't apply.", rep: true },
            { id: "t_inteq", cost: 1, name: "Integrated Equipment", desc: "One piece of gear built into body. Hidden, cannot be disarmed.", rep: true },
            { id: "t_nv", cost: 1, name: "Nightvision", desc: "See in dim/darkness as bright/dim light. No color in darkness." },
            { id: "t_atm", cost: 1, name: "Atmospheric Independence", desc: "Hold breath 2x long. Swim speed = walking speed." },
            { id: "t_skap", cost: 1, name: "Skill Aptitude", desc: "Choose one skill. Gain Training in that skill.", rep: true },
            { id: "t_tail", cost: 1, name: "Prehensile Tail", desc: "Hold objects, support weight. Cannot wield weapon/shield." },
            { id: "t_load", cost: 1, name: "Load-Bearing", desc: "Calculate carrying capacity as if one size category larger." },
            { id: "t_leap", cost: 1, name: "Powerful Leaper", desc: "Jump dist x2. Advantage on STR (Athletics) to jump." },
            { id: "t_arm", cost: 2, name: "Innate Armor", desc: "Thick hide. Permanent +1 to AC per purchase.", rep: true, max: 2 },
            { id: "t_env", cost: 2, name: "Environmental Resistance", desc: "Choose one Energy type. Gain ER 5 against it (or immunity if chosen again).", rep: true },
            { id: "t_sens", cost: 2, name: "Keen Senses", desc: "Gain +5 bonus to PER (Notice) passive and checks." },
            { id: "t_ret", cost: 2, name: "Retractable Defense", desc: "2 AP: Withdraw. +4 AC, Speed 0, cannot attack." },
            { id: "t_stb", cost: 2, name: "Stable Locomotion", desc: "Cannot be knocked prone unless attacker is 1+ size larger. 2x AP to climb. Counts as having 4 legs: it takes 4 Leg Wounds to knock you Prone.", minLegs: 4 },
            { id: "t_dis", cost: 2, name: "Discharging Internals", desc: "Once/Short Rest, 3 AP: 3d6 Energy damage in 3-sq cone/6-sq line." },
            { id: "t_vert", cost: 2, name: "Vertical Advantage", desc: "Climb speed = walking speed." },
            { id: "t_unal", cost: 3, name: "Unalive Physiology", desc: "Immune to Poison/Disease. Don't eat, sleep, or breathe." },
            { id: "t_bp", cost: 3, name: "Bonus Perk", desc: "Gain one General Perk of your choice.", rep: true, max: 2 },
            { id: "t_comm", cost: 3, name: "Distance Communicator", desc: "Communicate telepathically within 12 squares." },
            { id: "t_reg", cost: 3, name: "Regenerative", desc: "At the beginning of your turn in combat you can expend a Rest Die, rolling it, and healing for an amount equal to the result." },
            { id: "t_comp", cost: 3, name: "Composite Form", desc: "No fixed anatomy: fluid matter, a cohesive swarm or interlocking drones. Move without penalty through any opening big enough for a creature two sizes smaller (gear that can't fit through on its own stays behind). 3 AP: shift between your standard form and a condensed, limbless one: one size smaller and immune to Grappled, Restrained and Prone (ending them), but no armor, weapons or fine manual dexterity (unarmed attacks still work)." },
            { id: "t_fly", cost: 4, name: "Flight", desc: "Fly speed = walking speed. Not if Encumbered/Heavy Armor." },
            { id: "t_poly", cost: 4, name: "Polymelia", desc: "Four arms. Hold 4 items. Craft in half time.", extraArms: 2 }
        ];

        const ANCESTRY_FLAWS = [
            { id: "f_mute", cost: -1, name: "Restricted Speech", desc: "Mute/beeps. Communicate via sign language, telepathy, text." },
            { id: "f_ls", cost: -1, name: "Light Sensitive", desc: "Disadvantage on attacks and PER checks in sunlight." },
            { id: "f_obl", cost: -1, name: "Obvious Locomotion", desc: "Loud/bright. Disadvantage on AGI (Stealth)." },
            { id: "f_env", cost: -2, name: "Environmental Vulnerability", desc: "Take +5 damage from specific Energy type.", rep: true },
            { id: "f_food", cost: -2, name: "Food Dependency", desc: "Must consume specific resource daily. Overrides Unalive." },
            { id: "f_frag", cost: -2, name: "Fragile", desc: "Maximum HP is reduced by 5 per purchase. Can't take if Max HP would drop to 5 or less.", rep: true }
        ];

        // ------------------------------------------------------------------
        // Armor Forge data (Chapter 8: The Armor Forge)
        // Base armor is always present and non-removable. Every other line
        // is a repeatable purchase; `max` is the book's Maximum Purchases
        // column (null = unlimited). `field` says which running total the
        // mod feeds: ac/dr/er/wt affect the character sheet directly,
        // stealth/athletics feed calc.skills, speed feeds calc.speed.
        // ------------------------------------------------------------------
        const ARMOR_BASE = { cost: 50, wt: 10, ac: 1, dr: 1, er: 1 };

        // Ordered so that a column-major 2-column grid (first 5 -> col 1,
        // last 5 -> col 2) reads: AC/DR/ER/weight in one column, Stealth/
        // Athletics/Speed adjustments in the other.
        const ARMOR_MODS = [
            { key: "acBonus",          label: "+1 AC",                            cost: 50,  wt: 10, field: "ac",         amt: 1,  max: 10 },
            { key: "drBonus",          label: "+1 DR",                            cost: 30,  wt: 5,  field: "dr",         amt: 1,  max: 5 },
            { key: "erBonus",          label: "+1 ER",                            cost: 30,  wt: 5,  field: "er",         amt: 1,  max: 5 },
            { key: "wtReduction",      label: "Reduce armor weight by 1 lb",      cost: 15,  wt: -1, field: "wt",         amt: -1, max: null },
            { key: "wtIncrease",       label: "Increase armor weight by 1 lb",    cost: -10, wt: 1,  field: "wt",         amt: 1,  max: 20 },
            { key: "stealthBonus",     label: "+1 AGI (Stealth)",                 cost: 35,  wt: 0,  field: "stealth",    amt: 1,  max: 2 },
            { key: "stealthPenalty",   label: "-1 AGI (Stealth)",                 cost: -30, wt: 0,  field: "stealth",    amt: -1, max: 10 },
            { key: "athleticsBonus",   label: "+1 STR (Athletics)",               cost: 35,  wt: 0,  field: "athletics",  amt: 1,  max: 2 },
            { key: "athleticsPenalty", label: "-1 STR (Athletics)",               cost: -30, wt: 0,  field: "athletics",  amt: -1, max: 10 },
            { key: "speedPenalty",     label: "Speed reduced by 1 while worn",    cost: -50, wt: 0,  field: "speed",      amt: -1, max: null }
        ];

        // ------------------------------------------------------------------
        // Weapon Forge data (Chapter 8: The Weapon Forge)
        // ------------------------------------------------------------------
        const WEAPON_BASE = { meleeCost: 25, meleeWt: 2, rangedCost: 50, rangedWt: 4, rangedRangeMult: 2, critMult: 2, range: "5/20" };

        // Cost/weight to move UP one tier from the previous one (cumulative).
        // For Ranged weapons, Currency cost here is doubled per RAW.
        const WEAPON_DMG_TIERS = [
            { label: "2d4 (Base)", dice: "2d4", cost: 0,    wt: 0 },
            { label: "2d6",        dice: "2d6", cost: 100,  wt: 1 },
            { label: "2d8",        dice: "2d8", cost: 250,  wt: 1 },
            { label: "3d8",        dice: "3d8", cost: 300,  wt: 1 },   // Medium's cap (3d10 when wielded in two hands)
            { label: "3d10",       dice: "3d10", cost: 200,  wt: 1 },   // (3d8 + this = the old 500 to reach 3d10)
            { label: "4d12",       dice: "4d12", cost: 1000, wt: 1 }
        ];

        const WEAPON_CRIT_TIERS = [
            { label: "x2 (Base)", mult: 2, cost: 0,    wt: 0 },
            { label: "x3",        mult: 3, cost: 300, wt: 1 },
            { label: "x4",        mult: 4, cost: 900, wt: 1 }
        ];

        // Not cumulative -- pick the single best tier you qualify for/can afford.
        const WEAPON_RANGE_TIERS = [
            { label: "5/20 (Base)", range: "5/20",  cost: 0 },
            { label: "8/24",        range: "8/24",  cost: 50 },
            { label: "15/60",       range: "15/60", cost: 150 },
            { label: "20/80",       range: "20/80", cost: 300 },
            { label: "30/120",      range: "30/120", cost: 600 }
        ];

        const WEAPON_WEIGHT_CLASSES = {
            light:  { label: "Light",  apCost: 2, wtChange: 0, hands: 1, maxDmgTier: 2, maxRangeTier: 1, ammo: "Light Ammo" },
            medium: { label: "Medium", apCost: 3, wtChange: 2, hands: 1, maxDmgTier: 3, maxRangeTier: 3, ammo: "Medium Ammo" },   // 3d8 (one step more, 3d10, in two hands)
            heavy:  { label: "Heavy",  apCost: 4, wtChange: 4, hands: 2, maxDmgTier: 5, maxRangeTier: 4, ammo: "Heavy Ammo" }
        };

        // reqCheck(ctx) receives { category, weightClass, effectiveDmgType }
        // where effectiveDmgType is "Energy" instead of the physical type
        // once Elemental is selected (you can't be both physical and Energy).
        const WEAPON_PROPERTIES = [
            { key: "concealed", name: "Concealed", cost: 100, desc: "Advantage on AGI (Stealth) checks to hide this weapon. Attacks with this weapon against a Surprised creature deal an additional die of damage.", reqLabel: "Light Weapon", reqCheck: (ctx) => ctx.weightClass === 'light' },
            { key: "reach", name: "Reach", cost: 50, max: 2, desc: "You can hit creatures up to 2 extra squares further (1 square per purchase). On a Medium weapon, Reach only applies when wielded two-handed.", reqLabel: "Melee Weapon (Heavy, or Medium when 2H)", reqCheck: (ctx) => ctx.category === 'melee' && (ctx.weightClass === 'heavy' || ctx.weightClass === 'medium') },
            { key: "thrown", name: "Thrown", cost: 50, desc: "You can throw this weapon to make a ranged attack. For 300 additional Currency, it returns to you after your attack (Returning).", reqLabel: "One-Handed Melee Weapon", reqCheck: (ctx) => ctx.category === 'melee' && ctx.weightClass !== 'heavy' },
            // Add-on for Thrown (shown under it in the forge)
            { key: "returning", name: "Returning (Thrown)", cost: 300, addonOf: "thrown", desc: "This weapon returns to you after your attack.", reqLabel: "Thrown", reqCheck: (ctx) => !!(ctx.props && ctx.props.thrown) && ctx.category === 'melee' && ctx.weightClass !== 'heavy' },
            { key: "sturdy", name: "Sturdy", cost: 50, desc: "You can perform the Block Combat Maneuver with this weapon, rolling one damage die as your AC bonus.", reqLabel: "Medium Weapon or heavier", reqCheck: (ctx) => ctx.weightClass === 'medium' || ctx.weightClass === 'heavy' },
            { key: "grappling", name: "Grappling", cost: 200, desc: "When you hit a creature, they are automatically Grappled. The weapon can only attack that creature until the Grapple ends.", reqLabel: "Melee Weapon, Piercing damage", reqCheck: (ctx) => ctx.category === 'melee' && ctx.effectiveDmgType === 'Piercing' },
            { key: "tearing", name: "Tearing", cost: 200, desc: "The minimum damage you can deal with this weapon is 2 damage for every damage die it has (ignoring DR/ER), whether you hit or miss.", reqLabel: "Non-Bludgeoning damage (Piercing, Slashing or Energy)", reqCheck: (ctx) => ctx.effectiveDmgType !== 'Bludgeoning' },
            { key: "crushing", name: "Crushing", cost: 300, desc: "On a hit, the creature must make a STR saving throw (DC 10 + your STR modifier) or be knocked Prone. If the target is already Prone, you deal an additional die of damage on a hit instead.", reqLabel: "Bludgeoning damage", reqCheck: (ctx) => ctx.effectiveDmgType === 'Bludgeoning' },
            { key: "flurry", name: "Flurry", cost: 300, desc: "When you hit a creature with this weapon, each subsequent attack you make against them costs 1 AP less (minimum 1 AP). You lose this AP reduction on a miss, or at the end of your turn.", reqLabel: "Slashing damage", reqCheck: (ctx) => ctx.effectiveDmgType === 'Slashing' },
            { key: "stunning", name: "Stunning", cost: 400, desc: "On a hit, the target must succeed on a CON saving throw (DC 10 + your STR modifier) or become Stunned until the end of your next turn. A creature that saves against this property is immune to it until the start of your next turn. If you crafted this weapon to deal Energy (Electric) damage, you can use your INT modifier for the attack roll, damage roll, and DC. ", reqLabel: "Heavy Weapon or Energy (Electric)", reqCheck: (ctx) => ctx.weightClass === 'heavy' || ctx.elemental === 'Electric' },
            // Heavy weapons' own properties
            { key: "brutal", name: "Brutal", cost: 100, desc: "When you roll damage with this weapon, reroll any die that comes up as a 1. You must take the new result, even if it is also a 1.", reqLabel: "Heavy Weapon", reqCheck: (ctx) => ctx.weightClass === 'heavy' },
            { key: "sunder", name: "Sunder", cost: 200, desc: "This weapon deals double damage to objects, structures, and vehicles.", reqLabel: "Heavy Melee Weapon", reqCheck: (ctx) => ctx.weightClass === 'heavy' && ctx.category === 'melee' },
            { key: "cleave", name: "Cleave", cost: 300, desc: "When you reduce a creature to 0 HP with this weapon, you can make one attack with it for 0 AP before the end of your turn.", reqLabel: "Heavy Melee Weapon", reqCheck: (ctx) => ctx.weightClass === 'heavy' && ctx.category === 'melee' },
            { key: "finesse", name: "Finesse", cost: 150, desc: "You can use your STR or AGI for this weapon's attack and damage rolls.", reqLabel: "Medium Melee Weapon", reqCheck: (ctx) => ctx.weightClass === 'medium' && ctx.category === 'melee' },
            { key: "quickdraw", name: "Quickdraw", cost: 50, desc: "Draw or Stow this weapon for 0 AP.", reqLabel: "One-Handed Light Weapon", reqCheck: (ctx) => ctx.weightClass === 'light' },
            // A weapon that can use your AGI: a Light melee weapon, a Medium one with Finesse, or any ranged weapon
            { key: "keen", name: "Keen", cost: 300, desc: "This weapon scores a Critical Hit on a Natural 19 or 20.", reqLabel: "Ranged Weapon, or a Melee Weapon that uses AGI (Light, or Finesse)", reqCheck: (ctx) => ctx.category === 'ranged' || (ctx.category === 'melee' && (ctx.weightClass === 'light' || !!(ctx.props && ctx.props.finesse))) },
            { key: "parrying", name: "Parrying", cost: 200, desc: "You can perform the Block Combat Maneuver with this weapon as if it had the Sturdy property, using your Reaction instead of AP.", reqLabel: "Melee Weapon that uses AGI (Light, or Finesse)", reqCheck: (ctx) => ctx.category === 'melee' && (ctx.weightClass === 'light' || !!(ctx.props && ctx.props.finesse)) },
            { key: "unwieldy", name: "Unwieldy", cost: -100, desc: "Disadvantage on attack rolls against creatures within 1 square of you.", reqLabel: "Reach", reqCheck: (ctx) => !!(ctx.props && (Number(ctx.props.reach) || 0) > 0) },
            // Ranged weapons' own (drawn with the Range Increments): how it fires
            { key: "loading", name: "Loading", cost: -100, section: 'range', desc: "After each attack, you must spend 2 AP to reload this weapon before you can attack with it again. You need ammunition to load it.", reqLabel: "Ranged Weapon", reqCheck: (ctx) => ctx.category === 'ranged' },
            { key: "scatter", name: "Scatter", cost: 300, section: 'range', desc: "This ranged weapon loses its Range Increments and doesn't impose Disadvantage on attack rolls against targets within 1 square of you. When you attack with it, compare your attack roll against each creature in a 3-square Cone in front of you.", reqLabel: "Medium or Heavy Ranged Weapon (not Repeating)", reqCheck: (ctx) => ctx.category === 'ranged' && (ctx.weightClass === 'medium' || ctx.weightClass === 'heavy') && !(ctx.props && ctx.props.repeating) },
            { key: "repeating", name: "Repeating", cost: 400, section: 'range', desc: "This ranged weapon costs +2 AP to fire and expends 3 ammo with each attack. When you attack with it, compare your attack roll against each creature in a 2x2 square. Attacks made at Long Range deal half damage.", reqLabel: "Ranged Weapon (not Scatter)", reqCheck: (ctx) => ctx.category === 'ranged' && !(ctx.props && ctx.props.scatter) },
            { key: "suppressed", name: "Suppressed", cost: 300, section: 'range', desc: "Attacking with this weapon doesn't reveal your position: when you make an attack from stealth with it, you remain in stealth.", reqLabel: "Ranged Weapon", reqCheck: (ctx) => ctx.category === 'ranged' },
            // Elemental's on-crit effect (at the top of the list, only once the weapon is Elemental)
            { key: "elemCrit", name: "Elemental Critical", cost: 100, top: true, desc: "On a Critical Hit, the weapon's Energy adds an effect until the end of the target's next turn: Fire sets it Burning, Cold reduces its Speed by 1, Poison leaves it Poisoned, Electric leaves it Staggered, Acid lowers its DR by 1.", reqLabel: "Elemental", reqCheck: (ctx) => !!ctx.elemental }
        ];

        const WEAPON_ELEMENTAL_COST = 300;
        const WEAPON_ELEMENTAL_TYPES = ["Fire", "Cold", "Poison", "Electric", "Acid"];

        // ------------------------------------------------------------------
        // Power Crafter data (Chapter 7: Power Crafter Perk)
        // ------------------------------------------------------------------
        const POWER_LEVEL_TABLE = [
            { level: 1, min: 0, max: 25 },
            { level: 2, min: 26, max: 50 },
            { level: 3, min: 51, max: 75 },
            { level: 4, min: 76, max: 125 },
            { level: 5, min: 126, max: 200 }
        ];

        const POWER_STEP1 = [
            { key: "friendly", label: "Friendly/Self", cost: 0, desc: "Targets a willing creature or yourself. Automatically succeeds." },
            { key: "hpPool", label: "HP Capacity Pool", cost: 0, desc: "No damage dealt -- damage dice become an HP pool instead. Affects creatures in the area starting with the lowest current HP; each utility effect costs 10 XP less (min 0) in Step 5." },
            { key: "atkSave", label: "Attack Roll / Save Negates", cost: 0, desc: "You make an attack roll, or the target makes a saving throw (of the Core Attribute you choose) to negate the power entirely on a success." },
            { key: "saveHalves", label: "Save Halves", cost: 10, desc: "The target's saving throw (of the Core Attribute you choose) halves damage/effects on a success instead of negating them entirely." },
            { key: "guaranteed", label: "Guaranteed Hit", cost: 10, desc: "The power always hits -- no attack roll, no saving throw to avoid it, and it can never critically hit (the target still gets Escape Saves against lasting effects). The base XP cost per damage die (Step 4) is doubled." }
        ];

        // Step 2: Range. Touch/Self (0 XP), 1 XP for every 5 squares of range (bought as many times as you like),
        // or Line of Sight (15 XP). Powers built before this (Short 10 sq / Long 30 sq / Extreme) keep their
        // range and cost until they're recrafted: those keys are `legacy` and not offered for new powers.
        const POWER_STEP2_RANGE = [
            { key: "touch", label: "Touch/Self", cost: 0, desc: "Must target a creature within 1 square of you, or your square is the AoE origin." },
            { key: "range", label: "Range", cost: 1, perSq: 5, desc: "1 XP for every 5 squares of range: place the target or origin point up to that many squares away." },
            { key: "los", label: "Line of Sight", cost: 15, desc: "You can place the target or origin point anywhere you can see." },
            { key: "short", label: "Short Range", cost: 2, legacy: true, sq: 10, desc: "Can target at a range of up to 10 squares." },
            { key: "long", label: "Long Range", cost: 5, legacy: true, sq: 30, desc: "Can target at a range of up to 30 squares." },
            { key: "extreme", label: "Extreme Range", cost: 10, legacy: true, sq: Infinity, desc: "You can place the target or origin point anywhere you can see." }
        ];
        const POWER_RANGE_MAX_SQ = 1000;
        // A draft's range: { key, sq (Infinity = anywhere you can see), cost, label, legacy, weapon }
        // A Martial Improvement on a ranged weapon uses that weapon's range: Step 2 is skipped (0 XP)
        function apxPowerRange(d) {
            d = d || {};
            if (d.step1 === 'atkSave' && d.atkMode !== 'save' && d.atkKind === 'martial' && d.martialRanged)
                return { key: 'weapon', sq: null, cost: 0, label: "Weapon's range", weapon: true };
            let def = POWER_STEP2_RANGE.find(s => s.key === d.step2) || POWER_STEP2_RANGE[0];
            if (def.key === 'range') {
                let sq = Math.max(5, Math.min(POWER_RANGE_MAX_SQ, Math.round((parseInt(d.rangeSq) || 5) / 5) * 5));
                return { key: 'range', sq, cost: sq / 5, label: `Range ${sq} sq` };
            }
            if (def.key === 'los') return { key: 'los', sq: Infinity, cost: def.cost, label: 'Line of Sight' };
            if (d.step2 === 'thrown') return { key: 'thrown', sq: null, cost: 0, label: 'Thrown (STR / 2x STR)', thrown: true };
            if (d.step2 === 'ammo') { let a = d.ammoClass || 'light'; return { key: 'ammo', sq: null, cost: 0, label: `Ammunition (${a[0].toUpperCase() + a.slice(1)} Ammo: weapon's range)`, ammo: a }; }
            if (def.key === 'touch') return { key: 'touch', sq: 0, cost: 0, label: 'Touch/Self' };
            return { key: def.key, sq: def.sq, cost: def.cost, label: def.label, legacy: true };
        }
        window.apxPowerRange = apxPowerRange;
        // Step 2 for the Power and Consumable Crafters. o: { pre: 'pc'|'cc' (window[pre+'SetStep2'], window[pre+'RangeSq']),
        // price(xp, mutate, selected) → the cost text, consumable: also offer Ammunition and Thrown, martialNote }
        window.apxStep2Html = function(d, o) {
            let R = apxPowerRange(d), pre = o.pre, cur = d.step2;
            if (R.weapon) return `<div class="bg-slate-900 border border-purple-500 rounded p-2 text-xs text-slate-200"><b>Weapon's range</b> <span class="text-yellow-500">[0]</span>
                <div class="text-[10px] text-slate-500 leading-tight">This power is a Martial Improvement on a ranged weapon: it uses the weapon's range to reach its target, so Step 2 is skipped.</div></div>`;
            let opt = (key, label, cost, desc, extra) => `<label class="flex items-start gap-2 bg-slate-900 border ${cur === key ? 'border-purple-500' : 'border-slate-700'} rounded p-2 cursor-pointer">
                <input type="radio" name="${pre}Step2" class="mt-1" ${cur === key ? 'checked' : ''} onchange="window.${pre}SetStep2('${key}')">
                <div class="flex-1 min-w-0"><div class="text-xs font-bold text-slate-200">${label} <span class="text-yellow-500">[${cost}]</span></div><div class="text-[10px] text-slate-500 leading-tight">${desc}</div>${extra || ''}</div></label>`;
            let price = (xp, mut, sel) => o.price(xp, mut, sel);
            let html = '';
            if (R.legacy) html += opt(cur, `${R.label} (older rules)`, price(R.cost, null, true), 'Built before ranges were bought by the square. It keeps this range and cost until you pick a new range below.');
            html += opt('touch', 'Touch/Self', price(0, x => { x.step2 = 'touch'; }, cur === 'touch'), POWER_STEP2_RANGE[0].desc);
            let sq = cur === 'range' ? R.sq : 10;
            html += opt('range', cur === 'range' ? `Range: ${sq} squares` : 'Range', price(cur === 'range' ? R.cost : 2, x => { x.step2 = 'range'; x.rangeSq = 10; }, cur === 'range'),
                'For every 5 squares of range, the power costs 1 more XP.',
                cur === 'range' ? `<div class="flex items-center gap-1 mt-1" onclick="event.preventDefault()">
                    <button type="button" onclick="window.${pre}RangeSq(-5)" class="w-6 h-6 rounded bg-slate-700 hover:bg-slate-600 text-white font-bold">-</button>
                    <input type="number" min="5" step="5" value="${sq}" onclick="event.stopPropagation()" onchange="window.${pre}RangeSq(null, this.value)" class="w-16 text-center bg-slate-800 border-slate-600 text-white text-xs font-bold h-6 px-1">
                    <button type="button" onclick="window.${pre}RangeSq(5)" class="w-6 h-6 rounded bg-amber-700 hover:bg-amber-600 text-white font-bold">+</button>
                    <span class="text-[10px] text-slate-400">squares (${sq * 5} ft)</span></div>` : '');
            html += opt('los', 'Line of Sight', price(15, x => { x.step2 = 'los'; }, cur === 'los'), POWER_STEP2_RANGE[2].desc);
            if (o.consumable) {
                html += opt('thrown', 'Thrown', price(0, x => { x.step2 = 'thrown'; }, cur === 'thrown'), 'Thrown like a Thrown weapon: Effective Range equal to your STR score, Long Range double that (Disadvantage beyond Effective Range; an area\'s targets have Advantage on their saves instead).');
                html += opt('ammo', 'Ammunition', price(0, x => { x.step2 = 'ammo'; }, cur === 'ammo'), 'Loaded and fired from a ranged weapon that uses this ammo type: it uses the weapon\'s range, attack roll and AP cost, and its effects land on a hit, on top of the weapon\'s damage.',
                    cur === 'ammo' ? `<div class="flex items-center gap-1 mt-1">${['light', 'medium', 'heavy'].map(w => `<button type="button" onclick="event.preventDefault();window.${pre}SetOpt('ammoClass','${w}')" class="px-2 py-0.5 text-[10px] font-bold rounded border ${(d.ammoClass || 'light') === w ? 'bg-purple-700 border-purple-500 text-white' : 'bg-slate-900 border-slate-700 text-slate-400'}">${w[0].toUpperCase() + w.slice(1)} Ammo</button>`).join('')}</div>` : '');
            }
            return html;
        };
        window.apxRangeSqMutate = function(d, delta, val) {
            let cur = d.step2 === 'range' ? (parseInt(d.rangeSq) || 10) : 10;
            let n = val != null ? parseInt(val) || 5 : cur + delta;
            d.step2 = 'range'; d.rangeSq = Math.max(5, Math.min(POWER_RANGE_MAX_SQ, Math.round(n / 5) * 5));
        };
        window.POWER_RANGE_MAX_SQ = POWER_RANGE_MAX_SQ;

        // Step 3: Targeting. AoE (x3) is crafted to an exact size in one of three shapes.
        const POWER_STEP3_AOE = [
            { key: "single", label: "Single Target", mult: 1, desc: "The power affects one target within range." },
            { key: "split", label: "Split Target", mult: 2, desc: "The power allows you to manually divide damage or healing dice between multiple specific targets within the range. Alternatively, for 5 XP per target beyond the first, you can apply the Utilities of the Power to multiple targets." },
            { key: "aoe", label: "AoE", mult: 3, desc: "The power affects all targets within a designated geometric shape: choose a Line, Cone or Burst and its size." }
        ];
        const POWER_AOE_SHAPES = [
            { key: "line", label: "Line", per: 0.5, size: "Length", def: 6, costText: "0.5 XP per square",
              desc: "A straight line of contiguous squares projecting outward in a single direction from the origin point. 1 square wide, as long as you choose." },
            { key: "cone", label: "Cone", per: 3, size: "Length", def: 3, costText: "3 XP per square of length",
              desc: "A triangular area that blossoms outward from an origin point on the edge of your space, getting wider as it travels away to sweep across the grid." },
            { key: "burst", label: "Burst", per: 10, size: "Radius", def: 1, costText: "10 XP per square of radius",
              desc: "A circular area expanding equally in all directions from a central square. It affects every square that falls within the chosen radius." }
        ];
        // Areas from before the Step 3 rework (fixed sizes); they still work until the power is rebuilt
        const POWER_AOE_LEGACY = {
            small: { label: "Small AoE", mult: 3, r: 1 }, medium: { label: "Medium AoE", mult: 4, r: 2 },
            large: { label: "Large AoE", mult: 5, r: 4 }, massive: { label: "Massive AoE", mult: 6, r: 8 }
        };
        // A power's Step 3: { key, mult, cost (XP for the shape), shape, size, label ("12-sq Line"), legacy }
        function apxPowerAoe(d) {
            d = d || {};
            let old = POWER_AOE_LEGACY[d.aoe];
            if (old) return { key: 'aoe', mult: old.mult, cost: 0, shape: null, size: old.r, label: old.label, legacy: true };
            let def = POWER_STEP3_AOE.find(s => s.key === d.aoe) || POWER_STEP3_AOE[0];
            // Split Target: its Utilities reach up to splitTargets creatures (5 XP for each one beyond the first)
            if (def.key === 'split') { let n = apxSplitTargets(d); return { key: 'split', mult: def.mult, cost: 5 * (n - 1), shape: null, size: 0, targets: n, label: n > 1 ? `Split Target (Utilities on ${n} targets)` : def.label }; }
            if (def.key !== 'aoe') return { key: def.key, mult: def.mult, cost: 0, shape: null, size: 0, label: def.label };
            let sh = POWER_AOE_SHAPES.find(x => x.key === d.aoeShape) || POWER_AOE_SHAPES[2];
            let n = Math.max(1, parseInt(d.aoeSize) || sh.def);
            return { key: 'aoe', mult: def.mult, cost: Math.floor(n * sh.per), shape: sh.key, size: n,
                label: sh.key === 'burst' ? `${n}-sq Burst` : `${n}-sq ${sh.label}`, shapeDef: sh };
        }
        window.apxPowerAoe = apxPowerAoe;
        // How many creatures a Split Target power's Utilities reach (1 unless more were bought)
        function apxSplitTargets(d) { return Math.max(1, Math.min(50, parseInt(d && d.splitTargets) || 1)); }
        window.apxSplitTargets = apxSplitTargets;
        window.POWER_AOE_SHAPES = POWER_AOE_SHAPES;
        // An area power on the battle map: { mode, size, range } (range in squares from its user: 0 = Self/Touch,
        // Infinity = anywhere you can see), or null for a power without an area. Old fixed-size areas are Bursts.
        window.apxPowerAreaSpec = function(p) {
            let d = p && p.draft; if (!d) return null;
            let A = apxPowerAoe(d); if (A.key !== 'aoe') return null;
            let rng = p.thrownRange != null ? p.thrownRange : apxPowerRange(d).sq;
            let out = { mode: A.shape || 'burst', size: Math.max(1, A.size || 1), range: rng == null ? Infinity : rng };
            // Vehicle Scale (Mythic): the same shape, with each of its squares a 5x5 block of the battle map
            if (((d.utility || {}).mythic || {}).vehicleScale) {
                let n = out.size;
                out.size = n * 5; if (out.mode === 'line') out.width = 5;
                out.shapeLabel = `${n}-sq ${out.mode === 'burst' ? 'Burst' : out.mode === 'line' ? 'Line' : 'Cone'} (Vehicle Scale: ${out.size} squares${out.mode === 'line' ? ', 5 wide' : ''})`;
            }
            return out;
        };

        const POWER_DIE_COSTS = { d4: 1, d6: 2, d8: 3, d10: 5, d12: 8 };
        const POWER_DIE_STEPS = ["d4", "d6", "d8", "d10", "d12"];
        window.APX_POWER_MAX_XP = 200;     // the most any power can cost (the top of Level 5)
        const POWER_MAX_DICE_PER_STEP = 8; // was 12 before the Sept 23, 2026 update

        // Utility effects. `rep: true` = "*" in the book (selectable multiple
        // times, additive). All costs are per-selection before the HP
        // Capacity Pool discount (Step 1) is applied.
        const POWER_UTILITY = {
            minor: [
                { key: "move2", label: "Move the target (creature/object) up to 2 squares (each time you take it: 2 more squares).", cost: 5, rep: true },
                { key: "teleport3", label: "Teleport yourself or a willing target up to 3 squares (teleporting doesn't provoke Attacks of Opportunity).", cost: 5, rep: true },
                { key: "featherFall", label: "Target falls slowly, immune to fall damage for the duration.", cost: 5 },
                { key: "hover", label: "Target can float horiz./vert., 1 sq per AP spent.", cost: 5 },
                { key: "swimClimb", label: "Grant the target the ability to swim, or climb at their base walking speed.", cost: 5 },
                { key: "noAoO", label: "Target doesn't provoke Attacks of Opportunity for the duration.", cost: 5 },
                { key: "tempHp5", label: "The target gains Temporary HP equal to 10.", cost: 5, rep: true },
                { key: "sensoryFx", label: "Create a minor auditory/visual/olfactory effect in a 1-sq area.", cost: 5, rep: true },
                { key: "lightDark", label: "Create a zone of blinding in a 2-square radius for the duration. This could be intense light, magical darkness, or a cloud of fog. A creature that enters this area is Blinded while they remain inside the radius.", cost: 5, rep: true },
                { key: "plus1Roll", label: "Grant a +1 bonus to a specific type of roll (Attack Rolls, Saving Throws, or Skill Checks) for the duration.", cost: 5, rep: true },
                { key: "plus1Ac", label: "Grant a +1 bonus to the target's AC for the duration.", cost: 5, rep: true },
                { key: "speed2", label: "Increase the target's movement speed by 2 squares.", cost: 5, rep: true },
                { key: "condInflictMinor", label: "Inflict or end the Staggered, Grappled, Burning, Deafened, Poisoned, or Prone condition.", cost: 5, rep: true },
                { key: "endBleedInfect", label: "End the Bleeding Out or Infected condition.", cost: 5 },
                { key: "revealOutlines", label: "Reveal outlines of chosen creatures/items in range (works through walls).", cost: 5 },
                { key: "summonGear", label: "Summon any mundane piece of general equipment or a tool.", cost: 5, rep: true },
                { key: "difficultTerrain", label: "The terrain in the power's area of effect becomes Difficult Terrain for the duration.", cost: 5 },
                { key: "bonusAp1", label: "The target gains an additional 1 AP at the start of their turns for the duration of the power. This AP can only be spent on movement.", cost: 5, rep: true },
                { key: "foodWater", label: "Create enough food or water to feed 1 creature.", cost: 5, rep: true },
                { key: "oneWordCommand", label: "Force a simple one-word command at the start of its next turn (can't compel self-harm).", cost: 5 },
                { key: "distributeDmg", label: "Distribute damage evenly between targets (can't be Single Target).", cost: 5 }
            ],
            moderate: [
                { key: "teleport10", label: "Teleport yourself or a willing target up to 10 squares (teleporting doesn't provoke Attacks of Opportunity).", cost: 15, rep: true },
                { key: "flySpeed", label: "Target gains a Fly Speed equal to their base walking speed.", cost: 15 },
                { key: "summonWeapon", label: "Summon a magical/hard-light/psychic weapon; use Power Attribute for atk/dmg (max 1 die per Power Level).", cost: 15, rep: true },
                { key: "weaponDmgAdd", label: "The target's weapons or fists deal additional damage. Damage purchased in Step 4 determines the amount and type of additional damage dealt instead of dealing that damage when you use the Power (at most 1 die per 2 Power Levels, rounded up, 3 dice at most, and no d12s).", cost: 15 },
                { key: "illusion", label: "Create an illusion or hologram to attempt to deceive.", cost: 15 },
                { key: "wall", label: "Create a solid or hazardous wall up to 4 squares long and 1 square thick. If the wall is hazardous, damage dice purchased in Step 4 determines how much damage a creature attempting to pass through a hazardous wall takes.", cost: 15, rep: true },
                { key: "drEr2", label: "Increase the target's DR or ER by 2 for the duration.", cost: 15, rep: true },
                { key: "condInflictMod", label: "Inflict or end the Restrained, Pinned, Blinded, Charmed, Freezing, Provoked, or Frightened condition.", cost: 15, rep: true },
                { key: "noRegainHp", label: "The target can't regain Hit Points (it can still gain Temporary Hit Points).", cost: 15 },
                { key: "telekinesis", label: "Telekinesis: act on one object or willing creature you can see in range as if with an invisible hand, spending the AP the action would normally cost (Use/Manipulate 3 AP); fine work uses your Power Attribute; 1 AP moves what you hold 2 squares; hurl it to deal Step 4 damage to it and what it hits. (Holding an unwilling creature needs Restrained.)", cost: 15 },
                { key: "fatigueDisease", label: "Reduce Fatigue by one level, or end the Diseased condition.", cost: 15 },
                { key: "woundOneLimb", label: "Inflict or end the Wounded condition on one specific limb.", cost: 15, rep: true },
                { key: "telepathy", label: "Allow targets to telepathically communicate for the duration.", cost: 15 },
                { key: "resizeOne", label: "Change the physical size of a target, growing or shrinking them by one size category.", cost: 15 },
                { key: "readSurfaceThoughts", label: "Read the surface thoughts and immediate intentions of the target.", cost: 15 },
                { key: "influenceOpinion", label: "Influence a target's opinion of you (friendly acquaintance) for the duration.", cost: 15, legacy: true },   // replaced by Charmed: kept for powers built with it
                { key: "loseAp1", label: "The target starts their turns with 1 less AP for the duration of the Power.", cost: 15, rep: true },
                { key: "bonusApAny", label: "The target gains an additional 1 AP at the start of their turns for the duration of the power.", cost: 15, rep: true },
                { key: "hazardTerrain", label: "Terrain in the AoE deals damage per square walked through (max 2 dice in Step 4).", cost: 15 },
                { key: "sensor", label: "Create an invisible Sensor, hack a remote camera feed, or project your mind to a specific location within range. For the duration of this Power, you can see and hear from that location as if you were physically standing there. You do not need line of sight to place the origin point, but you must be familiar with the location. For 1 AP, you can move the Sensor 3 squares within the Power's maximum range. You can use Powers from this Sensor as if you were standing there. Using a Power from the Sensor makes it obviously visible as the source of the Power and tangible (AC 10, 10 HP) for the remaining duration of this Power. If the Sensor is destroyed, this Power ends, and any remaining damage is dealt to you as Energy (Psychic) damage.", cost: 15 }
            ],
            major: [
                { key: "dmgHeals", label: "Damage purchased in Step 4 of this power heals the user or another target for half the damage dealt (rounded down).", cost: 30 },
                { key: "dispel", label: "You end an ongoing Power affecting the target as long as that power is of an equal or lower level than this one. If this is made into a Reaction Power, you can prevent the Power from ever being used.", cost: 30 },
                { key: "invisible", label: "Turn the target Invisible for the duration of the Power. Each time the target takes a hostile action, they must spend 2 AP to remain Invisible, otherwise the Power ends.", cost: 30 },
                { key: "condInflictMajor", label: "Inflict or end Stunned, Paralyzed, or Unconscious.", cost: 30, rep: true },
                { key: "fatigueZeroWoundAll", label: "Reduce Fatigue to zero, or end the Wounded condition on all limbs.", cost: 30 },
                { key: "complexCommand", label: "Issue a complex, multi-step command the target must follow to the best of its ability.", cost: 30 },
                { key: "memory", label: "Alter, erase, read, or implant a memory in the target's mind.", cost: 30 },
                { key: "ethereal", label: "Turn the target Ethereal/Intangible -- passes through objects, immune to non-Energy damage.", cost: 30 },
                { key: "dmgImmunity", label: "Grant the target complete immunity to one specific damage type.", cost: 30 },
                { key: "summonCreature", label: "Summon a creature (NPC Tier 1) to fight under your control; +20 XP per additional Tier, up to a Tier one below this power's Level (Tier 1 at least). It needs Concentration (Step 8, refunding nothing on this power), you can have one summoning power going at a time, and it acts immediately after you in Initiative.", cost: 30, rep: true }
            ],
            master: [
                { key: "massTeleport", label: "Teleport yourself and any number of willing creatures to a known/visible location.", cost: 50 },
                { key: "dmgImmuneReflect", label: "Immune to damage for the duration; half of damage you'd take is reflected at the attacker. You can't take the Damage Interrupt duration modifier on a power with this Utility.", cost: 50, noDmgInterrupt: true },
                { key: "revive", label: "Revive a dead target to 1 HP (dead no longer than 1 minute, unless GM rules otherwise).", cost: 50 },
                { key: "banish", label: "Teleport the target to a harmless location (up to 1 mile/Power Level) for the duration; permanent if extradimensional.", cost: 50 },
                { key: "polymorph", label: "Change a target's physical form entirely into another creature/object (CR <= Power's Level).", cost: 50 },
                { key: "storedItem", label: "Power is stored as a scroll/rune/data drive on use; triggered later with 3 AP or a set condition.", cost: 50 }
            ],
            // Mythic Utility (130 XP each, rulebook p.39). A power with a Mythic Utility can't
            // contain any other utility, gets no XP refunded from Steps 6, 7 or 8, and pays double
            // for Duration and AP Modifications. `skip` = steps it replaces (their cost is 0).
            mythic: [
                { key: "dominate", label: "Gain absolute, direct control of a target. You choose exactly how it moves and what actions it takes on its turn. If the creature takes damage, or is commanded to do something that would obviously cause its death, the power ends. Lasts 10 minutes (skips Step 6).", cost: 130, skip: [6], durationText: "10 Minutes" },
                { key: "vehicleScale", label: "This power uses Vehicle Scale instead of Player Scale. It deals double damage to vehicles, objects, and structures, and AoEs purchased for it keep their shape, with each of their squares a 5x5 block of squares on the battle map. It takes 1 full minute to cast (skips Step 7).", cost: 130, skip: [7], castText: "1 full minute to cast" },
                { key: "wish", label: "State a desire to your GM. The GM determines how the universe bends to accommodate your request, completely or partially. Your GM may decide that after using this power, you can never do so again.", cost: 130 },
                { key: "sentientBeing", label: "Create a permanent, truly sentient being (an AI, Homunculus, Mutant...). It develops its own desires and personality, but begins completely loyal to you. Create it as a Tier 3 NPC with 50 TP. Afterwards you can spend XP to buy it more TP (1 TP = 20 XP); the creature (your GM) chooses how to spend it. It's an NPC your GM runs, not a summon: it isn't held to a summoned creature's 3 AP, but it can't summon creatures of its own.", cost: 130 },
                { key: "timeStop", label: "Stop time entirely for 1 round. Only you can move and take actions (skips Step 6).", cost: 130, skip: [6], durationText: "1 Round (time stopped)" }
            ]
        };

        const POWER_DURATION = [
            { key: "instant", label: "Instant / End of Next Turn", cost: 0 },
            { key: "1min", label: "1 Minute", cost: 5 },
            { key: "10min", label: "10 Minutes", cost: 10 },
            { key: "1hr", label: "1 Hour", cost: 20, legacyCost: 15 },
            { key: "8hr", label: "8 Hours", cost: 40, legacyCost: 20 },
            { key: "24hr", label: "24 Hours", cost: 45, legacyCost: 30 },
            { key: "channel", label: "Channeling (up to 1 Minute)", cost: 35, desc: "Spend half the power's AP cost (rounded down, min 1) on your turn to reapply its Damage (Step 4) or its Utility (Step 5) to the same target, whichever you choose when crafting it (not both), without using another Power Slot." },
            { key: "permanent", label: "Permanent", cost: 50, desc: "Lasts until dispelled, cured, countered, or destroyed. Ending it is a Free Action." }
        ];
        // Step 6's cost for a build. 1 Hour, 8 Hours and 24 Hours cost more now (20 / 40 / 45 XP, were 15 / 20 / 30): a power
        // or consumable built before (no durRev on its draft) keeps the price it was built at, so its Level, cap and TP don't
        // change. Anything crafted (or rebuilt) from now on is stamped durRev 2 and pays the new price.
        function apxDurationCost(draft) {
            let def = POWER_DURATION.find(d => d.key === (draft && draft.duration)) || POWER_DURATION[0];
            return ((draft && draft.durRev >= 2) || def.legacyCost == null) ? def.cost : def.legacyCost;
        }
        window.apxDurationCost = apxDurationCost;
        const POWER_DURATION_MODS = [
            { key: "dmgInterrupt", label: "Damage Interrupt", cost: -5, desc: "Whenever the target of a negative Utility takes damage, it immediately makes its Escape Save, ending the effect on a success. However, if the target is gaining a beneficial Utility then this interrupt occurs when you take damage, immediately ending the effects." },
            { key: "actionInterrupt", label: "Action Interrupt", cost: -10, desc: "The power ends the moment the target spends AP to attack or use a harmful power or ability. A target that can spend AP can also spend 3 AP on its turn to repeat an Escape Save, potentially ending the power. Can't be taken on a power that inflicts Stunned, Paralyzed, or Unconscious." }
        ];

        // Step 7: 10 XP per AP below 4, 5 XP back per AP above 4; or one of the alternatives (alt):
        // Reaction (a set trigger condition), or a Lengthy Cast Time (uninterrupted focus, AP unchanged)
        const POWER_AP_MODS = [
            { key: "ap4", label: "4 AP (Default)", cost: 0, ap: 4 },
            { key: "ap3", label: "3 AP", cost: 10, ap: 3 },
            { key: "ap2", label: "2 AP", cost: 20, ap: 2 },
            { key: "ap1", label: "1 AP", cost: 30, ap: 1 },
            { key: "ap5", label: "5 AP", cost: -5, ap: 5 },
            { key: "ap6", label: "6 AP", cost: -10, ap: 6 },
            { key: "ap7", label: "7 AP", cost: -15, ap: 7 },
            { key: "ap8", label: "8 AP", cost: -20, ap: 8 },
            { key: "reaction", label: "Reaction", cost: 15, ap: 0, alt: true, reaction: true,
              desc: "Used as your Reaction instead of AP. You must set a specific condition for it to be used, and it can't be changed without making a new power." },
            { key: "lengthy1m", label: "Lengthy Cast Time: 1 Minute", cost: -15, ap: 4, alt: true, cast: "1 minute" },
            { key: "lengthy10m", label: "Lengthy Cast Time: 10 Minutes", cost: -20, ap: 4, alt: true, cast: "10 minutes" },
            { key: "lengthy1h", label: "Lengthy Cast Time: 1 Hour", cost: -30, ap: 4, alt: true, cast: "1 hour" },
            { key: "lengthy8h", label: "Lengthy Cast Time: 8 Hours", cost: -40, ap: 4, alt: true, cast: "8 hours" },
            { key: "lengthy12h", label: "Lengthy Cast Time: 12 Hours", cost: -50, ap: 4, alt: true, cast: "12 hours" },
            { key: "lengthy24h", label: "Lengthy Cast Time: 24 Hours", cost: -60, ap: 4, alt: true, cast: "24 hours" }
        ];
        const POWER_LENGTHY_DESC = "This power takes uninterrupted focus to cast. If that focus is disrupted by even a minor distraction (talking over your ritual words, a pop-up ad over your lines of code, a bead of sweat on the carefully drawn runes), make a CON saving throw (DC 10 or higher, set by your GM) as if Concentrating on the Power. On a failure the Power is interrupted, the time spent is wasted, and it must restart from the beginning.";
        // A draft's Step 7 choice under the current rules (older powers: "1 AP or Reaction" set to
        // Reaction is a Reaction; the old one-length Lengthy Cast Time is 1 Minute)
        function apxPowerApKey(d) {
            d = d || {};
            if (d.apMod === 'ap1' && d.apReaction) return 'reaction';
            if (d.apMod === 'lengthy') return 'lengthy1m';
            if (/^ap([1-9]\d?)$/.test(String(d.apMod || ''))) return d.apMod;   // any AP cost from 1 up
            return POWER_AP_MODS.some(a => a.key === d.apMod) ? d.apMod : 'ap4';
        }
        // Step 7 AP cost of a plain AP choice: 10 XP per AP below 4, 5 XP back per AP above 4
        function apxPowerApCost(n) { n = parseInt(n) || 4; return n < 4 ? (4 - n) * 10 : -(n - 4) * 5; }
        window.apxPowerApCost = apxPowerApCost;
        window.apxPowerApKey = apxPowerApKey;

        const POWER_REFUNDS = [
            { key: "minorRestriction", label: "Minor Restriction", cost: -5, desc: "A minor condition (light/darkness, a loud noise, a chant, specific gestures) must be met to cast it." },
            { key: "concentration", label: "Concentration", cost: -10, desc: "Spend 2 AP each turn to maintain it; taking damage forces a CON save (DC 10 or half damage) to keep it active." },
            { key: "overexertion", label: "Overexertion", cost: -15, desc: "You gain 1 level of Fatigue after the power ends. A power with beneficial Utilities or healing can give the Fatigue to its target instead (each target gains it when the power ends); a power that only deals damage, debuffs or harms can't." },
            { key: "sacrifice", label: "Sacrifice", cost: -20, desc: "Using this power deals 1d10 damage per Power Level to you. This damage cannot be prevented or mitigated. (A Tier 5 Power would deal 5d10 damage to you upon using it.) Additionally, you cannot regain Hit points from any source (including this power) until the beginning of your next turn." }
        ];
        // Costly is a slider (GM sets the exact refund, -5 to -20).

        // ------------------------------------------------------------------
        // XP bonuses a character gets on top of any XP grant. Since Playtest 7 there are none:
        // INT no longer adds to XP, and the Educated and Expertise perks are gone from the rules
        // (characters that had them got their XP back: js/apx-migrations.js). Kept so the GM's
        // preview and the sheet still agree on what a grant pays.
        // ------------------------------------------------------------------
        // A Core Attribute score: the base set at creation (Point Buy / Standard Array) + ancestry +
        // what changed afterwards (attrAdj: Core Attributes bought with XP, Permanent Injuries). The
        // base stays what was set at creation, so the creation rules ("Point Buy: 7 of 7") stay right.
        function apxAttrScore(st, a) {
            st = st || {};
            return ((st.baseStats && st.baseStats[a]) || 5) + ((st.ancestry && st.ancestry.bonuses && st.ancestry.bonuses[a]) || 0) + ((st.attrAdj && st.attrAdj[a]) || 0);
        }
        window.apxAttrScore = apxAttrScore;
        // A perk's rank counting General Perks gained free as a Racial (Ancestry) Bonus Perk too, so a racial copy
        // and ranks bought with XP stack everywhere a perk is read (the perk shop already counts both toward its max)
        function apxPerkRank(st, id) {
            st = st || {};
            let n = ((st.perks || {})[id] || 0) + (st.ancestryBonusPerks || []).filter(b => b && b.perkId === id).length;
            let def = (typeof PERKS_DB !== 'undefined' ? PERKS_DB : window.PERKS_DB || []).find(p => p.id === id);
            return def && def.max ? Math.min(def.max, n) : n;
        }
        window.apxPerkRank = apxPerkRank;
        function apxXpBonus(st, category, base, intMod) {
            return { bonus: 0, parts: [] };
        }
        window.apxXpBonus = apxXpBonus;
        const XP_CATEGORY_LABELS = { combat: 'Combat', discovery: 'Discovery', roleplay: 'Role Play', session: 'Start Session', other: 'Other' };

        // ------------------------------------------------------------------
        // Gear Threat Points (NPCs and Loyal Companions)
        // Manufactured gear is priced like the innate weapon it imitates, so a
        // creature with a 2d6 sword is exactly as threatening as one with 2d6 claws.
        //   Damage:   2d4 = 2, 2d6 = 5, 2d8 = 6, 3d8 = 8, 3d10 = 11, 4d12 = 19 TP
        //   Critical: x3 = +3, x4 = +6 TP
        //   Properties that innate weapons can have use the innate price
        //   (Grappling 2, Tearing 2, Crushing 4, Flurry 4, Stunning 4)
        //   Elemental: +2 TP (same as an innate weapon's energy damage)
        //   Anything else (Concealed, Reach, Thrown, Sturdy, Brutal, Cleave, Sunder, range upgrades):
        //   1 TP per full 100 Currency of its price (Loading takes 1 TP off)
        //   Items not built in a forge: 1 TP per full 100 Currency of their value
        //   Armor: 1 TP per point of AC, +1 TP per 2 points of DR and ER combined
        // ------------------------------------------------------------------
        const NPC_GEAR_DMG_TP = { '2d4': 2, '2d6': 5, '2d8': 6, '3d8': 8, '3d10': 11, '4d12': 19 };
        const NPC_GEAR_CRIT_TP = { 2: 0, 3: 3, 4: 6 };
        const NPC_GEAR_INNATE_PROPS = { grappling: 2, tearing: 2, crushing: 4, flurry: 4, stunning: 4 };
        function npcWeaponTp(w) {
            let parts = [];
            if (!w) return { tp: 0, parts };
            let dmgTp = NPC_GEAR_DMG_TP[String(w.dmg || '').replace(/\s+/g, '')];
            if (!w.forged && dmgTp === undefined) {
                let tp = Math.floor((w.paidCost || w.cost || 0) / 100);
                if (tp) parts.push({ label: 'Value (' + (w.paidCost || w.cost) + ' Cu)', tp });
                return { tp, parts };
            }
            if (dmgTp) parts.push({ label: 'Damage ' + w.dmg, tp: dmgTp });
            let critTp = NPC_GEAR_CRIT_TP[w.critMult || 2] || 0;
            if (critTp) parts.push({ label: 'Crit x' + w.critMult, tp: critTp });
            let cu = 0;
            Object.entries(w.properties || {}).forEach(([k, v]) => {
                let count = typeof v === 'number' ? v : (v ? 1 : 0);
                if (!count) return;
                let def = WEAPON_PROPERTIES.find(p => p.key === k);
                if (NPC_GEAR_INNATE_PROPS[k] !== undefined) parts.push({ label: def ? def.name : k, tp: NPC_GEAR_INNATE_PROPS[k] * count });
                else if (def) cu += def.cost * count;
            });
            if (w.range) { let rt = WEAPON_RANGE_TIERS.find(t => t.range === w.range); if (rt) cu += rt.cost; }
            if (w.elemental) parts.push({ label: 'Elemental (' + w.elemental + ')', tp: 2 });
            let cuTp = Math.floor(cu / 100);
            if (cuTp) parts.push({ label: 'Other upgrades (' + cu + ' Cu)', tp: cuTp });
            return { tp: parts.reduce((a, p) => a + p.tp, 0), parts };
        }
        // Armor: 1 TP per AC, +1 TP per 2 DR/ER. Its other mods (Stealth or Athletics bonuses, lighter or heavier, the
        // penalties) are 1 TP per full 100 Currency they'd cost a player (penalties take TP off), for armor forged
        // since that rule (tpRule 2): armor an NPC already wore keeps its old price.
        function npcArmorTp(a) {
            if (!a || !a.name) return { tp: 0, parts: [] };
            let parts = [];
            let ac = Math.max(0, a.ac || 0), drEr = Math.max(0, a.dr || 0) + Math.max(0, a.er || 0);
            if (ac) parts.push({ label: 'AC +' + ac, tp: ac });
            if (Math.floor(drEr / 2)) parts.push({ label: 'DR/ER +' + drEr, tp: Math.floor(drEr / 2) });
            if (a.tpRule === 2 && a.mods) {
                let cu = 0;
                ARMOR_MODS.forEach(m => { if (['ac', 'dr', 'er'].includes(m.field)) return; cu += m.cost * Math.max(0, parseInt(a.mods[m.key]) || 0); });
                let t = Math.trunc(cu / 100);
                if (t) parts.push({ label: `Other mods (${cu} Cu)`, tp: t });
            }
            return { tp: Math.max(0, parts.reduce((s, p) => s + p.tp, 0)), parts };
        }
        window.npcWeaponTp = npcWeaponTp;
        window.NPC_GEAR_CRIT_TP = NPC_GEAR_CRIT_TP;
        window.npcArmorTp = npcArmorTp;
        // Shield and helmet for NPCs / companions: the player versions, priced like armor
        // (1 TP per AC + 1 TP per 2 DR/ER): Shield +2 AC/DR/ER = 4 TP (1 hand), Helmet +1 = 2 TP.
        const NPC_SHIELD = { name: 'Shield', ac: 2, dr: 2, er: 2, hands: 1 };
        const NPC_HELMET = { name: 'Helmet', ac: 1, dr: 1, er: 1 };
        window.NPC_SHIELD = NPC_SHIELD; window.NPC_HELMET = NPC_HELMET;


        // ------------------------------------------------------------------
        // Conditions that bring other conditions with them (rulebook wording:
        // "is also Unconscious", "considered Incapacitated", ...).
        //   CONDITION_IMPLIES: active only while the parent is active
        //   CONDITION_ON_START: added once when the parent begins, then stays
        //                       on its own (an Unconscious creature falls Prone
        //                       and must still stand up afterwards)
        // ------------------------------------------------------------------
        const CONDITION_IMPLIES = {
            bleedingout: ['unconscious'],
            unconscious: ['incapacitated'],
            paralyzed:   ['incapacitated'],
            stunned:     ['incapacitated'],   // a Stunned creature is also Incapacitated
            diseased:    ['infected'],
            pinned:      ['grappled', 'restrained', 'prone']
        };
        const CONDITION_ON_START = { unconscious: ['prone'] };
        // Exceptions from perks. Frenzy Rank 5: "If you drop to 0 HP while Provoked,
        // you do not fall Unconscious."
        function apxConditionBlocked(parent, child, stored, st) {
            let perks = (st && st.perks) || {};
            if (parent === 'bleedingout' && child === 'unconscious' && (perks.con_frenzy || 0) >= 5 && stored.includes('provoked')) return 'Frenzy (Rank 5)';
            return null;
        }
        // Conditions a character is immune to from its own form: Composite Form, condensed, can't be Grappled,
        // Restrained or Prone (nor Pinned, which is all three)
        const apxHasComposite = st => !!(st && ((st.ancestry && st.ancestry.traits) || []).includes('t_comp'));
        const apxCondensed = st => !!(st && st.compositeCondensed && apxHasComposite(st));
        function apxCondImmune(st) {
            return apxCondensed(st) ? ['grappled', 'restrained', 'prone', 'pinned'] : [];
        }
        window.apxHasComposite = apxHasComposite; window.apxCondensed = apxCondensed; window.apxCondImmune = apxCondImmune;
        // stored: the conditions actually set. Returns [{id, from}] for every
        // condition in effect (from = the condition that caused it, or null).
        function apxEffectiveConditions(stored, st) {
            let imm = apxCondImmune(st);
            stored = (stored || []).map(id => id === 'grabbed' ? 'grappled' : id);   // (Grabbed was folded into Grappled)
            stored = stored.filter((id, i) => stored.indexOf(id) === i && !imm.includes(id));
            let out = stored.map(id => ({ id, from: null })), seen = new Set(stored);
            for (let i = 0; i < out.length; i++) {
                (CONDITION_IMPLIES[out[i].id] || []).forEach(child => {
                    if (seen.has(child) || imm.includes(child) || apxConditionBlocked(out[i].id, child, stored, st)) return;
                    seen.add(child); out.push({ id: child, from: out[i].id });
                });
            }
            return out;
        }
        window.apxEffectiveConditions = apxEffectiveConditions;
        // What a creature's conditions do to one of its rolls (the same rules the character sheet applies):
        // kind 'attack' | 'save' | 'check', attr for saves/checks, ranged for attacks.
        // → { dis: [names], adv: [names], autoFail: [names], cantAct: name|null }
        function apxConditionRollMods(condIds, kind, attr, ranged) {
            let out = { dis: [], adv: [], autoFail: [], cantAct: null };
            (condIds || []).forEach(id => {
                let c = CONDITIONS.find(x => x.id === id); if (!c) return;
                if (kind === 'attack') {
                    if (c.atkDisadvantage === 'general' || (c.atkDisadvantage === 'melee' && !ranged)) out.dis.push(c.name);
                    if (c.rangedAtkAdvantage && ranged) out.adv.push(c.name);
                    if (c.noActions && !out.cantAct) out.cantAct = c.name;
                } else if (kind === 'save') {
                    if (c.saveDisadvantage === 'all' || (Array.isArray(c.saveDisadvantage) && c.saveDisadvantage.includes(attr))) out.dis.push(c.name);
                    if (Array.isArray(c.autoFailSaves) && c.autoFailSaves.includes(attr)) out.autoFail.push(c.name);
                } else {
                    if (c.checkDisadvantage === 'all' || (Array.isArray(c.checkDisadvantage) && c.checkDisadvantage.includes(attr))) out.dis.push(c.name);
                    if (Array.isArray(c.autoFailChecks) && c.autoFailChecks.includes(attr)) out.autoFail.push(c.name);
                }
            });
            // what caused Incapacitated says why they can't act (Unconscious, Paralyzed, Stunned…)
            if (out.cantAct) { let why = ['unconscious', 'paralyzed', 'stunned', 'bleedingout'].find(x => (condIds || []).includes(x)); if (why) out.cantAct = (CONDITIONS.find(x => x.id === why) || {}).name || out.cantAct; }
            return out;
        }
        window.apxConditionRollMods = apxConditionRollMods;

        // ── Power saving throws and Escape Saves ───────────────────────────
        // A power that calls for a saving throw names the Core Attribute targets roll (draft.saveAttr).
        // A power that leaves a lasting negative effect on an unwilling creature names an Escape Save
        // (draft.escapeAttr): the target rolls it at the end of each of its turns, ending the effect on a
        // success. The Escape Save can't be an attribute the power's own Conditions make it auto-fail.
        const APX_SAVE_ATTRS = ['STR', 'AGI', 'CON', 'PER', 'INT', 'CHA', 'LUC'];
        const APX_SAVE_ATTR_TIPS = {
            STR: 'Resisting being forcefully moved or held in place', AGI: 'Dodging traps, explosions and falls',
            CON: 'Resisting poisons, diseases, radiation and toxins', PER: 'Resisting visual and auditory illusions, spotting what\'s coming',
            INT: 'Resisting mind control, memory manipulation and truth serums', CHA: 'Keeping composure against intimidation, resisting possession',
            LUC: 'When only blind luck can help'
        };
        // "Inflict or end …" utilities: which Conditions each one can inflict or end
        const APX_POWER_COND_UTILS = {
            condInflictMinor: ['staggered', 'grappled', 'burning', 'deafened', 'poisoned', 'prone'],
            condInflictMod: ['restrained', 'pinned', 'blinded', 'charmed', 'freezing', 'provoked', 'frightened'],
            condInflictMajor: ['stunned', 'paralyzed', 'unconscious']
        };
        // Other utilities that leave a lasting negative effect on a creature (when it isn't willing)
        const APX_POWER_LASTING_NEG = ['complexCommand', 'influenceOpinion', 'noRegainHp', 'polymorph', 'banish', 'dominate'];
        // Escape Saves a Condition rules out beyond its automatic save failures (a Blinded creature
        // fails saves that rely on sight)
        const APX_ESCAPE_FORBID = { blinded: ['PER'] };
        const APX_INCAP_CONDS = ['stunned', 'paralyzed', 'unconscious'];
        // Summon a Creature, one entry per copy taken: { tier, npc, npcTier (the Tier it was built for), fromId (a
        // saved / shared NPC it was picked from) }. The first copy is the draft's own summonTier, summonNpc,
        // summonNpcTier and summonFromId; the rest are draft.summonExtra. A power made before copies had their own
        // Tier (no summonExtra) summons every copy like its first.
        function apxSummonSlots(d) {
            let n = ((d && d.utility && d.utility.major) || {}).summonCreature || 0; if (!n) return [];
            let first = { tier: parseInt(d.summonTier) || 1, npc: d.summonNpc || null, npcTier: d.summonNpcTier, fromId: d.summonFromId || null };
            let out = [first];
            for (let i = 1; i < n; i++) {
                let x = Array.isArray(d.summonExtra) ? d.summonExtra[i - 1] : null;
                out.push(x ? { tier: parseInt(x.tier) || 1, npc: x.npc || null, npcTier: x.npcTier, fromId: x.fromId || null } : Object.assign({}, first));
            }
            return out;
        }
        // The target's weapons deal additional damage (weaponDmgAdd, Playtest 7): Step 4 buys at most 1 die per 2 Power Levels
        // (rounded up), 3 at most, and no d12s. (A power built over that still works; it's flagged to rebuild, free.)
        window.apxWpnDmgCap = lvl => Math.min(3, Math.ceil(Math.max(1, parseInt(lvl) || 1) / 2));
        window.apxWpnDmgProblems = function (d, level) {
            if (!d || !((((d.utility || {}).moderate || {}).weaponDmgAdd || ((d.utility || {}).minor || {}).weaponDmgAdd || 0) > 0) || d.isHealing) return [];
            let dm = d.dmg || {}, n = ['d4', 'd6', 'd8', 'd10', 'd12'].reduce((t, k) => t + (parseInt(dm[k]) || 0), 0), cap = window.apxWpnDmgCap(level), out = [];
            if (n > cap) out.push(`Extra weapon damage: at most 1 die per 2 Power Levels, rounded up (Level ${level || 1}: ${cap} ${cap === 1 ? 'die' : 'dice'}, 3 at most). It has ${n}: remove ${n - cap} in Step 4.`);
            if ((parseInt(dm.d12) || 0) > 0) out.push('Extra weapon damage can\'t use d12s: pick a smaller die in Step 4.');
            return out;
        };
        // Summon a Creature (Playtest 7): a power crafted from now on (sumRev 2 on its draft) pays 20 XP per Tier above 1
        // (was 15), its creatures' Tier is at most its Level - 1 (Tier 1 at least, was its Level), and it needs Concentration,
        // which is part of the summon (Step 8 refunds nothing for it). One summoning power can be going at a time, and its
        // creatures leave when it ends. A power built before (no sumRev) keeps the price, Tier and Step 8 refund it was built
        // with, and its creatures stay as they always did, until its summons are changed in the Power Crafter.
        const apxSummonNewRules = d => !!(d && d.sumRev >= 2);
        const apxSummonNeedsConc = d => apxSummonNewRules(d) && (((d.utility || {}).major || {}).summonCreature || 0) > 0;
        window.apxSummonNewRules = apxSummonNewRules;
        window.apxSummonNeedsConc = apxSummonNeedsConc;
        window.apxSummonTierXp = d => apxSummonNewRules(d) ? 20 : 15;
        // The highest Tier a power of this Level can summon
        window.apxSummonTierCap = (d, lvl) => Math.max(1, (parseInt(lvl) || 1) - (apxSummonNewRules(d) ? 1 : 0));
        // Change copy i (0 = the first) of a draft's summons
        function apxSummonSet(d, i, patch) {
            if (!d) return;
            if (i === 0) {
                if ('tier' in patch) d.summonTier = patch.tier;
                if ('npc' in patch) { if (patch.npc) d.summonNpc = patch.npc; else delete d.summonNpc; }
                if ('npcTier' in patch) { if (patch.npcTier != null) d.summonNpcTier = patch.npcTier; else delete d.summonNpcTier; }
                if ('fromId' in patch) { if (patch.fromId) d.summonFromId = patch.fromId; else delete d.summonFromId; }
                return;
            }
            let slots = apxSummonSlots(d);
            d.summonExtra = slots.slice(1).map(x => Object.assign({}, x));
            let x = d.summonExtra[i - 1]; if (!x) return;
            Object.assign(x, patch);
            Object.keys(x).forEach(k => { if (x[k] == null) delete x[k]; });
        }
        // What a summon power sends when used: one group per different creature, [{ npc, count, tier }], and the
        // number of copies that have no creature built yet
        function apxSummonGroups(d) {
            let groups = [], missing = 0;
            apxSummonSlots(d).forEach(s => {
                if (!s.npc) { missing++; return; }
                let n = JSON.parse(JSON.stringify(s.npc)); delete n.portraitFull; delete n.tokenImgFull;
                let key = JSON.stringify(n) + '|' + s.tier;
                let g = groups.find(x => x._k === key);
                if (g) g.count++; else groups.push({ _k: key, npc: n, count: 1, tier: s.tier });
            });
            groups.forEach(g => delete g._k);
            return { groups, missing };
        }
        // Which copy to edit, when a power summons more than one (asks; resolves to its index, or null)
        async function apxSummonPickSlot(d, title) {
            let slots = apxSummonSlots(d);
            if (slots.length <= 1 || !window.APXDice || !window.APXDice.ask) return slots.length ? 0 : null;
            let a = await window.APXDice.ask(title || 'Summoned creature', 'Which of this power\'s creatures?', slots.map((x, i) => ['s' + i, `#${i + 1}: Tier ${x.tier}${x.npc ? ', ' + (x.npc.name || 'Creature') : ' (not built yet)'}`, i ? '' : 'pri']));
            return a ? +a.slice(1) : null;
        }
        window.apxSummonSlots = apxSummonSlots; window.apxSummonSet = apxSummonSet; window.apxSummonGroups = apxSummonGroups; window.apxSummonPickSlot = apxSummonPickSlot;
        // The "Inflict or end …" utilities can be taken more than once: each copy has its own pick
        // (condPicks[key] for the first, condPicks['key#2'], 'key#3'… for the others)
        function apxCondPickKeys(key, count) { let out = []; for (let i = 0; i < Math.max(0, parseInt(count) || 0); i++) out.push(i ? `${key}#${i + 1}` : key); return out; }
        window.apxCondPickKeys = apxCondPickKeys;
        function apxPowerSaveInfo(d) {
            d = d || {};
            let all = {};
            ['minor', 'moderate', 'major', 'master', 'mythic'].forEach(t => Object.assign(all, (d.utility || {})[t] || {}));
            let picks = d.condPicks || {};
            let saveKind = d.step1 === 'saveHalves' ? 'halves' : (d.step1 === 'atkSave' && d.atkMode === 'save') ? 'negates' : null;
            let inflicts = [], ends = [], unpicked = [];
            Object.keys(APX_POWER_COND_UTILS).forEach(k => apxCondPickKeys(k, all[k]).forEach(pk => {
                let p = picks[pk];
                if (!p || !p.mode || !APX_POWER_COND_UTILS[k].includes(p.cond)) { unpicked.push(pk); return; }
                let list = p.mode === 'end' ? ends : inflicts;
                if (!list.includes(p.cond)) list.push(p.cond);
            }));
            apxCondPickKeys('woundOneLimb', all.woundOneLimb).forEach(pk => {
                let p = picks[pk];
                if (!p || !p.mode) unpicked.push(pk);
                else if (p.mode === 'inflict' && !inflicts.includes('wounded')) inflicts.push('wounded');
            });
            if (all.noRegainHp > 0 && d.step1 !== 'friendly') inflicts.push('noheal');   // Can't Regain HP: tracked as a condition
            let negOther = APX_POWER_LASTING_NEG.filter(k => all[k] > 0);
            let mythic = (POWER_UTILITY.mythic || []).find(m => all[m.key] > 0);
            let dur = mythic && (mythic.skip || []).includes(6) ? 'mythic' : (d.duration || 'instant');
            let lasting = d.step1 !== 'friendly' && dur !== 'instant' && (inflicts.length > 0 || negOther.length > 0);
            let forbid = [], why = {};
            // (with what each Condition brings: Stunned is also Incapacitated, which auto-fails STR and AGI saves)
            apxEffectiveConditions(inflicts, null).forEach(ec => {
                let c = ec.id, def = CONDITIONS.find(x => x.id === c), named = CONDITIONS.find(x => x.id === (ec.from || c));
                [].concat((def && def.autoFailSaves) || [], APX_ESCAPE_FORBID[c] || []).forEach(a => {
                    if (!forbid.includes(a)) forbid.push(a);
                    let n = named ? named.name : c;
                    if (!(why[a] = why[a] || []).includes(n)) why[a].push(n);
                });
            });
            let incap = inflicts.filter(c => APX_INCAP_CONDS.includes(c));
            let dm = d.durationMods || {};
            let problems = [];
            if (saveKind && !APX_SAVE_ATTRS.includes(d.saveAttr)) problems.push('save');
            if (unpicked.length) problems.push('cond');
            if (lasting && (!APX_SAVE_ATTRS.includes(d.escapeAttr) || forbid.includes(d.escapeAttr))) problems.push('escape');
            if (incap.length && dm.actionInterrupt) problems.push('actionInt');
            return { saveKind, saveAttr: saveKind ? d.saveAttr || null : null, inflicts, ends, unpicked, negOther, lasting,
                escapeAttr: lasting ? d.escapeAttr || null : null, forbid, why, incap, dur,
                dmgInt: !!dm.dmgInterrupt, actInt: !!dm.actionInterrupt, problems };
        }
        // What each problem asks of the power's maker
        function apxPowerSaveProblemText(info, k) {
            if (k === 'save') return 'Choose which Core Attribute targets use for this power\'s saving throw (Step 1).';
            if (k === 'cond') return 'Choose which Condition this power inflicts or ends (Step 5).';
            if (k === 'escape') return 'This power leaves a lasting effect on its target, so it needs an Escape Save the target can actually pass (Step 6).';
            if (k === 'actionInt') return 'Action Interrupt can\'t be taken on a power that inflicts Stunned, Paralyzed, or Unconscious (an Incapacitated creature can\'t spend AP).';
            return '';
        }
        // One line for cards and stat blocks: "AGI save" / "Escape Save: CON at the end of each of its turns"
        function apxPowerSaveLines(d, dc) {
            let i = apxPowerSaveInfo(d), out = { save: '', escape: '' };
            if (i.saveKind) out.save = `${i.saveAttr ? i.saveAttr + ' ' : ''}save${dc != null ? ' (DC ' + dc + ')' : ''}: a success ${i.saveKind === 'halves' ? 'halves it' : 'negates it'}`;
            if (i.lasting && i.escapeAttr) out.escape = `Escape Save: ${i.escapeAttr}${dc != null ? ' (DC ' + dc + ')' : ''} at the end of each of its turns${i.dmgInt ? ', and whenever it takes damage' : ''}${i.actInt ? '; ends if it attacks or uses a harmful power, or it can spend 3 AP to repeat the Escape Save' : ''}`;
            return out;
        }
        window.APX_SAVE_ATTRS = APX_SAVE_ATTRS; window.APX_SAVE_ATTR_TIPS = APX_SAVE_ATTR_TIPS;
        window.APX_POWER_COND_UTILS = APX_POWER_COND_UTILS; window.APX_INCAP_CONDS = APX_INCAP_CONDS;
        window.apxPowerSaveInfo = apxPowerSaveInfo; window.apxPowerSaveProblemText = apxPowerSaveProblemText; window.apxPowerSaveLines = apxPowerSaveLines;
        // How big an area marker is drawn on a map (GM and players alike), as a scale for its 26px circle.
        // It stays about the same size on screen however far you zoom: zoomed in it covers less of the
        // map (so it can sit on one building), zoomed out it covers more, but never more than 3% of the
        // map's short side (and never under 10px on screen).
        function apxMarkerScale(scale, iw, ih, base) {
            base = base || 26; scale = scale > 0 ? scale : 1;
            let screen = scale >= 1 ? Math.max(18, 24 / Math.sqrt(scale)) : 24;   // on-screen size, a little smaller when zoomed in close
            let mapPx = screen / scale;
            let cap = Math.max(14, 0.03 * Math.min(iw || 1000, ih || 1000));
            mapPx = Math.max(Math.min(mapPx, cap), 10 / scale);
            return mapPx / base;
        }
        window.apxMarkerScale = apxMarkerScale;
        // Where a new map window opens: near the middle of the screen, each further open one a little
        // down and to the right (wrapping after a few), always fully on screen
        function apxWindowSpot(w, h, n) {
            let vw = window.innerWidth || 1200, vh = window.innerHeight || 800;
            w = Math.min(w, vw - 16); h = Math.min(h, vh - 16);
            let step = ((n || 0) % 6) * 28;
            // A page can leave part of the screen free (the GM Tools, docked to one side): open there when it fits
            let fa = window.apxFreeArea ? window.apxFreeArea() : null, x0 = 0, cw = vw;
            if (fa && fa.x1 - fa.x0 >= Math.min(w, 420)) { x0 = fa.x0; cw = fa.x1 - fa.x0; w = Math.min(w, Math.max(380, cw - 16)); }
            let left = Math.round(x0 + (cw - w) / 2) + step, top = Math.round((vh - h) / 2.4) + step;
            left = Math.max(8, Math.min(left, vw - w - 8)); top = Math.max(8, Math.min(top, vh - h - 8));
            return { left, top, w, h };
        }
        window.apxWindowSpot = apxWindowSpot;
        // Map windows remember where they were: their place and size on screen, and their zoom and pan, per map
        // (in this browser). A window marked data-map-view="<page>:<mapId>" is saved as it's panned or zoomed,
        // when it closes and when the page closes; reopened, it comes back the same (or fits the map as usual
        // when the map's image has changed size).
        window.apxMapView = (function () {
            const K = 'apxMapViews';
            let all = () => { try { return JSON.parse(localStorage.getItem(K) || '{}') || {}; } catch (e) { return {}; } };
            function save(win) {
                let k = win && win.getAttribute && win.getAttribute('data-map-view');
                if (!k || !win._viewReady || !(win._scale > 0)) return;
                let img = win.querySelector('img[id$="_img"]'), a = all(), prev = a[k] || {};
                let w = win.offsetWidth, h = win.offsetHeight;
                a[k] = { left: parseFloat(win.style.left) || 0, top: parseFloat(win.style.top) || 0,
                    w: w > 60 ? w : prev.w, h: h > 60 ? h : prev.h,   // (not while it's minimized)
                    scale: win._scale, offX: win._offX || 0, offY: win._offY || 0, iw: (img && img.naturalWidth) || prev.iw || 0, t: Date.now() };
                let keys = Object.keys(a).sort((x, y) => (a[y].t || 0) - (a[x].t || 0));
                keys.slice(80).forEach(x => delete a[x]);   // the 80 most recent maps
                try { localStorage.setItem(K, JSON.stringify(a)); } catch (e) { }
            }
            function soon(win) { if (!win) return; clearTimeout(win._viewSaveT); win._viewSaveT = setTimeout(() => save(win), 400); }
            // Where a reopened map window goes: { left, top, w, h } (kept on screen), or the spot it was given
            function place(key, spot) {
                let v = all()[key]; if (!v || !(v.w > 0)) return spot;
                let vw = window.innerWidth || 1200, vh = window.innerHeight || 800;
                let w = Math.max(300, Math.min(v.w, vw - 8)), h = Math.max(240, Math.min(v.h, vh - 8));
                return { left: Math.max(0, Math.min(v.left, vw - Math.min(w, 120))), top: Math.max(0, Math.min(v.top, vh - 40)), w, h };
            }
            // When its image has loaded: the saved zoom and pan (once), else reset() fits it; apply() draws it
            function fit(win, reset, apply) {
                if (!win) return;
                let img = win.querySelector('img[id$="_img"]'), src = img ? img.src : '';
                if (win._viewReady) { if (src && src === win._viewSrc) return; win._viewSrc = src; reset(); return; }   // (the same picture loading again: keep the view)
                win._viewReady = true; win._viewSrc = src;
                let k = win.getAttribute('data-map-view'), v = k && all()[k];
                if (v && v.scale > 0 && img && img.naturalWidth && (!v.iw || v.iw === img.naturalWidth)) {
                    win._scale = v.scale; win._offX = v.offX; win._offY = v.offY; win._tokScale = null; apply();
                } else reset();
            }
            if (typeof MutationObserver !== 'undefined') {
                new MutationObserver(ms => ms.forEach(m => m.removedNodes.forEach(n => { if (n.nodeType === 1 && n.hasAttribute && n.hasAttribute('data-map-view')) save(n); })))
                    .observe(document.documentElement, { childList: true, subtree: true });
            }
            window.addEventListener('pagehide', () => document.querySelectorAll('[data-map-view]').forEach(save));
            // moved or resized (dragging its header or its corner): remembered too
            document.addEventListener('pointerup', e => { let w = e.target && e.target.closest && e.target.closest('[data-map-view]'); if (w) soon(w); }, true);
            document.addEventListener('mouseup', e => { let w = e.target && e.target.closest && e.target.closest('[data-map-view]'); if (w) soon(w); }, true);
            return { save, soon, place, fit };
        })();
        // A power's action cost as shown: "3 AP", or "Reaction" for a 1 AP / Reaction power set to Reaction
        // ── Powers (Playtest 2 rework) ──────────────────────────────
        // Each power picks its own Core Attribute (its Attack Bonus and Save DC) and which kind of
        // power user's resource it runs on: Full Rest Powers (Power Slots by Level, back after a Full
        // Rest; perk pwr_int) or Short Rest Powers (uses = highest Rank, back after a Short Rest; pwr_cha).
        window.APX_POWER_POOLS = { full: 'Full Rest', short: 'Short Rest' };
        window.apxPowerAttr = function(p, st) {
            st = st || window.state || {};
            let a = p && (p.attr || (p.draft && p.draft.coreAttr));
            return (a && ATTRIBUTES.includes(a)) ? a : (ATTRIBUTES.includes(st.powerAttr) ? st.powerAttr : 'INT');
        };
        window.apxPowerPool = function(p, st) {
            st = st || window.state || {};
            let perks = st.perks || {};
            let want = p && (p.pool || (p.draft && p.draft.pool));
            if (!want) want = st.powerAttr === 'CHA' ? 'short' : 'full';
            if (want === 'full' && !(perks.pwr_int > 0) && perks.pwr_cha > 0) want = 'short';
            if (want === 'short' && !(perks.pwr_cha > 0) && perks.pwr_int > 0) want = 'full';
            return want;
        };
        // The highest Level of Power this character can use (and craft): the higher of the two perks
        window.apxPowerMaxLevel = function(st) {
            st = st || window.state || {};
            let perks = st.perks || {};
            return Math.max(perks.pwr_int || 0, perks.pwr_cha || 0);
        };
        // "Add a second damage type, splitting the dice": you choose how many dice of each size deal the
        // second type (draft.secondSplit = { d4: 2 }: 2d4 + 2d6 can be 2d6 Piercing + 2d4 Poison). Powers
        // from before that choice give the second type their last N dice (the largest), draft.secondDice.
        window.apxSplitCounts = function(draft) {
            let counts = {}, out = {}, total = 0;
            POWER_DIE_STEPS.forEach(st => { counts[st] = Math.max(0, parseInt((draft.dmg || {})[st]) || 0); total += counts[st]; });
            if (draft.secondSplit && typeof draft.secondSplit === 'object') {
                POWER_DIE_STEPS.forEach(st => { out[st] = Math.max(0, Math.min(counts[st], parseInt(draft.secondSplit[st]) || 0)); });
                return out;
            }
            let n = Math.max(1, Math.min(Math.max(1, total - 1), parseInt(draft.secondDice) || Math.floor(total / 2)));
            POWER_DIE_STEPS.slice().reverse().forEach(st => { let k = Math.min(counts[st], n); out[st] = k; n -= k; });
            return out;
        };
        // → [{ formula, type, count }, { formula, type, count }] or null (fewer than 2 dice, or a type left
        // with none). flat: +1 per die goes with each part.
        window.apxDmgSplit = function(draft) {
            if (!draft || draft.isHealing || !draft.addSecondType || !draft.dmg) return null;
            let sc = window.apxSplitCounts(draft), a = [], b = [];
            POWER_DIE_STEPS.forEach(st => {
                let c = Math.max(0, parseInt(draft.dmg[st]) || 0), k = sc[st] || 0;
                for (let i = 0; i < c - k; i++) a.push(st);
                for (let i = 0; i < k; i++) b.push(st);
            });
            if (!a.length || !b.length) return null;
            let fmt = arr => {
                let parts = [];
                POWER_DIE_STEPS.forEach(st => { let c = arr.filter(x => x === st).length; if (c) parts.push(c + st); });
                return parts.join('+') + (draft.addFlatDmgPerDie ? '+' + arr.length : '');
            };
            return [{ formula: fmt(a), type: draft.dmgType || 'Fire', count: a.length }, { formula: fmt(b), type: draft.secondDmgType || 'Cold', count: b.length }];
        };
        // The Power and Consumable Crafters' split rows: each die size, how many go to each type.
        // fn: the crafter's setter, called as fn('d6', 1) (one more d6 to the second type) or fn('d6', -1)
        window.apxSplitRowsHtml = function(draft, fn) {
            let sc = window.apxSplitCounts(draft), t1 = draft.dmgType || 'Fire', t2 = draft.secondDmgType || 'Cold';
            let btn = (st, dlt, on, lbl, tip) => `<button type="button" ${on ? `onclick="${fn}('${st}', ${dlt})"` : 'disabled'} title="${tip}" class="w-5 h-5 rounded ${on ? (dlt > 0 ? 'bg-amber-700 hover:bg-amber-600' : 'bg-slate-700 hover:bg-slate-600') : 'bg-slate-800 opacity-40'} text-white text-xs font-bold">${lbl}</button>`;
            return POWER_DIE_STEPS.filter(st => (parseInt((draft.dmg || {})[st]) || 0) > 0).map(st => {
                let c = parseInt(draft.dmg[st]) || 0, k = sc[st] || 0;
                return `<div class="flex items-center gap-2 text-xs w-full">
                    <span class="w-12 font-black text-white">${c}${st}</span>
                    <span class="text-slate-300 w-28 truncate" title="${t1}">${c - k}${st} ${t1}</span>
                    ${btn(st, -1, k > 0, '◀', `One ${st} back to ${t1}`)}${btn(st, 1, k < c, '▶', `One more ${st} to ${t2}`)}
                    <span class="text-slate-300 truncate" title="${t2}">${k}${st} ${t2}</span></div>`;
            }).join('');
        };
        // Utilities that rule out the Damage Interrupt duration modifier (Immune to Damage: a beneficial Utility's interrupt
        // comes when you take damage, and while it lasts you never do)
        // Channeling (Step 6): what it repeats each time it's channeled, its Damage (Step 4) or its Utility
        // (Step 5), never both. Chosen when it's crafted (draft.channelStep); a power with only one of them
        // repeats that one. -> 'dmg' | 'util' | null (it needs choosing, or has neither)
        window.apxChannelOptions = function(draft) {
            let d = draft || {}, dice = Object.values(d.dmg || {}).reduce((t, n) => t + (parseInt(n) || 0), 0) > 0;
            let util = ['minor', 'moderate', 'major', 'master', 'mythic'].some(t => Object.values((d.utility || {})[t] || {}).some(n => n > 0));
            return { dmg: dice, util };
        };
        window.apxChannelStep = function(draft) {
            if (!draft || draft.duration !== 'channel') return null;
            let o = window.apxChannelOptions(draft);
            if (draft.channelStep === 'dmg' && o.dmg) return 'dmg';
            if (draft.channelStep === 'util' && o.util) return 'util';
            if (o.dmg && !o.util) return 'dmg';
            if (o.util && !o.dmg) return 'util';
            return null;
        };
        window.apxNoDmgInterrupt = function(draft) {
            let u = (draft && draft.utility) || {};
            return Object.keys(POWER_UTILITY).filter(t => u[t]).flatMap(t => POWER_UTILITY[t].filter(x => x.noDmgInterrupt && (u[t][x.key] || 0) > 0).map(x => x.label.split(';')[0].replace(/ for the duration$/, '')));
        };
        window.apxDmgSplitText = parts => (parts || []).map(p => `${p.formula} ${p.type}`).join(' + ');
        window.apxPowerIsReaction = p => !!(p && p.draft && apxPowerApKey(p.draft) === 'reaction');
        // A Lengthy Cast Time power's casting time ("1 hour"), or ''
        window.apxPowerCastTime = p => { let k = p && p.draft ? apxPowerApKey(p.draft) : ''; let m = POWER_AP_MODS.find(a => a.key === k); return m && m.cast ? m.cast : ''; };
        // Powers whose damage type is chosen each time they're used (+10 XP): ask which (both, with a
        // second type). Returns { dmgType, secondDmgType }, null when the power doesn't need it, or false
        // when the person cancelled.
        window.apxPowerChooseTypes = async function(draft, name) {
            if (!draft || !draft.dmgTypeOnUse || draft.isHealing || !window.APXDice || !APXDice.ask) return null;
            let types = typeof DMG_TYPES !== 'undefined' ? DMG_TYPES : ['Bludgeoning', 'Piercing', 'Slashing', 'Fire', 'Cold', 'Electric', 'Acid', 'Poison', 'Sonic', 'Radiation', 'Force', 'Psychic'];
            let pick = (title, cur) => APXDice.ask(title, 'This power\'s damage type is chosen each time it\'s used.', types.map(t => [t, t, t === cur ? 'pri' : '']), { grid: true });
            let a = await pick(`${name || 'Power'}: ${draft.addSecondType ? 'first damage type' : 'damage type'}`, draft.dmgType);
            if (!a) return false;
            let b = null;
            if (draft.addSecondType) { b = await pick(`${name || 'Power'}: second damage type`, draft.secondDmgType); if (!b) return false; }
            return { dmgType: a, secondDmgType: b || draft.secondDmgType };
        };
        // "+Attr" on a power's damage, shown as the actual modifier ("2d6 Fire +3")
        window.apxAttrDmgText = (txt, mod) => String(txt == null ? '' : txt).replace(/\s*\+\s*Attr\b/i, () => { let m = parseInt(mod) || 0; return ` ${m >= 0 ? '+' : '−'}${Math.abs(m)}`; });
        window.apxPowerApLabel = p => window.apxPowerIsReaction(p) ? 'Reaction' : `${p && p.ap != null ? p.ap : 0} AP`;
        // Instant tooltip for map markers (an area's name as soon as the cursor is over it)
        window.apxMapTip = function(e, text) {
            let tip = document.getElementById('apxMapTip');
            if (text !== undefined) {
                if (!text) { window.apxMapTipHide(); return; }
                if (!tip) {
                    tip = document.createElement('div'); tip.id = 'apxMapTip';
                    tip.style.cssText = 'position:fixed;z-index:2147483646;pointer-events:none;background:rgba(15,23,42,.95);color:#f1f5f9;border:1px solid #475569;border-radius:.35rem;padding:.2rem .45rem;font:700 12px system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.6);white-space:nowrap;max-width:60vw;overflow:hidden;text-overflow:ellipsis';
                    document.body.appendChild(tip);
                }
                tip.textContent = text; tip.style.display = 'block';
            }
            if (!tip || tip.style.display === 'none' || !e) return;
            let x = e.clientX + 14, y = e.clientY - 30;
            let w = tip.offsetWidth || 100;
            if (x + w > window.innerWidth - 6) x = e.clientX - w - 10;
            if (y < 4) y = e.clientY + 16;
            tip.style.left = x + 'px'; tip.style.top = y + 'px';
        };
        window.apxMapTipHide = function() { let tip = document.getElementById('apxMapTip'); if (tip) tip.style.display = 'none'; };
        window.apxConditionBlocked = apxConditionBlocked;

// ============================================================
// APX Damage: DR, ER, resistances and immunities
// ============================================================
// Damage is entered in full ("-8") and reduced here by the target's defences:
//   Physical damage (Bludgeoning, Piercing, Slashing) → DR
//   Energy damage (Fire, Cold, Electric, …)           → ER
// plus a specific resistance for that type (ER +5 Fire), a Vulnerability (it
// lowers the reduction), or an Immunity (no damage). Damage of two types
// ("Slashing + Fire") is split evenly between them. Attacks that ignore DR/ER
// (all, half, or X) and an Incapacitated target (its DR and ER bypassed)
// are handled too, so a hit that deals 0 damage is always recognised as one.
// Shared by the Character Sheet and the GM Tools.
// ============================================================
(function () {
    'use strict';
    const PHYS = ['Bludgeoning', 'Piercing', 'Slashing'];
    const ENERGY = () => (typeof NPC_ENERGY_TYPES !== 'undefined' ? NPC_ENERGY_TYPES : ['Fire', 'Cold', 'Electric', 'Acid', 'Poison', 'Sonic', 'Radiation', 'Force', 'Psychic']);
    const ALIAS = { lightning: 'Electric', electricity: 'Electric', electrical: 'Electric', shock: 'Electric', elec: 'Electric', thunder: 'Sonic', sound: 'Sonic',
        rad: 'Radiation', radiant: 'Radiation', necrotic: 'Radiation', psionic: 'Psychic', mental: 'Psychic', frost: 'Cold', ice: 'Cold', flame: 'Fire', heat: 'Fire',
        toxic: 'Poison', corrosive: 'Acid', blunt: 'Bludgeoning', bludgeon: 'Bludgeoning', pierce: 'Piercing', slash: 'Slashing', cut: 'Slashing',
        physical: 'Physical', phys: 'Physical', p: 'Physical', true: 'True', pure: 'True', none: 'True', raw: 'True', t: 'True', f: 'Fire', c: 'Cold', e: 'Electric' };

    // One word → a damage type ('Physical' = DR, 'True' = nothing reduces it), or null
    function norm(word) {
        let w = String(word || '').trim().toLowerCase().replace(/[^a-z]/g, '');
        if (!w) return null;
        if (ALIAS[w]) return ALIAS[w];
        let all = PHYS.concat(ENERGY());
        return all.find(t => t.toLowerCase() === w) || all.find(t => w.length >= 3 && t.toLowerCase().startsWith(w)) || null;
    }
    // "Slashing + Fire (split)" → ['Slashing', 'Fire']
    function parts(text) {
        if (!text) return [];
        let out = [];
        String(text).replace(/\(.*?\)/g, ' ').split(/[+,/&]|\band\b|\s+/i).forEach(p => { let t = norm(p); if (t && !out.includes(t)) out.push(t); });
        return out;
    }
    function isEnergy(t) { return ENERGY().includes(t); }
    function label(t) { return t === 'True' ? 'true damage' : t === 'Physical' ? 'physical' : t; }

    // def: { dr, er, res: { Type: +N resist / −N vulnerable }, immune: [types] }
    // opts: { ignore: 'all' | 'half' | N, bypassRes: bool (no DR, ER or Resistance: a Choke), bypassPool: bool (no DR or ER:
    //         an Incapacitated target, whose Resistances and Immunities still count), halfBypass: bool (Ironclad R4) }
    function mitigate(raw, types, def, opts) {
        raw = Math.max(0, Math.floor(Number(raw) || 0));
        def = def || {}; opts = opts || {};
        let ignoreRes = !!(opts.ignoreRes || (types && types.ignoreRes));
        types = (types && types.length ? types : ['Physical']).slice();
        if (types.includes('True')) return { dmg: raw, raw, reduced: 0, text: `${raw} true damage (no DR/ER)` };
        // "Ignore resistances": no DR, ER, resistance or immunity reduces it (a Vulnerability still adds)
        if (ignoreRes) {
            let n = types.length, base = Math.floor(raw / n), extra = raw - base * n, total = 0, bits = [];
            types.forEach((t, i) => {
                let part = base + (i < extra ? 1 : 0), vuln = Math.max(0, -((def.res || {})[t] || 0));
                if (!part && raw) { bits.push(`0 ${label(t)}`); return; }
                total += part + vuln;
                bits.push(`${part} ${label(t)}${vuln ? ` + ${t} vulnerability ${vuln}` : ''} (resistances ignored) = ${part + vuln}`);
            });
            return { dmg: total, raw, reduced: raw - total, text: bits.join('; ') };
        }
        let n = types.length, base = Math.floor(raw / n), extra = raw - base * n, total = 0, bits = [];
        // How the damage divides between its types: as rolled (opts.shares, e.g. 7 Fire + 4 Cold from a split
        // power, scaled to what was entered), otherwise evenly
        let shares = Array.isArray(opts.shares) && opts.shares.length === n && opts.shares.reduce((a, b) => a + (b || 0), 0) > 0 ? opts.shares : null;
        let shareOf = i => {
            if (!shares) return base + (i < extra ? 1 : 0);
            let sum = shares.reduce((a, b) => a + (b || 0), 0);
            let flo = shares.map(x => Math.floor((x || 0) * raw / sum)), left = raw - flo.reduce((a, b) => a + b, 0);
            return flo[i] + (i === 0 ? left : 0);
        };
        // A Conduit Exo-Suit's Powers: Breach ignores Resistance to its types; Nullifier treats Immunity to them as Resistance
        let breach = Array.isArray(opts.breach) ? opts.breach : [];
        types.forEach((t, i) => {
            let part = shareOf(i);
            if (!part && raw) { bits.push(`0 ${label(t)}`); return; }
            let immune = (def.immune || []).some(x => x === t || (t === 'Physical' && PHYS.includes(x)));
            let nullified = immune && opts.nullify && breach.includes(t);
            if (immune && !nullified) { bits.push(`${part} ${label(t)} → 0 (Immune)`); return; }
            let energy = isEnergy(t);
            let pool = Math.max(0, energy ? (def.er || 0) : (def.dr || 0));
            let res = (def.res || {})[t] || 0;
            let why = [];
            if (nullified) { res = 5; why.push('Immunity treated as Resistance (Nullifier)'); }
            else if (breach.includes(t) && res > 0) { why.push(`Resistance ignored (Breach)`); res = 0; }
            if (opts.bypassRes || opts.bypassPool) { if (pool) why.push(`${energy ? 'ER' : 'DR'} bypassed`); pool = 0; if (opts.bypassRes) res = Math.min(0, res); }
            let ign = 0;
            if (opts.ignore === 'all') ign = pool;
            else if (opts.ignore === 'half') ign = Math.floor(pool / 2);
            else if (Number(opts.ignore) > 0) ign = Math.min(pool, Number(opts.ignore));
            if (ign && opts.halfBypass) ign = Math.floor(ign / 2);
            if (ign) why.push(`ignores ${ign}`);
            pool -= ign;
            let reduction = pool + res;
            let dmg = Math.max(0, part - reduction);
            total += dmg;
            let red = '';
            if (pool) red += ` − ${energy ? 'ER' : 'DR'} ${pool}`;
            if (res > 0) red += ` − ${t} resistance ${res}`;
            if (res < 0) red += ` + ${t} vulnerability ${-res}`;
            bits.push(`${part} ${label(t)}${red}${why.length ? ' (' + why.join(', ') + ')' : ''} = ${dmg}`);
        });
        return { dmg: total, raw, reduced: raw - total, text: bits.join('; ') };
    }

    // Damage to a creature with Temporary Hit Points: what Temp HP soaks up isn't changed by DR, ER, Resistance,
    // Vulnerability or Immunity; only what gets past it into Hit Points is reduced (mitigate). It all counts
    // toward the Wound Threshold (dmg = to Temp HP + to Hit Points).
    function throughTemp(raw, temp, types, def, opts) {
        raw = Math.max(0, Math.floor(Number(raw) || 0)); temp = Math.max(0, Math.floor(Number(temp) || 0));
        let toTemp = Math.min(raw, temp), rest = raw - toTemp;
        if (!toTemp) return Object.assign(mitigate(raw, types, def, opts), { toTemp: 0 });
        let r = mitigate(rest, types, def, opts);
        let text = `${toTemp} to Temp HP (no DR, ER, resistance or immunity)` + (rest ? `; the other ${rest}: ${r.text}` : '');
        return { dmg: toTemp + r.dmg, toTemp, toHp: r.dmg, raw, reduced: rest - r.dmg, text };
    }

    // The weapon's own DR/ER-ignoring property (NPC weapons: Ignore X / half / all)
    function ignoreOf(hit) {
        let props = (hit && hit.props) || [];
        if (props.includes('ignoreall')) return 'all';
        if (props.includes('ignorehalf')) return 'half';
        if (props.includes('ignoreX')) return Math.max(1, hit.tier || 1);
        return null;
    }

    // "What kind of damage was it?" (whenever nothing says): one button per damage type, each showing
    // what this target's defences do to it, and a "Bypass resistances" button for damage nothing reduces.
    // Returns the type(s) (['True'] with .ignoreRes for a bypass), or null (cancelled).
    // opts.suggest = { types, label }: the attack that probably did it, offered first as one click
    async function askType(title, text, def, opts) {
        opts = opts || {};
        let ask = window.APXDice && window.APXDice.ask;
        if (!ask) return ['Physical'];
        def = def || {};
        // What this target's defences do to a type (each physical type has its own button, so a
        // Slashing resistance or immunity counts)
        let note = t => {
            let phys = !isEnergy(t);
            if ((def.immune || []).some(x => x === t || (phys && x === 'Physical'))) return 'Immune';
            let pool = phys ? (def.dr || 0) : (def.er || 0), r = (def.res || {})[t] || 0, bits = [`${phys ? 'DR' : 'ER'} ${pool}`];
            if (r > 0) bits.push(`+${r} res`); if (r < 0) bits.push(`vuln ${-r}`);
            return bits.join(' · ');
        };
        let btn = (t, cls) => [t, t, cls || '', '', note(t)];
        let sug = opts.suggest && opts.suggest.types && opts.suggest.types.length ? opts.suggest : null;
        let choices = (sug ? [['__suggest', sug.label, 'ok', 'Use the damage type of the attack that just hit', sug.types.join(' + ') + ' · ' + sug.types.map(note).join(' / ')]] : [])
            .concat(PHYS.map(t => btn(t, sug ? '' : 'pri'))).concat(ENERGY().map(t => btn(t)))
            .concat([['__bypass', 'Bypass resistances', 'ok', 'Full damage: no DR, ER, resistance or immunity reduces it', 'Full damage']]);
        // Non-lethal: 0 HP from it knocks the creature out (Unconscious, no Bleeding Out) instead
        let res = await ask(title, text, choices, { grid: true, check: { label: 'Non-lethal', hint: 'At 0 HP it\'s knocked out (Unconscious), not Bleeding Out or killed', checked: !!opts.nonlethal } });
        if (!res || !res.v) return null;
        let r = res.v, nl = !!res.checked;
        let out;
        if (r === '__bypass') { out = ['True']; out.ignoreRes = true; }
        else if (r === '__suggest') { out = sug.types.slice(); out.fromSuggest = true; }
        else out = [r];
        if (nl) out.nonlethal = true;
        return out;
    }

    // What was typed in an HP box, as damage: "-7", "-7 fire", or "70-7" typed after the HP that was
    // already there (70). Phone keyboards' dashes (−, –, —) count as minus. Anything else → null.
    // Several hits at once add up: "-5-3" (or "-5 -3 fire") is 8 damage.
    function parseHpEntry(value, cur) {
        let v = String(value ?? '').replace(/[\u2212\u2012\u2013\u2014\uFE63\uFF0D]/g, '-').trim();
        // "-6 nonlethal" / "-6 non-lethal" / "-6 nl": damage that knocks out at 0 HP instead of killing
        let nonlethal = /\b(non-?lethal|nl)\b/i.test(v);
        if (nonlethal) v = v.replace(/\b(non-?lethal|nl)\b/ig, ' ').replace(/\s+/g, ' ').trim();
        let m = v.match(/^(\d+)?\s*((?:-\s*\d+\s*)+)([a-z][a-z +&/,]*)?$/i);
        if (!m) return null;
        if (m[1] !== undefined && cur != null && parseInt(m[1], 10) !== Number(cur)) return null;   // "50-10" with 70 HP: a sum, not damage
        let raw = (m[2].match(/\d+/g) || []).reduce((t, n) => t + parseInt(n, 10), 0);
        let types = m[3] ? parts(m[3]) : [];
        return { raw, types, typed: !!(m[3] && types.length), nonlethal };
    }
    // A stat block's defences (NPCs, Loyal Companions): DR, ER, resistances (+5), vulnerabilities (−5),
    // immunities, and worn items' ER
    function fromStatBlock(sb) {
        let def = { dr: (sb && sb.dr) || 0, er: (sb && sb.er) || 0, res: {}, immune: [] };
        if (!sb) return def;
        let N = t => norm(t) || t;
        (sb.damageResistances || []).forEach(t => { let k = N(t); def.res[k] = (def.res[k] || 0) + 5; });
        (sb.energyVulnerabilities || []).forEach(t => { let k = N(t); def.res[k] = (def.res[k] || 0) - 5; });
        (sb.energyImmunities || []).forEach(t => def.immune.push(N(t)));
        (sb.itemEr || []).forEach(r => { let k = N(r && r.type); if (k) def.res[k] = (def.res[k] || 0) + (parseInt(r.amount) || 0); });
        return def;
    }
    // Player side: is the attack the GM's tracker last published still "what just hit you"?
    // Only during the combat turn it was rolled on (or two minutes outside combat), never an older one.
    window.apxPwAtkFresh = function(atk) {
        if (!atk || !atk.id || (window._pwUsedAtk || {})[atk.id]) return false;
        if (!(window._pwCombatCode || (window.apxActiveWorldCode && window.apxActiveWorldCode()))) return false;
        let ct = window._pwCombatTurn;
        if (ct && ct.id && !ct.ended) return atk.turnNo != null && atk.turnNo === ct.turnNo && (atk.round == null || atk.round === ct.round);
        return Date.now() - (atk.t || 0) < 120000;
    };
    window.APXDamage = { PHYS, ENERGY, norm, parts, isEnergy, mitigate, throughTemp, ignoreOf, askType, parseHpEntry, fromStatBlock };
})();
