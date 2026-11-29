import Link from "next/link";
import Tabs from "@/components/Tabs";
import { signOut } from "./actions";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="shell">
      <div className="top">
        <Link className="brand" href="/home"><i aria-hidden="true" />Pocket Pal</Link>
        <form action={signOut}><button className="chip" type="submit">Sign out</button></form>
      </div>
      {children}
      <Tabs />
    </div>
  );
}
