"use client";

import { useState, useTransition } from "react";
import { CONDITIONS, OTHER_PREFIX, PATTERNS, PARTNER_ADHD, type Profile } from "@/lib/profile";
import { saveOnboarding } from "./actions";

const TOTAL = 4;

export default function OnboardingForm({ initial }: { initial: Profile | null }) {
  const [step, setStep] = useState(0);
  const [displayName, setDisplayName] = useState(initial?.display_name ?? "");
  const [conditions, setConditions] = useState<string[]>(
    (initial?.conditions ?? []).filter((c) => !c.startsWith(OTHER_PREFIX)),
  );
  const savedOther = initial?.conditions.find((c) => c.startsWith(OTHER_PREFIX))?.slice(OTHER_PREFIX.length) ?? "";
  const [otherOn, setOtherOn] = useState(!!savedOther);
  const [conditionsOther, setConditionsOther] = useState(savedOther);
  const [patterns, setPatterns] = useState<string[]>(initial?.patterns ?? []);
  const [patternNotes, setPatternNotes] = useState(initial?.pattern_notes ?? "");
  const initialCount = initial?.kids_count === "3+" ? 3 : parseInt(initial?.kids_count ?? "0", 10) || 0;
  const [kidsCount, setKidsCount] = useState(initialCount);
  const [moreOn, setMoreOn] = useState(initialCount > 3);
  const [childAges, setChildAges] = useState<string[]>(
    (initial?.kids_ages ?? "").split(",").map((a) => a.trim()).filter(Boolean),
  );
  const setAge = (i: number, v: string) =>
    setChildAges((ages) => {
      const copy = [...ages];
      while (copy.length <= i) copy.push("");
      copy[i] = v.replace(/[^0-9]/g, "").slice(0, 2);
      return copy;
    });
  const [partnerName, setPartnerName] = useState(initial?.partner_name ?? "");
  const [partnerAdhd, setPartnerAdhd] = useState(initial?.partner_adhd ?? PARTNER_ADHD[0]);
  const [partnerAge, setPartnerAge] = useState(initial?.partner_age?.toString() ?? "");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const toggle = (list: string[], set: (v: string[]) => void, v: string) =>
    set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  function next() {
    if (step < TOTAL - 1) return setStep(step + 1);
    setError(null);
    startTransition(async () => {
      const res = await saveOnboarding({
        displayName, conditions, conditionsOther: otherOn ? conditionsOther : "", patterns, patternNotes, kidsCount: String(kidsCount), kidsAges: childAges.slice(0, kidsCount).filter(Boolean).join(", "), partnerName, partnerAdhd, partnerAge,
      });
      if (res?.error) setError(res.error);
    });
  }

  return (
    <div className="shell">
      <div className="top"><span className="brand"><i aria-hidden="true" />Pocket Pal</span></div>
      <main className="screen">
        <div className="steps">{Array.from({ length: TOTAL }, (_, i) => <span key={i} className={i <= step ? "on" : ""} />)}</div>

        {step === 0 && (
          <>
            <div><span className="eyebrow">Step 1 of 4 · About you</span><h1>Let&apos;s start with you, not your partner.</h1></div>
            <div className="field">
              <label htmlFor="name">Your first name</label>
              <input id="name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} autoComplete="given-name" />
            </div>
            <p className="muted small">Do any of these apply to you? This helps Pocket Pal see the whole picture. Pick any, or none.</p>
            <div className="row">
              {CONDITIONS.map((c) => (
                <button type="button" key={c} className="chip" aria-pressed={conditions.includes(c)} onClick={() => toggle(conditions, setConditions, c)}>{c}</button>
              ))}
              <button type="button" className="chip" aria-pressed={otherOn} onClick={() => setOtherOn(!otherOn)}>Other</button>
            </div>
            {otherOn && (
              <div className="field">
                <label htmlFor="other">Tell us what else applies (optional)</label>
                <input id="other" maxLength={120} value={conditionsOther} onChange={(e) => setConditionsOther(e.target.value)} />
              </div>
            )}
          </>
        )}

        {step === 1 && (
          <>
            <div><span className="eyebrow">Step 2 of 4 · Your patterns</span><h1>What might you bring to the tension?</h1></div>
            <p className="muted small">No judgement. Everyone brings something. Pick what feels true.</p>
            <div className="row">
              {PATTERNS.map((p) => (
                <button type="button" key={p} className="chip" aria-pressed={patterns.includes(p)} onClick={() => toggle(patterns, setPatterns, p)}>{p}</button>
              ))}
            </div>
            <div className="field">
              <label htmlFor="notes">Anything else? (optional)</label>
              <textarea id="notes" rows={3} maxLength={500} value={patternNotes} onChange={(e) => setPatternNotes(e.target.value)} />
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <div><span className="eyebrow">Step 3 of 4 · Home life</span><h1>Do you have children?</h1></div>
            <div className="row">
              {[0, 1, 2, 3].map((k) => (
                <button
                  type="button"
                  key={k}
                  className="chip"
                  aria-pressed={!moreOn && kidsCount === k}
                  onClick={() => { setMoreOn(false); setKidsCount(k); }}
                >
                  {k === 0 ? "No" : k}
                </button>
              ))}
              <button type="button" className="chip" aria-pressed={moreOn} onClick={() => { setMoreOn(true); if (kidsCount < 4) setKidsCount(4); }}>More</button>
            </div>
            {moreOn && (
              <div className="field">
                <label htmlFor="kidsnum">How many children?</label>
                <input
                  id="kidsnum"
                  type="number"
                  inputMode="numeric"
                  min={4}
                  max={12}
                  value={kidsCount}
                  onChange={(e) => setKidsCount(Math.min(12, Math.max(0, parseInt(e.target.value, 10) || 0)))}
                />
              </div>
            )}
            {kidsCount > 0 && (
              <div className="field">
                <span className="small" style={{ fontWeight: 600 }}>Their ages (optional)</span>
                <div className="row">
                  {Array.from({ length: kidsCount }, (_, i) => (
                    <input
                      key={i}
                      aria-label={`Age of child ${i + 1}`}
                      placeholder={`Child ${i + 1}`}
                      inputMode="numeric"
                      value={childAges[i] ?? ""}
                      onChange={(e) => setAge(i, e.target.value)}
                      style={{ width: "6.5rem" }}
                    />
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {step === 3 && (
          <>
            <div><span className="eyebrow">Step 4 of 4 · Your partner</span><h1>Just a few basics about your partner.</h1></div>
            <div className="field">
              <label htmlFor="pname">First name</label>
              <input id="pname" value={partnerName} onChange={(e) => setPartnerName(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="padhd">ADHD</label>
              <select id="padhd" value={partnerAdhd} onChange={(e) => setPartnerAdhd(e.target.value)}>
                {PARTNER_ADHD.map((o) => <option key={o}>{o}</option>)}
              </select>
            </div>
            <div className="field">
              <label htmlFor="page">Age (optional)</label>
              <input id="page" inputMode="numeric" value={partnerAge} onChange={(e) => setPartnerAge(e.target.value)} />
            </div>
          </>
        )}

        {error && <p className="error">{error}</p>}
        <div className="navrow">
          <button type="button" className="btn ghost" disabled={step === 0 || pending} onClick={() => setStep(step - 1)}>Back</button>
          <button type="button" className="btn" disabled={pending} onClick={next}>
            {step === TOTAL - 1 ? (pending ? "Saving…" : "Finish") : "Continue"}
          </button>
        </div>
      </main>
    </div>
  );
}
