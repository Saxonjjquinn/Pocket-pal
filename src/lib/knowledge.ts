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
- Only a qualified professional can diagnose ADHD or advise on medication.`;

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
