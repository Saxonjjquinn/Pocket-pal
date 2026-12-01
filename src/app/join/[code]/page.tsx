import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { acceptInvite } from "./actions";

export default async function JoinPage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { code } = await params;
  const { error } = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=/join/${encodeURIComponent(code)}`);

  return (
    <div className="shell">
      <div className="top"><span className="brand"><i aria-hidden="true" />Pocket Pal</span></div>
      <main className="screen">
        <h1>Your partner invited you to Pocket Pal</h1>
        <p className="muted">
          You&apos;ll get your own private space. Your partner can&apos;t see your talks or notes, and you can&apos;t
          see theirs. You&apos;ll only see what each of you chooses to share, like a Date or an insight.
        </p>
        {error && <p className="error">{error}</p>}
        <form action={acceptInvite.bind(null, code)}><button className="btn" type="submit">Join my partner</button></form>
      </main>
    </div>
  );
}
