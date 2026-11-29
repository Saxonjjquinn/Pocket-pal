import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function Landing() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (user) redirect("/home");

  return (
    <div className="shell">
      <div className="top"><span className="brand"><i aria-hidden="true" />Pocket Pal</span></div>
      <main className="screen">
        <h1>Love someone with ADHD? Talk it through here first.</h1>
        <p className="muted">
          Pocket Pal is a private place to vent after a hard moment, see the ADHD symptom instead of blaming your
          partner, and notice your own part too. Then decide how to bring it to them.
        </p>
        <div className="card">
          <h3>What you can do</h3>
          <p className="small">Talk by text or voice and get calm, guided replies.</p>
          <p className="small">Save the insights that help, so you can come back to them.</p>
          <p className="small">Answer a few questions about you and your partner so replies fit your life.</p>
        </div>
        <Link className="btn" href="/login">Get started</Link>
        <p className="footnote">Pocket Pal is a support tool, not therapy or a crisis service.</p>
      </main>
    </div>
  );
}
