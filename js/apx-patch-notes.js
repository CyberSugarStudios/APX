// ============================================================
// APX Patch Notes
// ============================================================
// One popup per page: the index shows the overview, the Character Sheet and
// GM Tools show their own detailed notes. Your account remembers when you tick
// "Don't show this again" for a version (signed out, nothing pops up); the notes
// also stop appearing on their own 14 days after release. They can always be
// reopened from Settings → Patch Notes or the version labels.
// ============================================================
(function () {
    'use strict';

    const NOTES = [{
        version: 'v2026.12.8.1526',
        released: '2026-12-08T15:26:00',
        releasedText: 'December 8, 2026 · 3:26 PM',
        title: 'Playtest 7: Cleaner Combat, Fairer XP',
        intro: 'Straight from our seventh playtest: INT no longer adds to XP and creatures give less of it, area powers report in one summary (with Luck on the enemy\'s save), the GM can run initiative in any order and track Legendary creatures, grapples use every hand, Exo-Suits overload only on a hit over the Wound Threshold, and a batch of fixes for healing, consumables and the battle map, and now a balance pass: summons cost more, need Concentration and come one power at a time, Death Burst grows with its creature\'s Tier, extra weapon damage is capped, and easy fights give less XP.',
        index: [
            ['Balance (since Playtest 7)', [
                'Summon a Creature: each Tier above 1 costs 20 XP (was 15), and the creature can be at most one Tier below the power\'s Level. Summoning needs Concentration, one summoning power can be going at a time, and its creatures leave when it ends. Powers built before keep their old rules until they\'re rebuilt.',
                'Death Burst grows with the creature\'s Tier (d6 at Tiers 0-2 up to d12 at Tier 7+), with 8 dice at most.',
                'Extra weapon damage from a power: at most 1 die per 2 Power Levels (3 at most), and no d12s.',
                'Creatures 2+ Tiers below the party\'s Tier give half XP. Summoned creatures and Loyal Companions give no XP.'
            ]],
            ['XP', [
                'INT no longer adds to XP from any source, and the Educated and Expertise perks are gone. A character that had them gets that XP back, unspent, the first time it opens (nothing else on it changes).',
                'Defeated creatures give less XP, by their Threat Tier: 1, 2, 3, 5, 10 and 15 XP for Tiers 0 to 5.'
            ]],
            ['Combat', [
                'Area powers that catch a crowd send one summary instead of a flood of notifications. Whoever used it gets a popup with everyone\'s save, damage and Conditions, and can spend a Luck Point to have the GM reroll an NPC\'s save.',
                'The GM can reorder initiative freely (Free order), and Next Turn offers to Start Combat when the fight hasn\'t started.',
                'Legendary AP, Legendary Resistances and Lair Actions are tracked on the initiative tracker. NPCs can Aim with ranged weapons.',
                'A creature can grapple one creature per hand (four with four arms) and keeps holding the others when it lets go of one.',
                'Exo-Suits only overload on a hit over the wearer\'s Wound Threshold; a Critical Hit alone no longer does.',
                'Medium Ammo now slows what it hits (−1 Speed until the end of its next turn).'
            ]],
            ['Powers & consumables', [
                'A power or consumable used on several creatures gives each its own effect, so drinking an Invisibility and then giving one to an ally no longer ends yours.',
                'Healing lands by itself on whoever you pick, the GM sees your consumables\' rolls, and "Someone else (my GM applies it)" asks the GM who it\'s for.',
                'Fighting Offensively and Defensively count for powers with an attack roll.'
            ]],
            ['Maps', [
                'Lasting power effects on the map show a small name tag; click it for the details.',
                'Area Circles only go down while + Area is on, so a stray click adds nothing. Double-clicking a token opens its stat block again, and you can pick up your token when it stands over a dead creature.'
            ]]
        ],
        sheet: [
            ['Balance (since Playtest 7)', [
                'Summon a Creature: each Tier above 1 costs 20 XP (was 15), and the creature\'s Tier can be at most one below the power\'s Level (Tier 1 at least).',
                'A summoning power needs Concentration. Step 8 shows it ticked, and on a summon it refunds no XP. You can have one summoning power going at a time (using another ends the first), and when it ends its creatures leave the map and the fight.',
                'Your summoning powers built before this keep their price and rules, and their creatures stay as they always did. Each shows a free Recraft badge; in the Power Crafter, Use the new rules (Step 5) moves it over.',
                'Extra weapon damage (the target\'s weapons or fists deal additional damage) buys at most 1 die per 2 Power Levels, rounded up (3 at most), and no d12s. A power built over that still works and shows a free Recraft.',
                'Summoned creatures no longer take a share of the party\'s combat XP.'
            ]],
            ['XP & perks', [
                'INT no longer adds to the XP you\'re granted, and Educated and Expertise are gone: the XP you spent on them is back as unspent XP (your XP Log shows the refund).'
            ]],
            ['Powers & consumables', [
                'One summary for an area power: when yours catches two or more creatures, a popup shows each one\'s save (roll and DC), damage, Conditions and Wounds, updating as their rolls come in. 🍀 Luck: reroll on an NPC\'s save spends a Luck Point and your GM\'s tray rerolls it; you keep the lower roll against a foe, the higher for an ally.',
                'Every other player sees that power as one entry in their dice tray, not a line per creature.',
                'Used on more than one creature, a power or consumable gives each of them its own effect: using it on an ally no longer ends it on you.',
                'Healing powers and consumables ask who they\'re for and heal them straight away: you, your Loyal Companion, a creature on the map, or Someone else (your GM picks).',
                'Fighting Offensively and Fighting Defensively now count for powers with an attack roll.'
            ]],
            ['Combat', [
                'Grapple more than one creature: one per hand (four with Polymelia). Release asks whether to let go of one or all of them, and Pin works on any of them.',
                'Tactician (swap places) is in your Combat Maneuvers during a fight, in case the start-of-combat window passed you by.',
                'An initiative that uses INT (Tactician) stays on INT instead of going back to AGI or PER.',
                'Medium Ammo that hits you takes 1 Speed until the end of your next turn; your sheet shows it and gives it back.',
                'Exo-Suits: only a hit over your Wound Threshold overloads the suit. A Critical Hit alone doesn\'t, and one that\'s over your WT becomes a normal hit. A shut-down Juggernaut that leaves you Overburdened says so.'
            ]],
            ['Maps', [
                'A lasting power effect (a zone, hazardous ground, a wall) shows a small name tag; click it for who made it, its damage and how many turns are left.',
                'Your token standing over a dead creature can be picked up and moved again (the body no longer opens its picture instead).'
            ]]
        ],
        gm: [
            ['Balance (since Playtest 7)', [
                'Party Tier, under the initiative tracker: set the party\'s average Tier and a defeated creature 2 or more Tiers below it gives half XP (the total is rounded down at End Combat). Blank means full XP.',
                'Summoned creatures and Loyal Companions give no XP when they fall, and summons don\'t take a share at End Combat.',
                'Summon a Creature (players\' and NPCs\'): 20 XP per Tier above 1, up to one Tier below the power\'s Level, and Concentration required. One summoning power goes at a time, and when it ends (Concentration lost, its time up, ended) its creatures leave the map and the tracker. Powers built before keep the old rules.',
                'Death Burst: the die grows with the creature\'s Tier (d6 at Tiers 0-2, d8 at 3-4, d10 at 5-6, d12 at 7+), 8 dice at most. The NPC Crafter shows the damage at the creature\'s Tier.',
                'Extra weapon damage from a power: at most 1 die per 2 Power Levels (3 at most), no d12s.'
            ]],
            ['XP', [
                'INT no longer adds to any XP grant, and creature XP is by Threat Tier: 1, 2, 3, 5, 10 and 15 XP for Tiers 0 to 5 (5 more for each Tier above that). Start Session is a flat 5 XP.'
            ]],
            ['Initiative', [
                'Free order (beside the tracker): the arrows move any creature anywhere in the order, before or during a fight, and Start Combat keeps your order. Saved with the fight.',
                'Next Turn before Start Combat asks whether to start combat (or just move the turn on).',
                'Legendary creatures: Legendary AP pips (refilled at the start of its turn, spent by attacks off its turn when its own AP can\'t pay), Legendary Resistance diamonds and a Lair button (3 Legendary AP, once a round) on the tracker card.',
                'Tactician choices reach players who missed the start of combat, and a player can use Tactician (swap places) mid-fight.'
            ]],
            ['NPCs', [
                'Aim (+PER) on an NPC\'s ranged weapons: ticked, its attacks add its PER to hit and damage and cost 2 AP more. Stays on until you untick it.',
                'Grapples: one creature per hand, and the others stay held. Pin, Choke, Slam and Let Go ask which one.',
                'Choke and Slam report the right result: an Undead destroyed by a choke no longer reads as the earlier critical hit, and its destroy message says why.',
                'A Loyal Companion\'s attacks from the owner\'s sheet roll and report the same as from its stat block.',
                'Medium Ammo slows what it hits (−1 Speed until the end of its next turn), players included; a Cold elemental critical hit does too.',
                'Exo-Suits, NPCs\' and players\': one hit over the wearer\'s Wound Threshold overloads the suit; a Critical Hit alone doesn\'t.'
            ]],
            ['Powers & consumables', [
                'Area powers: when one catches two or more creatures, your tray shows every line as before, but your players get one entry that updates in place. The player who used it gets a summary popup, and a Luck Point they spend on an NPC\'s save rerolls it in your tray (keeping the lower roll against a foe); a save that now fails takes the rest of the damage and its Conditions.',
                'Players\' consumables show their rolls in your tray, healing lands on the creature it was for, and "Someone else (my GM applies it)" asks you who.'
            ]],
            ['Maps', [
                '+ Area (map header): Area Circles only go down while it\'s on.',
                'Lasting power effects show a small name tag instead of all their details; click it for them, with End this power.',
                'Double-clicking an NPC token opens its stat block again (tokens linked to a stat block only by their stat block failed before).',
                'Dead and downed creatures lie under the tokens standing over them, so those can still be picked up.'
            ]]
        ]
    }, {
        version: 'v2026.10.28.1001',
        released: '2026-10-28T10:01:00',
        releasedText: 'October 28, 2026 · 10:01 AM',
        title: 'Playtest 4: Maneuvers, Gear & Burdens',
        intro: 'Straight from our fourth playtest: NPCs and companions get the full list of maneuvers and actions, Loyal Companions can carry your gear, and carrying too much finally weighs you down. Squeezing costs what it should, and Vitality\'s top rank keeps you on your feet. Since then: NPC maneuvers roll themselves, five new weapon properties (two of them fire into an area), readable buttons in every theme, Exo-Suits rebuilt in three frameworks, including the new Conduit, Keen, Parrying and Suppressed weapons, summons that mix Tiers, creatures your GM shares for summoning, and now Summon a Weapon built in the Power Crafter, perks you can take back a rank at a time, character files that show when they\'ve been edited, and now powers that apply their numbers for you, summons you place and command from their own window, and Ambusher, Charge, Relentless and Regenerative working as written, and Sacrifice that hurts like it should and Permanent powers that hold their slot, powers that play out on the battle map (targets in range, zones, walls, Sensors, Concentration and durations that end everything a power did), Split Target dice you hand out one by one, Overexertion that can tire the target instead, AP Utilities that work every turn, lighter Juggernaut Plating, and now Invisibility that costs 2 AP to keep, Lucky on every save, Breach and Amplifier that show and ask, free powers that are free up to their Level, powers that stay ended when you reload, and now save powers whose damage lands on everyone who fails, tokens from any world that join the fight, Flurry\'s top rank refunding a critical hit\'s AP for you, a Phantom\'s Camouflage and Decoy that really hide you, faster syncing between your sheet and your GM, the latest Exo-Suit rules with suits for NPCs and Loyal Companions too, and now summoned weapons that fade with their power, a cleaner XP Log, a page that recovers when part of it fails to load, new characters that take their place in a world cleanly, and now breaking and repairing gear, a Concentration prompt each turn, thrown Light Ammo, updated Conditions and perks, a breakdown behind every number on your sheet, the Composite Form trait and a floor on Weapon Forge prices, and now Currency loot that counts the enemy\'s Tier, ammo and Wound Threshold saves outside combat, jumps that say how far you went, battle map images you can turn and flip, Tearing on Energy weapons, and now Bastions: the party\'s own settlement, planned, voted on and built together on a shared map.',
        index: [
            ['Bastions', [
                'Bastions (Rulebook Chapter 13): when the GM turns them on in World Settings, the whole party shares one Bastion window: Population, Supplies, Power and Defense, a vault for Currency and Crafting Materials, Recruits, Militia, Raids, and a log of everything that happens.',
                'Build it together on a map in levels: above the surface (flying), the surface, and below it (underground, or underwater where the GM painted water). Managers draw Plots (the Plot Type chosen first, so the full cost and time show up front), Walls and Weapon Emplacements and submit them as suggestions; everyone votes, and the GM starts the ones the party wants.',
                'Building takes 1 day for every 100 Currency, paid a day at a time from the vault (Crafting Materials count for twice their value), and pauses whenever the vault runs short.',
                'A Plot without enough Recruits of the right Trait produces nothing. New Recruits arrive once a week (1d8), and Recruits leave or starve when Supplies run short. Bastion checks (d100 + a score) and Raids can cause Structural Damage, which the party splits with + and − (no category takes more than half).',
                'A Specialized Workbench gives Advantage on related Craft checks, and a working Medical Plot makes Relaxation free and heals two Permanent Injuries.'
            ]],
            ['Combat', [
                'NPCs, summoned creatures and Loyal Companions have an Actions button with every Combat Maneuver and Standard Action, spending their own AP. Fight Defensively, Fight Offensively and next-attack maneuvers change their rolls (and AC) until their next turn.',
                'A Large or bigger creature squeezed into a smaller space on a battle map has Disadvantage on attack rolls and AGI saves, applied for you.',
                'Vitality Rank 4: the first time you\'d drop to 0 HP you\'re left at 1 HP, and spend up to your Rank in Rest Dice to heal. Once per Full Rest.',
                'A Loyal Companion added to the tracker by hand keeps its AP on its owner\'s sheet, where it\'s spent.',
                'NPC maneuvers roll themselves (Grapple, Pin, Escape, Feint, Vault, Shove, Shield Bash), and NPCs can Recover with Shake It Off and Shrug It Off. Fight Offensively gives attacks against the creature Advantage, and Fight Defensively is +2 once it has attacked.',
                'The GM\'s tracker shows live AC (Fight Defensively, Block, Mobile), NPC helmets can break on a Critical Hit, and NPCs take wounds by hand and gain fatigue (Overexertion adds it for you).',
                'Melee Prowess, Mobile and Flurry work as written: Prowess removes a maneuver\'s Disadvantage (Rank 3) and adds Advantage (Rank 4), Mobile adds AC when you move, and the Flurry perk and the Flurry weapon property are told apart.',
                'Brute Rank 5 is reworked into Ground Strike: 5d8 + twice your STR modifier and Prone in a 2-square burst (DC 10 + STR modifier + Rank), half on a save, resolved on the battle map.',
                'Powers apply their numbers for you: +1 AC, +2 DR or ER, Temporary HP, Speed, +1 to a roll, AP, a Fly / Swim / Climb speed, Immunity and more land on the target you pick (or everyone in the area), on sheets and on the GM\'s tracker alike.',
                'Summoned creatures join the initiative right after their summoner on their own, appear where you place them within the power\'s range, and move with you like a Loyal Companion. A Your Summons window tracks their HP, AP and Conditions and rolls their attacks.',
                'Ambusher, Charge, Relentless, Medic, Regenerative and Melee Prowess (with thrown weapons) work as written, and Ambusher\'s Rank 5 crit is in the attack\'s AP window and on the roll.',
                'An NPC that wins a Grapple, Pin or Shove asks the GM who it grabbed, and a player\'s sheet gets the Condition.',
                'Overexertion gives its Fatigue when the power ends, for players and NPCs alike.',
                'Fixed: a creature\'s save power (one that halves or negates its damage) rolled its damage, but a player who failed the save never lost the HP. The damage now comes off each target by their own save as it comes in, for NPCs\' powers and players\' alike.',
                'Conditions, updated: Incapacitated is AP 0 (and no AP at the start of your turn), no actions, Free Actions, Reactions or movement, and automatic STR and AGI save failures. Attacks against an Incapacitated creature have Advantage, and its hits are Critical Hits that bypass DR and ER (Resistances and Immunities still count). Paralyzed, Stunned and Unconscious bring Incapacitated with them; Suffocating gives 1 Fatigue each turn and stops healing.',
                'Concentration: at the start of your turn you\'re asked whether to keep each Concentration power going, with its AP cost (2 AP, 1 in a Conduit Exo-Suit), and a Concentrate button does it by hand at the table. Armor too heavy for your STR means you can\'t Concentrate.',
                'Disarming Attack costs the attack\'s AP + 2, Lunging Attack the attack\'s AP + 1. A creature that saves against Stunning is immune to that wielder\'s Stunning until the start of their next turn.',
                'Wound Threshold out of combat: one hit past it still calls for the CON save, and outside combat you can choose to ignore it.'
            ]],
            ['Gear', [
                'Overburdened rules apply: carrying more than your capacity drops you to Speed 1 with Disadvantage on every attack, check and save.',
                'Backpacks, Bandoliers and Utility Belts have a Wear button and raise what you can carry before you\'re Overburdened.',
                'Loyal Companions carry gear: Give an item to your companion from your inventory, Take it back from its card, and Wield a weapon you gave it.',
                'Treasure Hunter Rank 5 is reworked into Found Earlier: once per Short Rest (then a Luck Point each), produce gear, ammo or a consumable worth up to 10 Cu × your LUC modifier (minimum 50). It can\'t be sold.',
                'Break and Repair: any item but Crafting Materials can be broken, and repaired like crafting: Crafting Materials worth a quarter of its value (any rarity), the usual time, DC and workspace, and a Craft check. Broken Helmets and damaged Exo-Suits repair the same way.',
                'Crafting rarities: for every 50 Currency of Crafting Materials, at least 2 Uncommon and 1 Rare. You now choose how many of each rarity you spend.',
                'Light Ammo can be thrown by hand for your Unarmed Attack damage, and a forged weapon in your inventory can go straight back to the Weapon Forge.',
                'Currency loot: LUC (Loot) × the number of enemies defeated × the highest Tier among them, halved (rounded down). 12 mercenaries led by a Tier 3: a roll of 16 finds 288 Currency.',
                'Ranged weapons use their ammo out of combat too.'
            ]],
            ['NPC Crafter', [
                'Raising an NPC\'s Core Attribute above 10 costs 2 TP per point. Creatures you already built keep their price until you move them over.'
            ]],
            ['Your Screen', [
                'Pickers and pop-ups always open on top of what they\'re changing: the NPC Crafter\'s Condition and Damage Immunities no longer hide behind it, and the same goes for every other picker, panel and prompt.',
                'Button text stays readable in every theme, hovered or not.',
                'The battle map\'s Add Token list stays open, so you can add several tokens in a row.',
                'The dice and notifications tray comes to the front when something new arrives.',
                'Add Token on a battle map has search, Tier and sort filters (this world\'s NPCs by default), and offers to add the token to initiative during combat. Smaller tokens always draw over larger ones.',
                'Fixed: a player\'s burst measurement stayed on everyone\'s map after they turned it off.',
                'Notifications say "gains Temporary HP" for Temp HP, and players no longer see how much damage NPCs deal each other.',
                'Faster, leaner syncing: your AP, AC and Conditions reach your GM\'s tracker in a fifth of a second, new turns reach players at once, and both pages save what\'s still waiting when the tab closes. Several places that read or wrote more to the server than they needed to now don\'t.',
                'The Attributes & Skills panel on the character sheet now fills the space beside the column next to it, with no gap underneath.',
                'If part of APX fails to load (a site update still on its way, a dropped connection), it\'s fetched again by itself, and if it still can\'t load, a red banner says so with a Reload button. Before, the Dice and Notifications window couldn\'t be dragged, the sheet\'s dock button did nothing, and pop-ups like the XP Log lost their frame when that happened.',
                'The XP Log is a proper framed pop-up with your totals at the top.',
                'Hover any number on the character sheet to see where it comes from: AC, DR, ER, HP, AP, Speed, Wound Threshold, skills, saves, attacks, damage and more, broken down part by part. The parts always add up to the number shown.',
                'A Jump\'s Athletics roll says how many squares you jump, the Armor Forge\'s + and − take Shift+click for 10 at once, and Spend XP greys out Saving Throw training once every save is trained.',
                'Images on a battle map can be turned 90° left or right and flipped either way.'
            ]],
            ['Powers & Consumables', [
                'Power ranges are bought by the square: Touch/Self is free, 1 XP per 5 squares, or Line of Sight for 15 XP. Older powers keep their range and cost.',
                'Powers use one die size. New Utilities: Charmed, Can\'t Regain HP and Telekinesis (Influence is retired); moving a target can be taken more than once.',
                'Consumables are priced against a Cu cap, and can be Thrown or fired as Ammunition from your ranged weapon.',
                'Short Rest Powers\' free upgrade keeps the lower-Level power too.',
                'The Inflict or end a Condition Utilities (marked *) can be taken more than once, each copy with its own Inflict / End pick.',
                'Summon a Creature: the creature\'s Tier can\'t be higher than the power\'s Level (Tier 5 at most), and summons act immediately after their summoner in initiative. End a Power now ends powers of an equal or lower Level.',
                'Each copy of Summon a Creature has its own Tier and creature, so one power can summon a Tier 4 and three Tier 1s. GMs can share their NPCs for players to pick as summons.',
                'Charmed works everywhere it should: NPC Condition Immunities, an attack check against the charmer, and the Charm ends when the charmer\'s side harms the creature.',
                'Summon a Weapon has its own builder: name the weapon, make it Melee or Ranged, and add Weapon Properties (10 XP each). It deals Step 4\'s damage (1 die per Power Level) with your Power Attack Bonus, costs 3 AP to attack with, and appears in Weapons & Attacks when you use the power.',
                'Utilities marked * stack up to the power\'s Level (5 times at Level 5). Pinned joins the Moderate Condition list.',
                'Medical consumables (ones that heal, or end a Condition) are tagged Medical, and Medic\'s AP discount applies to them.',
                'Sacrifice is applied for you: 1d10 per Power Level to the caster (nothing reduces it), then no regaining HP until their next turn, for players and NPCs alike.',
                'Permanent powers have an Active bubble: while it\'s ticked, a rest doesn\'t give back the Power Slot it used.',
                'Duration prices: 1 Hour 20 XP, 8 Hours 40, 24 Hours 45 (1 and 10 Minutes are unchanged). Powers and items you already have keep their price.',
                'Invisibility now has a cost: each hostile action calls for a Concentration check, DC 10 and +5 for each one after.',
                'Powers work on the battle map: using one lists the creatures in its range you can see (walls block sight), and the GM\'s tracker rolls their saves and applies its damage, healing and Conditions to the ones you picked, with no dialog. NPC, Loyal Companion and summon powers work the same way.',
                'Teleport and Move pick an empty square in reach, a zone of blinding (Darkness, Fog or Light, 2-square radius) Blinds whoever is inside, difficult and hazardous terrain cover the power\'s area, walls are drawn square by square (Solid blocks, Hazardous hurts), and Resize grows or shrinks the target.',
                'A Sensor is a hidden token you can use powers from (it becomes visible and tangible, AC 10, 10 HP), move for 1 AP per 3 squares, and lose: if it\'s destroyed the power ends and the rest of the damage is dealt to you as Psychic.',
                'Every lasting power has an Active bubble and counts down on the initiative (1 round = 6 seconds). When it ends (its time, a long enough rest, unticking it, Concentration lost, a dispel) everything it did ends with it.',
                'Concentration asks for 2 AP each turn and a CON save when you\'re hurt. Turn the target Invisible needs it, with a Concentration check (CON save, DC 10 +5 each time) on every hostile action.',
                'Extra weapon damage rides the target\'s weapon attacks, Damage that heals asks who gets the healing, End a Power lists the target\'s powers of its Level or lower, Temporary HP is 10 a copy, Swim and Climb show in your speeds, and Grappled joins the Minor Condition list.',
                'Split Target divides its damage or healing dice die by die: pick a target for each die (one creature can take several, and each die\'s +1 goes with it), and buy how many creatures its Utilities reach (5 XP for each one beyond the first). Every target makes its own save.',
                'Utilities marked * can be added up to the highest Level of power you can make, with a note saying how much more XP the power needs to reach that Level.',
                'Overexertion asks who gains the Fatigue: the power\'s user, or (on a power with beneficial Utilities or healing) its target when the power ends. It\'s applied for you either way.',
                'The AP Utilities work on each of the target\'s turns while the power lasts: +1 AP for movement only (Minor), a new +1 AP for anything (Moderate, 15 XP), and 1 less AP each turn. Movement AP is spent first when you move.',
                'Powers these changes affect are listed for a free rebuild when your sheet (or the GM\'s world) opens. They keep working as they were until then.',
                'Turn the target Invisible now lasts for the power\'s duration, and each hostile action (an attack, a power that harms, a maneuver against a creature) costs 2 AP to stay Invisible, or the power ends. Your sheet and the GM\'s tracker ask each time; it no longer needs Concentration.',
                'A power you got for free is free up to the top of the Level it was free at (a free Level 1 power: 25 XP). Editing it past that costs the XP over it, and coming back down refunds it.',
                'Summoned weapons fade when their power ends, including from a rest, and their details no longer stretch Weapons & Attacks.',
                'Resistances and Immunities from powers show in Armor & Defenses, a power and its own buff share one line, and a rest only ends your powers once you finish it. Consumables are capped at 8 damage or healing dice, like powers.'
            ]],
            ['Weapons', [
                'Medium weapons top out at 3d8 (3d10 two-handed) with no Heavy properties. Crit upgrades cost 300 / 900 Cu, Sturdy 50 Cu.',
                'New properties: Brutal, Sunder and Cleave for Heavy weapons, Loading (a cheaper weapon you Reload), and Elemental Critical. Tearing now sets a minimum damage on every swing.',
                'Jump is an action costed like a Move, and a worn Bandolier or Utility Belt halves Draw / Stow.',
                'New properties: Finesse, Quickdraw and Unwieldy, plus a Ranged section with Loading, Scatter (a 3-square Cone) and Repeating (a 2x2 square), both resolved on the battle map. Elemental Critical sits under Elemental, and every Elemental Critical lasts until the end of the target\'s next turn.',
                'Tearing shows its minimum on the roll and applies against NPC and player targets alike, even on a miss.',
                'New properties: Keen (crit on a 19 or 20), Parrying (Block like a Sturdy weapon, for your Reaction) and Suppressed (attacking doesn\'t reveal you). NPCs\' Block now raises their AC.',
                'A Weapon Property can\'t reduce a weapon\'s cost below its base cost (25 Cu for melee, 50 Cu for ranged).',
                'Tearing can go on any weapon that doesn\'t deal Bludgeoning damage, Energy (Elemental) weapons included.'
            ]],
            ['Characters', [
                'Perks can be taken back one rank at a time for the XP they cost, along with everything that rank set up. GMs can turn this off in World Settings.',
                'Exported character files are sealed. Importing one always makes a new character, and a file that was edited after export is marked so the GM can see what changed.',
                'Lucky is once per Short Rest, and your sheet offers your LUC save whenever you roll a saving throw while it\'s unused.',
                'Fixed: a power that ended (by a rest, its duration or by hand) came back active after reloading the page. Saving now replaces your saved character instead of only adding to it, so anything your sheet removed (an ended power, a buff that wore off, a cleared Condition) stays removed. A power that was already stuck may show once more after this update; end it again and it stays gone.',
                'Flurry Rank 5 refunds for you: a Critical Hit with a weapon attack gives back the AP that attack cost, including a critical hit from Ambusher. AP for Aim, Power Attack or Ambusher\'s 2 AP stays spent.',
                'A new character in a world takes its player\'s place cleanly: the previous character\'s token, initiative entries and waiting requests are cleared, and nothing from a fight before it joined (like a Relentless notice) reaches it.',
                'Reworded: Treasure Hunter Rank 5 (a Luck Point each time), Relentless Rank 2, Melee Prowess Rank 4, Defensive Rank 2, Martial Arts Rank 1 (only with your body) and Large. Characters these touch get a notice the first time they open.',
                'New 3 GP Genetic Trait: Composite Form. Your body is fluid matter, a cohesive swarm or interlocking drones: you move without penalty through openings for a creature two sizes smaller, and for 3 AP you shift into a condensed, limbless form (one size smaller, immune to Grappled, Restrained and Prone) that can\'t wear armor, wield weapons or do fine manual work. Unarmed attacks still work.'
            ]],
            ['Exo-Suits', [
                'Exo-Suits are rebuilt: 3,000 Currency, worn with your armor, in three frameworks. A Juggernaut adds its Plating to your defenses, a Phantom hides in plain sight, and the new Conduit amplifies your Powers (Capacitor, Breach, Nullifier, Amplifier, Emitter). Everything a suit does is applied for you.',
                'System Overload: a Critical Hit or a hit over your Wound Threshold shuts the suit down, and a dead Juggernaut leaves anyone with STR 16 or less Overburdened (Speed 1, double move AP, Disadvantage on attacks, checks and saves) until a 6 AP Reboot.',
                'Juggernaut Plating is lower: Assault Plating gives AC and WT +7 (was +10), Dreadnought Plating +9 (was +15). Suits already built update on their own. Conduit\'s Breach picker sits under its description.',
                'Conduit: Breach shows on your Power rolls (Resistance to its type ignored) and in Armor & Defenses (+5 ER against it), and both are applied in combat. Amplifier costs 5,000 Currency and now asks, as a Power of your Breach type rolls damage, whether to spend 3 more AP for maximum damage.',
                'Phantom: Active Camouflage is a button on your Exo-Suit slot, spends its 2 AP, and really hides you on the battle map until your next turn. With Decoy, a see-through light blue copy of you stays behind (any damage destroys it), and you can swap places with it for 3 AP.',
                'Exo-Suit updates: no helmet in a suit, a Critical Hit that overloads your suit becomes a normal hit, and a second Critical Hit while it\'s overloaded damages it until it\'s repaired. Juggernaut suits set your base Speed (powers still add on top), Dreadnought Plating costs 5,000, the Phantom gets All-Terrain Movement, the Flight Module moves to the Conduit, and the Conduit makes Concentration easier.',
                'NPCs, summoned creatures and Loyal Companions can wear Exo-Suits too, when the GM allows them, paid for in Threat Points.',
                'An overloaded suit takes the damage of another Critical Hit or another hit over your WT, adding up; its repair takes Crafting Materials worth that damage. Nullifier costs 2,500 Currency and also gives Immunity to your Breach types.'
            ]]
        ],
        sheet: [
            ['Bastion', [
                'A Bastion button (beside World) appears when your GM gives the party a Bastion. It opens the same window your GM and party see, live.',
                'Overview: the four scores (hover one for where it comes from), Bastion checks (managers roll them), the vault, time, construction, recruitment and your own requests. Deposit… moves Currency and Crafting Materials from your character into the vault; managers can Withdraw…, which your GM approves.',
                'Build: ▲ and ▼ move through the levels, and Picture… gives a level a picture to build on. Managers pick Plot (its Plot Type and a label first), Wall or Emplacement and draw on the map; Submit suggestion shows it to everyone. Vote Yes or No on any suggestion; each one shows on the map in its own colour.',
                'Recruits: assign them to Plots and Emplacements (Auto-assign fills every job). Defense: Walls, Weapon Emplacements, Militia (draft, station, deploy, and command with d20 + INT or CHA) and Structural Damage.',
                'Your forges\' Where you\'re working has a Bastion Workbench when the Bastion has one: no rent, and Advantage on the Craft check for a related item. A Medical Plot lets you Relax there for free and heal two Permanent Injuries.',
                'Currency and Crafting Materials from the vault arrive on your sheet once your GM approves them.'
            ]],
            ['Carrying', [
                'Overburdened: carry more than your carrying capacity and you\'re Overburdened: Speed 1, you can\'t jump or climb, you sink when swimming, and you have Disadvantage on every attack, check and save. The warning beside your carry limit shows it, and the penalties are added to your rolls for you.',
                'Storage gear: a Backpack, Bandolier or Utility Belt in your inventory has a Wear button. Worn, a Backpack makes your STR count as 2 higher for your carry limit (a Bandolier or Utility Belt, 1 higher). They don\'t stack: only your best one counts, and your carry limit in Inventory shows it.',
                'Break and Repair: an item\'s 🔍 has Break (anything but Crafting Materials). A broken item can\'t be equipped or used, and its Repair button opens a crafting panel like the forges\': Crafting Materials worth a quarter of its value (half that if you crafted it at a discount; Tinker halves it again), any rarity, the usual time, DC and workspace, and a Craft check. A failed check loses the materials. Your Broken Helmet repairs there too.',
                'The forges\' craft panels let you choose how many Common, Uncommon and Rare Crafting Materials you spend: their value has to cover the cost, with at least 2 Uncommon and 1 Rare for every 50 Cu of materials.',
                'A forged weapon in your inventory has Forge in its 🔍: it works like Return to Forge, and the weapon goes back to your inventory when the Forge closes.',
                'Loot / Scavenge: Currency is now LUC (Loot) × enemies defeated × their highest Tier, halved. The panel has a Highest Tier box, filled in when your GM asks for the roll.'
            ]],
            ['Loyal Companion', [
                'Actions: your companion\'s card (and its full stat block) has an Actions button with every Combat Maneuver and Standard Action. Each spends its AP. Fight Defensively, Fight Offensively and next-attack maneuvers (Sweeping Strike, Charge, Feint…) change its rolls, show as chips on its card, and end when its next turn starts (✕ ends one early). Your GM keeps its conditions, so Fall Prone and the like remind you to ask them.',
                'Gear: in your Inventory, Give an item and pick your companion. It shows under Gear on its card, with the weight it carries; Take moves it back. Give it a weapon and Wield it, and the weapon is on its stat block like its own (no TP).',
                'Squeezed into a smaller space on a battle map, your companion has Disadvantage on its attack rolls and AGI saves.'
            ]],
            ['Your Screen', [
                'Pickers and pop-ups open on top of what they\'re changing: your companion\'s Condition and Damage Immunities in the NPC Crafter, trait and Exo-Suit panels, the world character picker, and any other popup that used to open behind the window you opened it from.',
                'Button text is checked against its background in every theme (and on hover) and darkened or lightened until it reads clearly.',
                'The dice and notifications tray comes to the front when a roll or notification lands in it.',
                'Fixed: a burst you measured stayed on everyone else\'s map after you turned it off (closing the map clears it too).',
                'Gaining Temporary HP no longer says "Regaining HP".',
                'Attributes & Skills runs as tall as the column beside it (and at least as tall as before), with its list scrolling inside, so there\'s no empty gap under it.',
                'XP Log: a framed pop-up with a title bar and ✕, your Gained, Spent and Unspent XP at the top, and every entry below. Close, Esc or a click outside closes it.',
                'If one of APX\'s files fails to load, it\'s fetched again by itself; if it still can\'t load, a red banner names it and offers Reload. (A file that didn\'t load is what stopped the Dice and Notifications window from being dragged, made the sheet\'s ⇆ button throw an error, and left the XP Log without its frame.) The Dice and Notifications window also picks up dragging as soon as that file arrives.',
                'Every number has a breakdown: hover AC, DR or ER for the base, armor, shield, helmet, Agility (and your armor\'s cap on it), perks, items, powers and Fight Defensively, and your armor\'s weight class; Max HP for Constitution × 5, Vitality, HP bought with XP and anything lowering it; AP, Speed, Initiative, Wound Threshold, Carry Capacity, Rest Dice, Luck and Training Bonus for theirs.',
                'Skills, saves and attributes: hover one for its attribute, Training Bonus (and what trained it), perks and items. A (Disadv), (Adv) or (Auto-Fail) tag says what\'s causing it, and so does a skill or save that rolls with one.',
                'Weapons: hover the attack bonus for its attribute, training, perks and aiming, the damage for its dice and every modifier, and the AP for its weight class and properties (Repeating, Two-handed…). A weapon\'s Advantage or Disadvantage says where it comes from.',
                'Powers: the power attack bonus, save DC and each slot level\'s count show what adds up to them, and so does each power\'s own attack and DC.',
                'Inventory: a row\'s weight shows one item\'s weight and the whole stack\'s, and its value shows what one is worth and what selling it gets you. Tooltips are a little wider so a breakdown fits.',
                'Armor Forge: Shift+click + or − to add or take off 10 at once (never below 0, and never past a mod\'s maximum or what the armor allows).',
                'Spend XP: once every Saving Throw is trained, its button says All Trained and is greyed out.'
            ]],
            ['Powers', [
                'Step 2 (Range) is bought by the square: Touch/Self is free, every 5 squares cost 1 XP (set it with − and + or type it), and Line of Sight is 15 XP. A power made with Short, Long or Extreme Range keeps that range and its cost; choose a new range only if you want to.',
                'A Martial Improvement on a ranged weapon uses the weapon\'s range: Step 2 is skipped and free.',
                'A power uses one die size for its damage or healing (8d6, not 4d4 + 3d6). Powers that mix sizes still work, and show Recraft (Free) if you want to change them.',
                'New Moderate Utilities: Charmed (in the Inflict-or-end list), Can\'t Regain HP, and Telekinesis. Influence (friendly acquaintances) is gone from new powers; powers that have it keep it. Moving a target 2 squares (Minor) can be taken more than once for 2 more squares each time.',
                'Vehicle Scale (Mythic) areas keep their shape on the battle map, each square a 5x5 block.',
                'Short Rest Powers: the free upgrade at Rank 2+ now makes a new copy at the higher Level, so you keep the lower-Level power as well.',
                'Inflict or end a Condition Utilities (and Wounded on one limb) are marked * and can be taken more than once: each copy gets its own Inflict / End buttons and Condition list (#1, #2…), so one power can inflict Prone and end Poisoned.',
                'Summon a Creature: the creature\'s Tier can go no higher than the power\'s Level, Tier 5 at most. The Tier counter in Step 5 shows how high this power can go, and adding XP elsewhere can raise it. Summoned creatures act immediately after you in initiative. A power you already have that\'s over the cap still works and shows a free Recraft.',
                'End a Power (Major Utility) ends a power of an equal or lower Level, not just a lower one.',
                'Summon a Creature, taken more than once: each copy gets its own row (#1, #2…) with its own Tier and creature, so one power can summon a Tier 4 creature and three Tier 1s (the XP is the sum of each copy\'s Tier). A new copy starts as a copy of the one above it. Powers you already have summon exactly what they did.',
                'Your GM\'s creatures: NPCs your GM shares show in each summon row\'s list (at or below its Tier). One you pick is summoned as your GM built it, and only your GM can change it.',
                'Charmed: while a power has you Charmed, attacking asks whether your target is someone other than the charmer (or cancels). The Charm ends when the charmer or an ally of theirs damages you or uses a harmful power on you.',
                'Summon a Weapon (Moderate Utility): each copy has a row in Step 5 to name its weapon, make it Melee or Ranged (5/20), and add Weapon Properties for 10 XP each (those a Medium weapon of that kind could have; no drawbacks). Step 4\'s dice are its damage, 1 die per Power Level at most. Using the power puts it in Weapons & Attacks: Medium, Trained, 3 AP an attack (Repeating 5), your Power Attack Bonus to hit, Step 4\'s dice + your Power Attribute modifier for damage, and its properties\' saves (Crushing, Stunning) use your Power Save DC. A Conduit Exo-Suit\'s bonus, Breach, Nullifier and Amplifier work on it, and a Sturdy or Parrying one can Block. It fades when the power\'s duration ends (Instant: after your next turn; 1 Minute: 10 rounds), or Dismiss it.',
                'Utilities marked * can be taken up to the power\'s Level (5 copies at Level 5): + stops there and tells you. Pinned is in the Moderate Inflict or end a Condition list.',
                'Number Utilities are applied for you: +1 AC, +2 DR or ER, Temporary HP (5 x Level), +2 Speed, +1 to a roll, +1 AP next turn, -1 AP, a Fly / Swim / Climb speed, Hover, no Attacks of Opportunity, Feather Fall, Immunity, Ethereal, and Fatigue or Conditions ended. Each copy with a choice (DR or ER, which roll, which damage type) gets its pick in Step 5.',
                'Using such a power asks who it targets: you, your Loyal Companion, or a creature on your GM\'s battle map (an area power: everyone in its area). On you it shows above your Powers and Attacks with the turns it has left and an x to end it; on anyone else your GM\'s tracker applies it.',
                'Overexertion\'s Fatigue comes when the power ends: right away for an Instant power, otherwise when its time runs out, when you click End Power, or when you rest.',
                'A Summon a Creature power with a range has you place each creature within it on your GM\'s battle map. On their turn you drag their tokens (their AP pays), and the Your Summons window shows their HP, Temp HP, AP, AC, Speed and Conditions with buttons to roll their attacks.',
                'Building a summoned creature, the NPC Crafter warns about any attack or power over 3 AP: a summoned creature only ever has 3.',
                'Sacrifice: using the power rolls 1d10 per Power Level in your dice tray and takes it from you at once (no DR, ER or resistance; Temporary HP still goes first), then you have Can\'t Regain HP until the start of your next turn (a round, out of combat). A companion\'s Sacrifice comes off its HP.',
                'Permanent powers: an Active bubble on the card, ticked when you use it. While it\'s Active, a Short or Full Rest leaves its Power Slot (or Short Rest use) spent. Untick it when the power ends and the next rest gives the slot back. Rests no longer end a Permanent power with Overexertion; unticking it does, with its Fatigue.',
                'Step 6 prices: 1 Minute 5 XP, 10 Minutes 10, 1 Hour 20, 8 Hours 40, 24 Hours 45. Your existing powers and consumables keep what they cost; a new duration on one uses the new price.',
                'Turn the target Invisible: each time it takes a hostile action it must succeed on a Concentration check (DC 10, +5 for each further hostile action before the power ends).',
                'Targets in range: with your GM\'s battle map open, using a power lists the creatures within its range you can see, nearest first. Pick one (or several for a split power), or leave it to your GM. Your token on more than one open map: you pick which.',
                'Teleport and Move the target: pick an empty square within reach (not through walls). Your own token moves right away; anyone else\'s, through your GM\'s tracker.',
                'Create a zone of blinding: a 2-square radius of Darkness, Fog or intense Light (picked in the Power Crafter) that you place. Anyone inside is Blinded until they leave it.',
                'Difficult terrain follows the power\'s area (a burst flows around walls). Hazardous terrain does too, and deals its damage for each square walked through.',
                'Create a wall: Solid or Hazardous (picked in the crafter), 4 squares a copy, drawn square by square, each touching the last and the first within range. Solid blocks movement and sight like a map wall; Hazardous is difficult terrain in its damage type\'s color that hurts whoever goes through.',
                'Change size: Grow or Shrink (picked in the crafter), on a target within range.',
                'The target\'s weapons or fists deal additional damage: its dice are rolled as their own part of every weapon attack the target makes while it\'s Active.',
                'Damage that heals asks who regains half of the damage dealt. End a Power lists the target\'s powers of its Level or lower to end one (a Reaction counterspell is your GM\'s call).',
                'Create a Sensor: placed anywhere within range (no line of sight needed). Your powers can come from it, measuring range and sight from there; it then becomes visible and tangible (AC 10, 10 HP). Drag it on your turn for 1 AP per 3 squares, within range. If it\'s destroyed the power ends and the rest of the damage is dealt to you as Psychic.',
                'Every lasting power (not only Permanent) has an Active bubble on its card, ticked when you use it. Unticking it ends the power and everything it did. In combat its time counts down on your turns (1 Minute is 10 of them); a Short Rest ends what lasts under an hour, a Full Rest what lasts under 8.',
                'Concentration: at the start of each of your turns you\'re asked to spend 2 AP or let the power end, and taking damage asks for a CON save (DC 10 or half the damage, whichever is higher).',
                'Turn the target Invisible needs the Concentration refund (Step 8). Each hostile action you take while Invisible asks for a Concentration check (a CON save), DC 10 and +5 each time; failing makes you visible again.',
                'Damage Interrupt on a beneficial power ends it when you take damage; Action Interrupt when you attack or use a harmful power.',
                'Temporary HP from a power is 10 a copy (copies stack up to the power\'s Level). Swim and Climb speeds from a power show under your speeds while it\'s Active, and each copy picks one.',
                'Grappled is in the Minor Inflict or end a Condition list; Pinned is in the Moderate one with Restrained, Blinded, Charmed, Freezing, Provoked and Frightened.',
                'Using a power again while it\'s still Active ends the first use; a Permanent power stays marked Active for the new one.',
                'Split Target (Step 3): a Utility targets counter, 5 XP for each target beyond the first. Using the power opens a picker with every creature in range: give each damage or healing die a target with + and − (one creature can take several), Split evenly shares them out (rounded down, so 4 dice over 3 targets is 1 each with 1 left), and tick who gets its Utilities. Dice nobody takes are lost.',
                'Each Split Target creature\'s dice are rolled on their own card, with their +1 a die (and your attribute bonus once, on the first). With a save, each target makes its own; with an attack roll, one roll is compared with each target\'s AC and a natural 20 doubles that target\'s dice. Only the creatures ticked for its Utilities get its Conditions and buffs.',
                'Repeatable (*) Utilities can be added up to the highest Level of power you can make. If that\'s more than the power\'s Level so far, the copy shows "needs Level N" and a note under the summary says how much more XP to spend; the power saves once it reaches that Level.',
                'Overexertion (Step 8) asks who gains the level of Fatigue: you, or its target. Only a power with beneficial Utilities or healing can give it to the target (not one that only deals damage, debuffs or harms); the choice can be changed under the refund.',
                'Overexertion on the target: each creature it reached gains a level of Fatigue when the power ends (an Instant power: once it\'s used), through your GM\'s tracker; you, if you were one of its targets. A Loyal Companion\'s own power gives its Fatigue to the companion, not you.',
                '+1 AP (Minor) now comes at the start of each of the target\'s turns while the power lasts, and can only be spent on movement: it shows as +N move beside your AP and is spent first when you Move, Jump or drag your token (it doesn\'t carry over).',
                'New Moderate Utility (15 XP): the target gains 1 AP at the start of each of its turns for the power\'s duration, for anything. −1 AP now means the target starts each of its turns with 1 less AP while the power lasts.',
                'Powers to rebuild: a Split Target power with Utilities, Overexertion on a beneficial power, and the old AP Utilities are listed when your sheet opens, each with a free Rebuild. An old Split Target power keeps giving its Utilities to everyone you pick until it\'s rebuilt.',
                'The Consumable Crafter has the Split Target counter and the Overexertion choice too.',
                'Turn the target Invisible: lasts for the power\'s duration. Each hostile action while you\'re Invisible asks you to spend 2 AP to stay Invisible, or the power ends (with less than 2 AP it just ends). Hostile actions: an attack roll, a power that deals damage or inflicts Conditions, and Shove, Grapple, Pin, Choke, Shield Bash, Feint and Ground Strike. Not Fight Defensively or Offensively, Disengage, Vault, Block, Escape or any Standard Action; Power Attack, Charge and the other set-ups count when their attack is made.',
                'Turn the target Invisible no longer needs the Concentration refund (Step 8), and has no Concentration check. Powers with it are listed to rebuild (free) in case you only took Concentration for it.',
                'Free powers: free up to the top of the Level they were free at, not free whatever you change. The crafter\'s banner says how much is free and what a bigger build costs, and Save Changes charges the XP over it (or refunds it when you bring it back down). A free power from before counts from the Level it\'s at now; its card says how much XP is free.',
                'Fixed: when a creature\'s power made you save against its damage and you failed, the damage was rolled but never taken off your HP. It now comes off as soon as you roll (all of it on a failure, half or none on a success). Your own save powers deal theirs the same way to the targets your GM picks.',
                'Summoned weapons: the line under the weapon (Summoned by…, its properties, how long it lasts) is its own row now, so a long one wraps instead of adding a scroll bar to Weapons & Attacks.',
                'Summoned weapons fade on their own when their power is over: End Power, its time running out in a fight, or a rest that outlasts it (a Short Rest ends Instant and 1 Minute weapons, a Full Rest anything under 8 hours). No more dismissing them by hand after a rest.',
                'Concentration: at the start of your turn you\'re asked, power by power, whether to keep it going, with what it costs (2 AP, or 1 in a Conduit Exo-Suit). Concentrate (X AP) on its line under Active Powers keeps it up by hand for at-the-table play.',
                'A Concentration or lasting power and the buff it gives you are one line now (no blue copy under the orange one).',
                'Resistances and Immunities a power gives you are listed under Armor & Defenses, named after the power.',
                'Resting: a Short or Full Rest ends your lasting powers only when you finish it, and its panel lists what will end. Cancelling changes nothing.'
            ]],
            ['Consumables', [
                'The Consumable Crafter shows its price against the cap: 150 Cu for one charge, +25 Cu per Artisan rank.',
                'Step 2 has two new options. Thrown: your STR score / twice it, like a Thrown weapon. Ammunition (Light, Medium or Heavy): fired from your ranged weapon of that ammo type with its AP, range and attack roll; its effects land on a hit on top of the weapon\'s damage. Its inventory button reads Fire (X AP).',
                'Consumables that heal or end a Condition are Medical (their Use button says so), and Medic Rank 1 takes 1 AP off using them.',
                'The Consumable Crafter caps damage and healing at 8 dice, like the Power Crafter (it still allowed 12). A consumable you already have keeps its dice.'
            ]],
            ['Weapons & Actions', [
                'Medium weapons now top out at 3d8 (3d10 two-handed) and don\'t gain Heavy properties two-handed (Stunning needs a Heavy weapon or Electric). Weapons you already have keep their damage.',
                'Crit upgrades are cheaper (x3 300 Cu, x4 900 Cu), and Sturdy is 50 Cu.',
                'New properties: Brutal (Heavy: reroll 1s once on damage, done by the roller), Sunder (Heavy melee: double damage to objects), Cleave (Heavy melee: dropping a creature makes your next attack with it this turn 0 AP; your sheet shows "Cleave: next attack 0 AP"), Loading (Ranged, −100 Cu: Reload (2 AP) under its name after each attack in combat, and you need ammo to load it), and Elemental Critical (+100 Cu: a crit adds its Energy\'s effect).',
                'Tearing: the weapon always deals at least 2 damage per damage die, hit or miss.',
                'Acid crits lower your DR by 1 until the end of your next turn (older Acid damage still shows a Repair button under your DR).',
                'Can\'t Regain HP (and Suffocating) stop healing in your HP box; Temp HP still works.',
                'Jump (Standard Actions) costs AP like a Move: your STR modifier in squares, further with an Athletics roll. Draw / Stow is 1 AP for an item on a Bandolier or Utility Belt you wear.',
                'New properties: Finesse (Medium melee: STR or AGI; other Medium melee weapons you forge now use STR), Quickdraw (Light, one-handed: Draw / Stow for 0 AP), and Unwieldy (−100 Cu, with Reach: Disadvantage within 1 square; you\'re asked when you attack).',
                'The Ranged section, under the range increments, has Loading (reworded: after each attack), Scatter (Medium or Heavy: no range increments, no Disadvantage up close, and your roll is compared with each creature in a 3-square Cone) and Repeating (+2 AP and 3 ammo per attack, every creature in a 2x2 square, half damage at Long Range). With a battle map open you place the area, and your GM\'s tracker does the rest.',
                'Elemental Critical appears under Elemental once you\'ve picked an Energy, and every effect lasts until the end of the target\'s next turn.',
                'A Tearing weapon\'s roll shows its minimum (2 per damage die, hit or miss), and an NPC\'s Tearing weapon applies it to the damage you take.',
                'Shove and Shield Bash roll their STR attack for you (Shove asks whether the target is larger) and count as attacks for Fight Defensively and Block.',
                'Melee Prowess Rank 3 removes the Disadvantage combat maneuvers give your melee attacks (Fight Defensively, Sweeping Strike, Charge, Shove…), and Rank 4 gives a maneuver\'s melee attack Advantage.',
                'Mobile: moving in combat (your token, Move or Jump) gives you +1 AC per rank until the start of your next turn, once per round.',
                'Flurry: the perk (any weapon hit makes your next weapon attack cheaper) and the weapon property (cheaper attacks on the creature you just hit) are separate lines in the AP pop-up, each saying what it is, and your GM\'s tracker ticks them when it saw the hit.',
                'Draw / Stow asks what you\'re drawing when it can cost less: a Quickdraw weapon for 0 AP, or an item on your belt for 1.',
                'Block, Fight Defensively and your other actions reach your GM\'s dice tray and notifications, and your AC on their tracker follows them within a second.',
                'New properties: Keen (300 Cu, a Ranged weapon or a melee weapon that uses AGI): Critical Hits on a natural 19 or 20. Parrying (200 Cu, a melee weapon that uses AGI): Block with it as if it were Sturdy, using your Reaction instead of AP (0 AP in the Block pop-up). Suppressed (300 Cu, in the Ranged section): attacking from stealth with it doesn\'t reveal you, noted on the roll.',
                'Ambusher: tick Ambusher in an attack\'s AP window when you attack from stealth (or an unaware creature): its damage, Advantage, Stagger, DR / ER bypass and crit multiplier are added for you. Rank 5 adds a Critical Hit for 2 AP there, or an Ambusher: crit (2 AP) button on the roll; the crit counts only if the attack hits.',
                'Charge: the movement is part of its 3 AP (no Move AP for it), and the melee attack after it costs 1 AP.',
                'Relentless: when your hit drops a creature, you\'re offered your AP back (uses per Short Rest tracked). Ranks 1 and 3 make one non-attack, non-move action free each turn.',
                'Thrown weapons get Melee Prowess on their Thrown row: a thrown melee weapon is still a melee weapon.',
                'Thrown Light Ammo: with Light Ammo in your pack, a ↳ Thrown Light Ammo row under your Unarmed Strike throws a round by hand: your Unarmed Attack damage, out to STR / twice STR squares, with STR or AGI (its dropdown) for the attack and damage. It costs 2 AP and uses up a round in a fight.',
                'Disarming Attack is now 2 AP + the attack\'s AP, and Lunging Attack 1 AP + the attack\'s AP: both ride on your next melee attack, like Power Attack.',
                'Martial Arts Rank 1: a combat maneuver is 1 AP cheaper only when you do it with only your body, and one that adds to your Attack AP (Whirlwind…) never goes below 2 AP. Holding a weapon or shield, your sheet asks which it is. Shield Bash never gets it.',
                'Melee Prowess Rank 4 gives Advantage only on a maneuver that would have imposed Disadvantage (Whirlwind, Sweeping Strike, Charge, a Shove against a larger creature…), instead of on every melee maneuver.',
                'Large: Advantage on the melee attack roll of a Shove (and on STR (Athletics) to grapple, pin or escape), shown on the size picker too.',
                'Attacking a creature that\'s Incapacitated (Stunned, Paralyzed, Unconscious), Restrained or Fighting Offensively asks which one you\'re attacking, for Advantage.',
                'Weapon Forge: a property that lowers the cost (Loading, Unwieldy) can\'t take a weapon below its base cost, 25 Cu for melee or 50 Cu for ranged; the Properties step says so, and says when a weapon is at its base cost. A weapon you made before costs nothing extra to reopen because of it.',
                'Fixed: the Weapon Forge priced a failed craft\'s weapon as though it had the properties that didn\'t get added.',
                'Ammo out of combat: a ranged attack spends its round (Repeating: 3) whether or not a fight is running, and with none left the weapon can\'t be used.',
                'Jump: your base jump is your STR modifier (minimum 1), doubled by Powerful Leaper, +1 square per Strider rank. Further rolls STR (Athletics) (with Advantage from Powerful Leaper), and the roll says how far you jump: one more square for every 5 on the check.',
                'Weapon Forge: Tearing is open to Energy (Elemental) weapons too. Its only prerequisite is damage that isn\'t Bludgeoning; it used to accept only Piercing or Slashing.'
            ]],
            ['Perks & Rules', [
                'Vitality Rank 4 is reworked: if you would be reduced to 0 HP, you\'re reduced to 1 HP instead, and you can spend up to your Rank in Rest Dice to heal that much at once (at Rank 3 they roll their maximum). It can\'t happen again until you finish a Full Rest. It works from your GM\'s tracker too.',
                'Squeezing: when your Large or bigger token squeezes into a smaller space (a narrow gap, a portal), you have Disadvantage on attack rolls and AGI saves until you\'re back in the open.',
                'Brute Rank 5, Ground Strike (Actions, 3 AP, once per turn): strike the ground with a Heavy weapon, or the creature you\'re grappling. With a battle map open you place the 2-square burst around you, and every other creature on the ground in it makes an AGI save (DC 10 + your STR modifier + your Rank): 5d8 + twice your STR modifier Bludgeoning and Prone on a failure, half on a success. Strike with a Grappled creature and it takes the maximum. Martial Arts doesn\'t lower its AP.',
                'Treasure Hunter Rank 5, Found Earlier (a button under + Add Item in your Inventory): once per Short Rest, then a Luck Point each time, produce general equipment, ammunition, or a consumable you build in the Consumable Crafter, worth up to 10 Cu × your LUC modifier (minimum 50). It\'s free, it\'s marked found in your Inventory, and it can\'t be sold (found ammo is fired first).',
                'Regenerative heals like any Rest Die you spend: the roll plus your CON modifier, with Vitality\'s Rank 1 and Rank 3 bonuses. It\'s offered at the start of your turn, once a turn.',
                'Lucky: once per Short Rest (was Full Rest), when you\'re forced to make a saving throw you can use your LUC save instead. Every saving throw your sheet rolls (one your GM asks for, a Concentration save, one from your save list) offers it first while it\'s unused, and your GM\'s tracker counts it as the save it asked for. A Short or Full Rest gives it back.',
                'Flurry Rank 5: a Critical Hit with a weapon attack now refunds the attack\'s AP for you (its 2, 3 or 4 AP, or what it cost after Flurry\'s own discount). The AP pop-up shows how much a crit gives back. AP spent to Aim, on Power Attack, or on Ambusher\'s 2 AP to make it a critical hit isn\'t refunded.',
                'A critical hit from Ambusher Rank 5 (ticked before the roll, or its button after) or Fortunate Fighter is refunded straight away too. Since it only counts if it hits, the roll gets an It missed button that takes the AP back (and It hit to undo that). A reroll or Omen that turns a crit into a normal roll takes the refund back by itself.',
                'Conditions, updated: Incapacitated sets your AP to 0, stops your movement and makes you fail STR and AGI saves, and Stunned, Paralyzed and Unconscious bring it. A hit while you\'re Incapacitated bypasses your DR and ER, but your Resistances and Immunities still count. Unconscious tells you what you drop. Suffocating gives 1 Fatigue at the start of each of your turns (it was 2).',
                'Armor too heavy for your STR: you also can\'t Concentrate on Powers. Its warning says so.',
                'Treasure Hunter Rank 5: Found Earlier now costs a Luck Point every time. Relentless Rank 2 and Defensive Rank 2 are reworded; Defensive Rank 2 gives your Escape rolls Advantage.',
                'Characters with a perk, size or item these changes touch get a notice about it the first time they open.',
                'Wound Threshold out of combat: with no fight running in your world (or no world), damage you type in that goes past your Wound Threshold (after DR, ER and Temp HP) asks for the CON save right on your sheet: Roll CON save or Ignore Wound Threshold. A failed save asks which limb is Wounded (a Wounded limb hit again is a Permanent Injury; a Torso stacks), and a Luck reroll that saves it takes the Wound back off.',
                'A Wound Threshold save your GM asks for outside combat has an Ignore Wound Threshold button in the tray. In combat it works as before.'
            ]],
            ['Exo-Suits', [
                'Rebuilt from the rulebook: a Base Suit costs 3,000 Currency, is worn with your armor, and holds up to 3 Integrated Systems. Suits you already own keep their systems.',
                'Juggernaut: STR +4 (to a maximum of 16; Powerful +6, to 18), Advantage on Athletics, Speed 4, one Size larger, and Plating added to your own AC, DR, ER and WT: Standard +5/+2, Assault Plating (2,000) +7/+4 at Speed 3, Dreadnought Plating (6,000) +9/+6 at Speed 2. New system: Bulwark (2,500), 2 AP for Temp HP equal to your AC, your STR modifier in uses per Short Rest. Kinetic Impactors are no longer sold.',
                'Phantom: AGI +4 (to a maximum of 16), Advantage on Stealth, Speed +1 and Active Camouflage. Mirage Weave is 1,500 and the Flight Module 2,000; Climbing Grips and the Flight Module show their Climb and Fly speeds, and the Flight Module flies on the battle map.',
                'Conduit (new): Power Attack Bonus and Save DC +2, +5 ER, one more Short Rest Power Slot, and one more Long Rest Power Slot of a Level below your highest. Capacitor adds +2 more; Breach (pick an Energy type, again for another) makes your Powers ignore Resistance to it and gives you +5 ER against it; Nullifier treats Immunity as Resistance; Amplifier (5,000) lets those Powers deal maximum damage for 3 more AP; Emitter adds 10 squares to ranged Powers and gives Touch Powers a range of 3. Overloading it also ends your Concentration Powers.',
                'System Overload: a Critical Hit from your GM\'s creature, or one hit over your Wound Threshold, overloads the suit on its own, from your sheet or your GM\'s tracker. While a Juggernaut is shut down and your STR is 16 or less (it was 14), you\'re Overburdened: Speed 1, moving costs double AP (on the battle map too), no jumping or climbing, and Disadvantage on attacks, checks and saves, until Reboot Exo-Suit (6 AP).',
                'Juggernaut Plating: Assault Plating AC and WT +7 (was +10), Dreadnought Plating +9 (was +15), applied to suits already built. The Conduit\'s Breach Energy type picker now sits under its description instead of squeezing it to one side.',
                'Breach: a Power that deals your Breach type says on its roll that it ignores the target\'s Resistance (and, with Nullifier, treats Immunity as Resistance), and your GM\'s tracker does it for you. Armor & Defenses lists your +5 ER against each Breach type, and it\'s counted when you take damage.',
                'Amplifier (5,000 Currency, was 10,000): when a Power would roll damage of your Breach type, you\'re asked whether to spend 3 more AP to deal maximum damage instead. It\'s no longer automatic. A suit that already has it was told about the change.',
                'Phantom: Camouflage (2 AP) sits right on your Exo-Suit slot (not only in its details), with your uses left this Short Rest. It now spends its AP from your tracker in or out of a fight (asking first if you\'re short), and makes you Invisible until the start of your next turn: a chip under Armor & Defenses (✕ ends it early), your token hidden from the other players on your GM\'s map (you see yours faded), and no AP to keep it when you attack.',
                'Decoy: using Camouflage asks whether to leave one. A see-through, light blue copy of your token with a light blue glow stays in your square; enemies who don\'t know where you are treat it as you, and any damage destroys it. Swap with Decoy (3 AP) trades places with it within 15 squares, destroying it and ending your Camouflage.',
                'Juggernaut: Bulwark (2 AP) is on your Exo-Suit slot too, and also spends its AP in or out of a fight.',
                'You can\'t wear a helmet in an Exo-Suit. Getting into one takes your helmet off and puts it in your inventory (nothing is lost), and the Helmet slot is hidden until you leave the suit.',
                'When a Critical Hit overloads your suit, the suit takes it: it\'s a normal hit instead, and your GM\'s tracker gives back the extra damage, like breaking a helmet. This works every time it\'s powered when the crit lands.',
                'Another Critical Hit while your suit is overloaded damages it. Vitals shows Repair Exo-Suit instead of the reboot (your GM decides what a repair takes), and a System Reboot only works once it\'s repaired.',
                'Juggernaut: the suit sets your base Speed (Standard Plating 4, Assault 3, Dreadnought 2), so powers that add Speed now add it on top: Dreadnought\'s 2 with a +2 Speed power is 4 while the power lasts. Dreadnought Plating costs 5,000 Currency.',
                'Phantom: All-Terrain Movement (1,500) replaces the climbing system: +1 Speed, a Climb and Swim speed equal to your walking speed, and you can hang upside down from ceilings with your hands free. Suits that had the old system have this one now.',
                'Phantom: the Decoy is an animated illusion with an AC of 10 (attacks against it hit on 10 or more), still destroyed by any damage.',
                'Conduit: Concentration costs 1 AP less to keep up (1 AP a turn), and you have Advantage on Concentration saves. The Flight Module (2,000) is a Conduit system now; a Phantom suit that already has one keeps it.',
                'Your Loyal Companion can have an Exo-Suit when your GM allows them (NPC Crafter, Step 4), paid from its TP: Juggernaut 12, Phantom 10, Conduit 10, plus each system.',
                'While your suit is overloaded, a Critical Hit or a hit over your Wound Threshold damages it by that hit\'s damage (after DR), and it adds up: the suit shows how much. Repair Exo-Suit opens the Repair panel: Crafting Materials worth that damage, a Craft check, then a System Reboot.',
                'Nullifier costs 2,500 Currency, and also makes you Immune to your Breach Energy types (shown in Armor & Defenses).'
            ]],
            ['Your Character', [
                'Remove a perk rank: − Rank beside a perk (or Remove Rank in the Perk Forge) takes off its top rank, one at a time, and refunds the XP it cost (logged in your XP Log). Its choice goes with it, and so does what it set up: Power Slots and a free power you haven\'t made yet (Powers perks), Martial Arts\' unarmed strike, Mobile\'s AC, extra Omen Dice, and on Loyal Companion\'s last rank the TP you bought for it (the companion is kept for later). Uses per rest stay used, and a free power you already made stays: buying the rank again won\'t give a second one. Full Rest Powers asks which rank\'s purchase to remove.',
                'Export JSON seals the file (a fingerprint of the character, recorded on your account). Import JSON always makes a new character, never over the one you have open or a world\'s. A file you exported from this account and didn\'t change comes in unmarked; one that was changed, came from another account, or was exported before this update comes in marked "Imported file", and the GM of a world it joins sees what changed until they clear it.',
                'Fixed: an ended power, a buff that wore off or a Condition you cleared came back after a page refresh. Your sheet now saves the character as it is, so what you remove stays removed, on this device and every other one. Your GM\'s tracker sees the same character.',
                'Powers your GM puts on you are applied once and then cleared from the world, so a buff you ended or rested away can\'t be applied again when you reload (before, only the last 60 were remembered). A power that was already stuck may come back once after this update; end it again and it stays gone.',
                'Your AP, AC and Conditions now reach your GM\'s tracker about a fifth of a second after you change them (was close to a second), and your character\'s two saves go out together instead of one after the other.',
                'Anything still waiting to be saved goes out when you close the tab or switch away from it on a phone (the last second of changes could be lost).',
                'Fixed: after switching characters from the sidebar, Undo could bring back the character you had open before. Each character\'s Undo history now starts fresh.',
                'Fixed: a gift another player gave you kept writing to the server over and over until they next opened their sheet. Loading a character from the sidebar reads just that character, and leaving a world stops following its battle maps.',
                'A Relentless notice only comes from a fight your character was in: a new character no longer gets one from a fight that happened in the world before it joined (or one meant for another of your characters).',
                'A turn on your GM\'s tracker that belongs to another of your characters in the same world no longer gives this one its AP.',
                'Composite Form (3 GP Genetic Trait): Composite Form (3 AP) in Actions (pin it if you like) shifts you between your standard form and a condensed, limbless one. Condensed, you\'re one Size smaller (a Small creature becomes Tiny, with +2 AC and STR × 8 lbs carrying), immune to Grappled, Restrained and Prone (any of them ends, and the Conditions picker greys them out), and your armor, shield and helmet give nothing until you shift back. Only your unarmed strike rolls; other weapons, summoned ones included, are locked, and Pickpocket, Security and Craft are marked: no fine manual dexterity. A Condensed tag sits with your Conditions (× shifts you back). Get out of your Exo-Suit first.',
                'Composite Form in either form: squeezing through a tight gap on a battle map costs you no penalty (no Disadvantage on attacks or AGI saves).'
            ]]
        ],
        gm: [
            ['Bastion', [
                'World Settings → Bastion: turn it on to found the party\'s Bastion (its name, how it was founded, and its managers). A Bastion button joins your toolbar. Turning it off hides it from everyone without losing anything.',
                'Build: levels (+ Above, + Below, with names and pictures), Terrain painting (Water, No building, or your own kinds), and a Location costs table for cultural adjustments (Setup). Managers\' suggestions show on the map with their votes: tick them and Start building, or draw your own and Build it now.',
                'Time: +1 Day, +1 Week and + Days…. Each day pays for a day of building (Paused when the vault is short); each week brings Commerce Currency, Supply upkeep (a shortfall leaves) and a new recruitment; each month asks for your Raid roll.',
                'Players\' requests apply on their own while your world is open (deposits, Recruit assignments, recruitment, checks); withdrawals from the vault and Militia drafts wait for your Approve or Decline.',
                'Threats: Ask for a Bastion check… (with a TL and a reason) or Raid… (Nuisance to Apocalyptic; Abstract, or Active with the attacking force worked out for you). Structural Damage is split with + and −, and a working Medical Plot saves the first 5 casualties.',
                'Recruits: + Recruit… (a second Trait makes an Elite Recruit; a Secret infiltrator is marked only for you). Setup: managers, Plot Type names and pictures for your setting, which the vault spends first, adjustments, the map size, and Delete.',
                'Bastions need the updated Firestore rules: paste FIREBASE_RULES.txt into the Firebase Console (Firestore Database → Rules).'
            ]],
            ['Initiative', [
                'Every NPC, summoned creature and Loyal Companion in the tracker has an Actions button (and its stat block a Maneuvers & Actions button) listing every Combat Maneuver and Standard Action with its AP. Picking one spends that creature\'s AP and applies what it can: Fight Defensively\'s AC (shown on its card) and Disadvantage, Fight Offensively\'s Advantage, next-attack maneuvers on its next attack, Fall Prone and Stand Up, a won Grapple\'s Staggered (Let Go ends it), a won Escape. Effects show as chips on the card until the creature\'s next turn; ✕ ends one early.',
                'Contests (Grapple, Escape) ask whether the creature won, so roll them from its stat block first.',
                'A Loyal Companion added to the tracker by hand shows the AP from its owner\'s sheet (they spend it there), and doesn\'t get a second helping at the start of the turn.',
                'Players with Vitality Rank 4 who hit 0 HP from your tracker stay at 1 HP (once per Full Rest), and their sheet asks how many Rest Dice to heal with.',
                'NPC maneuvers roll themselves from the stat block: Grapple, Pin and Escape its Athletics (or Acrobatics), Feint its Deceive, Vault its Acrobatics, Shove and Shield Bash its STR melee attack (Shove asks whether the target is larger). Then you say whether it won.',
                'Recover is in every NPC\'s Actions: Shake It Off (1 AP, half its Rest Dice: its CON score in d6, each + CON) and Shrug It Off (3 AP, one Wounded limb healed), once each per fight.',
                'Fight Offensively gives attacks against that creature Advantage (an attacker is asked which creature it\'s attacking), and an NPC that already attacked this turn gets +2 from Fight Defensively, not +4.',
                'Tracker cards show live AC: a player\'s Fight Defensively, Block and Mobile come from their sheet within a second, an NPC\'s from its maneuvers.',
                '+ Wound on an NPC\'s card wounds a limb by hand, and Fatigue − / + tracks its fatigue (less AP each turn; past its limit it dies). Overexertion powers add a level for you, NPCs and players alike.',
                'A Critical Hit on an NPC with a helmet asks whether it breaks its helmet for a normal hit; a broken helmet comes off its stat block for the fight.',
                'Players\' actions (Block, Fight Defensively, Disengage…) show up in your dice tray and notifications.',
                'Summoned creatures act immediately after their summoner, and their Tier can\'t be higher than the summoning power\'s Level (Tier 5 at most). Your NPCs\' existing summon powers over the cap still work and show a free Recraft.',
                'Mixed summons: a power with Summon a Creature taken more than once brings each copy\'s own creature at its own Tier (a Tier 4 and three Tier 1s), players\' and NPCs\' alike, all next to the summoner and acting right after it.',
                'Charmed by a power: a charmed NPC that attacks is asked whether its target is someone other than its charmer, and the Charm ends by itself (with a log line) when the charmer or the charmer\'s allies damage it or use a harmful power on it.',
                'NPC Block adds its AC until the creature\'s next turn: +2 with a shield, a Sturdy weapon\'s die (rolled for you), or a Parrying weapon\'s die for its Reaction at 0 AP.',
                'A player\'s Ground Strike (Brute Rank 5) comes in like an area power: everyone in its 2-square burst makes the AGI save (NPCs from your dice tray, players their own), with the damage and Prone on a failure and half on a success. A creature they used as the weapon takes the maximum, applied on your tracker.',
                'Summoned creatures join the order right after their summoner by themselves, mid-fight too, with no prompt.',
                'A token added to a battle map while combat is on asks whether to add it to the initiative.',
                'Power buffs from players land on the creature they picked: an NPC gets a chip on its row (AC, DR / ER, saves, attack rolls, Speed and Fly all count it) that runs down on its turns; a player gets it on their sheet. An NPC\'s own buff power asks you who gets it.',
                'Grapple, Pin and Shove (an NPC\'s Actions): after a win you pick who it grabbed, pinned or knocked Prone, and a player\'s sheet gets the Condition.',
                'An NPC\'s lasting power with Overexertion gives its Fatigue when it ends: its chip counts down, and its x ends it early.',
                'A crit bought before the roll (Ambusher, Fortunate Fighter) counts only when the total hits.'
            ]],
            ['Battle Maps', [
                'Squeezing has teeth: a Large or bigger creature squeezed into a smaller space has Disadvantage on attack rolls and AGI saves, added to its rolls (NPCs in your tracker, players and companions on their sheets).',
                'The Add Token list stays open while you add tokens, counting them, until you close it.',
                'Add Token: search by name, filter by Tier, sort by Name, Tier or HP. It shows this world\'s NPCs; tick All worlds for every saved stat block. Stat blocks place with their size and portrait.',
                'Smaller tokens draw on top of larger ones.',
                'A player\'s summoned creatures are theirs to move on their turns, like a Loyal Companion.',
                'Fixed: a player\'s burst measurement stayed on your map after they turned it off.',
                'Zones of blinding: Darkness and Fog cover the map like Fog of War for your players (lighter for you), intense Light shows as a bright ring. Creatures inside are Blinded and stop being Blinded when they leave.',
                'Powers leave difficult terrain, hazardous ground and walls on the map: hazards and hazardous walls in their damage type\'s color deal the power\'s damage to whoever moves through them (per square, or once for a wall), and solid walls block movement and sight. Teleports don\'t trip hazards.',
                'Teleports, pushes and size changes from powers move and resize the tokens for you, and the size goes back when the power ends.',
                'Your NPC on more than one open battle map: using a power asks which one.',
                'Fixed: tokens from another world\'s stat blocks (Add Token → All worlds) were skipped by All to Init and by the question a new token asks while combat is on. They now join like any other, and double-clicking one opens its stat block. Its Damage Aura works too.',
                'Adding a creature to the tracker takes over its token already on the open map, and the tracker\'s + Token links that token instead of making a second one. A token the tracker makes no longer asks whether it joins the initiative (it already has).',
                'A Phantom\'s Decoy: a player\'s Active Camouflage hides their token from the other players (you see it faded) until their next turn, and with Decoy a see-through light blue copy of them stays in their square. It isn\'t a creature: it never blocks movement, All to Init skips it, and it\'s destroyed by any damage (an area or targeted power that deals damage, or an attack that would hit its owner). They can swap places with it (3 AP, within 15 squares); Remove Token destroys it by hand.',
                'A player\'s string of token moves is saved to your world once, a few seconds after the last (everyone already sees them move live), instead of after every step.',
                'Images on a battle map (+ Image): right-click one for Turn: ⟲ 90° and ⟳ 90° rotate it around its centre (its box turns with it, so it keeps its proportions), and Flip ↔ / Flip ↕ mirror it. Your players see it the same way, and moving and resizing work as before.'
            ]],
            ['NPC Crafter', [
                'Core Attributes cost 1 TP per point up to a score of 10 and 2 TP per point above it. NPCs and companions built before this keep their old price, so nothing you\'ve made changes on its own; Step 1 shows a button to move one over (a companion only if it still fits its budget). A creature with nothing above 10 moves over by itself.',
                'A summoned creature with an attack or power over 3 AP gets a warning: it can never use it with its 3 AP.'
            ]],
            ['Your Screen', [
                'Every picker and pop-up opens on top of what it\'s changing. In the NPC Crafter, Condition Immunities, Damage Immunities, Resistances and Vulnerabilities no longer open behind it, and neither do world tags, the Weapon and Armor Forges, the kick/ban prompt or any other panel. A picker that\'s reused comes back on top too.',
                'Button text stays readable in every theme, hovered or not.',
                'If one of APX\'s files fails to load, it\'s fetched again by itself; if it still can\'t load, a red banner names it and offers Reload, instead of leaving buttons that do nothing.'
            ]],
            ['NPC Crafter & Forges', [
                'Editing an NPC you\'ve already saved, Save NPC is on every step (and Save Creature, editing a summoned creature).',
                'The Armor Forge says what equipping costs: Equip on NPC (X TP), and the Weapon Forge Add to NPC (X TP). Armor\'s other mods (Stealth, Athletics, lighter, heavier, Speed) now count toward its TP: 1 TP per 100 Cu they\'d cost a player, and penalties take TP off. Armor an NPC already wears keeps its old price until you forge it again.',
                'Manufactured crits cost 3 TP (x3) and 6 TP (x4). A 3d8 weapon is 8 TP.',
                'Powers: ranges by the square (1 XP / 5 squares, Line of Sight 15), one die size, Charmed, Can\'t Regain HP and Telekinesis, as for players. A Mythic sentient being is an NPC you run: no 3 AP summon limit, but it can\'t summon.',
                'The Weapon Forge prices an NPC\'s dice steps, critical multipliers and properties in TP, and they stay put when you pick one. Elemental Critical sits under Elemental, and the new properties (Finesse, Quickdraw, Unwieldy, Scatter, Repeating) work for NPCs too.',
                'End a Power ends powers of an equal or lower Level.',
                'Summon ✓ / ✕ on an NPC\'s row in your NPC list shares it with your players for their Summon a Creature powers, in every world it\'s tagged for (every world, untagged), at its Tier. Players can\'t edit it, and turning it off stops new picks without taking it from powers that already summon it.',
                'Condition Immunities include Charmed and Can\'t Regain HP.',
                'Keen, Parrying and Suppressed are in the Weapon Forge for NPCs too, priced in TP: Keen weapons crit on a 19 or 20, and Suppressed attack cards note the attacker stays hidden.',
                'Summon a Weapon for NPCs: build the weapon in the Power Crafter (properties priced in TP), and its stat block lists it under the power with the creature\'s Power Attack Bonus, Step 4 dice + its Power Attribute, and 3 AP. Click it to attack; using the power rolls no damage of its own. Crushing and Stunning on a summoned weapon use the Power Save DC.',
                'Duration prices changed (1 Hour 20 XP, 8 Hours 40, 24 Hours 45), and NPC powers\' TP follows them when you build one or change its duration. NPCs you already made keep their powers\' Level and TP.',
                'Exo-Suits for NPCs: with Allow Exo-Suits on in World Settings, Step 4 offers an Exo-Suit for your NPCs and summoned creatures (players\' Loyal Companions too). It costs TP for what it does: Juggernaut 12, Phantom 10 or Conduit 10, plus each Integrated System. Juggernaut: Assault Plating 3, Dreadnought Plating 6, Powerful 4, Force Multipliers 2, Bulwark 3, Heavy Weapon Mount 1, Hermetic Seal 3. Phantom: Mirage Weave 2, All-Terrain Movement 5, Concealed Weapon Mount 1, Decoy 3, Auto-Injector 1. Conduit: Capacitor 4, Breach 3 per type, Nullifier 4, Amplifier 4, Emitter 2, Flight Module 2.',
                'A suited creature\'s stat block applies the suit: the attribute bonus and its cap, Plating (AC, DR, ER and Wound Threshold), base Speed, one size larger for a Juggernaut, Advantage on Athletics or Stealth, Power Attack and Save DC, ER, Breach resistance, Force Multipliers, and Climb, Swim or Fly. It can\'t wear a helmet (choosing a suit takes one off and refunds its TP).',
                'Energy Vulnerability (Step 4): the creature takes +5 damage from one Energy damage type, for 3 TP back (it said double damage).',
                'An NPC Conduit Exo-Suit with Nullifier is Immune to its Breach types. Disarming and Lunging Attack in NPC Actions cost the attack\'s AP + 2 and + 1.',
                'Crafting Materials: for every 50 Cu of materials, at least 2 Uncommon and 1 Rare.',
                'A Weapon Property can\'t reduce a weapon\'s cost below its base cost (25 Cu melee, 50 Cu ranged), for Library and loot weapons too.',
                'Tearing can go on Energy (Elemental) weapons in the Weapon Forge, for NPCs and Library weapons too.'
            ]],
            ['Tracker', [
                'Tearing raises a hit to at least 2 damage per damage die, after DR/ER (and an area attack\'s misses take it too).',
                'Cleave: a hit that drops a creature gives its attacker one 0 AP attack with that weapon this turn ("Cleave ready" on its card; a player sees it on their sheet).',
                'Loading: an NPC\'s Loading weapon needs Reload (2 AP), a button on its card, after each attack.',
                'Elemental Critical: until the end of the target\'s next turn, a crit sets Burning (Fire), Poisoned (Poison) or Staggered (Electric), slows the target (Cold), or lowers its DR by 1 (Acid; on a player, their sheet).',
                'Charmed and Can\'t Regain HP are conditions; healing a creature that can\'t regain HP (or is Suffocating) does nothing.',
                'Jump is in every creature\'s Actions, costed like a Move.',
                'Every Elemental Critical ends at the end of the target\'s next turn, Acid included (a player gets their DR back on their sheet).',
                'Recharge rolls show their d6 in your dice tray.',
                'Scatter and Repeating weapons (an NPC\'s or a player\'s) have you place a 3-square Cone or a 2x2 square on the battle map, and the roll is compared with each creature\'s AC there (Repeating at Long Range: half damage). Unwieldy asks whether the target is within 1 square.',
                'NPC stat blocks list each weapon\'s properties under it, and a Tearing weapon\'s attack card shows its minimum damage.',
                'Players\' notifications no longer show the damage NPCs deal each other (only that they hit), so DR and ER can\'t be worked out from them. Your log still has the numbers.',
                'Temporary HP shows as "gains Temporary HP", not "Regaining HP".',
                'An NPC\'s Sacrifice power deals it 1d10 per Power Level (nothing reduces it) and gives it Can\'t Regain HP until the start of its next turn. A player\'s Sacrifice is logged as the Sacrifice, not as the last attack against them.',
                'A power with targets picked on the map resolves on its own: NPCs roll their saves in your dice tray, players are asked for theirs, and the damage, healing, Conditions it inflicts and the ones it ends land without a dialog. NPC and Loyal Companion powers list the creatures in range to pick from too.',
                'Every lasting power is tracked as one instance: when it runs out on its owner\'s turns, a rest is long enough, its user unticks it, Concentration is lost, or it\'s dispelled, its buffs, Conditions, map effects, size change, Invisibility and Sensor all go together.',
                'NPC Concentration: at the start of its turn you\'re asked to spend 2 AP or let it end, and damage rolls its CON save. An Invisible NPC rolls its Concentration check on each hostile action.',
                'End a Power on a creature ends the power its user picked (of its Level or lower), or asks you which one.',
                'A Sensor used as a power\'s source joins the order right after its owner (it never takes a turn) with AC 10 and 10 HP. Destroyed: the power ends and the rest of the damage goes to its owner as Psychic.',
                'Split Target from players, NPCs and companions: each target takes the damage from its own dice and makes its own save, and only the creatures ticked for its Utilities get its Conditions (an attack-roll split power hits each target with its own share).',
                'Overexertion on the target: a player\'s power that ends gives each creature it reached a level of Fatigue on the tracker (players on their sheet). An NPC\'s lasting power built that way says so on its Overexertion chip and gives its targets the Fatigue when it ends; an Instant one does it right away. A Loyal Companion\'s own power gives the companion the Fatigue.',
                'AP from powers at the start of each creature\'s turn while the power lasts: +1 AP, 1 less AP, and movement-only AP (+N move by its AP pips), spent first when it moves (dragging its token, or Move and Jump in its Actions). A Loyal Companion\'s goes to its owner\'s sheet.',
                'NPCs to rebuild lists stat blocks whose powers use Split Target with Utilities, Overexertion on a beneficial power, or the old AP Utilities. They work as before until rebuilt.',
                'Invisible NPCs: each hostile action (an attack, a power that harms, Shove, Grapple, Pin, Choke, Shield Bash or Feint from its Actions) asks you to spend 2 of its AP to keep it Invisible, or the power ends (with less than 2 AP it just ends). A beneficial power isn\'t a hostile action. A player whose Invisibility from someone else\'s power ends that way ends the power for its user too.',
                'A Lucky player\'s LUC save answers the save you asked for (the log names it). A Conduit player\'s Breach is applied for you: their Powers ignore Resistance to its type, and they have +5 ER against it when they\'re hit.',
                'Fixed: an NPC\'s save power used without picking targets on the map rolled its damage, but the targets who failed (a player included) took none. Roll targets\' saves now carries the damage: each target takes all of it on a failure and half (or none) on a success, when their roll comes in. A player\'s save power used the same way works the same, and a power with damage and no save or attack roll gets a Deal button for whoever it hit.',
                'Exo-Suits in a fight: a Critical Hit on a powered suit (an NPC\'s, a companion\'s or a player\'s) overloads it and becomes a normal hit, its extra damage given back. A hit over an NPC\'s Wound Threshold overloads its suit too.',
                'An overloaded NPC suit shows on its tracker card, its stat block switches to the unpowered numbers (AC, DR, ER, Speed, attacks), and Reboot (6 AP) powers it back up. A second Critical Hit while it\'s overloaded damages it: mark it Repaired, then reboot. Its stat block also has Overload, Active Camouflage (Invisible until the start of its next turn) and Bulwark buttons.',
                'A Conduit NPC\'s Concentration costs 1 AP a turn with Advantage on its saves, and its overload ends its Concentration powers. A player\'s party card shows when their suit is overloaded or damaged.',
                'Incapacitated creatures (and Stunned, Paralyzed, Unconscious ones) fail STR and AGI saves on their own; their hits are Critical Hits that bypass DR and ER while Resistances and Immunities still count. An NPC\'s attack asks whether its target is one that attacks have Advantage against (Incapacitated, Restrained, Fighting Offensively), and players\' sheets ask the same.',
                'Stunning: a creature that saves against it is immune to that wielder\'s Stunning until the start of the wielder\'s next turn (the log says so instead of asking for another save).',
                'An overloaded NPC Exo-Suit takes the damage of another Critical Hit or another hit over its Wound Threshold, adding up (hover its tracker line for the total); Repaired clears it.',
                'An NPC in armor too heavy for its STR rolls the saves and checks you roll from the log with Disadvantage, as its stat block\'s own buttons do.',
                'Composite Form: a player in their condensed form shows Condensed on their tracker entry and their token shrinks one Size. They can\'t be Grappled, Restrained, Prone or Pinned while condensed: setting one is refused, and a grapple against them fails with a note in the log. Their squeezing costs no penalty, in either form.',
                'Wound Threshold out of combat: before Start Combat, a player can ignore a Wound Threshold save you asked for (the log says so). Damage a player types into their own sheet outside combat asks for its save on their sheet, so your tracker doesn\'t ask twice.'
            ]],
            ['Players\' Gear', [
                'Players can be Overburdened now (Speed 1, Disadvantage on attacks, checks and saves), and wear Backpacks, Bandoliers and Utility Belts to carry more.',
                'Loyal Companions carry gear their owners give them, and can wield the weapons: you\'ll see those on the companion\'s stat block.',
                'A player\'s Exo-Suit overloads from your tracker too: a Critical Hit, or one hit over their Wound Threshold, shuts it down on their sheet.'
            ]],
            ['Worlds & Players', [
                'World Settings: Players can remove perk ranks (on by default). Each removal refunds that rank\'s XP and shows in your dice tray; untick it and perks can only be bought in your world.',
                'Imported characters: one made from a file that was edited after export, came from another account, or predates sealing carries a ⚠ Imported file mark on its Party card and in the Players list. Hover it to see what changed (XP, attributes, perks, powers, Currency…), and Clear it once you\'ve checked the character. Importing never overwrites a character already in your world.',
                'Fixed: a player\'s ended power or buff came back on their sheet (and your tracker) after a reload. Their sheet now saves the whole character instead of merging into the old one, and your own fields on their world entry (the HP, Conditions and wounds you set) are left as they are.',
                'A power you put on a player is applied by their sheet once and then cleared from your world, so it can\'t return after they end it or rest. Old messages that were piling up are cleared the next time the player opens their sheet.',
                'Start Combat, Next Turn and the previous-turn button publish at once, so players\' AP comes in as their turn starts. A steady stream of other changes is saved at least once a second instead of waiting for it to stop, and both of your world\'s copies are written together. Anything still waiting is saved when you close the tab.',
                'Cleanup: the old Load Party window (its button was already gone) and other code nothing used any more were removed.',
                'One place per player: each player\'s character is now recorded per world. When a different character takes a player\'s place (their old one was deleted, or they switched characters), the old character\'s tokens on every battle map, its initiative entries (with its companion and summons), a Relentless drop and roll requests still waiting for it are cleared, and the log says what went. When a player\'s place is gone (their last character there deleted, or they left or were kicked), the same happens. Worlds start recording with each player\'s next save, so nothing already in a world is touched by this update.',
                'Relentless drops are tagged with the character that made them and cleared at the start and end of every fight.',
                'Currency loot: the Loot panel counts the enemies defeated this fight and the highest Tier among them (from their stat blocks; a fight without stat blocks counts as Tier 1, and you can edit either). The party finds LUC (Loot) × enemies × that Tier ÷ 2, and Ask to roll sends both numbers to your players.'
            ]]
        ]
    }, {
        version: 'v2026.10.12.0225',
        released: '2026-10-12T02:25:00',
        releasedText: 'October 12, 2026 · 2:25 AM',
        title: 'Companions, Channeling & Consumables',
        intro: 'Loyal Companions now take their turn with you, as a second token you move and act with. Channeling powers get a Channel button, and crafted consumables can be used straight from your inventory. Big creatures squeeze past walls on the battle map, maps reopen just as you left them, and Area Circles can show a picture. Both the sheet and the GM Tools can be pinned to one side and resized. A few rules are tidied up too: Choke, Innate Weapons and Room reveal.',
        index: [
            ['Combat', [
                'A Loyal Companion shares its owner\'s turn: one block in the initiative order holding both of them, both on turn together, and both get their AP when it starts. On the battle map it\'s a second token you move and act with, with its own path, AP and Move actions.',
                'The tracker, and your battle map on your turn, show how many Move actions have been used this turn.',
                'Channeling powers choose, when they\'re crafted, whether channeling repeats their Damage or their Utility. While one lasts, a Channel button (half the power\'s AP) reapplies it each turn. Channeling powers made before need a free rebuild.',
                'Crafted consumables have a Use button: 3 AP and one charge, rolled like a power.',
                'Choke ignores the target\'s DR, ER and resistances, and counts as an attack for Fight Defensively.',
                'Innate Weapons are weapons, not unarmed strikes.'
            ]],
            ['Battle Maps', [
                'Large and bigger tokens squeeze into a smaller space where walls leave no room, and grow back where they fit.',
                'Creatures move with their other speeds: they start on the faster of Walk and Fly, S while dragging switches (Walk, Fly, Swim, Climb, Burrow), flying and burrowing ignore difficult terrain, and so does a creature that Hovers.',
                'Room reveal only opens a room when your token steps into it. A Vision cone still sees through a door the moment it opens.',
                'Maps reopen where you left them: the same place, size, zoom and view.',
                'An Area Circle can have a picture: in Image mode, clicking it shows just the picture (with its description above it, if it has one).'
            ]],
            ['Your Screen', [
                'The character sheet and the GM Tools can be centred or pinned to the left or right of the screen (⇆), and squashed or stretched with the handle on their inner edge, leaving room for maps and pop-ups. Squashed, their sections stack like on a phone, never too narrow to read.',
                'Pop-up windows come to the front cleanly when you click them, with no flash of what\'s behind.'
            ]]
        ],
        sheet: [
            ['Your Turn', [
                'Your Loyal Companion shares your turn: when it comes up, you both get your AP, and you and your companion can act in any order. Both tokens light up on your turn. Drag either one and it shows its own path and AP cost, paid from its own AP, like controlling two characters.',
                'On your turn, a small note on your battle map shows how many Move actions you (and your companion) have used. It\'s back to 0 when your next turn starts.',
                'Flying: with the Flight trait, your token flies when you drag it on your turn, so difficult terrain doesn\'t slow you (the path shows Walk or Fly). Press S while dragging to switch speeds. Your Loyal Companion moves with the faster of its Walk and Fly speeds and can switch to its Swim, Climb or Burrow speeds the same way; flying or burrowing ignores difficult terrain, and a companion that Hovers is never slowed by it.',
                'Choke (2 AP) ignores the Pinned creature\'s DR, ER and resistances. It counts as an attack, so Fight Defensively gives +2 AC (not +4) on a turn you Choke.'
            ]],
            ['Powers & Consumables', [
                'Channeling: when you craft a Channeling power that has both Damage and Utility, choose which one channeling repeats (Step 6). After you use it, a Channeling bar above your Powers and your Attacks has Channel (half the power\'s AP, rounded down, at least 1) to reapply that to the same target, with no Power Slot and no new attack roll or save, and Stop Channeling. It lasts up to 1 Minute (10 rounds) in a fight, and ends when the fight does.',
                'Channeling powers made before this update show "Rules changed: Recraft (Free)": rebuild one to choose what it repeats. You can still use it until then, but not channel it.',
                'Crafted consumables have a Use (3 AP) button in your inventory and in their details: it spends 3 AP and one charge, and rolls the item\'s attack or save, damage or healing like a power. The attack is your attribute modifier plus training, and the save DC is 10 + that modifier (an item doesn\'t use your Power perks). The last charge uses the item up; the next one in a stack takes its place.'
            ]],
            ['Ancestry', [
                'Innate Weapons (claws, fangs, horns, built-in blades) are weapons, not unarmed strikes: Light melee weapons you\'re always trained with, that need no hands. Boosts to unarmed strikes, like Martial Arts, apply to your Unarmed Strike, not to them, and Choke uses your Unarmed Strike.'
            ]],
            ['Battle Maps', [
                'A Large or bigger token squeezes into the next size down (down to Medium) where walls leave it no room, such as a narrow corridor or doorway. The token shows an amber outline while you drag it there, and you\'re told when you start and stop squeezing (Disadvantage on attacks and AGI saves while squeezing). Where it fits again, it\'s its own size again. Its body can no longer slide half through a wall.',
                'Room reveal opens a fogged room only when your token steps into it, not when a door into it opens. A Vision cone sees through a door as soon as it opens.',
                'Maps remember where you left them: closing and reopening one brings it back at the same place and size, zoomed and panned just as it was (in this browser).',
                'An Area Circle your GM gave a picture opens straight to it, with the description above it when there is one.'
            ]],
            ['Your Sheet', [
                '⇆ (top left, beside Settings) centres the sheet or pins it to the left or right of the screen. While it\'s pinned, drag the handle on its inner edge to make it narrower or wider, and double-click the handle for full width. Made narrow, its sections stack one under another as they do on a phone screen, instead of squeezing their text and buttons; it won\'t go narrower than a phone screen. New map and pop-up windows open in the space it leaves free. Remembered in this browser.'
            ]]
        ],
        gm: [
            ['Initiative', [
                'A Loyal Companion shares its owner\'s turn: one block in the order holding both entries, each with its own HP, AP, Moves and conditions. Both are highlighted on that turn, and both get their AP (and start-of-turn effects) when it starts. Next Turn and Prev Turn pass over it. On the battle map both tokens show as on turn, and you can move the companion\'s token during its owner\'s turn.',
                'The creature on turn shows its Moves: the Move actions it has used this turn, starting from 0. A player\'s and their companion\'s come from their sheet; a creature you move counts from its token\'s path.',
                'Other speeds: a creature you drag on its turn moves with the faster of its Walk and Fly speeds (a doubled Fly 6 over its walking 3, say). Press S while dragging to switch how it moves, through Walk, Fly, Swim, Climb and Burrow (the path label shows which). It moves at that speed, and flying or burrowing ignores difficult terrain. A creature with Hover always ignores difficult terrain.',
                'All to Init (battle map bar) adds players\' Loyal Companions too, joined to their owner\'s turn, and never adds anyone who\'s already in the order.',
                'A creature that dies always stays dead on the battle map, even when its map was closed at the time (closing a map lets go of its tokens\' links to the tracker, and a death used to miss a token that wasn\'t linked). All to Init never brings a dead token back; only Revive does. A creature still in the fight gets its own token back when its map reopens, rather than a second place in the order. Your saved worlds aren\'t changed by this: any creature that came back this way can simply be killed again, and it stays dead.'
            ]],
            ['Pop-ups', [
                'A player\'s pop-out (click their token or name) now has their whole sheet: conditions, weapons (innate ones marked), what they wear, inventory with charges and Currency, perks, Ancestry traits and flaws, Origin, their Loyal Companion, and their notes.',
                'A creature\'s stat block window shows its token image: the picture its token has on the battle map (a named NPC\'s portrait), or its stat block\'s token image.',
                'Area Circles and markers can have an image: Edit → + Add Image (it\'s stored with your world like a battle map image). Turn on Image mode and a player clicking it sees just the picture, with the description above it when you\'ve written one. You see the picture in its pop-up too.'
            ]],
            ['Your Screen', [
                '⇆ beside the title centres the GM Tools or pins them left or right, and the handle on their inner edge squashes or stretches them (double-click: full width); narrow, their sections stack instead of squeezing. New windows open in the space they leave.',
                'With tokens selected on a battle map, clicking the map just lets go of them: the next click places an Area Circle.',
                'Pop-ups (a player\'s pop-out, stat blocks, map pop-ups) come to the front cleanly when clicked, with no flash of what\'s behind them.',
                'Maps reopen where you left them: the same place and size, zoomed and panned as they were (in this browser).'
            ]],
            ['Rules', [
                'Choke ignores the target\'s DR, ER and resistances, and counts as an attack (Fight Defensively drops to +2 AC).',
                'Innate Weapons are weapons, not unarmed strikes: Martial Arts and Choke use the Unarmed Strike.',
                'Channeling: a power chooses at crafting whether channeling repeats its Damage or its Utility. Players get a Channel button (half the power\'s AP) while it lasts, and each Channel shows in the log as "<power> (Channel)". Channeling powers made before need a free rebuild before they can be channeled.',
                'Players\' crafted consumables are used from their sheet (3 AP and a charge), and arrive in your tracker like a power.'
            ]],
            ['Battle Maps', [
                'A player\'s Large or bigger token squeezes into a smaller space where walls leave it no room, and you see it at its squeezed size.',
                'Room reveal opens a room for a player only when their token steps into it. Opening a door updates Vision cones at once.'
            ]]
        ]
    }, {
        version: 'v2026.10.10.1955',
        released: '2026-10-10T19:55:00',
        releasedText: 'October 10, 2026 · 7:55 PM',
        title: 'Playtest Update',
        intro: 'APX has a home of its own now, playapx.com, and this release gathers up everything our playtest tables asked for. The tools now use your APX account, with a short tutorial to get new players and GMs started. GMs get world rules, a Library of everything they make, loot they can stock anywhere and hand out a piece at a time (openly or in secret), NPCs with loot of their own, apart from their stat blocks, NPC Wound Thresholds, caster slots and damaging auras, fall damage, and grids styled the way they like. Players get reworked powers (each with its own Core Attribute, drawn from Full Rest or Short Rest pools), stacking inventories, Luck and Looting, trading, Omen dice to share, Loyal Companions who take their own turns, forges that roll in the dice tray, and a one-screen Origin Builder. Everyone gets maps that stay sharp at any zoom, movement paths priced in AP, Cone and Burst measuring, area powers placed right on the battle map with every save in them rolled for you, and one dice tray that doubles as the combat log and the table chat. Type damage in full into any HP box and DR, ER, resistances and immunities come off on their own. Characters and worlds bring themselves up to date when opened, and nothing is lost.',
        index: [
            ['A New Home', [
                'APX has moved to playapx.com. Old links and bookmarks to cybersugarstudios.com open the same page here, and cybersugarstudios.com is now the CyberSugar Studios homepage, with a link to APX.',
                'Characters and worlds belong to your account, not to the address: sign in at playapx.com and it\'s all waiting. Browsers remember sign-ins for each address separately, so you\'ll sign in here once.',
                'Played APX in this browser before? "Bring my browser data" on the playapx.com front page copies over what the browser stored at the old address: theme and settings, character folders, joined worlds, and worlds saved without an account.',
                'The tools now need a free APX account: sign in on the front page to open the Player and GM Tools. New players and GMs get a short tutorial the first time (Settings → Show Tutorial reopens it), and patch notes, the tutorial and your saved colours follow your account to every device.',
                'Two new looks: Kawaii is now a true light theme on every screen, and Cyber Sigil is its hot-pink dark twin.'
            ]],
            ['For GMs', [
                'World Settings fix Starting XP, Max GP, starting Cu, and Point Buy or Standard Array for everyone in your world, give one player extra GP, Cu or Starting XP, and can allow Exo-Suits. The Party panel lists powers by name and shrinks each card down to its portrait and + Initiative.',
                'The Loot Maker builds loot with the players\' own forges and crafters, or as custom items you can edit later, for an NPC, an Area Circle, a Special Map Marker or the Loot list. Make several at once, and change any row\'s count with − and +.',
                'Give hands over one item from a stack ("Black Cloak ×3" becomes ×2) and keeps your chosen player selected; All hands over the lot.',
                'Equippable items (enchanted rings, cybernetic implants, power armor, whatever your setting has) can change nearly anything on a sheet and grant powers.',
                'The party list keeps itself current: a player who deletes their character, moves it out of your world or leaves the world drops off it at once, and each world lists only its own players.',
                'Type damage in full. The tracker takes off DR or ER by damage type, plus resistances and immunities, shows its working, and counts a hit that deals 0. Whenever nothing says what kind of damage it was, a chooser lists every damage type with the target\'s defences against it, plus a Bypass resistances button.',
                'NPC stat blocks roll their powers with a click, have a SAVE button under each Core Attribute, and suffer conditions just as players do. A stat block tagged with a world appears only in that world.',
                'A Library keeps every item, weapon, armor, consumable and power you make, tagged by world, ready to reuse.',
                'NPCs have a Wound Threshold and take Wounds, casters have Power Slots in the tracker, and auras like Damaging Aura show as a ring on the map and deal their damage each turn.',
                'Fall damage, conditions on players straight from the tracker, grid colour, thickness and opacity, token sizes, and loot you can hand out without the rest of the party seeing.',
                'Map windows have a Revealed / Hidden button, and everything you made before the Library existed is gathered into it too.',
                'Powers and Loot & Items are on the GM Tools toolbar now, beside Race Templates, the new Origin Templates and NPCs & Enemies. Each lists everything you\'ve made, with an Edit button.',
                'Origin Templates: a GM-made origin with a Name, Starting Wealth, Origin Feature, Common Language and four Competencies, each locked or left to the player.',
                'Make a power with + New Power and tag it with a world: its players can learn it from + Add Power on their sheet. A Players ✓ / ✕ switch on every power decides whether players can take it at all, so your NPCs\' powers stay theirs.',
                'Everything you make outside a world (Race Templates, Origin Templates, NPCs, Powers, Loot & Items) has a World filter and checkboxes: tick several and tag (or untag) them with a world at once.',
                'Before you press Start Combat, players only hear that a creature took damage or went down; the full combat log reaches them once the fight starts.',
                'New NPC traits run themselves in the tracker: Undead (falls Prone and Incapacitated at 0 HP, looking dead, rolls its own revival save at the start of its turn, and is destroyed by a Critical Hit or Fire while down) and Unalive Structure (repair-only healing, Stunned by Electric damage). Condition immunities are enforced.',
                'Tokens added with + Token from the tracker start hidden, and companions and summoned creatures act right after their owner.',
                'Grapples, knockouts and summons run themselves in the tracker: whoever\'s next to a Grappled creature is linked as its grappler and Staggered, non-lethal 0 HP leaves a creature knocked out with snoring Z\'s, and NPCs can summon creatures next to themselves.',
                'NPC sizes apply themselves: Tiny or Smaller (+2 AC, Advantage on Stealth, reach 0, no Heavy weapons) through Gargantuan (-2 AC, Advantage on Athletics, Disadvantage on Stealth). Swarms share squares and take half damage from single-target attacks, double from areas. Grant XP has a Start Session type (5 + INT).',
                'The Loot Maker adds Crafting Materials too: any amount of Common, Uncommon or Rare, which land in the player\'s own Crafting Materials when given.',
                'Power saves and Escape Saves run in the tracker: pick a power\'s targets, NPC saves roll themselves, the Conditions go on whoever fails, and lasting effects ask for their Escape Save each turn. An NPCs to rebuild list walks you through stat blocks with powers built before these rules.',
                'Mythic Awakening runs itself: at its first 0 HP the creature Awakens (full HP, conditions cleared, full AP, its turn now), its Awakened powers unlock, and its XP reward doubles. Recharge powers roll for themselves at the start of the creature\'s turn, have a Recharge button that spends half their AP, and using one marks it used.',
                'Reorder an NPC\'s or Loyal Companion\'s powers with ▲ ▼, right-click a chat message to delete it, and the Party panel shows two players side by side, each with their powers in full (click a power\'s name for its own window).',
                'NPC stat blocks have a Token Image: the default token for every creature built from them, which a named NPC\'s own picture replaces. Summoning a saved NPC brings its image along.',
                'Tactician players are asked for their swap when you press Start Combat, while you see "Waiting on Tactician choice" (or choose for them); a Rank 5 Tactician can hand their turn to an ally, and the tracker returns to normal after.',
                'Unlimited Uses on an NPC power costs 5 more TP per Power Level, at any Power Level and on an NPC of any Tier.',
                'A Summon a Creature power\'s creature, built in the GM Tools, has a Save Creature button on its last step. The GM-only Legendary step stays out of its way.'
            ]],
            ['For Players', [
                'Identical items stack: three Leather Armors from three bandits make one "Leather Armor ×3" row. Equipping takes one from the stack, taking it off puts it back, and older inventories are joined up the first time you open the character.',
                'A new character starts in the world you choose, or in none, and a character with no world sees only Join World, never another world\'s maps, notes or fog.',
                'Leaving a world takes one step: delete the character, move it out of the world folder, or press × on the world folder. You come off the GM\'s player list, and your character stays yours.',
                'Powers roll like weapons, powers from equipped items join your list without using a Power Slot, and a power can be built as a Reaction with a trigger of its own.',
                'Power Crafter Step 3 (Targeting) crafts areas to the exact size: an AoE (x3) is a Line (0.5 XP per square), Cone (3 XP per square of length) or Burst (10 XP per square of radius), sized with − and + while a preview shows the squares it hits and the XP. Powers with the old fixed-size areas need rebuilding.',
                'Power Crafter Step 7 is reworked: set the AP cost with − and + (each AP below 4 costs 10 XP, each AP over 4 refunds 5 XP, up to twice the AP you gain at the start of your turn), or make it a Reaction (15 XP, with a set trigger) or pick a Lengthy Cast Time from 1 Minute (-15 XP) to 24 Hours (-60 XP). Steps 1 and 3 are now called Delivery and Targeting, and every power costs at least 5 XP. Step 4 can let you choose the damage type each time you use the power (+10 XP; both types with a second one).',
                'Powers show the real number from their Core Attribute instead of "+Attr", and the Consumable Crafter follows the Power Crafter\'s save rules, with Artisan raising its XP limit by 5 per rank. No power can cost more than 200 XP (free ones included): any over it are rebuilt for free. NPC and companion powers stop at the top of Level 5 too, shown in TP.',
                'Luck and Looting, trading, Omen dice you can pass on, and Loyal Companions with their own AP, turns and an HP box that takes damage just like yours.',
                'Luck Points have − and + buttons, clicking your Rest Dice spends one to heal, and four-armed characters get extra arms, hands and a shield in every Off Hand. Out of Luck Points, ask your party: the first ally to spend one of theirs rerolls your d20.',
                'Powers are reworked: each has its own Core Attribute, chosen when you craft it, and Full Rest Powers (formerly INT) and Short Rest Powers (formerly CHA) are two pools you can mix.',
                'You have one character in each world, your GM\'s Race Templates update your Race Builder live, and your Currency shows wherever you spend it.',
                'Your GM\'s Origin Templates are at the top of the Origin Builder, and + Add Power lists the powers your GM made for your world (learning one opens it in the Power Crafter).',
                'The Weapon and Armor Forges roll their Craft check in the dice tray, so Luck Points and Omens work on it, and spell out what buying or crafting costs.',
                'Edit Token re-crops the circle your portrait and token show, without uploading the picture again.',
                'Custom items can set a Core Attribute to a total, "unless higher" if you like: an Exo Suit that makes your STR 15 unless it\'s already more.',
                'Click the Action Points title for every Combat Maneuver and Standard Action, side by side: one click spends the AP and applies the effect (Fight Defensively\'s AC, Block\'s Sturdy-weapon roll, Power Attack\'s damage and more), shown under Armor & Defenses with a ✕ to end it. Pin the ones you use most to Weapons & Attacks.',
                'Summon a Creature powers are built in the NPC Crafter at the Tier you choose (+15 XP per Tier above 1), with all the TP that Tier allows (Tier 1: 29 TP), with a token image if you like, and their creatures appear next to you on your GM\'s battle map.',
                'Tactician runs itself: at Rank 1, pressing Start Combat asks you to swap an ally\'s place in the initiative order with another creature\'s (the ally is no longer Surprised); at Rank 5, your turn can go to an ally once per combat.',
                'Grappling is reworked: Grapple (3 AP) and Pin (2 AP) are contested checks, the grappler is Staggered while holding on, Choke (2 AP) deals unarmed damage to a Pinned creature with no attack roll, and Escape (4 AP) ends it all. The Actions list runs each step and tells your GM\'s tracker.',
                'Non-lethal damage: type "-6 nl" or tick Non-lethal, and 0 HP knocks the creature out (Unconscious, snoring on the battle map) instead of Bleeding Out or dying.',
                'Power saving throws name their Core Attribute, and a power with a lasting effect gives its target an Escape Save at the end of each of its turns, never one the effect makes it automatically fail. Powers built before this show a Powers to rebuild list (free) when your sheet opens.'
            ]],
            ['At the Table', [
                'Your AP arrives on its own at the start of your turn, including the first turn after you open your sheet in the middle of a fight or your GM brings back a saved one. Reloading during your own turn never adds it twice.',
                'Combat is saved as it happens: end a session mid-fight and the initiative order, whose turn it is, the round, every creature\'s HP, Temp HP, conditions and wounds, the saves still waiting and the combat log are all there when the GM next loads the world. Token positions stay on the maps, and players\' HP, AP and conditions on their sheets.',
                'Temporary Hit Points: damage they soak up isn\'t reduced by DR, ER, Resistance, Vulnerability or Immunity (only what gets past them into Hit Points is), and a Wound Threshold save is only called for when the damage left over after Temp HP is greater than the Wound Threshold. Temp HP doesn\'t stack: adding more (+5 in the Temp HP box) while some is left asks which total to keep.',
                'One tray holds every roll, the combat log and your messages, and every die has a shape of its own.',
                'The log asks for each save in turn (Wound Threshold, then the hit\'s own saves, then Bleed Out) with a button that rolls it. Players never see the numbers on hits against enemies, so DR and ER stay secret.',
                'Weapon properties apply themselves on a hit, and every weapon has a damage type (unarmed strikes are Bludgeoning).',
                'Damage typed into any HP or Temp HP box, a character\'s, an NPC\'s or a companion\'s, is reduced by its type. Whenever nothing says what it was, a chooser lists every damage type, and Bypass resistances lets it through in full. "-5-3" counts as 8.',
                'Everyone\'s AP is tracked, refills on their turn and carries over.',
                'The dice tray has a chat: message everyone, just the GM, or the players you pick.',
                'Your checks and saves reach your GM in or out of combat, your token\'s path shows its AP cost as you drag it, and Measure has Line, Cone and Burst modes.',
                'Measurements stay where you put them: drag the start point to move one (started on your creature, the creature moves with its path and AP) and scroll while dragging it to turn a Line or Cone. Scrolling while you\'re still drawing one doesn\'t turn it. A Line keeps its length as it turns and shows the exact squares it covers, and a Cone starts at the edge of its creature\'s space, so a creature is never caught in its own cone, however big it is. Players\' measurements show for everyone; the GM\'s show when the GM presses V.',
                'Area powers land on the battle map: using a power with a Line, Cone or Burst while a battle map is open has you place its area first, at the size the power was crafted with. A Self or Touch area starts from the creature using it (scroll to turn it 15° a notch, drag its start to move it); a ranged one is placed anywhere within the power\'s range. A Line or Cone points the way it was last used, and right-click (or Esc) cancels. Everyone in it then makes a new saving throw every time it\'s used: NPCs roll from the GM\'s dice tray, players get a button to roll their own, and each creature takes the damage (and any Conditions) by its own roll. With the Safe Zone perk, Shift+click creatures to leave them out. Walls and closed doors block areas: an area has to start somewhere its user can see, a Line stops at the first wall, a Cone doesn\'t reach behind one, and a Burst spreads around corners only as far as its radius reaches along the way.'
            ]],
            ['Maps', [
                'Every player has their own Fog of War on a battle map: the GM\'s fog, minus what they\'ve revealed. The GM can see each player\'s fog and reveal just for one player, or (the default) for everyone.',
                'Portals: the GM links two squares, and a token that steps into one comes out at the other, squeezing to fit if it must and opening the fog where it lands. A portal can ask the GM first.',
                'Players\' tokens can reveal fog themselves when the GM turns it on: Room reveal (step into a fogged room to reveal it) or a Vision cone that reveals what the token sees as it moves. C shows the cone, R turns it while you hold your token, and opening a door updates everyone\'s fog at once.',
                'Battle maps have new tools. Terrain (GM): squares of difficult terrain, drawn with diagonal lines under the fog, cost 2 squares to move into. Walls (GM): lines drawn anywhere, at any angle, that only the GM sees (while editing them) and players\' tokens can\'t cross, and doors the GM opens and closes by clicking a small, faint door icon on the door itself (amber bar when closed, green and swung open when open), which only the GM sees, for secret doors too. A token dragged around a wall\'s corner bends around it instead of clipping it. Draw: everyone can draw freehand on the map in any colour and size, smooth at any zoom, with a Snap option (or Alt) for straight lines between squares. Ping (P): a pulse, a chime and your character\'s name (or "GM") wherever your mouse is; holding P sends just one, and you get 3 in a row with one back every 3 seconds. A ping off screen shows on the edge of your view with an arrow pointing to it. GMs can cover a whole walled room in fog with one click, and walls block area powers (a Burst still spreads around corners).',
                'Token sizes follow the map\'s squares on any map: Tiny, Small and Medium creatures are each their own size, however small the squares, and Shrink and Grow always show the change.',
                'A dead, downed or Prone creature\'s square can be moved through or stood in, as difficult terrain; when it gets up, whoever is standing over it moves to the nearest open square.',
                'Special Map Markers are larger and bright yellow with a dark outline (magenta for the GM while hidden), stay readable when zoomed out, and can hold loot.',
                'Area Circles stay about the same size on screen at any zoom, every marker shows its name the instant your mouse is over it, and a linked NPC\'s name opens that NPC\'s full window.',
                'Linked maps open in one spot on screen, each a little offset from the last, never off the edge.',
                'Maps keep their full resolution: a preview appears straight away and sharp detail loads wherever you zoom.'
            ]],
            ['Rules', [
                'Point Buy: every attribute starts at 4, with 7 points to spend and each attribute between 2 and 7.',
                'NPC, companion and summoned-creature powers stop at the top of Level 5, like players\' (200 XP): the Power Crafter gives the limit in TP for the power\'s usage and says how far past it a build is, and older powers built past it show in NPCs to rebuild.',
                'NPCs and Loyal Companions can train saving throws for 2 TP each. NPC gear costs Threat Points, and a defeated NPC is worth 1 / 5 / 10 / 15 / 25 / 35 XP at Tiers 0–5, then 10 more for each Tier above.',
                'High Roller, Fortunate Fighter, Regenerative and Mobile are updated, and Power Crafting caps each die step at 8 dice and adds Mythic Utilities.',
                'NPCs: +1 AP costs 6 TP, at most +1 per Tier (Tier 0 counts as 1).',
                'A Medium weapon used two-handed steps its die size up (2d8 becomes 2d10), Brute\'s carry capacity stacks with your race\'s size, and attributes bought with XP stay separate from your base attributes.',
                'Escape Saves: a power that leaves a lasting negative effect on an unwilling creature (anything longer than Instant / End of Next Turn) names an Escape Save the creature makes at the end of each of its turns. It can\'t be a save the power\'s own Conditions make it automatically fail (not STR or AGI against Paralyzed, Stunned or Unconscious; not PER against Blinded). The save to avoid the power can still be any attribute.',
                'Damage Interrupt: whenever the target of a negative Utility takes damage, it makes its Escape Save at once, ending the effect on a success; when the target is gaining a beneficial Utility, the interrupt comes when you (the power\'s user) take damage instead, ending the effect at once (no save). Action Interrupt: the power ends when the target attacks or uses a harmful power or ability, and a target that can spend AP can spend 3 AP to repeat its Escape Save; it can\'t be taken with Stunned, Paralyzed or Unconscious. Guaranteed Hit still allows Escape Saves.',
                'Teleportation does not provoke Attacks of Opportunity.',
                'Step 4: for 10 more XP, a power\'s damage type is chosen each time it\'s used (with a second damage type, both are).',
                'Step 7: each AP below 4 costs 10 XP (1 AP is 30 XP), each AP over 4 refunds 5 XP (up to twice the AP the caster gains at the start of its turn: banking AP for a big power is fine, but no further), or choose Reaction (15 XP, with a specific trigger that can\'t change without making a new power) or a Lengthy Cast Time: 1 Minute (-15 XP), 10 Minutes (-20), 1 Hour (-30), 8 Hours (-40), 12 Hours (-50) or 24 Hours (-60). A distraction while casting calls for a CON save (DC 10 or more) as if Concentrating, or the power must start over.',
                'Power Crafter Step 1 is now called Delivery and Step 3 Targeting. Every power costs at least 5 XP.',
                'Step 3 (Targeting): Single Target (x1), Split Target (x2), or AoE (x3) in a shape crafted to an exact size: Line, 1 square wide (0.5 XP per square: 12 squares is 6 XP, 399 is 199), Cone from the edge of your space (3 XP per square of length: 15 squares is 45 XP), or Burst from a central square (10 XP per square of radius: 10 squares is 100 XP). The fixed Small to Massive AoEs are gone.',
                'Tactician: Rank 1\'s swap happens as combat starts, and Rank 5 skips your turn to give an ally a full turn right away; initiative then carries on from the creature after you.',
                'Artisan raises the most XP you can spend crafting a Consumable by 5 for each rank (30 XP, up to 55 at Rank 5), Racial Bonus Perk ranks included.',
                'Consumables cost 5 Currency for every 1 XP of their effects (was 25), with each extra charge at half that, and weigh 1/4 lb per XP, rounded down (was 1 lb per XP).',
                'Unlimited Uses (NPC powers): for 5 additional TP per Power Level, the creature can use the power an unlimited number of times, at any Power Level and on an NPC of any Tier.'
            ]],
            ['Also', [
                'Switching from one character to another and back keeps every change you made to each.',
                'Every new popup opens on top of whatever is already open (map windows, stat blocks, the dice tray, other popups), so nothing opens hidden behind a window: the Loot Maker in front of the NPC Crafter, and a forge or crafter in front of the Loot Maker that opened it.',
                'Deleting an account removes all of its data. Pages load faster, closed windows no longer leave blurred patches on phones, and an open page moves itself onto a new release.',
                'The Character Sheet and GM Tools notes have all the details.'
            ]]
        ],
        sheet: [
            ['A New Home: playapx.com', [
                'APX\'s home is now playapx.com. Links and bookmarks to the old address (cybersugarstudios.com) open the same page here, and an APX page still open at the old address moves itself here the next time it checks for an update.',
                'Your account comes along: characters, folders you made while signed in, worlds and their maps. Browsers keep sign-ins separately for each address, so sign in once at the new one.',
                'Saved settings are kept per address as well. "Bring my browser data" on the playapx.com front page opens a small window on the old address and fetches what this browser stored there: theme and settings, character folders, joined worlds, and worlds saved without an account. Anything you\'ve already set here is kept, and lists are merged.',
                'Point your bookmarks and home-screen shortcuts at playapx.com.'
            ]],
            ['Your Account and the Tutorial', [
                'The Character Sheet needs a free APX account. Signed out, it sends you to sign in.',
                'A short tutorial covers the basics the first time you open the sheet: character creation is Race Builder, then Origin, then Spend XP. It also covers rolling, shortcuts and worlds. Settings → Show Tutorial reopens it, and Settings → Patch Notes shows these notes.',
                'Patch notes, the tutorial and your saved colours remember you on your account, not in the browser, and only pop up while you\'re signed in.',
                'Kawaii is a true light theme everywhere: windows that used to stay dark now turn pastel, and no text is left white on pale. Cyber Sigil is Kawaii\'s dark twin: midnight magenta with hot neon pink, lavender and mint (Settings → Theme).'
            ]],
            ['Inventory Stacks', [
                'Identical items share one row with a count: armor, shields, helmets, weapons, equippable items, consumables and everyday gear. Loot from your GM, gifts from other players and gear you take off all join a matching stack.',
                'Equipping takes one item from the stack and leaves the rest in your pack; taking it off puts it back. This works the same for armor, shields, helmets and weapons.',
                'The equippable item you\'re wearing gets a row of its own marked Equipped, so it\'s clear which bonuses and powers are in use. Take it off and it rejoins its stack.',
                'Unused consumables stack. The first in the stack shows its charges, and when it runs dry the next full one takes over. A part-used consumable keeps its own row, and when you give away part of a stack, the part-used one stays with you.',
                'Inventories from before this update have their matching rows joined the next time you open the character, with nothing lost.'
            ]],
            ['Characters and Worlds', [
                'When one of your worlds has a free slot, New Character asks where the character plays: in that world, with its rules, races and settings from the first moment, or in no world. The character is saved straight away.',
                'A character sees only its own world. With no world, the World tab shows just the Join World box, and switching characters clears the previous world\'s maps, notes and fog before the next one loads.',
                'Leaving a world: press × on its world folder and confirm. You\'re taken off your GM\'s player list, the world\'s maps, notes and fog leave your sheet, and the character that played there stays in your roster, outside any world. Rejoin whenever you like with the world\'s invite code.',
                'Deleting your character in a world, or moving it out of the world folder, also takes you off the GM\'s player list. Moving a character into a world folder puts you back on it.',
                'Switch to another character and back, and each keeps every change you made to it. Adding a character that isn\'t open to a folder now saves that character, not the one on screen.',
                'Fog of War always matches the world you\'re looking at and always loads, even after clearing browser data, on a new device or for a new character. The map stays covered until its fog is ready.',
                'Deleting the open character takes you back to the character screen, and Undo history stays with the character it belongs to.',
                'Your GM chooses Starting XP, Max GP, starting Cu, and Point Buy or Standard Array. A new character receives the Starting XP and Cu once, and only XP granted after it joined.',
                'XP from your GM includes your bonuses (INT modifier, Educated, Expertise), the XP fields lock while you\'re in a world, and the XP Log beside Spend XP lists everything gained and spent.',
                'Standard Array uses 7, 6, 5, 5, 5, 4 and 3, once each. Point Buy starts every attribute at 4 with 7 points to spend, each between 2 and 7.',
                'Race Templates from your GM update the Race Builder as soon as the GM saves them.',
                'Discharging Internals sets itself up: a compact crafter shows your area (a 3-square Cone or a 6-square Line) and asks for the Energy type and the attribute for its DC, then adds the power to your Powers: 3 AP, 3d6 of that Energy, AGI save for half, DC 10 + that modifier, once per Short Rest without a Power Slot. It places on the battle map like any area power, and Change on its card reopens the crafter. Characters made before this are asked when their sheet opens.',
                'Integrated Equipment has you pick standard gear from the Adventuring Gear list, once for each time you took the trait; it goes in your inventory as "<item> (Integrated)", weightless, built into you. Characters made before this are asked when their sheet opens.',
                'An Ancestry Traits note (beside Languages) lists the traits and flaws your race gives you that the sheet doesn\'t already show elsewhere (Skill Aptitude, Bonus Perk, Innate Armor, Innate Weapon, Integrated Equipment, Discharging Internals and the like are on the sheet already), and keeps itself up to date unless you edit it.',
                'Notes show as you wrote them: line breaks and blank lines are kept, lines starting with "- ", "* " or "•" become bullets (indent for a sub-bullet), and "1. " starts a numbered list. Searching notes by session number works.',
                'Save & Apply in the Race Builder sends you to Step 4 when training is still missing, and asks first when Genetic Points are left unspent.',
                'Attributes bought with XP (and injuries) are kept apart from your base attributes, so rebuilding your race never loses them. Existing characters are converted the first time you open them.',
                'One character per world: joining, or moving a character into a world that already has one, asks whether to archive or delete the other.',
                'If your GM deletes a world, your characters in it are archived, not lost. Rejoining a world after being kicked brings its folder back.',
                'Click your portrait and press Edit Token to change which part of the picture fills your circle and battle-map token, without uploading it again.',
                'A character with no world sees only the Join World screen: no Party, maps or notes from another character\'s world.'
            ]],
            ['Origin Builder', [
                'It all fits on one screen: Origin Name, Starting Wealth and Origin Feature on the left, the common language and four competencies on the right.',
                'Each competency card has Language, Skill and Weapon Type buttons. Pick one, pick another to switch, or tap the chosen one again to clear it.',
                'Starting Wealth goes into your Currency when you save and can only be chosen once, and Save Origin writes your languages into a Languages note.',
                'Origin Templates from your GM sit at the top. Pick one to fill in what your GM set: the fields they locked (🔒) are fixed, and the rest are yours to choose or change. A locked Skill or Weapon Type competency trains you in it, and Build my own goes back to a blank origin (taking that training off again).'
            ]],
            ['Powers', [
                '+ Add Power lists the powers your GM made for your world, with their Level, AP, attack, range, damage and description. Learn opens one in the Power Crafter on your GM\'s design: you pay its XP and choose its Core Attribute and power type, as with any power you craft. (Typing a power in by hand is gone: build your own in the Power Crafter.)',
                'Saving throws name a Core Attribute: Save Negates and Save Halves powers choose which one targets roll (Power Crafter Step 1), and the card and your GM\'s log say "Targets make an AGI saving throw against DC 13".',
                '"Inflict or end" utilities choose which Condition, and whether the power inflicts or ends it (Step 5).',
                'Escape Saves (Step 6): a power that leaves a lasting effect on its target (a Condition for 1 Minute or more, a command, a polymorph, a banishment) names the save the target makes at the end of each of its turns to break free. Saves the effect makes it automatically fail are greyed out: an AGI save can dodge a paralysis, but it can\'t end one. The Escape Save shows on the power, its card and your GM\'s tracker.',
                'Damage Interrupt can\'t be taken on a power with the Immune to Damage Master Utility (it\'s beneficial, so its interrupt would come when you take damage, and while it lasts you never do): the Power and Consumable Crafters grey it out, adding that Utility takes it off, and powers that already have both are listed to rebuild for free.',
                'Action Interrupt can\'t be taken on a power that inflicts Stunned, Paralyzed or Unconscious, and the Teleport utilities say they don\'t provoke Attacks of Opportunity.',
                'Powers built before these rules show a Powers to rebuild list when your sheet opens. Rebuild opens each one in the Power Crafter for free; the list updates as you go and goes away once they\'re all done.',
                'Powers cap at 200 XP (the top of Level 5), free powers included. A power already over it shows in Powers to rebuild and can\'t be used until it\'s rebuilt to 200 XP or less: free, and any XP paid over the new cost comes back.',
                'Exo-Suits (Rulebook Chapter 11), when your GM allows them: the Exo-Suit slot beside your Shield and Helmet opens the Exo-Suit Forge, which builds a Juggernaut (STR 15, Advantage on Athletics, Speed 3, one Size larger, and its Plating\'s AC, DR, ER and WT in place of yours: Standard, Assault or Dreadnought) or a Phantom (AGI 15, Advantage on Stealth, Speed +1, Active Camouflage with its uses per Short Rest) for 5,000 Currency, with up to 3 Integrated Systems. Systems you\'ve bought can be swapped back in free. Enter Suit powers it up (the AC, DR, ER, WT and Speed it sets are outlined, and the AC line names its Plating); click EXO-SUIT in its slot for a pop-up with everything it does, its systems and Active Camouflage, and Overload Exo-Suit sits in Vitals under Rest and Recover (Reboot Exo-Suit once it has overloaded); one hit past your Temp HP over your Wound Threshold overloads it (Overload Exo-Suit covers a Critical Hit), and Reboot Exo-Suit (6 AP) brings it back. A shut-down Juggernaut leaves you at Speed 1 if your STR is 14 or less. Your GM sees the suit on your stat block, and your token grows a size on battle maps. Scrapping a suit removes it for good (it stays gone after a reload), and if your GM turns Exo-Suits off your suit does nothing in that world and can only be scrapped.',
                'Click a power\'s name or its "Lvl X | Y AP" tag to use it. It spends its AP and a use from its pool, and asks first if you\'re short; "Use anyway" spends what you have.',
                'Attack powers roll the d20 and their damage together, doubling the damage dice on a crit. Save powers roll their effect, show your DC and let your GM know. Powers without a roll show their description.',
                'In the Power Crafter, Attack Roll / Save Negates powers choose one or the other. An Attack Roll power is a Power Attack or a Martial Improvement riding on one of your weapons, and you can switch weapons on the power\'s card.',
                'Reaction (Power Crafter Step 7, 15 XP): the power is used as your Reaction instead of AP, with a trigger you write when you craft it ("When an ally within 3 squares is hit"). The trigger shows on the power.',
                'Step 7 sets the AP cost with − and +: 3 AP 10 XP, 2 AP 20 XP, 1 AP 30 XP; 5 AP refunds 5 XP, 6 AP 10 XP, and so on up to twice the AP you gain at the start of your turn (12 AP with 6 AP a turn), so a big power is worth saving AP for. A power over that limit can\'t be saved until it\'s lowered. Lengthy Cast Time is a dropdown of six lengths, from 1 Minute (-15 XP) to 24 Hours (-60 XP), and shows its casting time on the power.',
                'Power Crafter Step 1 is now called Delivery and Step 3 Targeting, in the Power and Consumable Crafters alike. Every power costs at least 5 XP.',
                'Step 3 (Targeting): choose AoE, then Line, Cone or Burst, and size it one square at a time with − and + (or type it). The preview draws the area on a grid the way your GM\'s Measure tool does, with the number of squares it hits, the shape\'s XP and the power\'s total.',
                'Area powers built with Small, Medium, Large or Massive AoE are in the Powers to rebuild list: Rebuild opens them as a Burst of the same radius, ready for you to choose the shape and size.',
                'Choose the damage type when you use it (Step 4, +10 XP): using the power asks which type (both types, for a power with a second one), and that\'s the type it deals. Your companion\'s powers ask whoever uses them.',
                'Powers built with 1 AP, the old 1 AP / Reaction option or a Lengthy Cast Time show in the Powers to rebuild list. Rebuilding is optional: it refunds any XP the power now costs less (a Reaction gets 20 back), and anything else keeps its cost.',
                'Damage that adds your Power Attribute shows the number ("2d6 Fire +3") instead of "+Attr", and rolls it too.',
                'Powers from equippable items: equip an item that grants powers and they join your Powers, labelled with the item and how often they can be used ("Once per Full Rest", "3 charges per Full Rest"…). They cost AP but no Power Slot, and they leave your list when you unequip the item.',
                'Every power has its own Core Attribute, picked in the Power Crafter, and its card shows its attack bonus and DC.',
                'Full Rest Powers (formerly INT Powers) give Power Slots that come back after a Full Rest, and a power can use a slot of its Level or higher. Short Rest Powers (formerly CHA Powers) give uses that come back after a Short Rest. Each power belongs to one pool, and when that pool is empty you\'re offered the other.',
                'Existing powers keep the attribute and pool they used before.',
                'Summon a Creature has a Tier (+15 XP per Tier above 1, per creature). Saving the power opens the NPC Crafter to build the creature with everything that Tier allows (Tier 1: 29 TP, Tier 2: 49 TP), and using it places the creatures next to your token on the battle map your GM has open.',
                'A power that summons a creature has an Edit Summoned Creature button, so the creature can be changed without reopening the Power Crafter.',
                'Powers for your Loyal Companion and for a summoned creature are priced in Threat Points from their own budget, never your XP. Building a summoned creature\'s powers from inside the Power Crafter picks your own power back up afterward.',
                'Summoned creatures can\'t summon creatures of their own (the utility is locked when crafting their powers), and have a hard 3 AP each turn with nothing banked, so their NPC Crafter has no AP to buy (TP spent on AP before comes back). The one exception is Bloodied Frenzy: at or below half HP it gains 2 more, up to 5.',
                'Your Loyal Companion can have a Summon a Creature power, up to its own Tier. Saving it opens the NPC Crafter for the creature and then returns to your companion; using it puts the creatures next to your companion on the battle map.',
                'Area powers on the battle map: with your GM\'s battle map open, using a power with a Line, Cone or Burst has you place its area before anything is spent, at exactly the size you crafted. A Self or Touch area starts from your token: scroll to turn it (15° a notch, Alt+scroll for finer), click a square to point it there, and drag its start to the square next to you. A Line or Cone starts pointing the way you last used that power. A Short, Long or Extreme Range area follows your mouse; click to place it within range (it turns red when it\'s out of range), then drag, turn or re-aim it. Enter (or Use power) uses it, Esc or right-click cancels, and Use without the map rolls it the old way. Everyone in the area makes a new saving throw each time you use it: if you\'re caught in one, a Roll save button appears in your dice tray, and you take the damage (half or none on a success) by your own roll. Your Loyal Companion\'s area powers work the same way. Walls and closed doors block areas: an area has to start somewhere its user can see, a Line stops at the first wall, a Cone doesn\'t reach behind one, and a Burst spreads around corners only as far as its radius reaches along the way.',
                'Safe Zone: Shift+click any creature in your area while placing it to keep it safe (it gets a green outline), and the GM\'s tracker leaves it out.',
                '"Add a second damage type, splitting the dice" lets you choose which dice deal which type: each die size has its own ◀ ▶ to move its dice between the two, so 2d4 + 2d6 can be 2d6 Piercing + 2d4 Poison as easily as 2d4 Piercing + 2d6 Poison (each type needs at least one die). The power shows as "2d6 Fire + 1d8 Cold", and using it rolls each type separately with the total underneath. A martial power rolls its weapon\'s damage and its own damage as separate types too.'
            ]],
            ['Equippable and Custom Items', [
                'Equippable items can carry any number of bonuses, or penalties if cursed: Core Attributes, skills, AC, DR, ER, one energy resistance, Max HP, Max AP, Speed, Initiative, Wound Threshold, Max Rest Dice, Max Luck Points, Carry Capacity, attack and damage rolls, power attack and DC, saves, checks and extra Power Slots.',
                'Make your own with Add Item (tick Equippable), and edit them later from their details. Items from your GM keep the bonuses and powers they came with: the details list both, and the inventory row shows "Powers: …".',
                'Bonuses and powers work only while the item is equipped, and an item handed to you always arrives unequipped.',
                'Add Item\'s custom item maker matches your GM\'s: any number of bonus rows (each shows what it boosts beside a small amount box), and + Craft Power for item powers. A Core Attribute row can Add to the score or Set it to a total, with an "unless higher" box (an Exo Suit: STR 15 unless yours is higher).',
                'Consumables can split their dice between two damage types the same way, die size by die size, in the Consumable Crafter.',
                'Consumables cost 5 Currency per XP (each extra charge half that) and weigh 1/4 lb per XP, rounded down, so a 2d4 healing potion is 10 Cu and a 30 XP grenade 150 Cu at 7 lb. The Consumable Crafter\'s limit is 30 XP, +5 per Artisan rank.',
                'Consumables to remake: when your sheet opens, any consumable you made under the old prices is listed. Remake it in the Consumable Crafter (the difference in price is refunded, or paid), Keep it at its new price and weight, or take a Refund of what you paid over the new price. Refund all does them all at once.'
            ]],
            ['Weapons and Shields', [
                'Weapon properties take effect when you hit: Crushing (STR save or Prone, or an extra die against a Prone target), Stunning (CON save or Stunned), Concealed (an extra die against a Surprised target), and Flurry\'s AP discount on your next attack with that weapon this turn.',
                'Every weapon has a damage type, shown on the weapon and on its rolls. Forged weapons use theirs, unarmed strikes are Bludgeoning, and custom or innate weapons choose one. The type decides whether DR or ER applies.',
                'Every weapon shows the hand that holds it: Main Hand, Off Hand, and with four arms (Polymelia) Off Hands 2 and 3. Two-handed weapons take a pair of hands, and choosing a hand that\'s already in use swaps the weapons.',
                'With four arms, the Off, Off 2 and Off 3 shield buttons sit side by side, each with its own Unequip underneath, and every shield you hold adds its +AC/DR/ER.',
                'The Weapon Forge can make thrown weapons Returning for 300 more Currency.',
                'A Medium weapon used two-handed steps its die size up: 2d8 becomes 2d10.',
                'Ammunition effects (Light, Medium, Heavy) show as badges on ranged rolls.',
                'Ranged attacks in combat fire a round of their Ammo Type (Light, Medium or Heavy, by the weapon\'s weight): the round comes off your inventory once the attack goes ahead, and with none left the weapon can\'t be used until you buy or find more. The attack card shows the rounds left.',
                'Ammo Types, updated: Light Ammo: once per turn, a hit lets you move up to your Speed for 0 AP before the end of your turn. Medium Ammo: a hit lowers the target\'s Speed by 1 until the end of its next turn, and a Critical Hit also Wounds it (you choose the limb). Heavy Ammo: a hit can push the target up to 2 squares away, a Critical Hit also Staggers it, and it deals double damage to objects, structures and vehicles. Your GM\'s tracker applies them, asking which limb a Medium crit Wounds.'
            ]],
            ['Weapon and Armor Forges', [
                'Weapon properties fit the weapon: Thrown (with Returning) and Grappling are for melee weapons only, and Stunning can now go on a Medium melee weapon, working only in its two-handed attack like Reach (unless it deals Energy (Electric) damage). A ranged weapon forged with Thrown or Grappling before keeps no effect from them.',
                'Crafting is rebuilt. Pick where you\'re working (your Workbench, a rented one at 100 Cu an hour, or a Toolkit with Disadvantage), see the value, materials, time, rent and what each result costs, then roll the Craft check in the dice tray. A Luck Point or Omen spent on that roll updates the result before you apply it.',
                'Under Cost Now, each forge shows what you\'d have left after buying, or what crafting it would take instead.',
                'Your Currency shows at the top of every screen that spends it: the forges, crafters, Adventuring Gear, Shields and Helmets.',
                'The Armor Forge counts everything you wear: its weight shows the armor alone and your total with every shield (one per Off Hand with four arms) and an intact helmet, and the STR requirement comes from that total, with a note when your STR falls short.',
                '"Reduce armor weight" stops once the armor weighs 0 lb, and the armor class line above the mods never wraps, so the − and + buttons stay put as you click.'
            ]],
            ['Damage and Defense', [
                'Temporary Hit Points: damage your Temp HP soaks up isn\'t reduced by your DR, ER, resistances, vulnerabilities or immunities; only what gets past them into your Hit Points is. With a WT of 10, DR 3 and 10 Temp HP, a 24-damage hit takes the 10 Temp HP, leaves 14, DR 3 makes it 11, you lose 11 HP, and 11 is over your WT, so you make the CON save. Your GM\'s tracker gets the same split from your sheet. Only the damage left over after your Temp HP counts toward your Wound Threshold: a hit Temp HP mostly soaks up won\'t call for the CON save. Temp HP doesn\'t stack: typing +5 in the Temp HP box while you have some asks whether to keep what you have or take the new amount.',
                'Type the whole damage into your HP box: "-9", "35-9" after the 35 already there, several hits at once ("-5-3" is 8), or with a phone\'s minus sign. Your DR (physical) or ER (energy), resistances, vulnerabilities and immunities come off, by the type of the attack your GM just rolled, or the type you add ("-9 fire"). The tray shows the working.',
                'Whenever you type "-X" without a damage type, a chooser asks first, even right after your GM rolls an attack (that attack is offered as the first button, in case it\'s what hit you): a button for every damage type (Bludgeoning, Piercing and Slashing each have their own) showing what your defences do against it (DR 3, ER 2, +5 res, Immune), and a Bypass resistances button that takes the damage in full, with no DR, ER, resistance or immunity reducing it.',
                'The Temp HP box works the same way: "-6" is damage (Temp HP takes it first), and a plain number still sets your Temp HP.',
                'A hit that comes to 0 still counts, so its effects (a Stunning save, for example) still happen, and your sheet sends the damage and its working to your GM.',
                'Your GM sees the same AC, DR, ER, Wound Threshold and resistances your sheet shows, with shields, helmet, perks and equipped items included.',
                'Defensive Rank 4: while you\'re unarmored, the line under DR and ER gives your DR and ER against traps, hazards and falling.',
                'The damage type chooser also asks for damage taken on your own turn, and a power that deals half damage on a save uses its own damage type, never an earlier attack\'s.',
                'When your GM has you fall, your tray asks for the AGI (Acrobatics) Reaction: every 5 you roll takes off 1d10.',
                'Typing "-5" in an HP box and pressing Enter asks for the damage type, the same as clicking away does (Enter no longer answers the question for you).',
                'Non-lethal damage: add "nl" ("-6 nl", "-6 fire nl") or tick Non-lethal in the damage chooser. At 0 HP you\'re knocked out (Unconscious, no Bleeding Out) and come to when healed. Your companion\'s HP box works the same way.'
            ]],
            ['Conditions and Injuries', [
                'Wound Threshold and Bleed Out: your next CON save decides the Wound, then CON (Survive) sets your Bleed Out rounds. If a Luck reroll or an Omen die turns the Wound save into a success, the GM\'s limb choice disappears and any limb already chosen heals.',
                'When a Critical Hit lands on you, the tray offers "React: Turn to normal hit (Defensive)" with Defensive Rank 5 while unarmored, and "React: Break Helmet (normal hit)" with an intact Helmet. Either one returns the crit\'s extra damage and adjusts your Wound save.',
                'Wounds follow the updated rules. Leg: you\'re Staggered, and with all of your legs Wounded (however many you have) you fall Prone and can\'t stand until one heals. Stable Locomotion counts as 4 legs: its Wound list adds Extra Leg 1 and Extra Leg 2, and it takes 4 Leg Wounds to knock you Prone. Torso: every hit on you deals one more die (the largest die the attack rolled), and the Torso can be Wounded again and again without a Permanent Injury: each Torso Wound adds another die (+1 on its tag adds one, × takes one off). Head: Disadvantage on attack rolls and on PER and INT checks (no longer on saving throws). Four arms add Left Arm 2 and Right Arm 2 to the Wound list.',
                'Stunned starts your turn with 0 AP, and a Stunning weapon\'s stun ends at the end of the attacker\'s next turn. Burning deals 1d10 Fire at the start of your turn, ignoring ER.',
                'Unconscious, Paralyzed and Incapacitated stop attacks and powers and automatically fail the right checks. Conditions bring along the conditions they include, and Permanent Injuries are tracked.',
                'Grappled and Pinned are conditions. Grappled: Speed 0 and Disadvantage on attacks against anyone but the grappler. Pinned: also Grappled, Restrained and Prone. (Grabbed became Grappled.)'
            ]],
            ['Dice and Notifications', [
                'Rolls, rest results, XP, loot, HP changes and warnings share one tray, with a red dot when something new arrives.',
                'During a fight the tray is the combat log, and each save your GM needs has a button that rolls it with your bonuses, in the order asked.',
                'Every die has its own shape: triangles for the d4 and d8 (the d8 points down), a square d6, a kite d10, a pentagon d12, a hexagon d20 and a round d100. Omen dice are purple hexagons.',
                'Click skills, saves, attributes, weapons, damage and powers to roll them, with perks, Advantage, Disadvantage, crits and Luck rerolls built in. The d4–d100 buttons build a dice pool.',
                'Fortunate Fighter Rank 5 turns a hit into a Critical Hit for a Luck Point, once per turn. High Roller, Melee Prowess and Sharpshooter apply themselves, and a Dice Explosion shows every die it adds.',
                'Chat sits at the bottom of the tray: send to All (GM included), just the GM, or any players you pick. Your GM can delete a message.',
                'Your checks and saves reach your GM\'s notifications, in combat or out, and popups always open in front of the tray.',
                'Roll requests waiting on you (a save your GM needs, a choice, a Reaction) stay pinned to the top of the tray, marked Waiting on you, until you answer them; then they drop back into their place. Clearing the tray keeps them, so a Wound Threshold save is never lost under newer rolls.',
                'Double-clicking the tray\'s title bar closes it, the same as the d20 button.',
                'Before your GM presses Start Combat, the log only says who took damage or went down; the full combat log arrives when the fight starts.'
            ]],
            ['Omen', [
                'Your Omen dice wait in the dice tray. Pass one to the GM (for any creature\'s d20) or to a party member, as rolled or, at Rank 2, plus or minus your LUC modifier.',
                'Each Omen die has its own buttons on your rolls and your companion\'s, and at Rank 3 one can swap places with a natural 1 or 20.',
                'On a Full Rest, choose which Omen dice to reroll (Ranks 1–4), or put your Natural 1, 10 and Natural 20 in the slots you want (Rank 5).'
            ]],
            ['Rest, Recover and Luck', [
                'Luck Points: − spends one and + gets one back.',
                'Ask for a Luck Point: out of Luck Points, a d20 roll can ask the allies in your world who still have one. They get a prompt (and the ask shows in the chat); the first to spend one pays it and your roll is rerolled, and if two click at once only one is charged. An ask stays open for 3 minutes.',
                'Click the Rest Dice die, or the words "Rest Dice", to spend one and heal the roll plus your CON modifier. At full HP nothing is spent.',
                'Short Rest, Full Rest, Shake it Off and Shrug It Off each have a button, and your GM\'s log says where the healing came from. Regenerative costs 3 GP and adds a Regen button on your turn.'
            ]],
            ['Luck and Looting', [
                'Loot / Scavenge, next to + Add Item, rolls Currency (LUC × enemies defeated ÷ 2), Ammunition (LUC − 3d6 rounds) or an hour of scavenging for Crafting Materials.',
                'When your GM calls for a Loot roll, it opens with the enemy count already filled in, and your result goes back to the GM.',
                'The Scavenge list shows your bonus for each roll, and whether it has Advantage or Disadvantage.',
                'INT (Encyclopedia) for scavenging has two choices: Untrained (your INT check) and Encyclopedia - Trained, with the bonus of your trained Encyclopedia skill and its perks.'
            ]],
            ['Loyal Companions', [
                'Your companion has AP pips of its own, which empty when a fight begins and refill on its turn. Attacks from its stat block and its powers\' Use buttons spend them.',
                'Its HP box takes damage just like yours: "-6", "-6 fire", or the quick chooser with its Bypass resistances button, reduced by its DR, ER, resistances and immunities. "+3" heals and a plain number sets its HP.',
                'Its stat block has a SAVE button under each Core Attribute, and Saving Throw Training (2 TP each) adds its Training Bonus to one save.',
                'Its HP matches everywhere, each Rest Die you use heals it too, it can have its own token art, it can carry a Shield and Helmet, and your Omen dice work on its rolls.',
                'Your companion acts on your initiative, right after you.',
                'Forged armor and weapons for your companion cost only TP, never Cu.',
                'The forges show no Cu at all for your companion: its armor and weapons cost only TP, and Purchase reads Equip (TP).',
                'Companions wear armor by the same rules as you: the weight class caps its AGI bonus to AC, and below the STR requirement it loses AGI to AC and 2 Speed and attacks with Disadvantage.'
            ]],
            ['Party and Trading', [
                'The Party tab lists everyone in your world, with each companion beside its owner.',
                'Give moves an item, or several from a stack, to a party member, where it joins their matching stack. Gear, equippable items and Cu from your GM arrive with a notice.',
                'Crafting Materials your GM gives you join your Common, Uncommon and Rare Crafting Materials rows.'
            ]],
            ['Action Points', [
                'Your AP is added at the start of every turn, including the first turn you reach after opening your sheet mid-fight or after your GM brings back a saved fight. Your sheet remembers which turn it last gave AP for, so a reload in the middle of your turn never adds it twice. Your Loyal Companion works the same way.',
                'AP is 6 plus half your AGI modifier (at least 6), minus Fatigue, plus item bonuses, and unspent AP carries over.',
                'Your AP empties when a fight begins and refills on your turn, with or without a map (1 AP if you\'re Surprised). Standing up from Prone costs 2 AP in combat.',
                'Attacks and powers spend their own AP, and you\'re asked first when you\'re short or a perk might change the cost.',
                'AP perks (Adrenaline, Relentless) add their AP when combat starts, and New Turn never gives AP twice.',
                'Tactician Rank 1: when your GM presses Start Combat, a window shows the initiative order (who\'s an ally, who\'s Surprised; hidden creatures aren\'t listed) so you can pick an ally and the creature they swap places with. Rank 5: once per combat, at the start of your turn, you can skip it to give an ally a full turn now.',
                'Drag your token in combat to see its path and AP cost (1, then 2, then 3… per Move); it\'s paid when you drop it. Hold Alt to move without paying.',
                'Click the Action Points title in Vitals for every Combat Maneuver (left) and Standard Action (right). A click spends the AP (asking first if you\'re short) and applies what it can: Fight Defensively adds +4 AC (+2 on a turn you attack), Block doubles your shield or rolls your Sturdy weapon\'s die for AC, Fight Offensively gives Advantage, Power and Precision Attack add STR or AGI to your next melee hit, Charge adds a die, and Feint and Vault roll their checks.',
                'Active effects show under Armor & Defenses with a red ✕ to end them early; they end on their own at your next turn or when you attack.',
                'Repair (Unalive): 3 AP to restore Xd6 HP (X = your INT modifier, min 1) to an adjacent machine or animated object.',
                'A character can be open in one browser tab at a time. Opening it in another tab saves and sends the first one back to the lobby, so AP is never spent twice.',
                'Block needs a shield or a Sturdy weapon (unarmed strikes count from Martial Arts Rank 2) and Shield Bash needs a shield; without one they\'re greyed out. Martial Arts Rank 1 takes 1 AP off every maneuver (minimum 1).',
                'The 📌 beside any action pins it to Weapons & Attacks for one-click use; ✕ unpins it. Recover keeps its own button.',
                'Grapple (3 AP): roll STR (Athletics), say whether you won the contest, and the creature next to you is Grappled while you\'re Staggered. Pin (2 AP) makes it Pinned; Choke (2 AP) deals your unarmed strike damage to it with no attack roll, lethal or non-lethal; ✕ on "Grappling" lets go. Escape (4 AP) frees you from a grapple and any Pin. The grapple carries over between turns, and your GM\'s tracker follows every step.'
            ]],
            ['Maps', [
                'Your own Fog of War: on a battle map you see your GM\'s fog minus what you have revealed yourself (or your GM revealed just for you), so the party can split up and each only sees where they\'ve been.',
                'If your GM turns it on for your token: Room reveal opens a fogged room (one with walls all round) when you move into it, and a Vision cone reveals what your token can see as it moves, out to its distance, stopped by walls and closed doors. With Vision you can step into fog you can see into.',
                'Press C with the mouse over a battle map to show your Vision cone. While you hold your token, R turns the cone 45° (Shift+R the other way): drop it somewhere and it looks the way you turned it, or put it back where it stood to just turn on the spot.',
                'Doors: when your GM opens a door, your fog updates straight away. A Vision cone sees through the doorway without you moving, and with Room reveal the room on the other side of a door out of your room is revealed.',
                'Portals are violet rings, numbered in pairs: step into one and your token comes out at the other end (a big creature squeezes into a smaller space if it has to, with Disadvantage on attacks and AGI saves while squeezing), and the fog opens where you land. When you\'re zoomed in, your view follows your token to where it comes out. Some portals ask your GM first: you wait, and are told whether they let you through.',
                'Ping (P, or the Ping button): press P with your mouse over a spot on a battle map and everyone at the table sees a pulse there with your character\'s name and hears a chime (once you\'ve clicked anywhere on the page, browsers allow the sound), to point out a target to your GM or something your party should see. Holding P sends one ping; you have 3 in a row, and one comes back every 3 seconds. A ping outside the part of the map you\'re looking at shows on the edge of your view, with an arrow pointing toward it.',
                'Draw (battle map bar): draw freehand on the map in any colour and size, smooth at any zoom; everyone sees it. Snap (or holding Alt) draws straight lines between square corners and centres instead. Undo and Clear mine take back your own lines.',
                'Squares with diagonal lines are difficult terrain: moving into one costs 2 squares, and your path\'s cost shows it. A square a dead, downed or Prone creature lies in counts as difficult terrain too, and you can move through it or stop there; if that creature gets up, you\'re moved to the nearest open square.',
                'Your GM can draw walls and doors you never see: your token can\'t cross them, and snaps back if you try. Walking around a wall\'s corner takes one drag: your path bends around the corner instead of cutting across it, and the move costs the squares you really walk.',
                'Special Map Markers (the single letters your GM places) are larger and bright yellow with a dark outline, easy to spot on light and dark maps alike, and never too small to read when zoomed out.',
                'Area Circles stay about the same size on screen at any zoom: a single building when zoomed in, never more than 3% of the map when zoomed out.',
                'Rest your mouse on any marker and its name appears at once.',
                'Linked maps open in the same spot on screen, each slightly offset from the one before.',
                'Your GM\'s maps stay sharp as you zoom, loading full-resolution detail for the part you\'re looking at. Press M to measure.',
                'Click a token to see its picture (never its stats), and NPCs your GM has revealed show their pictures in the World viewer.',
                'Discoveries include the map notes your GM reveals, Area Circles under fog stay hidden, and a map closes on your screen when your GM stops sharing it.',
                'Measure has Line, Cone and Burst modes, and right-click drops a waypoint. Pictures keep their shape when you resize their windows.',
                'A measurement stays on the map after you let go. Drag its start point to move it; when it starts on your own token, dragging moves you (with the path and AP cost in combat) and the measurement comes along. Scroll while dragging its start to turn a Line or Cone, one square at a time. Scrolling while you\'re still drawing one doesn\'t turn it. Shift+drag starts a new one.',
                'Lines shade every square they cover, running in king steps (3 forward, 1 diagonal, 2 forward…), and name who\'s in them. A Line keeps its length as it turns: a 12-square Line is 12 squares long at any angle, counting every other diagonal as 2 the way movement does, so it never grows as it swings around.',
                'Your measurement shows on the GM\'s map and the other players\' (in blue, with your name), and theirs show on yours. The GM\'s show up when your GM chooses to share them.',
                'Discoveries also hold revealed sub-notes whose place, NPC or area you haven\'t been shown.',
                'When your GM hides something you have open (a map, an area, a place, an NPC or their picture), its window closes. Open popups update as notes are revealed or hidden.',
                'Map windows, popups and the dice tray share one stacking order: whichever you opened or clicked last is on top, and every new popup or window opens above everything already open.',
                'Movement paths go straight along diagonals instead of zig-zagging, so moves cost what they should, and big creatures measure from their center.',
                'The Measure toolbar wraps onto more lines in small windows instead of being cut off.',
                'Double-click any popup window\'s title bar to minimize it to a tab in the bottom-left corner. The tab is named after what\'s in the window: the map\'s name, the Area Circle\'s or marker\'s name ("Area B" until it has one), the NPC, place or session, never the title bar\'s buttons.',
                'The Measure buttons and tip sit below a map window\'s own controls instead of behind them.',
                'A minimized map comes back with its map, tokens and pins intact.',
                'A Cone starts at the edge of its creature\'s space, as the rules say, so a creature (Large and bigger included) is never in its own cone. Cones mark every square at least a quarter inside the cone as drawn, and Bursts every square at least half inside the circle, so the highlighted squares match the outline at every size and angle.',
                'Knocked-out creatures turn grey with three snoring Z\'s rising from them.',
                'Swarms can share your square; one under another creature shows as a small handle beside it (hover for its name and conditions). Token borders scale with size, so small tokens stay readable on their turn.'
            ]],
            ['Rules', [
                'High Roller, Fortunate Fighter (Rank 1 uses LUC for AC when that\'s higher), Mobile and Regenerative are rewritten or updated.',
                'Power Crafting allows at most 8 dice per die step, Sacrifice keeps the caster from regaining HP until their next turn, and Mythic Utilities cost a flat 130 XP. Powers this affects show "Recraft (Free)".',
                'Brute\'s carry capacity stacks with your race\'s size: each step doubles it again.',
                'Armor Master: each Rank makes your worn armor (with Shield and Helmet) count as 5 lbs lighter for its weight class and STR requirement.',
                'Armor too heavy for your STR gives Disadvantage on all attack rolls, attribute checks and saving throws (it only reached attacks before), with -2 Speed and no AGI bonus to AC. Your GM\'s party view uses the same Armor Master weight to check it.',
                'Brute Rank 2: you aren\'t Staggered while you grapple a creature (the grapple rework\'s cost for holding on).',
                'Your size applies itself: Small gives Advantage on AGI (Stealth); Large gives Disadvantage on AGI (Stealth) and Advantage on STR (Athletics) when you Grapple, Pin or Escape.'
            ]],
            ['Layout and Account', [
                'Settings sits beside World, and Undo and Redo are at the bottom of the Roster menu (Ctrl+Z and Ctrl+Y still work).',
                'The Owned perk filter shows the perks you can still upgrade and hides maxed ones.',
                'General Perks stack: one you got as a Racial Bonus Perk and ranks you buy later with XP add together everywhere (Tireless, Adrenaline, Fast, Tough, Twitchy and the rest), up to the perk\'s max. Resilient steps your Rest Dice up one size per rank from wherever they are, so a racial Resilient plus one bought rank makes them d10 (up to d12). Racial Well Rested, Safe Zone, Educated and Expertise work on their own too.',
                'Bloodied Frenzy (NPC trait) is applied by the tracker: at or below half HP the creature gains +2 AP at the start of its turn, and a summoned creature\'s hard 3 AP rises to 5 while it lasts.',
                'Small text is larger, pages load faster (the styling is one small prebuilt file), and closed windows no longer blur the page behind them on phones.',
                'Delete Account removes every character, folder, world and image tied to your account, along with the settings this browser saved.',
                'Colour pickers remember your recent colours: click one to use it, hover it for an X to remove it.',
                'The Notes panel is as tall as Vitals and Defenses, Encyclopedia\'s header rolls "Encyclopedia - Generic (No Training)", and the Kawaii theme\'s Luck and Omen buttons are readable.'
            ]]
        ],
        gm: [
            ['A New Home: playapx.com', [
                'APX lives at playapx.com now, and cybersugarstudios.com is the CyberSugar Studios homepage, with a link to APX. Old links to the character sheet, GM Tools and the rest of APX open the same place on playapx.com.',
                'Worlds, maps, fog, NPCs, races and loot are stored in your account, not in the web address, so they\'re all there when you sign in at playapx.com. Invite codes, players and their characters don\'t change.',
                '"Bring my browser data" on the playapx.com front page copies over what this browser stored at the old address, including worlds saved without an account. Map tiles download again the first time you open each map at the new address.',
                'Ask your players to sign in at playapx.com and update their bookmarks.'
            ]],
            ['Your Account, the Tutorial and the Library', [
                'The GM Tools sit on one side of the screen, leaving the rest for maps, stat blocks and other windows, which open in that free space. ⇆ beside the title moves them to the other side (remembered in this browser).',
                'The GM Tools need a free APX account.',
                'A tutorial walks through worlds, NPCs, combat, maps, loot and notes, plus what the tools can and can\'t do. Settings → Show Tutorial reopens it.',
                'Everything you make (Loot Maker items, forged weapons and armor, consumables and powers) goes into your Library, tagged with the world you made it in. Reuse it from the Loot Maker\'s Library view and the NPC power picker, tick "All worlds" to see what you made elsewhere, or tag an entry with more worlds.',
                'Everything you made before the Library existed is gathered into it when the GM Tools open: custom items, forged and custom weapons, forged armor and consumables from each world\'s Loot list, Area Circles and Special Map Markers, plus your NPCs\' gear, loot and powers and the powers on equippable items. Each is tagged with the world it was found in, and anything you remove from the Library stays removed.',
                'Kawaii is a true light theme on every window, and Cyber Sigil is its dark twin (Settings → Theme).',
                'Powers and Loot & Items (on the toolbar) are your Library: searchable, filtered by Level (powers), by type (items: Weapon, Armor with shields and helmets, Consumable, Equippable, or Other for everyday gear, materials and the rest) and by world, with Add to Loot for items (it goes on the open world\'s Loot list). + New Power builds a power in the Power Crafter, and + New Item opens the Loot Maker; both go straight into the Library.',
                'Every power has a Players ✓ / ✕ switch. With ✓, players in the worlds the power is tagged with can learn it: + Add Power on their sheet lists it, and learning it opens it in their Power Crafter (they pay its XP). With ✕ it stays yours, for NPCs and items: a power built for a skeletal giant made of bones doesn\'t belong on a player. Powers you make with + New Power start at ✓, your NPCs\' powers at ✕; select several to switch them at once, and the Level filter shows only Players can learn or GM only. A power typed in by hand (not built with the Power Crafter) is for NPCs and items only.',
                'Each power is in the Library once: copies of the same power (same name and Level) on several NPCs, or rebuilt under newer rules, are one entry, keeping the newest build and every world it was tagged with. Duplicates already in your Library are merged when the GM Tools open, and players\' Add Power lists each power once too.',
                'Every Library entry has an Edit button. Powers reopen in the Power Crafter (Save to Library, or Save as New to keep both), forged weapons and armor in their forge, consumables in the Consumable Crafter, custom items in the Loot Maker\'s form, and anything else (gear, shields, helmets, quick custom weapons, Crafting Materials) in a short form. Only the Library\'s copy changes; anything already handed out, placed or on an NPC stays as it was.'
            ]],
            ['Templates and World Tags', [
                'Origin Templates (toolbar) work like Race Templates, for the Origin Builder: a Name, Starting Wealth, Origin Feature, Common Language and all four Competencies (Language, Skill or Weapon Type). Lock a field and players who pick the template can\'t change it; leave it unlocked, or blank, for them to choose. Templates can be exported and imported, and players in a tagged world see them at the top of their Origin Builder.',
                'Race Templates, Origin Templates, NPCs & Enemies, Powers and Loot & Items are made once and reused: each is tagged with the worlds it belongs to. Every one of these lists has a World filter (every world, untagged, or one world) and a checkbox on each entry. Tick several, or Select all, pick a world, and Tag or Untag them all at once; Worlds on an entry still sets one at a time.',
                'Race Templates keep their worlds after a reload (they used to look unassigned). Editing a Race Template updates it in every world that has it, and deleting one takes it out of them.',
                'The Load Party button is gone: your world\'s players show up in the party on their own.'
            ]],
            ['Your Party List', [
                'The party list follows your world\'s players as they come and go. A player who deletes their character in your world, moves it out of the world folder, or leaves the world (× on its folder) drops off the list straight away, and so does anyone you kick.',
                'Switching to another world shows only that world\'s players.',
                'The World tab\'s Players list updates itself while it\'s open.'
            ]],
            ['Damage and the Tracker', [
                'Temporary Hit Points take their share of a hit unreduced (no DR, ER, Resistance, Vulnerability or Immunity); only what gets past them into Hit Points is reduced, and the log shows the split ("24 → 10 to Temp HP; the other 14: 14 Slashing − DR 3 = 11"). Damage a player types on their own sheet arrives with the Temp HP they had, so the tracker works it out the same way, and Burning\'s Fire Vulnerability only adds to what gets past Temp HP. The Wound Threshold save is only asked for when what\'s left after Temp HP is greater than the Wound Threshold. Temp HP doesn\'t stack: +N in a creature\'s Temp HP box while it has some asks which total to keep.',
                'All damage runs through one system: the HP box, the Temp HP box, and damage players type on their sheets. It works out the attack that hit, its damage type, extra dice, the target\'s defences, HP and the log, then Reactions, the Wound Threshold save, the weapon\'s own saves and Bleed Out. It works before Start Combat and without a battle map.',
                'Type the whole damage ("-8"). The target\'s DR (physical) or ER (energy) comes off, along with Damage Resistances, Vulnerabilities, Immunities and weapons that ignore DR/ER. The type comes from the last attack roll, or from what you add ("-8 fire"). "70-7" in a box showing 70 means 7 damage, "-5-3" adds up to 8, phone minus signs work, and clicking a box selects its number.',
                'Whenever nothing says what kind of damage a "-X" is (no attack, or an attack with no damage type), a chooser opens with a button for every damage type showing the target\'s defence against it (DR 5, ER 3, +5 res, Immune), and a Bypass resistances button for damage nothing reduces. Typing "-8 fire" or "-8 true" skips it.',
                'Each row shows the DR and ER in use, live from the NPC\'s stat block or the player\'s own sheet, plus a "Last hit" line with the working. NPCs without a stat block get DR and ER boxes, and a Loyal Companion\'s resistances, vulnerabilities and immunities count as well as its DR and ER.',
                'A hit that deals 0 is still a hit. Players read "Ari hit Goblin."; you read the damage, or "…but Goblin took no damage."',
                'A Torso Wound adds the attack\'s largest die, Incapacitated targets take every hit as a Critical Hit, Crushing, Stunning and Concealed apply to the target, and a Stunning weapon\'s stun ends at the end of the attacker\'s next turn.',
                'Critical Hit Reactions (Defensive Rank 5, or breaking a Helmet) return the crit\'s extra damage and re-check the Wound Threshold.',
                'When a player fails a Wound save, your tray offers a button for each limb (Left Arm 2 and Right Arm 2 for four arms), and a Luck or Omen reroll that saves them withdraws the choice.',
                'NPCs that share a stat block act as whoever\'s turn it is, not whichever stat block window is open.',
                'Damage types come from the current turn\'s attack only, so a save-half power never takes an earlier attack\'s type, and the chooser also asks for damage on a creature\'s own turn.',
                'Fall damage (⤓ Fall in the tracker, or the token menu): 1d10 per square after the first, with the Acrobatics Reaction, Soft Landing and Defensive taken off, and Prone on any damage.',
                'Click a player\'s conditions in the tracker to add or remove them; they reach the player\'s sheet. Players\' Power Slots show on their stat blocks, and their checks and saves show in your notifications.',
                'Turn-start AP is never given twice, and "No map" combat never uses a map that was closed.',
                'Changing a player\'s conditions from the tracker holds steady until their sheet catches up. Adding Bleeding Out drops them to 0 HP and starts their Bleed Out (they roll the CON (Survive) check); taking it off stabilizes them.',
                'A stat block window stays open while any creature in the order still uses that stat block: when one dies, its window passes to the next.',
                'Before Start Combat (testing a build, or a fight the players only watch), players only see that a creature took damage or went down, plus anything that asks them to roll. The full combat log reaches them once combat starts.',
                'Damage from a split roll (two damage types) is divided between its types as it was rolled, not evenly, so each type meets the right DR, ER, resistance or immunity.'
            ]],
            ['Map Marker Popups', [
                'In an Area Circle or Special Map Marker you\'re editing, "+ Add Sub-note" sits right under the sub-notes and above the Loot section, one click away.',
                'Click a linked NPC\'s name and that NPC\'s full window opens, the same one the World NPC list opens: portrait, role, description, sub-notes, carried loot, Edit, and a Stat Block button when one is linked.',
                'Each popup keeps its own loot (a chest, a hidden cache, a shop counter), stocked with + Loot Maker, no NPC needed. Each named NPC keeps its own loot in its window.'
            ]],
            ['Several of an Item', [
                'Consumables cost 5 Currency per XP and weigh 1/4 lb per XP, rounded down. Consumables to remake lists the ones in your Library made under the old prices when the GM Tools open: Remake one in the Consumable Crafter, or Update it to its new price and weight. Update all also updates the copies on your saved NPCs and the open world\'s Loot list, and your players are asked about their own copies.',
                'Making a consumable for loot? The Consumable Crafter\'s last step has a "How many" box beside Give to NPC / Add to Loot, so five Healing Draughts take one trip through the crafter, not five.',
                'Every loot row has − and + to change the count: an NPC\'s carried loot, Area Circles, Special Map Markers and the Loot Maker\'s own list. + adds another of exactly the same item, whatever it is.',
                'An item that\'s already there joins its stack instead of starting a new row, NPC consumables included.',
                'An NPC\'s stack of consumables shares its charges: "3× Healing Draught" at 2 charges each shows 6/6 charges on the stat block, and Use draws from the stack (3 AP and one charge, tracked separately for each creature in initiative).',
                'When the NPC falls, what\'s left drops as a stack: after 5 of 12 charges are used, 4 Healing Draughts land in the Loot panel, the first with 1 charge left.'
            ]],
            ['Handing Out Loot', [
                'Give hands over one item from a stack: "Black Cloak ×3" becomes ×2 and the player you picked stays selected, so pressing Give again passes the next one. When the last one goes, the row goes too.',
                'Stacks also have an All button beside Give that hands over the whole stack in one go, handy for ammunition.',
                'It works the same in the Loot panel, Area Circles, Special Map Markers and an NPC\'s carried loot, and your log records the count ("Ari took 2× Torch from Area A (Tent)").',
                'Identical drops from one creature share a row, and players\' inventories stack identical items too, so the same armor looted from several enemies becomes one "Leather Armor ×3" row.',
                'Loot stays yours alone until you give it, items always arrive in a player\'s pack unequipped, and your log records who took what and from where.',
                'A hide toggle on loot boxes and gifts keeps a grant from being announced to the rest of the party.'
            ]],
            ['World Settings', [
                'Set your world\'s Starting XP (default 25), Max GP (default 15), starting Cu, and Point Buy or Standard Array.',
                'Players in your world can\'t edit their own XP or Max GP, and Grant XP adds each player\'s bonuses and keeps the reason.',
                'Give a player more: send one player extra GP (raising their Ancestry budget in your world), Cu or Starting XP (no XP bonuses), on top of the settings.',
                'Allow Exo-Suits: your players can build Juggernaut and Phantom Exo-Suits (Rulebook Chapter 11) from the Exo-Suit slot on their sheets (beside Shield and Helmet). Turned off, suits players already own stop working in your world and can only be scrapped. A player in a powered suit shows it under their name, with the suit\'s defenses in their stats.'
            ]],
            ['World NPCs', [
                'Every NPC window has a Stat Block button whenever a stat block is linked.',
                'Token Image (NPC Crafter, under the name): a stat block\'s default token, shown on every token built from it in the tracker and on battle maps, for you and your players, and beside it in the NPC Roster. A named NPC\'s own picture replaces it on their token.',
                'Tag a stat block with worlds (NPC Roster → World) and it appears only in those worlds: in the NPC Roster, the Saved NPC list for initiative, and Link Stat Block. Untagged stat blocks appear everywhere. Each list says how many it\'s hiding, and the Roster\'s "Show all" brings them back for re-tagging.',
                'Revealed NPCs show their pictures in your players\' World viewer, and revealed map notes appear in their Discoveries.',
                'Session Notes support bullets and bold, and open in a read view with an Edit button.',
                'Revealed sub-notes whose location, NPC or area is still hidden appear in your players\' Discoveries on their own, without the hidden name.'
            ]],
            ['Special Map Markers', [
                'Special Map Markers (the single-letter markers from * Special) are larger and far brighter: bright yellow once revealed and bright magenta while hidden, each with a crisp dark outline that reads on parchment, stone or night maps. Zoomed out, they never shrink below a readable size.',
                'Each marker holds its own loot, just like an Area Circle: stock it with + Loot Maker (a trapped altar\'s offering, a secret door\'s cache), then hand out the items and Cu, or split the Cu across the party. The loot is stored with the marker and stays hidden from players until given.',
                'The popup header shows the marker\'s letter in its own colour, and hovering shows its name ("Marker T" if it has none).'
            ]],
            ['Loot Maker', [
                'Make loot with the players\' own tools: the Weapon Forge and Armor Forge (free for you), the Consumable Crafter, the Adventuring Gear list, quick custom weapons, custom items, Shields and Helmets.',
                'Custom items can be equippable, with any number of bonuses or penalties: Core Attributes, skills, AC, DR, ER, one energy resistance, Max HP, Max AP, Speed, Initiative, Wound Threshold, Rest Dice, Luck Points, Carry Capacity, attack and damage rolls, power attack and DC, saves, checks and Power Slots.',
                'Item powers: under "Powers while equipped", + Craft Power opens the Power Crafter above the Loot Maker (nothing is charged, and it finishes with "Add Power to Item"), or copy a power from any of your NPCs. Whoever equips the item gets its powers: players in their Powers list, NPCs on their stat block.',
                'Every custom item has an Edit button wherever it is: an NPC\'s gear, an Area Circle, a Special Map Marker, the Loot list or the Loot Maker\'s own list. The form reopens filled in, bonuses and powers included, and Save Changes updates the item in place.',
                'Open the Loot Maker from the Loot panel, an NPC, an Area Circle or a Special Map Marker.',
                'A custom item\'s Core Attribute row can Add to the score or Set it to a total, with an "unless higher" box.',
                'Crafting Materials: set how many Common, Uncommon and Rare materials to add. They stack like any loot, and when given they join the player\'s own Crafting Materials rows (weight and value included).'
            ]],
            ['NPC Gear', [
                'A stat block holds only what the creature always carries or wields: its forged weapons, armor, Shield and Helmet. Loot never appears on it or changes it.',
                'Each world NPC has its own loot and Currency, added from its window with + Loot Maker, so NPCs sharing a stat block never share loot. It drops into the Loot panel when that NPC is defeated.',
                'A stat block can also have Generic Drops (NPC Crafter, no TP): what every creature built from it drops, such as a few Cu per goblin.',
                'A slain NPC drops its equipment, its loot and its Currency into the Loot panel, with worn items taken off.'
            ]],
            ['Loot After a Fight', [
                'Fallen enemies\' gear lands in the Loot panel, grouped by who dropped it. Choose a player beside an item and press Give (or All for a stack), or ✕ anything that didn\'t survive.',
                'Currency is LUC (Loot) × enemies defeated ÷ 2. The panel counts this fight\'s defeated enemies, adds the Currency fallen NPCs carried, and can ask the whole party or a single player to roll.',
                'Allies and other named NPCs drop their own loot when they die too, even when their token\'s name doesn\'t match the NPC exactly (numbered copies and the like).'
            ]],
            ['NPC Powers, Saves and Conditions', [
                'On any NPC or Loyal Companion stat block, click a power\'s name or its "Lvl X | Y AP" tag to use it, as players do. Attack powers roll d20 + Power Attack Bonus with their damage, save powers show the DC and roll their effect, and the rest show their description. The AP comes off the creature taking its turn, and a Reaction power costs none.',
                'Reaction powers (Power Crafter Step 7, 15 XP) carry their trigger, and their tag reads "Reaction". Step 7\'s new AP costs (up to twice the AP the creature gains each turn; a summoned creature\'s 3 AP allows 6) and Lengthy Cast Times apply to NPC powers too, and so does Step 3\'s exact-size Line, Cone or Burst; NPCs with old fixed-size area powers are on the NPCs to rebuild list.',
                'An NPC\'s Summon a Creature power can summon an NPC you\'ve already made, token image and all: the Power Crafter lists your saved NPCs at or below the power\'s Tier (never summoners or other summons). The NPC Crafter\'s power list has an Edit Summoned Creature button to change the creature later.',
                'A power whose damage type is chosen on use asks you which type when you use it from the stat block.',
                'Reorder powers: ▲ and ▼ beside each power in the NPC Crafter (Loyal Companions too) set the order its stat block lists them in.',
                'Damage that adds the Power Attribute shows the number ("1d8 Fire +2") instead of "+Attr".',
                'Recharge powers: using one from the stat block marks it used (and asks before using it again before it recharges). At the start of the creature\'s turn each used one rolls a d6 and recharges on its number (5-6, or 6), and a Recharge button in the tracker spends half the power\'s AP (rounded down, minimum 1) to roll for it now. Charges come off the same way.',
                'Mythic Awakening: build Awakened Powers under it in the NPC Crafter (TP like any power). They show on the stat block, locked until the creature Awakens. At its first 0 HP in the tracker it Awakens on its own: full HP, every condition cleared, full AP, and initiative skips to its turn. The Awakened box on its tracker row does it by hand (or locks its Awakened powers again). Its XP reward is doubled, in the NPC Crafter and when it\'s defeated.',
                'Every stat block has a SAVE button under each Core Attribute, and Saving Throw Training (Step 5, 2 TP each) adds the Training Bonus to one save.',
                'Conditions affect NPCs the way they affect players: Stunned, Incapacitated, Paralyzed, Unconscious and Bleeding Out leave no AP at the start of their turn, Burning rolls 1d10 Fire, Poisoned, Frightened, Blinded, Prone and the rest add Disadvantage or Advantage, and Paralyzed automatically fails STR and AGI.',
                'Remove Power asks for confirmation in front of the NPC Crafter, where you can see it.',
                'NPC Wound Thresholds, (5 + CON mod) × 2: a hit that big asks for a CON save, and a failure rolls a Wound. Wounds show on the tracker and can be healed. Leg Wounds stagger (all of its legs Wounded: Prone), each Torso Wound adds a die to hits (the Torso can be Wounded again), and a Head Wound gives Disadvantage on attacks and PER and INT checks. NPCs don\'t carry lasting injuries: the limb list never offers one that\'s already Wounded (except the Torso), a creature with every limb Wounded isn\'t asked for the save, and a save still waiting when the creature goes down is settled on its own instead of staying in your tray.',
                'NPC casters have Power Slots in the tracker and on the stat block, and a power can use a new "Power Slot" usage that spends a slot of its Level or higher.',
                'Damaging Aura (and other auras) show as a coloured ring on the map and deal their damage to everyone inside at the end of the NPC\'s turn. Traits like Death Burst let you pick the energy type.',
                'NPC powers with a second damage type roll each type separately, like players\' powers, and choose which dice deal which type the same way.',
                'NPC Attack Roll powers can be a Power Attack or a Martial Improvement, like players\' powers. A Martial Improvement rides one of the creature\'s own attacks (an innate attack or a weapon it has): the attack roll uses that attack\'s bonus, and a hit deals its damage plus the power\'s, each type rolled separately. The weapon\'s TP is already paid, so the power costs only its own TP.',
                'NPC powers name the Core Attribute of their saving throw and, for a lasting effect, an Escape Save, like players\' powers.',
                'Using a power that calls for a save (or inflicts Conditions), yours or a player\'s, puts a Roll targets\' saves (or Apply) button in your dice tray. Pick the targets: NPCs\' saves are rolled from their stat blocks, with their own Conditions counting, players are asked to roll theirs, and whoever fails gets the Conditions.',
                'Lasting effects show on the creature\'s tracker row with their Escape Save. It\'s asked for at the end of each of the creature\'s turns, and whenever it takes damage with Damage Interrupt; attacking ends the effect with Action Interrupt. Save rolls it now, 3 AP spends the AP to repeat it, and ✕ ends the effect. An effect lasting until the end of the target\'s next turn wears off then.',
                'When a world opens, an NPCs to rebuild list shows stat blocks in that world with powers built before the new save rules. Rebuild opens the NPC and walks you through each of its powers; finished NPCs drop off the list, and it goes away when none are left.',
                'Area powers on the battle map: using a stat block\'s power with a Line, Cone or Burst while the creature\'s token is on an open battle map has you place its area first (Self or Touch from the creature, scroll to turn it 15° a notch, Alt+scroll for finer; ranged ones anywhere within range, red when out of range). A Line or Cone starts pointing the way that power was last used. Shift+click creatures to keep them out of it, and right-click (or Esc) cancels. A window then lists everyone in it with the damage on a failed or successful save; untick anyone it shouldn\'t touch and press Roll saves. Every use asks for new saves: NPCs and companions roll from your dice tray, players are asked to roll theirs, and each creature takes the damage (and the power\'s Conditions, on a failure) when its own roll comes in. Swarms take double, and DR, ER and resistances come off as it\'s dealt. Healing areas heal everyone ticked. Walls and closed doors block areas: an area has to start somewhere its user can see, a Line stops at the first wall, a Cone doesn\'t reach behind one, and a Burst spreads around corners only as far as its radius reaches along the way.',
                'Players\' and Loyal Companions\' area powers arrive the same way: the player places the area on their map, and the same window opens in your tracker.',
                'Unlimited Uses (+5 TP per Power Level) works at any Power Level, on an NPC of any Tier.'
            ]],
            ['NPC Crafter and Weapon Forge', [
                'NPC weapons stay fully editable: reopen one in the Weapon Forge to change melee or ranged, Light, Medium or Heavy, and its damage type at any time.',
                'Stat blocks show which hand holds each weapon, with ⇄ to switch. Shields (4 TP) and Helmets (2 TP) count free hands, with an Equip/Stow Shield button.',
                'Each +2 DR/ER purchase adds 2, manufactured weapons and armor cost Threat Points, and XP rewards are 1 / 5 / 10 / 15 / 25 / 35 for Tiers 0–5, then 10 more for each Tier above.',
                'The Power Crafter allows at most 8 dice per die step and adds Mythic Utilities (a flat 130 XP).',
                '+1 AP for an NPC costs 6 TP, at most +1 per Tier (Tier 0 counts as 1), and ranged weapons show their range on the stat block.',
                'Undead (4 TP): immune to Poison and seven conditions, vulnerable to Fire. At 0 HP from non-critical Physical or non-Fire Energy damage it falls Prone and Incapacitated, and at the start of its turn the tracker rolls its CON save on its own (DC = the final blow) to rise with 1 HP or be destroyed. While it\'s down its token looks dead, and a Critical Hit, Fire, or damage that isn\'t Physical or Energy destroys it for good.',
                'Unalive Structure (5 TP): immune to Poison, Psychic and ten conditions, vulnerable to Electric. Electric damage asks for its CON save (DC 10 + half the damage) or it\'s Stunned, and healing it asks whether it\'s a mechanical repair.',
                'NPCs wear armor by the players\' rules: the weight class (armor, Shield and Helmet) caps their AGI bonus to AC, and below the STR requirement they lose AGI to AC and 2 Speed and attack with Disadvantage. Their stat blocks show the weight class and STR needed.',
                'The Armor and Weapon Forges show no Cu for NPCs: their gear costs TP.',
                'Sizes: Tiny or Smaller (3 TP: +2 AC, Advantage on AGI (Stealth), melee reach 0, no Heavy weapons), Small (+2 Stealth), Large (+15 HP, +2 Athletics, -2 Stealth), Huge (+20 HP, +4 Athletics, -4 Stealth) and Gargantuan (+30 HP, -2 AC, Advantage on Athletics, Disadvantage on Stealth). Every effect applies on its own: AC, reach, skill bonuses and Advantage or Disadvantage on the rolls. Carrying capacity is gone from the NPC Crafter.',
                'A Loyal Companion can\'t summon creatures above its own Tier (other NPCs can), and a summoned creature can\'t summon at all. A summoned creature gets all the TP its Tier allows (Tier 1: 29 TP, Tier 2: 49 TP). Saving an NPC\'s summon power opens the crafter for its creature, then returns to the NPC.',
                'Building a summoned creature in the GM Tools ends with a Save Creature button, and the GM-only Legendary step isn\'t shown for it.',
                'Stat blocks (NPCs, companions, and players\' summaries) have Skills instead of Trained Skills: every skill whose roll isn\'t the plain attribute check (trained, a bonus of its own, or Advantage or Disadvantage), rolling with those.',
                'Swarms run themselves: half damage from single-target attacks and double from area effects (powers know which; for typed damage you\'re asked), half their damage dice when below half HP, and no size bonuses or penalties.'
            ]],
            ['Initiative and Combat', [
                'An Undead that fails its revival save is destroyed before its turn begins, and the next creature\'s turn starts exactly as if Next Turn were pressed (its AP, Burning and all, and a new round when the order wraps).',
                'Combat is saved with the world as it happens. End a session mid-fight and loading the world brings it all back: the initiative order, whose turn it is, the round and turn, every creature\'s HP, Temp HP, AP, conditions, wounds, timers and power uses, unpaid XP, saves still waiting, and the combat log. Players\' rolls from before it was saved aren\'t handled twice. Players get their AP on their first turn after the fight comes back, like any other turn. After a refresh, the tracker\'s Battle map label becomes a button that opens the map the fight is on.',
                'The tracker stands on its own and uses a battle map only when one is open or chosen as the fight\'s Battle map.',
                'Every creature\'s AP is tracked and carries over. Surprised creatures get 1 AP on their first turn, and players\' AP refills on their turn even without a map.',
                'Tactician Rank 1: Start Combat shows "Waiting on Tactician choice" while the player picks their swap (Choose for them, or Start without waiting, if they\'re away). The swap and the ally\'s lost Surprise are applied as Round 1 begins.',
                'Tactician Rank 5: at the start of that player\'s turn (once per combat) they can give it to an ally; the ally becomes the active creature, and Next Turn then goes to whoever comes after the Tactician.',
                'The combat log lives in the dice tray: players see hits on enemies without numbers, while you see every amount and every real name.',
                'Roll requests waiting on you (an NPC\'s save, a limb to choose, a power\'s targets) stay pinned to the top of your dice tray until you answer them, and survive Clear. Double-clicking the tray\'s title bar closes it, like the d20 button.',
                'Players roll their saves from their own tray and NPCs from a button in your log, and End Combat checks whether anyone is still Bleeding Out.',
                'An Omen die a player passes you waits in your tray and can replace any creature\'s d20.',
                'Loyal Companions share their owner\'s initiative and act right after them. A player\'s Summon a Creature joins the same way, placed next to them on the battle map their token is on.',
                'Tokens added with + Token from the tracker start hidden; reveal them from the token\'s menu.',
                'Grappled and Pinned are conditions (Grabbed became Grappled), and a creature\'s condition immunities keep conditions off it.',
                'Grapples: marking a creature Grappled or Pinned links it to the creature next to it (you choose when there are several) and makes that grappler Staggered. Unmarking it, an Escape, the grappler letting go, being Incapacitated or leaving the fight ends the grapple and its Staggered. A Grappling weapon hit grapples on its own, and players\' Grapple, Pin, Choke and Escape from their sheets apply here, Choke damage included.',
                'Non-lethal damage ("-12 nl", or the Non-lethal box): at 0 HP a creature is knocked out: Unconscious, still in the fight, grey with snoring Z\'s on the map (players don\'t Bleed Out). Healing wakes it; lethal damage while it\'s down kills an NPC or starts a player Bleeding Out.',
                'Summoned creatures have a hard 3 AP: 3 at the start of each turn (1 if Surprised), none banked; with the Bloodied Frenzy trait, 5 while at or below half HP. Their NPC Crafter doesn\'t offer +1 AP, and a saved NPC summoned by a power drops any AP it bought. An NPC\'s Summon a Creature power places its creatures next to it, on its side, acting right after it.',
                'Grant XP has a Start Session type: 5 XP, named for the session (each sheet adds INT), so attendance XP reads cleanly in the log.',
                'NPCs can be immune to Grappled and Pinned (NPC Crafter, Condition Immunity), and the tracker keeps those conditions off them.'
            ]],
            ['Party and Companions', [
                'Party stat blocks show each player\'s AC, DR, ER, Max HP, AP, Initiative and Wound Threshold exactly as their sheet does.',
                'The Party panel lists each player\'s powers by name, Level and AP (click one to open it, or the player\'s name for their full stat block with every power in full), and each card shrinks to just the portrait, name, ancestry and + Initiative with the ▾ beside it. Cards stack in two columns, each right under the one above, with no gaps beside a longer stat block. A player\'s Discharging Internals shows with their powers, with its uses left.',
                'Loyal Companions sit under their owners with stat blocks, token art and + Initiative, and their HP follows their owner\'s sheet, including damage typed into the companion\'s HP box there.'
            ]],
            ['Maps', [
                'Each player has their own Fog of War on a battle map: your fog minus what that player has revealed. Fog for (beside Fog in a map\'s header) picks whose fog you see and edit. Everyone (the default): what you reveal everyone sees, and what you cover is covered for everyone, any player\'s own reveals included. One player: you see exactly what they see, and painting, the room buttons and Clear reveal (or re-hide) just for them. Their own reveals never overwrite yours, or each other\'s.',
                'Portals (battle map bar): click a square, then the square it leads to; Shift+click switches "ask me first", right-click deletes the pair, and the pairs are numbered for you and your players. A token that steps in (yours or a player\'s) comes out at the other end, as near as it fits without crossing a wall; a Large or bigger creature that can\'t fit squeezes into the next size down (down to Medium). A player\'s fog opens up where they come out. With ask me first, a player who steps in waits for you: Allow this time, Always allow (that player through that portal from now on), or Not this time.',
                'Right-click a player\'s or companion\'s token for its Fog reveal: Room (moving into a fogged room, walls all round, reveals that room for them) or Vision, a cone from 30° to all the way round and up to 40 squares (Cone… sets both) that reveals what the token sees as it moves, blocked by walls and closed doors. Tokens you move for them reveal it too. Cone… draws the cone on the map as you change it, C shows every player token\'s cone, and R turns one while you hold its token.',
                'Opening or closing a door updates players\' fog at once: Vision cones see through the doorway, and a token with Room reveal in a room that door leads out of sees the room on the other side.',
                'Fog for (in a map\'s header) says whose fog you\'re looking at when you switch. Room covers reach right to the middle of the walls, so a room revealed and covered again leaves no outline behind.',
                'Terrain (battle map bar): click or drag across squares to mark difficult terrain, drawn with diagonal lines for everyone and hidden under fog like the map. Moving into one costs 2 squares, and movement paths count it.',
                'Walls: drag anywhere on the map to draw walls players\' tokens can\'t cross (they snap back, the way fog works). They go exactly where you draw them, at any angle; an end placed near another wall\'s end joins it with no gap, and holding Alt snaps to grid corners. Shift+click a wall to make it a door, right-click to delete. Walls show only while Walls is on. Each door gets a small, faint door icon only you can see, set along the wall: a bar across it when closed (amber), swung open when open (green). Hover it to bring it forward and click to open or close it, so a secret door stays shut until you open it. Walls that close a loop make a room: a small, faint cloud icon tucked into its top-left corner (out of the way), only you see, covers the whole room in fog of war with one click (right up to its walls, slanted ones too) or reveals it again; rooms that share walls are separate, and a room inside another is left as it is. Players walk around a wall\'s corner in one drag: the path bends around it rather than cutting through.',
                'Draw: draw freehand on the map in any colour and size, smooth at any zoom, seen by everyone (Undo, Clear mine, Clear everyone\'s); Snap (or holding Alt) draws straight lines between square corners and centres. Ping (P): a pulse, a chime and "GM" wherever your mouse is; players\' pings carry their character\'s name. Holding P sends one ping, and everyone has 3 in a row with one back every 3 seconds, so pings can\'t be spammed. A ping off screen shows on the edge of the view with an arrow pointing toward it.',
                'Dead, downed (Undead waiting to rise included) and Prone creatures don\'t block their square: others can move through or stand in it, as difficult terrain. When the creature gets up, whoever stands over it moves to the nearest open square.',
                'Linked maps open in the same spot: the first near the middle of the screen, each next one slightly offset, and never off screen however many are open.',
                'Hover over an Area Circle or Special Map Marker and its name appears at once, for you and your players.',
                'Area Circles stay about the same size on screen as you zoom: one building on a city map zoomed in, never more than 3% of the map zoomed out.',
                'Upload maps of any size: a compressed preview loads instantly and full-resolution tiles load as you zoom, seamlessly and without a paid Firebase plan.',
                'Shift+drag moves groups of tokens, images have layers, M measures, F toggles the fog painter, and windows resize from the corner grip.',
                'Grid colour, thickness and opacity are saved with each map, and colour pickers remember your recent colours.',
                'Resize player and NPC tokens ("Sheet size" puts a player\'s back). The current NPC\'s path shows its AP cost as you drag and pays it on drop (Alt moves freely).',
                'Measure has Line, Cone and Burst modes that list every token inside, and right-click drops a waypoint.',
                'Measurements stay put: drag the start point to move one, or, when it starts on a creature, to move that creature (path and AP in combat) with the measurement riding along. Scroll while dragging its start to turn a Line or Cone, snapping square by square; scrolling while you\'re still drawing doesn\'t turn it. Lines shade the squares they cover and keep their length as they turn. Shift+drag starts a new one.',
                'All Tokens (battle map bar) adds a token to that map for every NPC in the tracker that doesn\'t have one there, hidden until you reveal it. The Delete key removes the selected tokens (or the one under your mouse), the same as Remove Token in its menu.',
                'Tokens remember their stat block, so an NPC\'s token image stays on it after the creature dies, leaves the fight or combat ends. Tokens that had already lost theirs get it back from the stat block with the same name.',
                'Opening a map from the World menu\'s Other Maps tab closes the World menu, and windows opened from inside any popup come up in front of it.',
                'Players\' measurements show on your map in blue with their names. Yours stay private until you press V (or "Only you see it" in the Measure bar) to show them to your players; V again hides them.',
                'Area Circles under fog are hidden from players, and stopping sharing a map closes it on their screens.',
                'The map window\'s X stays in its corner, popups open beside the map in front of the dice tray, and pictures keep their shape when resized.',
                'Each map window has a Revealed / Hidden button to show or hide it for your players on the spot.',
                'Map windows, stat blocks, area popups and the dice tray share one stacking order: whichever you opened, clicked or dragged last is on top, and every new popup (an area power\'s saves, a crafter, a confirmation) opens above everything already open.',
                'Painting fog and zooming no longer make the browser redo the page layout on every mouse move (the "Forced reflow" console messages), so both feel smoother.',
                'Resizing a token next to a wall or another token shifts it to fit, player tokens included.',
                'Movement paths follow diagonals without zig-zagging, and Large and bigger creatures measure from their center.',
                'The Measure toolbar wraps in small windows, and double-clicking a window\'s title bar minimizes it to a tab named after the map, Area Circle, NPC or note it shows.',
                'A token\'s menu says Shrink and Grow for its size.',
                'A Cone starts at the edge of its creature\'s space, as the rules say, so a creature (Large and bigger included) is never in its own cone. Cones mark every square at least a quarter inside the cone as drawn, and Bursts every square at least half inside the circle, so the highlighted squares match the outline at every size and angle.',
                'Swarms share squares with any creature. A swarm under another creature is drawn beneath it, with a small handle beside that creature: hover it for the swarm\'s details (players see less), drag it to move the swarm, right-click or double-click it as you would the token.',
                'NPC and companion tokens take their stat block\'s size (Tiny through Gargantuan), and Shrink / Grow keep their size until "Stat block size". Token borders and glows scale with the token, so a Tiny or Small creature\'s turn ring no longer swallows its picture. Hovering a token shows its HP and AC.'
            ]],
            ['Worlds and Accounts', [
                'Deleting a world removes its maps, fog, portraits, images, invite code and player list, and deleting your account does that for every world you run, plus your characters, races, NPCs and profile.',
                'Update your Firestore rules to FIREBASE_RULES.txt v2026.10.10: it adds the dice tray chat and each player\'s own Fog of War on battle maps (worldCodes/{code}/players/{uid}/fog). Nothing else in them changed. Deleting a world, or a player leaving it, deletes their fog too.',
                'Deleting a world archives your players\' characters in it, a kicked player who rejoins gets their world folder back, and Race Template changes reach players\' Race Builders at once.',
                'Chat at the bottom of the dice tray: you see the world\'s whole chat, Clear chat deletes it, and right-clicking a message deletes just that one, for everyone. Messages older than a week are tidied up.',
                'The Party panel shows two players side by side. Each player\'s stat block (there and in its own window) lists their powers in full: Level, AP, attack or save, range, damage with the real attribute number, and description. Click a power\'s name to open it in its own window.'
            ]],
            ['Fixes', [
                'Players who deleted their character or left your world no longer linger in the party list.',
                'Hovering over an Area Circle on your own maps shows its name as intended.',
                'Pages load faster, and an open page that finds a newer release reloads onto it.',
                'Closed windows no longer blur the page behind them on Android phones, and auto-save holds up through long sessions.',
                'Deleting a sub-note no longer wipes another one you were still typing.',
                'A map marker whose name has an apostrophe ("Bob\'s Shop") no longer stops the map from drawing its markers.',
                'Battle Maps in GM Tools draw their tokens again, so Measure and the other map tools work.',
                'Dates filled in for you (the Languages note, XP log entries, session and character notes, XP your GM grants) use your own time zone, so something made on an evening in the Americas is no longer dated the next day. Languages notes already dated a day ahead are corrected.'
            ]]
        ]
    }];

    const LATEST = NOTES[0];
    const EXPIRE_DAYS = 14;

    function page() {
        let p = (location.pathname.split('/').pop() || '').toLowerCase();
        if (p.includes('charsheet')) return 'sheet';
        if (p.includes('gmtools')) return 'gm';
        return 'index';
    }
    function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
    function esc(t) { return String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

    // ── Account preferences (users/{uid}/profile/prefs) ──────────────────
    // What you've already seen (patch notes, tutorials) and saved colours belong to your account,
    // so they follow you to any device. Signed out: nothing is shown automatically.
    let prefsCache = null, prefsUid = null, prefsP = null;
    function whenAuth(cb) {
        let tries = 0;
        let go = () => {
            if (!window.apxAuth) { if (tries++ < 100) setTimeout(go, 100); else cb(null); return; }
            if (!window.apxAuth.enabled || typeof window.apxAuth.onAuthChange !== 'function') { cb(null); return; }
            window.apxAuth.onAuthChange(u => cb(u || null));
        };
        go();
    }
    window.apxPrefs = {
        whenAuth,
        uid: () => (window.apxAuth && window.apxAuth.enabled && window.apxAuth.user) ? window.apxAuth.user.uid : null,
        load() {
            let uid = window.apxPrefs.uid();
            if (!uid || typeof window.apxAuth.loadUserPrefs !== 'function') return Promise.resolve({});
            if (prefsCache && prefsUid === uid) return Promise.resolve(prefsCache);
            if (prefsP && prefsUid === uid) return prefsP;
            prefsUid = uid;
            prefsP = window.apxAuth.loadUserPrefs().then(p => { prefsCache = p || {}; return prefsCache; }).catch(() => (prefsCache = {}));
            return prefsP;
        },
        // patch: { patchSeen: { sheet: 'v…' } } — merged into what's saved
        save(patch) {
            let uid = window.apxPrefs.uid(); if (!uid || !patch) return Promise.resolve();
            let deep = (a, b) => { Object.keys(b).forEach(k => { if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k])) { a[k] = (a[k] && typeof a[k] === 'object') ? a[k] : {}; deep(a[k], b[k]); } else a[k] = b[k]; }); return a; };
            if (prefsCache && prefsUid === uid) deep(prefsCache, JSON.parse(JSON.stringify(patch)));
            return typeof window.apxAuth.saveUserPrefs === 'function' ? window.apxAuth.saveUserPrefs(patch).catch(e => console.warn('Prefs save:', e.message)) : Promise.resolve();
        }
    };

    function css() {
        if (document.getElementById('apxPatchCss')) return;
        let st = document.createElement('style');
        st.id = 'apxPatchCss';
        st.textContent = `
        .apxpn-back{position:fixed;inset:0;z-index:2147483300;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:16px}
        .apxpn{width:min(620px,100%);max-height:min(86vh,820px);display:flex;flex-direction:column;background:var(--c-surface,#1e293b);color:var(--c-text,#fff);
            border:1px solid var(--c-border2,#475569);border-radius:.8rem;box-shadow:0 24px 70px rgba(0,0,0,.75);font-family:var(--c-font,inherit)}
        .apxpn-hd{padding:1rem 1.2rem .7rem;border-bottom:1px solid var(--c-border,#334155)}
        .apxpn-hd h3{margin:0;font-family:var(--c-heading-font,inherit);font-size:1.15rem;font-weight:900}
        .apxpn-meta{font-size:.72rem;color:var(--c-text-muted,#94a3b8);margin-top:.2rem}
        .apxpn-intro{font-size:.8rem;color:var(--c-text-dimmer,#cbd5e1);line-height:1.45;margin-top:.55rem}
        .apxpn-body{overflow-y:auto;padding:.4rem 1.2rem .8rem}
        .apxpn-sec h4{margin:.8rem 0 .3rem;font-size:.78rem;font-weight:900;text-transform:uppercase;letter-spacing:.04em;color:var(--c-indigo-lt,#a5b4fc)}
        .apxpn-sec ul{margin:0;padding-left:1.1rem;list-style:disc}
        .apxpn-sec li{font-size:.8rem;line-height:1.45;color:var(--c-text-dimmer,#cbd5e1);margin:.18rem 0}
        .apxpn-ft{display:flex;align-items:center;gap:.6rem;flex-wrap:wrap;padding:.7rem 1.2rem;border-top:1px solid var(--c-border,#334155)}
        .apxpn-ft label{font-size:.75rem;color:var(--c-text-muted,#94a3b8);display:flex;align-items:center;gap:.35rem;cursor:pointer}
        .apxpn-ft button{margin-left:auto;border:none;border-radius:.45rem;padding:.5rem 1.1rem;font-size:.8rem;font-weight:800;cursor:pointer;background:var(--c-indigo,#4f46e5);color:#fff}
        [data-theme="fantasy"] .apxpn-sec li,[data-theme="fantasy"] .apxpn-intro{font-size:.88rem}`;
        document.head.appendChild(st);
    }

    function show(which, auto) {
        css();
        document.querySelector('.apxpn-back')?.remove();
        let pg = which || page();
        let secs = LATEST[pg] || LATEST.index;
        let label = pg === 'sheet' ? 'Character Sheet' : pg === 'gm' ? 'GM Tools' : 'APX System Tools';
        let back = document.createElement('div');
        back.className = 'apxpn-back';
        back.setAttribute('data-apx-patch-notes', LATEST.version);
        back.innerHTML = `<div class="apxpn" role="dialog" aria-modal="true" aria-label="Patch notes">
            <div class="apxpn-hd"><h3>${esc(LATEST.title)}: ${esc(label)}</h3>
                <div class="apxpn-meta">${esc(LATEST.version)} · Released ${esc(LATEST.releasedText)}</div>
                <div class="apxpn-intro">${esc(LATEST.intro)}</div></div>
            <div class="apxpn-body">${secs.map(([h, items]) => `<div class="apxpn-sec"><h4>${esc(h)}</h4><ul>${items.map(i => `<li>${esc(i)}</li>`).join('')}</ul></div>`).join('')}</div>
            <div class="apxpn-ft">${window.apxPrefs.uid() ? `<label><input type="checkbox" data-dont ${auto ? '' : 'checked'}> Don't show this again</label>` : ''}<button data-close>Got it</button></div>
        </div>`;
        let close = () => {
            let dont = back.querySelector('[data-dont]');
            if (dont && dont.checked) window.apxPrefs.save({ patchSeen: { [pg]: LATEST.version } });   // on your account
            back.remove(); document.removeEventListener('keydown', key, true);
        };
        let key = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
        back.querySelector('[data-close]').onclick = close;
        back.addEventListener('mousedown', e => { if (e.target === back) close(); });
        document.addEventListener('keydown', key, true);
        document.body.appendChild(back);
        back.querySelector('[data-close]').focus();
    }

    function shouldAuto(pg, prefs) {
        if (((prefs || {}).patchSeen || {})[pg] === LATEST.version) return false;
        let age = (Date.now() - new Date(LATEST.released).getTime()) / 86400000;
        return !(age > EXPIRE_DAYS);
    }

    // Only for someone signed in, once their account says they haven't seen this version, and only
    // when no other popup (the "rules updated" notice, the tutorial, the sign-in lock) is open
    let autoDone = false;
    function autoShow() {
        let pg = page();
        whenAuth(user => {
            if (!user || autoDone) return;
            window.apxPrefs.load().then(prefs => {
                if (autoDone || !shouldAuto(pg, prefs)) return;
                autoDone = true;
                let tries = 0;
                let tick = () => {
                    if (document.querySelector('[data-apx-rules-popup], .apxdlg-back, .apxd-ask, [data-apx-tutorial], [data-apx-lock]') && tries++ < 300) { setTimeout(tick, 1000); return; }
                    if (!document.querySelector('.apxpn-back')) show(pg, true);
                };
                setTimeout(tick, 900);
            });
        });
    }

    // Version labels open the notes
    function hookLabels() {
        ['landingVersion', 'settingsVersionLabel', 'gmSettingsVersionLabel'].forEach(id => {
            let el = document.getElementById(id);
            if (!el || el._apxPn) return;
            el._apxPn = true;
            el.style.cursor = 'pointer';
            el.title = 'View patch notes';
            el.addEventListener('click', () => show());
        });
    }

    // ── Never run an old copy ─────────────────────────────────────────────
    // Browsers (and some web hosts) can keep serving an old copy of a page after an update.
    // version.json is fetched fresh every time; if the site has a newer version than this page,
    // the page reloads itself onto a fresh address (?apx=<version>), which no cache can have.
    // A page left open (a phone tab, the GM's laptop) also checks when you come back to it and every
    // 10 minutes: coming back reloads onto the new version, otherwise a banner offers the reload.
    function updateBanner(v) {
        if (document.getElementById('apxUpdateBanner')) return;
        let b = document.createElement('div');
        b.id = 'apxUpdateBanner';
        b.style.cssText = 'position:fixed;left:50%;bottom:1rem;transform:translateX(-50%);z-index:2147483280;background:#1e1b4b;border:1px solid #6366f1;color:#e0e7ff;font:700 .78rem system-ui,sans-serif;padding:.5rem .75rem;border-radius:.6rem;display:flex;gap:.6rem;align-items:center;box-shadow:0 8px 30px rgba(0,0,0,.6);max-width:calc(100vw - 2rem)';
        b.innerHTML = `<span>A new version of APX is ready (${v}).</span><button style="background:#4f46e5;color:#fff;border:0;border-radius:.4rem;padding:.3rem .6rem;font-weight:800;cursor:pointer">Reload</button><button aria-label="Later" style="background:none;border:0;color:#a5b4fc;cursor:pointer;font-weight:800">✕</button>`;
        let [reload, later] = b.querySelectorAll('button');
        reload.onclick = () => { let u = new URL(location.href); u.searchParams.set('apx', v.replace(/^v/, '')); location.replace(u.toString()); };
        later.onclick = () => b.remove();
        document.body.appendChild(b);
    }
    // APX moved (the old address's version.json says { movedTo: 'https://playapx.com' }): same page, new home
    function movedUrl(j) {
        try {
            if (!j || !j.movedTo) return null;
            let to = new URL(j.movedTo);
            if (to.origin === location.origin) return null;
            let u = new URL(location.pathname.replace(/^.*\//, '/') + location.search + location.hash, to.origin);
            u.searchParams.set('apxmoved', '1');
            return u.toString();
        } catch (e) { return null; }
    }
    function movedBanner(url) {
        if (document.getElementById('apxMovedBanner')) return;
        let b = document.createElement('div');
        b.id = 'apxMovedBanner';
        b.style.cssText = 'position:fixed;left:50%;bottom:1rem;transform:translateX(-50%);z-index:2147483280;background:#052e2b;border:1px solid #10b981;color:#d1fae5;font:700 .78rem system-ui,sans-serif;padding:.5rem .75rem;border-radius:.6rem;display:flex;gap:.6rem;align-items:center;box-shadow:0 8px 30px rgba(0,0,0,.6);max-width:calc(100vw - 2rem)';
        b.innerHTML = `<span>APX has moved to ${esc(new URL(url).host)}.</span><button style="background:#059669;color:#fff;border:0;border-radius:.4rem;padding:.3rem .6rem;font-weight:800;cursor:pointer">Go there</button>`;
        b.querySelector('button').onclick = () => location.replace(url);
        document.body.appendChild(b);
    }
    function recheck(reloadNow) {
        if (!/^https?:/.test(location.protocol)) return;
        fetch('version.json?t=' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(j => {
            let mv = movedUrl(j); if (mv) { movedBanner(mv); return; }
            if (!j || !j.version || j.version === LATEST.version) return;
            let typing = document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
            if (reloadNow && !typing) { let u = new URL(location.href); u.searchParams.set('apx', j.version.replace(/^v/, '')); location.replace(u.toString()); }
            else updateBanner(j.version);
        }).catch(() => { });
    }
    let hiddenAt = 0;
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) { hiddenAt = Date.now(); return; }
        if (hiddenAt && Date.now() - hiddenAt > 60000) recheck(true);   // back after a while: pick up any update
    });
    setInterval(() => { if (!document.hidden) recheck(false); }, 600000);
    function checkForUpdate() {
        if (!/^https?:/.test(location.protocol)) return;
        fetch('version.json?t=' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(j => {
            let mv = movedUrl(j); if (mv) { location.replace(mv); return; }
            if (!j || !j.version || j.version === LATEST.version) return;
            let key = 'apxReloadedFor';
            let tried = null; try { tried = sessionStorage.getItem(key); } catch (e) { }
            if (tried === j.version) return;   // already tried once this session: don't loop
            try { sessionStorage.setItem(key, j.version); } catch (e) { }
            let u = new URL(location.href);
            u.searchParams.set('apx', j.version.replace(/^v/, ''));
            location.replace(u.toString());
        }).catch(() => { });
    }

    window.apxPatchNotes = { show, latest: LATEST.version, notes: NOTES };
    let go = () => { hookLabels(); autoShow(); checkForUpdate(); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
