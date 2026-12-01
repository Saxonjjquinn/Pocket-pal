"use client";

import { useState, useTransition } from "react";
import { CONDITIONS, OTHER_PREFIX, PATTERNS, PARTNER_ADHD, TREATMENTS, type Medication, type Profile } from "@/lib/profile";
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
  const [treatTypes, setTreatTypes] = useState<string[]>(initial?.partner_treatment?.types ?? []);
  const [meds, setMeds] = useState<Medication[]>(
    initial?.partner_treatment?.medications?.length ? initial.partner_treatment.medications : [{ name: "", dose: "" }],
  );
  const [treatOther, setTreatOther] = useState(initial?.partner_treatment?.other ?? "");
  const toggleTreatment = (v: string) =>
    setTreatTypes((cur) => {
      if (cur.includes(v)) return cur.filter((x) => x !== v);
      // "No treatment" and "Not sure" stand alone.
      if (v === "No treatment" || v === "Not sure") return [v];
      return [...cur.filter((x) => x !== "No treatment" && x !== "Not sure"), v];
    });
  const setMed = (i: number, key: keyof Medication, v: string) =>
    setMeds((m) => m.map((x, j) => (j === i ? { ...x, [key]: v } : x)));
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const toggle = (list: string[], set: (v: string[]) => void, v: string) =>
    set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  function next() {
    if (step < TOTAL - 1) return setStep(step + 1);
    setError(null);
    startTransition(async () => {
      const res = await saveOnboarding({
        displayName, conditions, conditionsOther: otherOn ? conditionsOther : "", patterns, patternNotes, kidsCount: String(kidsCount), kidsAges: childAges.slice(0, kidsCount).filter(Boolean).join(", "), partnerName, partnerAdhd, partnerAge, partnerTreatment: { types: treatTypes, medications: meds, other: treatOther },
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
            <div className="field">
              <span className="small" style={{ fontWeight: 600 }}>Treatment (optional)</span>
              <p className="muted small">What helps {partnerName || "your partner"} with their ADHD right now? Pick any.</p>
              <div className="row">
                {TREATMENTS.map((t) => (
                  <button type="button" key={t} className="chip" aria-pressed={treatTypes.includes(t)} onClick={() => toggleTreatment(t)}>{t}</button>
                ))}
              </div>
            </div>
            {treatTypes.includes("Medication") && (
              <div className="field">
                <span className="small" style={{ fontWeight: 600 }}>Medication</span>
                {meds.map((m, i) => (
                  <div className="row" key={i} style={{ flexWrap: "nowrap" }}>
                    <input
                      aria-label={`Medication ${i + 1} name`}
                      placeholder="Name, e.g. Vyvanse"
                      value={m.name}
                      maxLength={60}
                      onChange={(e) => setMed(i, "name", e.target.value)}
                      style={{ flex: 2, minWidth: 0 }}
                    />
                    <input
                      aria-label={`Medication ${i + 1} dose`}
                      placeholder="Dose, e.g. 30 mg"
                      value={m.dose}
                      maxLength={30}
                      onChange={(e) => setMed(i, "dose", e.target.value)}
                      style={{ flex: 1, minWidth: 0 }}
                    />
                    {meds.length > 1 && (
                      <button type="button" className="chip" aria-label={`Remove medication ${i + 1}`} onClick={() => setMeds(meds.filter((_, j) => j !== i))}>✕</button>
                    )}
                  </div>
                ))}
                {meds.length < 6 && (
                  <button type="button" className="chip" style={{ alignSelf: "flex-start" }} onClick={() => setMeds([...meds, { name: "", dose: "" }])}>+ Add another medication</button>
                )}
              </div>
            )}
            {treatTypes.includes("Other") && (
              <div className="field">
                <label htmlFor="treatother">Other treatment</label>
                <input id="treatother" maxLength={200} value={treatOther} onChange={(e) => setTreatOther(e.target.value)} placeholder="e.g. diet changes, mindfulness" />
              </div>
            )}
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
