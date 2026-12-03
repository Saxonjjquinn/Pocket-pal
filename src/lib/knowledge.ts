// The Pocket Pal guide: the facts the AI is allowed to rely on, written in our own words.
// Keep every statement general and well established. Each section names the sources that support it.
// To add or correct a fact, edit it here and keep a source next to it.

export type Source = { id: string; title: string; url: string };

export const SOURCES: Source[] = [
  { id: "S1", title: "NIMH: Attention-Deficit/Hyperactivity Disorder", url: "https://www.nimh.nih.gov/health/topics/attention-deficit-hyperactivity-disorder-adhd" },
  { id: "S2", title: "NIMH: ADHD in Adults, 4 Things to Know", url: "https://www.nimh.nih.gov/health/publications/adhd-what-you-need-to-know" },
  { id: "S3", title: "NHS: ADHD in adults", url: "https://www.nhs.uk/conditions/adhd-adults/" },
  { id: "S4", title: "NHS: ADHD symptoms", url: "https://www.nhs.uk/conditions/attention-deficit-hyperactivity-disorder-adhd/symptoms/" },
  { id: "S5", title: "CHADD: Relationship Tips for Couples with ADHD", url: "https://chadd.org/adhd-weekly/relationship-tips-for-couples-with-adhd/" },
  { id: "S6", title: "CHADD: Couples Living with ADHD, Manage Intense Emotions", url: "https://chadd.org/adhd-news/adhd-news-adults/attention-monthly-couples-living-with-adhd-manage-intense-emotions-and-build-deeper-connections/" },
  { id: "S7", title: "CHADD: ADHD and Relationships, When Love Gets Lost in Translation", url: "https://chadd.org/attention-article/adhd-and-relationships-when-love-gets-lost-in-translation/" },
  { id: "S8", title: "Systematic review: emotion dysregulation as a core symptom of adult ADHD", url: "https://pubmed.ncbi.nlm.nih.gov/36608036/" },
  { id: "S9", title: "Shaw et al.: Emotional dysregulation and ADHD", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4282137/" },
  { id: "S10", title: "Study: experiences of romantic relationships for people with ADHD", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12662942/" },
  { id: "S11", title: "NHS: Post-traumatic stress disorder (PTSD)", url: "https://www.nhs.uk/mental-health/conditions/post-traumatic-stress-disorder-ptsd/overview/" },
  { id: "S12", title: "Blue Knot Foundation: What is complex trauma?", url: "https://blueknot.org.au/fact-sheets/what-is-complex-trauma-page/" },
  { id: "S13", title: "Blue Knot Foundation: Impacts of trauma", url: "https://blueknot.org.au/resources/coping-strategies-impacts-and-healing/impacts/" },
  { id: "S14", title: "NHS: PMDD (premenstrual dysphoric disorder)", url: "https://www.nhs.uk/conditions/pmdd-premenstrual-dysphoric-disorder/" },
  { id: "S15", title: "healthdirect: Premenstrual dysphoric disorder (PMDD)", url: "https://www.healthdirect.gov.au/conditions/female-health/premenstrual-dysphoric-disorder-pmdd" },
  { id: "S16", title: "Review: ADHD and the menstrual cycle", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC10872410/" },
  { id: "S17", title: "NHS: Postnatal depression", url: "https://www.nhs.uk/mental-health/conditions/post-natal-depression/overview/" },
  { id: "S18", title: "healthdirect: Mental health and menopause", url: "https://www.healthdirect.gov.au/mental-health-and-menopause" },
  { id: "S19", title: "Systematic review: strategies in emotion regulation", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11479914/" },
];

export const GUIDE = `POCKET PAL GUIDE (the facts you may rely on; the source tags show where each comes from)

1. What ADHD is [S1][S2][S3]
- ADHD is a neurodevelopmental condition. It affects attention, activity levels and impulse control.
- It starts in childhood and often continues into adulthood. Many adults are diagnosed later in life.
- In adults it often looks like trouble with organisation, time, focus, finishing tasks, and restlessness, more than visible hyperactivity.
- ADHD is not caused by laziness, bad character or not caring.
- It can be treated. Treatment can include medication, therapy, skills coaching and education. A doctor or psychologist decides what fits.
- Other conditions such as anxiety and depression often occur alongside ADHD.

2. Time and planning ("time blindness") [S3][S4]
- Many adults with ADHD find it hard to judge how long things take, keep track of time and plan ahead.
- This shows up as running late, missed appointments and last-minute rushes. It is a symptom, not a sign of disrespect.

3. Forgetting and working memory [S3][S4]
- Forgetfulness and losing things are common ADHD symptoms.
- A spoken reminder in the morning can easily be lost by the afternoon. Written and automatic reminders work better than relying on memory.

4. Attention, distraction and hyperfocus [S2][S4]
- Adults with ADHD can be easily distracted, drift off in conversations, or struggle to listen without interrupting.
- Attention can also lock onto something interesting for a long time (often called hyperfocus). Being distracted is not the same as not caring.

5. Starting and finishing tasks [S3][S4]
- Starting boring or unclear tasks, and finishing them, is often hard. Tasks get left half done.
- Breaking tasks into small, clear steps and doing them side by side can help.

6. Big emotions [S6][S8][S9]
- Research finds that strong, fast-changing emotions and trouble calming down are common in adults with ADHD.
- In arguments this can look like quick anger, shutting down, or feeling flooded. Taking a pause and coming back later often helps both partners.

7. How the non-ADHD partner often feels [S5][S7]
- Partners of people with ADHD often feel overloaded, lonely, unheard, and like they carry the household.
- A common pattern is that one partner becomes the reminder and organiser, and the couple slides into a parent and child dynamic. This builds resentment on one side and shame on the other.
- These feelings are understandable and valid.

8. How the ADHD partner often feels [S7][S10]
- People with ADHD often feel they let their partner down, feel criticised, and can feel like a burden. Shame can make them defensive or withdrawn.

9. What tends to help couples [S5][S6][S7]
- Learning about ADHD together, so both partners see the symptom rather than blaming the person.
- Shared systems instead of willpower: shared calendars, alarms, lists, and clear roles.
- Specific, calm requests at a good time, rather than criticism in the moment.
- Noticing and saying what is going well, not only what went wrong.
- Treatment for the ADHD partner, and support and self-care for the non-ADHD partner.
- Counselling with a therapist who understands ADHD.

10. Limits [S1]
- ADHD explains some behaviour. It never excuses abuse, threats or violence.
- Only a qualified professional can diagnose ADHD or advise on medication.

THE PERSON'S OWN WELLBEING (general information; it never replaces a doctor or psychologist)

11. Trauma and PTSD [S11][S12][S13]
- PTSD can develop after frightening or distressing events. Common signs are reliving the event (flashbacks, nightmares), avoiding reminders, feeling on edge or easily startled, trouble sleeping, irritability, and feeling numb or cut off.
- Complex trauma comes from harm that is repeated or ongoing, often within relationships, and especially in childhood. This can include neglect: not having physical or emotional needs met, or not feeling safe, seen or cared for.
- Childhood trauma and neglect can affect people as adults. It can shape how safe they feel with others, how they handle stress and big feelings, and how they see themselves (for example, feeling not good enough or that their needs don't matter).
- Stress in a relationship can bring up old feelings. A partner not listening, for example, can hurt more when it echoes not being heard as a child.
- People can and do recover. Trauma-informed therapy, safe and supportive relationships, and learning ways to calm the body all help. Effective PTSD treatments include trauma-focused talking therapies.

12. PMDD and the menstrual cycle [S14][S15][S16]
- PMDD (premenstrual dysphoric disorder) is a severe reaction to normal hormone changes in the cycle. In the week or two before a period, it can bring intense mood changes such as low mood, anxiety, anger, irritability, feeling overwhelmed or out of control, plus physical symptoms. Symptoms ease within a few days after the period starts.
- It is more severe than PMS and can strongly affect relationships, work and daily life. It is a real medical condition, not a character flaw.
- Tracking symptoms across two or more cycles helps a doctor diagnose it. Treatments exist, and a GP is the place to start.
- Research suggests ADHD symptoms in women can change across the menstrual cycle and may feel worse when oestrogen is low, such as the days before a period. This research is still growing.

13. Postnatal depression [S17]
- Postnatal depression is common and can start any time in the first year after birth. Signs include persistent low mood, losing interest, feeling tired or unable to cope, trouble bonding with the baby, and frightening thoughts.
- It is not a sign of being a bad parent, and it is treatable. Partners can be affected too.

14. Perimenopause and mood [S18]
- In the years before menopause, hormone changes can bring mood swings, anxiety, low mood, irritability, poor sleep and trouble concentrating ("brain fog").
- These changes are real and common, and help is available. A GP can talk through options.

15. Emotional regulation [S6][S19]
- Emotional regulation means noticing a feeling and managing how strong it gets and how we act on it. It is a skill that can be learned, not a fixed trait.
- Helpful strategies include pausing before reacting, naming the feeling, slowing the breath, taking a short break and coming back, and seeing the situation from another angle. Bottling feelings up or replaying them over and over tends to help less over time.
- Both partners can use these skills. Agreeing on a calm "pause signal" ahead of time can stop arguments escalating.`;

const TAG = /\s*\[(S\d{1,2})\]/g;

// Pulls [S1]-style tags out of a reply. Returns the clean text and the matching sources, in order of first use.
// Tap-to-answer options the AI can add on its last line: [[choices: A | B | C]]
const CHOICES = /\[\[choices:([^\]]*)\]\]\s*$/i;

export function splitChoices(text: string): { body: string; choices: string[] } {
  const m = text.match(CHOICES);
  // While streaming, hide a choices line that has started but not finished.
  const partial = text.lastIndexOf("[[");
  if (!m) return { body: partial >= 0 && !text.slice(partial).includes("]]") ? text.slice(0, partial) : text, choices: [] };
  const choices = m[1].split("|").map((c) => c.trim()).filter(Boolean).slice(0, 6);
  return { body: text.slice(0, m.index), choices };
}

export function splitSources(text: string): { clean: string; sources: Source[] } {
  const ids: string[] = [];
  for (const m of text.matchAll(TAG)) if (!ids.includes(m[1])) ids.push(m[1]);
  const sources = ids.map((id) => SOURCES.find((s) => s.id === id)).filter((s): s is Source => !!s);
  return { clean: text.replace(TAG, "").trim(), sources };
}
