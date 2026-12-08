// ============================================================
// APX Character Sheet — Core State & Generic UI Plumbing
// ============================================================
// Build version: year.month.day.HHMM (24-hr, update each release)
window.APX_VERSION = 'v2026.12.7.2137';

        window.state = getInitialState();

        let calc = {
            scores: {}, mods: {}, skills: {},
            ac: 10, dr: 0, er: 0, speed: 3,
            maxRestDice: 5, restDieStep: "d6", carryCap: 150, maxAp: 6, init: 10,
            sizeMultBoost: 0, wtBoost: 0, lucAc: false, useIntInit: false,
            bonusMeleeAtk: 0, bonusMeleeDmg: 0, bonusRangedAtk: 0, bonusRangedDmg: 0,
            hasArmorDisadvantage: false, maxHpPenalty: 0
        };

        // ------------------------------------------------------------------
        // Undo / Redo
        // ------------------------------------------------------------------
        // Snapshot-based rather than action-based: this app mutates
        // window.state directly from dozens of files with no central
        // dispatcher, so there's no single choke point to hook per-action
        // undo into. Instead, a capture-phase listener on click/change
        // snapshots state right before whatever handler is about to run,
        // deduped against the last snapshot so non-mutating clicks (opening
        // a modal, hitting Cancel) don't pollute the stack.
        //
        // Critical: clicks on the Undo/Redo buttons themselves must NOT be
        // snapshotted. Missing this was the root cause of undo silently
        // corrupting after one step -- clicking Undo would snapshot the
        // current (already-restored) state as if it were a new action,
        // throwing off every subsequent undo/redo's sense of "top of stack".
        let undoStack = [];
        let redoStack = [];
        // A different character was opened (or a new one started): its history starts empty,
        // so Undo can never bring back the previous character's sheet
        window.apxClearUndo = function() {
            undoStack.length = 0; redoStack = [];
            if (typeof window.updateUndoRedoButtons === 'function') window.updateUndoRedoButtons();
        };
        window.appSettings = window.appSettings || { undoHistorySize: 60, theme: 'modern' };
        // App-level preferences (undo history size, visual theme) are
        // deliberately kept separate from window.state -- they're a
        // browser/user preference, not part of any individual character,
        // so they persist via localStorage instead of the roster's
        // save/load system and are never touched by undo/redo.
        try {
            let saved = JSON.parse(localStorage.getItem('apxAppSettings') || 'null');
            if (saved) window.appSettings = Object.assign(window.appSettings, saved);
            // apxTheme is the single source of truth for the active theme --
            // both the landing page and the in-app selector write here, so
            // there's no merging logic needed; just read it directly.
            var storedTheme = localStorage.getItem('apxTheme');
            if (storedTheme) window.appSettings.theme = storedTheme;
        } catch (e) { /* corrupt or inaccessible storage -- fall back to defaults */ }

        function apxSaveAppSettings() {
            try {
                localStorage.setItem('apxAppSettings', JSON.stringify(window.appSettings));
                localStorage.setItem('apxTheme', window.appSettings.theme);
            } catch (e) { /* storage unavailable (private browsing, etc.) -- setting still applies for this session */ }
        }
        window.setUndoHistorySize = function(val) {
            window.appSettings.undoHistorySize = Math.max(10, parseInt(val) || 60);
            document.getElementById('undoHistoryValue').innerText = window.appSettings.undoHistorySize;
            apxSaveAppSettings();
        };
        window.setTheme = function(val) {
            window.appSettings.theme = val;
            document.documentElement.setAttribute('data-theme', val);
            apxSaveAppSettings();
        };
        window.applyAppSettingsToUI = function() {
            document.documentElement.setAttribute('data-theme', window.appSettings.theme);
            let slider = document.getElementById('undoHistorySlider');
            let sliderLabel = document.getElementById('undoHistoryValue');
            let themeSel = document.getElementById('themeSelector');
            if (slider) slider.value = window.appSettings.undoHistorySize;
            if (sliderLabel) sliderLabel.innerText = window.appSettings.undoHistorySize;
            if (themeSel) themeSel.value = window.appSettings.theme;
        };
        window.applyAppSettingsToUI();

        function apxIsUndoRedoControl(target) {
            return !!(target && target.closest && target.closest('#btnUndo, #btnRedo, .undo-redo-cluster, #settingsModal'));
        }

        // Two-phase capture: record state on the way IN (capture phase,
        // before whatever handler is about to run), then only actually
        // commit it to the undo stack on the way back OUT (bubble phase,
        // after that handler has finished) if state genuinely changed.
        // This is what keeps opening/canceling a menu -- or any click that
        // doesn't touch window.state at all -- out of the undo log,
        // rather than the old approach of always recording the very first
        // click seen (since an empty stack has nothing to de-duplicate
        // against yet).
        // ------------------------------------------------------------------
        // Instant tooltips (data-tip="...") -- portaled to document.body
        // rather than a CSS ::after pseudo-element, because ::after is
        // positioned relative to its own element and gets silently
        // clipped by any scrolling ancestor with overflow:hidden/auto --
        // no z-index can fix that, since it's a containing-block/overflow
        // issue, not a stacking one. Rendering the tooltip as a real,
        // body-level element and positioning it with getBoundingClientRect
        // sidesteps that entirely.
        // ------------------------------------------------------------------
        (function() {
            let tooltipEl = null;
            function showTooltip(target) {
                let text = target.getAttribute('data-tip');
                if (!text) return;
                hideTooltip();
                tooltipEl = document.createElement('div');
                tooltipEl.className = 'apx-portal-tooltip';
                tooltipEl.textContent = text;
                tooltipEl.style.cssText = 'position:fixed; background:var(--c-surface2); color:var(--c-text); border:1px solid var(--c-border2); padding:5px 8px; border-radius:4px; font-size:10px; font-family:var(--c-body-ui-font, var(--c-font)); max-width:300px; width:max-content; white-space:pre-line; z-index:99999; pointer-events:none; box-shadow:0 4px 10px rgba(0,0,0,0.5); text-align:left; line-height:1.3;';
                document.body.appendChild(tooltipEl);
                let rect = target.getBoundingClientRect();
                let tipRect = tooltipEl.getBoundingClientRect();
                let left = rect.left + rect.width / 2 - tipRect.width / 2;
                left = Math.max(4, Math.min(left, window.innerWidth - tipRect.width - 4));
                let top = rect.top - tipRect.height - 8;
                if (top < 4) top = rect.bottom + 8; // flip below when there's no room above
                tooltipEl.style.left = left + 'px';
                tooltipEl.style.top = top + 'px';
            }
            function hideTooltip() {
                if (tooltipEl) { tooltipEl.remove(); tooltipEl = null; }
            }
            document.addEventListener('mouseover', function(e) {
                let target = e.target.closest && e.target.closest('[data-tip]');
                if (target) showTooltip(target);
            });
            document.addEventListener('mouseout', function(e) {
                let target = e.target.closest && e.target.closest('[data-tip]');
                if (target) hideTooltip();
            });
            document.addEventListener('scroll', hideTooltip, true);
            document.addEventListener('click', hideTooltip, true);
        })();

        let pendingUndoSnapshot = null;
        function apxCaptureBeforeState(e) {
            if (e && apxIsUndoRedoControl(e.target)) { pendingUndoSnapshot = null; return; }
            pendingUndoSnapshot = JSON.stringify(window.state);
        }
        function apxCommitUndoSnapshotIfChanged() {
            if (pendingUndoSnapshot === null) return;
            let before = pendingUndoSnapshot;
            pendingUndoSnapshot = null;
            let after = JSON.stringify(window.state);
            if (after === before) return; // nothing actually changed -- e.g. opening/canceling a menu
            if (undoStack.length === 0 || undoStack[undoStack.length - 1] !== before) {
                undoStack.push(before);
                let cap = window.appSettings.undoHistorySize || 60;
                while (undoStack.length > cap) undoStack.shift();
                redoStack = []; // a fresh action invalidates whatever redo history existed
                window.updateUndoRedoButtons();
            }
        }
        document.addEventListener('click', apxCaptureBeforeState, true);
        document.addEventListener('click', apxCommitUndoSnapshotIfChanged, false);
        document.addEventListener('change', apxCaptureBeforeState, true);
        document.addEventListener('change', apxCommitUndoSnapshotIfChanged, false);

        function apxRestoreState(json) {
            let restored = JSON.parse(json);
            Object.keys(window.state).forEach(k => delete window.state[k]);
            Object.assign(window.state, restored);
            // Any open modal's own step/wizard UI (which lives outside
            // window.state) could now be referencing data that no longer
            // matches -- close them rather than risk a stale form silently
            // overwriting the just-restored values on its next save.
            document.querySelectorAll('.modal-overlay.active').forEach(m => m.classList.remove('active'));
            window._apxInvForge = null;
            window.recalculateMath();
            window.updateUndoRedoButtons();
        }

        // With undo/redo-button clicks excluded from snapshotting, the top
        // of undoStack always genuinely reflects "state right before the
        // last real action" -- no defensive double-popping needed.
        window.performUndo = function() {
            if (undoStack.length === 0) return;
            let currentJson = JSON.stringify(window.state);
            let target = undoStack.pop();
            redoStack.push(currentJson);
            apxRestoreState(target);
        };
        window.performRedo = function() {
            if (redoStack.length === 0) return;
            let currentJson = JSON.stringify(window.state);
            let target = redoStack.pop();
            undoStack.push(currentJson);
            apxRestoreState(target);
        };
        window.updateUndoRedoButtons = function() {
            let undoBtn = document.getElementById('btnUndo');
            let redoBtn = document.getElementById('btnRedo');
            if (undoBtn) undoBtn.disabled = undoStack.length === 0;
            if (redoBtn) redoBtn.disabled = redoStack.length === 0;
        };
        document.addEventListener('keydown', (e) => {
            let z = e.key === 'z' || e.key === 'Z';
            let y = e.key === 'y' || e.key === 'Y';
            if ((e.ctrlKey || e.metaKey) && z && !e.shiftKey) {
                e.preventDefault();
                window.performUndo();
            } else if ((e.ctrlKey || e.metaKey) && ((z && e.shiftKey) || y)) {
                e.preventDefault();
                window.performRedo();
            }
        });

        window.setInitStat = function(stat, checked) {
            if (!checked) {
                // Exactly one must always be selected -- unchecking the
                // active one without picking a replacement isn't
                // meaningful, so just re-check it.
                document.getElementById('initStat' + stat).checked = true;
                return;
            }
            window.updateState('initStat', stat);
            window.syncInitStatCheckboxes();
        };
        // revert: only from recalculateMath, where calc is this character's, just worked out. (Loading a character ran this
        // with the numbers from before it was recalculated, so Tactical Mind looked missing and INT went back to AGI.)
        window.syncInitStatCheckboxes = function(revert) {
            if (revert === true && window.state.initStat === 'INT' && !calc.useIntInit) {
                // Tactical Mind was removed (perk sold, undo, etc.) while INT
                // was selected -- revert rather than silently keep using an
                // Initiative stat the character can no longer actually use.
                window.state.initStat = 'AGI';
            }
            ['AGI', 'PER', 'INT'].forEach(s => {
                let box = document.getElementById('initStat' + s);
                if (box) box.checked = (window.state.initStat === s);
            });
            let intBox = document.getElementById('initStatINT');
            if (intBox) intBox.disabled = !calc.useIntInit;
        };

        window.openModal = function(id) {
            document.getElementById(id).classList.add('active');
            if(id === 'perkModal') window.renderPerkList();
            if(id === 'ancestryModal') window.syncAncestryWizard();
            if(id === 'spendXpModal') window.updateXpCosts();
            if(id === 'settingsModal') window.applyAppSettingsToUI();
            if(id === 'originModal') window.syncOriginWizard();
        }
        
        window.closeModal = function(id) {
            if (id === 'itemDetailModal' && window._itemDetailIdx !== null && window._itemDetailIdx !== undefined) {
                let item = window.state.items[window._itemDetailIdx];
                if (item && item.isConsumable && item.chargesRemaining <= 0) {
                    if ((parseInt(item.ct) || 1) > 1) { item.ct = (parseInt(item.ct) || 1) - 1; item.chargesRemaining = item.charges; }   // next one in the stack
                    else window.state.items.splice(window._itemDetailIdx, 1);
                    window.recalculateMath();
                }
                window._itemDetailIdx = null;
            }
            document.getElementById(id).classList.remove('active');
            // A weapon taken out of the inventory for the Weapon Forge goes back there (js/apx-repair.js)
            if (id === 'weaponForgeModal' && window._apxInvForge) setTimeout(() => window.apxInvForgeClosed && window.apxInvForgeClosed(), 0);
        }

        window.updateState = function(key, val) {
            window.state[key] = val;
            window.recalculateMath();
        }

        // Parses a typed math-input string ("+3", "-80", "2500", etc.) into
        // a final numeric result relative to currentValue, with the same
        // safety fixes: "+X"/"-X" adds/subtracts as a delta rather than
        // string-concatenating, and leading zeros are stripped so digit
        // strings like "00002500" never get silently misread as a legacy
        // octal literal (00002500 -> 1344, not 2500) by the expression
        // evaluator below. Returns null if the input doesn't parse.
        // Sums a +/- expression like "10-3+2" without ever evaluating it as code.
        // Signs combine ("5--3" = 8), a trailing/dangling operator is ignored ("10-" = 10),
        // and numbers are read in base 10 (so "0025" is 25). Returns null if there are no digits.
        function apxSumExpression(str) {
            let s = String(str || '').replace(/\s+/g, '');
            if (!/\d/.test(s)) return null;
            let total = 0, sign = 1, num = '';
            for (let ch of s) {
                if (ch >= '0' && ch <= '9') { num += ch; continue; }
                if (num) { total += sign * parseInt(num, 10); num = ''; sign = 1; }
                if (ch === '-') sign = -sign;          // '+' keeps the current sign
            }
            if (num) total += sign * parseInt(num, 10);
            return total;
        }
        window.parseMathExpression = function(rawValue, currentValue) {
            let cleanVal = String(rawValue ?? '').replace(/[^0-9\+\-\s]/g, '').trim();
            if (cleanVal === "") return 0;
            let value = apxSumExpression(cleanVal);
            if (value === null) return null;                     // e.g. just "-" or "+"
            if (cleanVal.startsWith('+') || cleanVal.startsWith('-')) {
                return (currentValue || 0) + value;              // "+3" / "-8" adjust the current value
            }
            return value;                                        // "25" / "10-3" set it
        };

        // ── Shared HP rule (character sheet AND GM initiative tracker) ──────
        //   "-N"  → damage: Temp HP absorbs it first, any leftover comes off HP (min 0)
        //   "+N"  → healing: HP only, capped at max. Temp HP untouched.
        //   "N"   → set HP to N (capped). Temp HP untouched.
        // Returns {currentHp, tempHp} or null if the input doesn't parse.
        // Can't regain Hit Points (the Can't Regain HP condition, Suffocating): the condition's name, or ''
        window.apxNoHealCond = function(ids) {
            ids = ids || [];
            let c = ['noheal', 'suffocating'].find(x => ids.includes(x));
            return c ? (c === 'noheal' ? "Can't Regain HP" : 'Suffocating') : '';
        };
                window.apxApplyHpInput = function(raw, cur, temp, max) {
            let clean = String(raw ?? '').replace(/[\u2212\u2012\u2013\u2014\uFE63\uFF0D]/g, '-').replace(/\uFF0B/g, '+').replace(/[^0-9\+\-\s]/g, '').trim();   // (phone keyboards' dashes are minus signs)
            if (clean === '') return null;
            cur = Number(cur) || 0; temp = Math.max(0, Number(temp) || 0);
            let cap = v => Math.max(0, (max !== null && max !== undefined) ? Math.min(max, v) : v);
            if (clean.startsWith('-') || clean.startsWith('+')) {
                let delta = window.parseMathExpression(clean, 0);
                if (delta === null || isNaN(delta)) return null;
                if (delta < 0) {
                    let dmg = -delta, fromTemp = Math.min(temp, dmg);
                    return { currentHp: cap(cur - (dmg - fromTemp)), tempHp: temp - fromTemp };
                }
                return { currentHp: cap(cur + delta), tempHp: temp };
            }
            let r = window.parseMathExpression(clean, cur);
            if (r === null || isNaN(r)) return null;
            return { currentHp: cap(r), tempHp: temp };
        };

        // Your defences by damage type (DR, ER, resistances +, vulnerabilities −, immunities)
        window.apxMyDefense = function() {
            let st = window.state || {}, def = { dr: (typeof calc !== 'undefined' && calc.dr) || 0, er: (typeof calc !== 'undefined' && calc.er) || 0, res: {}, immune: [] };
            let N = t => (window.APXDamage && window.APXDamage.norm(t)) || t;
            (st.ancestryEnvResistances || []).forEach(e => { if (!e.type) return; if (e.immune) def.immune.push(N(e.type)); else def.res[N(e.type)] = (def.res[N(e.type)] || 0) + 5; });
            (st.ancestryEnvVulnerabilities || []).forEach(e => { if (e.type) def.res[N(e.type)] = (def.res[N(e.type)] || 0) - 5; });
            ((typeof calc !== 'undefined' && calc.customItemErBonuses) || []).forEach(b => { if (b.type) def.res[N(b.type)] = (def.res[N(b.type)] || 0) + (b.amount || 0); });
            def.halfBypass = ((st.perks || {}).con_ironclad || 0) >= 4;
            (window.apxPowerBuffImmune ? window.apxPowerBuffImmune(st) : []).forEach(t => def.immune.push(N(t)));   // (a power made you immune)
            (st.powerBuffs || []).forEach(b => Object.entries(b.res || {}).forEach(([t, n]) => { def.res[N(t)] = (def.res[N(t)] || 0) + (parseInt(n) || 0); }));   // (a power's Resistance)
            // A Conduit Exo-Suit's Breach: +5 ER against each of its Energy types
            let ex = (typeof calc !== 'undefined' && calc.exo) || null;
            ((ex && ex.breach) || []).forEach(t => { def.res[N(t)] = (def.res[N(t)] || 0) + 5; });
            if (ex && ex.nullifier) (ex.breach || []).forEach(t => def.immune.push(N(t)));   // (and Nullifier: Immunity to them)
            return def;
        };
        // Wound Threshold out of combat (no fight running in your world, or no world): one hit past it, after DR/ER and
        // Temp HP, asks for the CON save here. DC 10 or half the damage, whichever is higher; on a failure, pick the
        // limb that's Wounded (your GM's call, from what hit you). Out of combat it can be ignored.
        window.apxLocalWoundCheck = async function(hpDmg) {
            let wt = typeof calc !== 'undefined' ? calc.woundThreshold : null;
            if (!(hpDmg > 0) || wt == null || hpDmg <= wt || !window.APXDice || !window.APXDice.ask) return;
            let dc = Math.max(10, Math.floor(hpDmg / 2));
            let ans = await window.APXDice.ask('Wound Threshold', `You took ${hpDmg} damage in one hit, more than your Wound Threshold (${wt}). Make a DC ${dc} CON save to resist being wounded. Out of combat, you can ignore it.`,
                [['ignore', 'Ignore Wound Threshold'], ['roll', `Roll CON save (DC ${dc})`, 'pri']]);
            if (ans !== 'roll') { window.APXDice.notify(`Wound Threshold ignored (${hpDmg} damage, out of combat).`, { kind: 'note' }); return; }
            let el = document.querySelector(`[data-apx-roll*='"kind":"save"'][data-apx-roll*='"attr":"CON"']`), spec = {};
            try { spec = el ? JSON.parse(el.getAttribute('data-apx-roll')) : {}; } catch (e) { spec = {}; }
            delete spec.type;
            let wounded = null, picking = false, picked = false;
            let pickLimb = async () => {
                if (picking || picked) return; picking = true;
                let slots = window.calcWoundedSlots ? window.calcWoundedSlots() : ['Head', 'Torso', 'Left Arm', 'Right Arm', 'Left Leg', 'Right Leg'];
                let pick = await window.APXDice.ask('Wounded', 'Your CON save failed: which limb is Wounded? (Your GM decides, from what hit you.)', slots.map(l => [l, l, '']), { grid: true });
                picking = false;
                if (!pick || picked) return;
                picked = true;
                let had = (window.state.woundedLimbs || []).includes(pick);
                wounded = had ? null : pick;   // (only a new Wound can be taken back by a Luck reroll)
                if (had && pick === 'Torso' && window.apxAddTorsoWound) window.apxAddTorsoWound();   // a Torso stacks: one more extra damage die
                else if (had && window.apxPermanentInjury) { window.APXDice.notify(`Your ${pick} was Wounded again: a Permanent Injury. Choose the attribute it lowers.`, { kind: 'warn', open: true }); window.apxPermanentInjury(pick); }
                else if (window.toggleWoundedLimb) window.toggleWoundedLimb(pick, true);
                window.recalculateMath?.(); window.scheduleAutoSave?.(true);
            };
            window.APXDice.check(Object.assign({ bonus: 0 }, spec, { kind: 'save', attr: 'CON', label: `CON save: Wound Threshold (DC ${dc})`, who: window.state?.name || '',
                onResult: r => {
                    let ok = !r.autoFail && r.total >= dc;
                    if (ok) {
                        // (a Luck reroll that saves it: the Wound comes off again)
                        if (wounded) { let w = wounded; wounded = null; picked = false; if (window.toggleWoundedLimb) window.toggleWoundedLimb(w, false, true); window.recalculateMath?.(); window.scheduleAutoSave?.(true); return `Saved (DC ${dc}): your ${w} isn't Wounded after all.`; }
                        return `Saved (DC ${dc}): not wounded.`;
                    }
                    setTimeout(pickLimb, 0);
                    return `Failed (DC ${dc}): a limb is Wounded.`;
                } }));
        };
        window.handleMathInput = function(stateKey, inputEl) {
            let val = inputEl.value;
            try {
                if (stateKey === 'currentHp') {
                    // Damage goes through Temp HP first (same rule as the GM tracker)
                    let vitalHpRank = window.state.perks['con_vitality'] || 0;
                    let maxHp = Math.max(5, (calc.scores.CON * 5) + (vitalHpRank * 5) + window.state.xpHpBought - calc.maxHpPenalty);
                    // "-N": damage in full. Your DR/ER, resistances and immunities reduce it, by the damage
                    // type of what just attacked you (from the GM's tracker), "-8 fire", or a quick choice.
                    // ("-9", "-9 fire", or "35-9" typed after the 35 already there; phone dashes count)
                    let pe = window.APXDamage && window.APXDamage.parseHpEntry ? window.APXDamage.parseHpEntry(val, window.state.currentHp) : null;
                    let dm = pe ? [null, String(pe.raw), pe.typed ? pe.types.join(' ') : undefined] : null;
                    if (dm && window.APXDamage && !inputEl._apxMitigated) {
                        let raw = parseInt(dm[1], 10);
                        let atk = window._pwLastNpcAtk;
                        let fresh = window.apxPwAtkFresh ? window.apxPwAtkFresh(atk) : false;
                        // Only a type you typed ("-9 fire") skips the question. The attack the GM just rolled
                        // (if any) is offered first, but it might not be what hit you, so you're always asked.
                        let types = dm[2] ? window.APXDamage.parts(dm[2]) : [];
                        let def = window.apxMyDefense();
                        let useAtk = false;
                        let finish = (t) => {
                            if (!t) { window.apxRefreshHpInputs?.(); return; }
                            let nl = !!(pe.nonlethal || t.nonlethal);   // non-lethal: 0 HP knocks you out instead
                            useAtk = !!(t.fromSuggest && fresh);
                            let eff = window.apxEffectiveConditions ? window.apxEffectiveConditions(window.state.conditions || [], window.state).map(c => c.id) : [];
                            let res = (window.APXDamage.throughTemp ? window.APXDamage.throughTemp.bind(null, raw, window.state.tempHp || 0) : window.APXDamage.mitigate.bind(null, raw))(t, def, { ignore: useAtk ? window.APXDamage.ignoreOf(atk) : null, bypassPool: eff.includes('incapacitated'), halfBypass: def.halfBypass });
                            // Tearing (the attack's weapon): at least 2 damage per damage die, whatever DR/ER take off
                            if (useAtk && (atk.props || []).includes('tearing')) {
                                let nd = 0; String(atk.dice || '').replace(/(\d*)d\d+/gi, (m, k) => { nd += parseInt(k || '1', 10); return m; });
                                let fl = 2 * Math.max(1, nd);
                                if (res.dmg < fl) res = Object.assign({}, res, { dmg: fl, text: `${res.text}, raised to ${fl} (Tearing: at least 2 per damage die)` });
                            }
                            if (useAtk) (window._pwUsedAtk = window._pwUsedAtk || {})[atk.id] = true;
                            let r2 = window.apxApplyHpInput('-' + res.dmg, window.state.currentHp, window.state.tempHp, maxHp);
                            if (!r2) return;
                            // Tell the GM first (their tracker turns it into a hit: extra dice, reactions, saves),
                            // even when it comes to 0
                            window.apxOnRollEvent?.({ id: 'dmg' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), kind: 'damage', label: 'Damage',
                                raw, types: t.slice(), ignoreRes: !!t.ignoreRes, nonlethal: nl || undefined, dmg: res.dmg, hpDmg: res.dmg - Math.min(Math.max(0, window.state.tempHp || 0), res.dmg), tempBefore: Math.max(0, window.state.tempHp || 0), text: res.text, atkId: useAtk ? atk.id : null, hpAfter: r2.currentHp, tempAfter: r2.tempHp,
                                wtLocal: !window._pwCombatCode || undefined });   // (out of combat this sheet asks for the Wound Threshold save itself)
                            let exoHit = res.dmg - Math.min(Math.max(0, window.state.tempHp || 0), res.dmg);
                            window.state.tempHp = r2.tempHp;
                            window.updateState('currentHp', r2.currentHp);
                            window.apxRefreshHpInputs?.();
                            // An Exo-Suit's Power Core overloads on a Critical Hit, or when one hit (past Temp HP) is over the Wound Threshold
                            window.apxExoOnDamage?.(exoHit, calc.woundThreshold, !!(useAtk && atk && atk.crit));
                            // (Concentration saves, a beneficial power's Damage Interrupt: js/apx-power-world.js)
                            if (res.dmg > 0) setTimeout(() => window.apxOnSelfDamage?.(res.dmg), 0);
                            // Out of combat: a hit past your Wound Threshold still asks for its CON save (in combat, your GM's tracker asks)
                            if (exoHit > 0 && !window._pwCombatCode) setTimeout(() => window.apxLocalWoundCheck?.(exoHit), 60);
                            window.scheduleAutoSave?.();
                            if (nl && r2.currentHp <= 0 && !(window.state.conditions || []).includes('unconscious') && typeof window.toggleCondition === 'function') { window.state.koNonlethal = true; window.toggleCondition('unconscious', true); }
                            window.APXDice?.notify(`Damage${useAtk ? ` from ${atk.by}'s ${atk.label}` : ''}: ${res.text}${nl ? ' (non-lethal)' : ''}.${nl && r2.currentHp <= 0 ? ' You\'re knocked out: Unconscious, not Bleeding Out.' : ''}`, { kind: res.dmg ? 'warn' : 'note' });
                        };
                        if (types.length) { if (pe.nonlethal) types.nonlethal = true; finish(types); }
                        else {
                            let suggest = fresh && atk.dmgType ? { types: window.APXDamage.parts(atk.dmgType), label: `${atk.by}'s ${atk.label}` } : null;
                            window.APXDamage.askType(`${raw} damage`, `What kind of damage is it? It's reduced by your DR ${def.dr} (physical) or ER ${def.er} (energy), plus any resistance or immunity.${suggest ? ` The first button is the attack your GM just rolled (${suggest.label}).` : ''} Tip: type "-${raw} fire" to skip this.`, def, { suggest, nonlethal: pe.nonlethal }).then(finish);
                        }
                        return;
                    }
                    let r = window.apxApplyHpInput(val, window.state.currentHp, window.state.tempHp, maxHp);
                    if (!r) throw new Error('unparseable');
                    // Can't regain Hit Points: healing does nothing (Temp HP still works, in its own box)
                    let nh = r.currentHp > (window.state.currentHp || 0) && window.apxNoHealCond(window.apxEffectiveConditions ? window.apxEffectiveConditions(window.state.conditions || [], window.state).map(c => c.id) : (window.state.conditions || []));
                    if (nh) { window.APXDice?.notify(`You're ${nh === 'Suffocating' ? 'Suffocating' : 'under Can\'t Regain HP'}: you can't regain Hit Points.`, { kind: 'warn', open: true }); window.apxRefreshHpInputs?.(); return; }
                    window.state.tempHp = r.tempHp;
                    window.updateState('currentHp', r.currentHp);
                    window.apxRefreshHpInputs?.();
                    return;
                }
                // Temp HP box: "-N" is damage, same as the HP box (Temp HP takes it first anyway), so it
                // gets its damage type (the attack's, "-8 fire", or the quick choice) and your DR/ER
                if (stateKey === 'tempHp' && window.APXDamage && window.APXDamage.parseHpEntry) {
                    let pt = window.APXDamage.parseHpEntry(val, window.state.tempHp || 0);
                    if (pt) {
                        inputEl.value = window.state.tempHp || '';
                        window.handleMathInput('currentHp', { value: '-' + pt.raw + (pt.typed ? ' ' + pt.types.join(' ') : '') });
                        return;
                    }
                }
                let result = window.parseMathExpression(val, window.state[stateKey]);
                if (result === null) throw new Error('unparseable');
                if (stateKey === 'tempHp' && result < 0) {
                    // Temp HP can never go negative. Any negative overflow
                    // comes out of current HP instead, same as it would in
                    // play (Temp HP absorbs damage first; once it's gone,
                    // the rest hits real HP).
                    let overflow = result; // negative
                    let vitalHpRank = window.state.perks['con_vitality'] || 0;
                    let maxHp = Math.max(5, (calc.scores.CON * 5) + (vitalHpRank * 5) + window.state.xpHpBought - calc.maxHpPenalty);
                    window.state.currentHp = Math.max(0, Math.min(maxHp, (window.state.currentHp || 0) + overflow));
                    result = 0;
                }
                if (['fatigue', 'restDice', 'luckPts', 'unspentXp'].includes(stateKey)) {
                    result = Math.max(0, result);
                }
                // Temporary Hit Points don't stack: gaining more ("+5") while you have some asks which total to keep
                let oldTemp = window.state.tempHp || 0;
                if (stateKey === 'tempHp' && /^\s*\+/.test(val) && oldTemp > 0 && result > oldTemp && window.APXDice && APXDice.ask) {
                    let gain = result - oldTemp;
                    inputEl.value = oldTemp;
                    APXDice.ask('Temporary Hit Points', `Temporary Hit Points don't stack. You have ${oldTemp}: keep them, or take the new ${gain}?`,
                        [['new', `Take the new ${gain}`, gain > oldTemp ? 'pri' : ''], ['keep', `Keep ${oldTemp}`, gain > oldTemp ? '' : 'pri']]).then(a => {
                        if (a === 'new') { window.updateState('tempHp', gain); window.apxRefreshHpInputs?.(); }
                        else inputEl.value = window.state.tempHp || 0;
                    });
                    return;
                }

                window.updateState(stateKey, result);
                if (stateKey === 'tempHp') window.apxRefreshHpInputs?.();  // overflow may have changed HP
            } catch(e) {
                inputEl.value = window.state[stateKey];
            }
        };

        // ── AP tracker ─────────────────────────────────────────────
        // Unspent AP carries over between turns with no cap. The tracker shows
        // your AP plus one empty stored pip, and grows as the pool fills.
        // "New Turn" adds your AP; pips beyond your AP are stored AP.
        function apxApMax() { return Math.max(0, calc.maxAp || 0); }
        function apxApCurrent() {
            let max = apxApMax();
            let cur = window.state.apCurrent;
            if (cur === undefined || cur === null) cur = max - Math.max(0, window.state.apUsed || 0);   // older sheets
            return Math.max(0, Math.floor(Number(cur) || 0));
        }
        function apxSetAp(v) {
            window.state.apCurrent = Math.max(0, Math.floor(Number(v) || 0));
            delete window.state.apUsed;
            window.apxRenderApPips();
            window.scheduleAutoSave?.(true);   // (your GM's tracker shows your AP: it goes out quickly)
        }
        window.apxApCurrent = apxApCurrent;
        window.apxRenderApPips = function() {
            let box = document.getElementById('apPips'); if (!box) return;
            let max = apxApMax(), cur = apxApCurrent();
            let lEl = document.getElementById('dispApLeft'); if (lEl) { lEl.innerText = cur; lEl.className = 'text-2xl font-black ' + (cur === 0 ? 'text-red-400' : cur > max ? 'text-cyan-300' : 'text-blue-400'); }
            let mv = Math.max(0, parseInt(window.state.apMove) || 0);   // (a power's AP for movement only, this turn)
            box.innerHTML = Array.from({ length: Math.min(500, Math.max(max, cur) + 1) }, (_, i) => {
                let filled = i < cur, stored = i >= max;
                return `<button onclick="window.apxClickApPip(${i})" title="${filled ? 'Spend' : 'Add'} AP${stored ? ' (stored from earlier turns)' : ''}" style="width:9px;height:9px;border-radius:50%;padding:0;border:1px ${stored ? 'dashed #67e8f9' : 'solid #60a5fa'};background:${filled ? (stored ? '#06b6d4' : '#3b82f6') : 'transparent'};cursor:pointer;${i === max ? 'margin-left:3px;' : ''}"></button>`;
            }).join('') + (mv ? `<span data-ap-move title="AP from a power that can only be spent on movement (Move, Jump, dragging your token). It's used first when you move, and doesn't carry over to your next turn." style="margin-left:5px;font-size:10px;font-weight:800;color:#86efac;white-space:nowrap">+${mv} move</span>` : '');
        };
        // Clicking a filled pip spends down to it; clicking an empty one fills up to it
        window.apxClickApPip = function(i) {
            let cur = apxApCurrent();
            apxSetAp(i < cur ? i : i + 1);
        };
        window.apxSpendAp = function(n) { apxSetAp(apxApCurrent() - n); };
        // Start of your turn: gain your AP on top of whatever you saved (no cap)
        window.apxResetAp = function() { apxSetAp(apxApCurrent() + apxApMax()); };
        window.apxFillAp = function() { apxSetAp(apxApMax()); };
        // The New Turn button: in combat your turn's AP is added automatically when the initiative
        // reaches you, so pressing it again on the same turn asks first (no double AP by accident)
        window.apxNewTurnClick = async function() {
            let ct = window._pwCombatTurn, me = window.apxAuth?.user?.uid;
            if (ct && ct.id && !ct.ended && window._pwCombatCode) {
                let key = ct.id + ':' + (ct.turnNo || 0);
                let mine = ct.playerUid && ct.playerUid === me;
                let msg = mine && window._pwLastTurnKey === key
                    ? `Your AP for this turn (${apxApMax()}) was already added when your turn started. Add another turn's AP anyway?`
                    : !mine ? `It isn't your turn in your GM's initiative. Your AP is added automatically when your turn comes up. Add a turn's AP (${apxApMax()}) anyway?` : null;
                if (msg && window.apxConfirm && !(await window.apxConfirm(msg, { title: 'New Turn', okLabel: 'Add AP', cancelLabel: 'Cancel' }))) return;
            }
            window.apxResetAp();
        };
        window.apxSetApValue = function(v) { apxSetAp(v); };
        // A Stunned character starts its turn with 0 AP (called when your turn comes up)
        // Luck Points −/+ buttons (kept between 0 and your maximum)
        window.apxAdjustLuck = function(d) {
            let st = window.state; if (!st) return;
            let max = (typeof calc !== 'undefined' && calc.maxLuck) || parseInt(document.getElementById('dispMaxLuck')?.innerText) || 99;
            window.updateState('luckPts', Math.max(0, Math.min(max, (st.luckPts || 0) + d)));
            let li = document.getElementById('luckPtsInput'); if (li) li.value = st.luckPts;
        };
        window.apxStunnedTurnStart = function() {
            let st = window.state; if (!st) return;
            let eff = window.apxEffectiveConditions ? window.apxEffectiveConditions(st.conditions || [], st).map(c => c.id) : (st.conditions || []);
            if (!eff.includes('stunned')) return;
            apxSetAp(0);
            if (window.APXDice && window.APXDice.notify) window.APXDice.notify('You are Stunned: you have no AP this turn.', { kind: 'note' });
        };

        // XP history (grants from the GM, with the bonuses this character earned)
        // ── XP log: XP gained (from the GM, with reason, session and date) and XP spent ──
        window.apxLogXpSpend = function(amount, what) {
            if (!window.state || !amount) return;
            let refund = amount < 0;
            (window.state.xpLog = window.state.xpLog || []).unshift({ id: 'sp' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
                type: refund ? 'refund' : 'spent', amount: Math.abs(amount), what: what || '', date: window.apxToday(), t: Date.now() });
            window.apxRenderXpLog?.();
        };
        // Same look as the combat log: one line per entry with a coloured edge
        window.apxXpLogHtml = function() {
            let log = window.state.xpLog || [];
            let esc = t => String(t ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;');
            let cat = c => (typeof XP_CATEGORY_LABELS !== 'undefined' && XP_CATEGORY_LABELS[c]) || c || '';
            if (!log.length) return '<div style="font-size:.72rem;color:var(--c-text-muted);padding:.4rem 0">No XP gained or spent yet.</div>';
            let line = (color, amt, main, meta, desc) => `<div style="border:1px solid var(--c-border);border-left:3px solid ${color};background:var(--c-surface2);border-radius:.45rem;padding:.35rem .55rem;margin-bottom:.3rem;font-size:.74rem;line-height:1.35;color:var(--c-text-dimmer)">
                <div style="display:flex;justify-content:space-between;gap:.5rem"><span style="font-weight:800;color:var(--c-text)">${main}</span><span style="font-weight:900;color:${color};white-space:nowrap">${amt}</span></div>
                ${meta ? `<div style="font-size:.64rem;color:var(--c-text-muted)">${meta}</div>` : ''}
                ${desc ? `<div style="font-size:.7rem;margin-top:.15rem;white-space:pre-wrap">${desc}</div>` : ''}</div>`;
            return log.map(e => {
                if (e.type === 'spent') return line('#f59e0b', `−${e.amount} XP`, 'Spent: ' + esc(e.what), esc(e.date || ''), '');
                if (e.type === 'refund') return line('#38bdf8', `+${e.amount} XP`, 'Refund: ' + esc(e.what), esc(e.date || ''), '');
                return line('#34d399', `+${e.total} XP`, 'Gained: ' + esc(e.name),
                    [esc(cat(e.category)), e.session ? 'Session ' + esc(e.session) : '', esc(e.date || ''), e.bonus ? `${e.base} + ${(e.bonusParts || []).map(p => esc(p.label) + ' ' + p.amount).join(' + ')}` : ''].filter(Boolean).join(' · '),
                    esc(e.desc || ''));
            }).join('');
        };
        window.apxRenderXpLog = function() {
            let el = document.getElementById('spendXpLog');
            if (el) el.innerHTML = window.apxXpLogHtml();
        };
        // The XP Log pop-up: everything gained (with bonuses), spent and refunded, newest first. Styled on its own, so it
        // always looks like the other pop-ups (bordered panel, title bar, ✕), even before the shared dialog styles load.
        window.apxShowXpLog = function() {
            if (window.apxInjectDialogStyles) window.apxInjectDialogStyles();
            document.querySelectorAll('[data-apx-xplog]').forEach(n => n.remove());
            let st = window.state || {}, log = st.xpLog || [];
            let gained = log.filter(e => e && e.type !== 'spent' && e.type !== 'refund').reduce((t, e) => t + (parseInt(e.total) || 0), 0);
            let spent = (parseInt(st.spentXp) || 0), unspent = (parseInt(st.unspentXp) || 0);
            let chip = (label, n, col) => `<span style="display:inline-flex;align-items:baseline;gap:.25rem;background:var(--c-surface2,#0f172a);border:1px solid var(--c-border,#334155);border-radius:.4rem;padding:.15rem .45rem;font-size:.66rem;color:var(--c-text-muted,#94a3b8)">${label} <b style="font-size:.78rem;color:${col}">${n}</b></span>`;
            let back = document.createElement('div');
            back.setAttribute('data-apx-xplog', '1');
            back.style.cssText = 'position:fixed;inset:0;z-index:2147483200;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:16px';
            back.innerHTML = `<div role="dialog" aria-modal="true" style="background:var(--c-surface,#1e293b);border:1px solid var(--c-border2,#475569);border-radius:.75rem;box-shadow:0 20px 60px rgba(0,0,0,.6);width:min(560px,100%);max-height:82vh;display:flex;flex-direction:column;color:var(--c-text,#fff);font-family:var(--c-font,inherit);overflow:hidden">
                <div style="display:flex;align-items:center;gap:.5rem;padding:.7rem .9rem;background:var(--c-surface2,#0f172a);border-bottom:1px solid var(--c-border,#334155)">
                    <div style="font-family:var(--c-heading-font,inherit);font-weight:900;font-size:1rem;flex:1">XP Log</div>
                    <button data-x title="Close" style="background:none;border:none;color:var(--c-text-dimmer,#94a3b8);font-size:1.05rem;font-weight:900;cursor:pointer;line-height:1">✕</button>
                </div>
                <div style="display:flex;flex-wrap:wrap;gap:.35rem;padding:.55rem .9rem 0">${chip('Gained', gained, '#34d399')}${chip('Spent', spent, '#f59e0b')}${chip('Unspent', unspent, '#60a5fa')}</div>
                <div style="overflow-y:auto;flex:1;padding:.6rem .9rem .2rem;font-size:.75rem;color:var(--c-text-dimmer,#cbd5e1)">${window.apxXpLogHtml()}</div>
                <div style="display:flex;justify-content:flex-end;padding:.55rem .9rem .75rem;border-top:1px solid var(--c-border,#334155)">
                    <button data-ok style="background:var(--c-emerald,#059669);color:#fff;border:0;border-radius:.4rem;padding:.45rem 1.1rem;font-size:.78rem;font-weight:800;cursor:pointer">Close</button>
                </div></div>`;
            let close = () => { back.remove(); document.removeEventListener('keydown', onKey, true); };
            let onKey = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } };
            document.addEventListener('keydown', onKey, true);
            back.querySelector('[data-ok]').onclick = close;
            back.querySelector('[data-x]').onclick = close;
            back.addEventListener('mousedown', e => { if (e.target === back) close(); });
            document.body.appendChild(back);
            if (window.apxFront) window.apxFront(back);
        };


        // Keep both HP boxes showing the real values after any change
        window.apxRefreshHpInputs = function() {
            let h = document.getElementById('currentHpInput'); if (h) h.value = window.state.currentHp;
            let t = document.getElementById('tempHpInput');    if (t) t.value = window.state.tempHp || 0;
        };

        window.updateNestedState = function(obj, key, val) {
            window.state[obj][key] = val;
            window.recalculateMath();
        }

        // Shared by every multi-step wizard's numbered tab bar: highlights
        // the current step and, optionally, dims steps beyond a locked
        // limit (used by wizards that gate later steps behind a rank).
        window.updateWizardTabs = function(prefix, activeStep, totalSteps, unlockedUpTo) {
            for (let i = 1; i <= totalSteps; i++) {
                let tab = document.getElementById(`${prefix}${i}`);
                if (!tab) continue;
                tab.classList.toggle('wiz-tab-active', i === activeStep);
                if (unlockedUpTo !== undefined) tab.classList.toggle('opacity-30', i > unlockedUpTo);
            }
        };

        window.toggleCraftMatWeight = function(checked) {
            window.updateState('craftingMatWeightEnabled', checked);
        };

        let pendingConfirmCallback = null;
        let confirmReopenedByCallback = false;
        window.showConfirm = function(msg, callback, alertOnly = false) {
            // Plain messages (OK only) are notifications: they go to the Dice and Notifications tray
            if (alertOnly && window.APXDice && window.APXDice.notify) {
                window.APXDice.notify(msg, { kind: 'note', open: true });
                if (callback) callback();
                return;
            }
            document.getElementById('confirmMessage').innerText = msg;
            pendingConfirmCallback = callback;
            document.getElementById('btnConfirmNo').style.display = alertOnly ? 'none' : 'block';
            document.getElementById('confirmModal').classList.add('active');
            confirmReopenedByCallback = true; // tells executeConfirm a nested showConfirm just fired
        }

        window.executeConfirm = function() {
            let cb = pendingConfirmCallback;
            pendingConfirmCallback = null;
            confirmReopenedByCallback = false;
            if (cb) cb();
            // If cb() itself called showConfirm() again (e.g. an "insufficient
            // materials" follow-up alert), that new dialog is now showing --
            // don't blow it away by closing right after we opened it.
            if (!confirmReopenedByCallback) {
                window.closeModal('confirmModal');
            }
        }

        window.cancelConfirm = function() {
            pendingConfirmCallback = null;
            window.closeModal('confirmModal');
        }

        window.syncDOM = function() {
            document.getElementById('charName').value = window.state.name;
            // 'languages' field was removed in v2026.9.17 and replaced with 'charAge'
            // Guard both so old and new layouts work without crashing
            let langEl = document.getElementById('languages');
            if (langEl) langEl.value = window.state.languages || '';
            let ageEl = document.getElementById('charAge');
            if (ageEl) ageEl.value = window.state.charAge || '';
            document.getElementById('currency').value = window.state.currency;
            document.getElementById('craftMatWeightToggle').checked = window.state.craftingMatWeightEnabled;
            document.getElementById('unspentXp').value = window.state.unspentXp;
            document.getElementById('spentXp').value = window.state.spentXp;
            document.getElementById('currentHpInput').value = window.state.currentHp;
            document.getElementById('tempHpInput').value = window.state.tempHp;
            document.getElementById('fatigueInput').value = window.state.fatigue;
            document.getElementById('currentRestDice').value = window.state.restDice;
            document.getElementById('luckPtsInput').value = window.state.luckPts;
            let woundsEl = document.getElementById('woundsInput');
            if (woundsEl) woundsEl.value = window.state.wounds;
            let charAgeEl = document.getElementById('charAge');
            if (charAgeEl) charAgeEl.value = window.state.charAge || '';
            // Non-destructive migration: if this character has old-style languages text,
            // auto-create a "Languages" note and clear the old field so data isn't lost.
            if (window.state.languages && window.state.languages.trim()) {
                let alreadyMigrated = (window.state.charNotes||[]).some(n=>n.title==='Languages');
                if (!alreadyMigrated) {
                    if (!window.state.charNotes) window.state.charNotes = [];
                    window.state.charNotes.push({
                        id: 'cn_lang_' + Date.now(),
                        title: 'Languages',
                        session: 0,
                        date: window.apxToday(),
                        content: window.state.languages.trim()
                    });
                }
                delete window.state.languages; // remove old field
            }
            if (typeof window.renderCharNotes === 'function') window.renderCharNotes();
            if (typeof window.renderCharPortrait === 'function') window.renderCharPortrait();
            window.syncInitStatCheckboxes();
            document.getElementById('powerAttr').value = window.state.powerAttr;
            
            document.getElementById('armorName').value = window.state.equippedArmor.name;
            document.getElementById('armorWt').innerText = window.state.equippedArmor.wt;
            document.getElementById('armorAc').innerText = window.state.equippedArmor.ac;
            document.getElementById('armorDr').innerText = window.state.equippedArmor.dr;
            document.getElementById('armorEr').innerText = window.state.equippedArmor.er;
            document.getElementById('removeArmorBtn').classList.toggle('hidden', !window.state.equippedArmor.name);
            
            document.getElementById('dispAncestryName').innerText = window.state.ancestry.name;
            document.getElementById('dispGpUsed').innerText = window.state.ancestry.gpUsed;
            let gpLimEl = document.getElementById('dispGpLimit'); if (gpLimEl) gpLimEl.innerText = window.state.ancestry.gpLimit || 15;
            let wizLimEl = document.getElementById('wizGpLimit'); if (wizLimEl && !document.getElementById('ancestryModal')?.classList.contains('active')) wizLimEl.value = window.state.ancestry.gpLimit || 15;
            document.getElementById('dispOriginName').innerText = window.state.origin.name !== "" ? window.state.origin.name : "Unknown";
        }

