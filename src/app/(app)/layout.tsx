import Link from "next/link";
import NavMenu from "@/components/NavMenu";
import { signOut } from "./actions";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="shell">
      <div className="top">
        <Link className="brand" href="/home"><i aria-hidden="true" />Pocket Pal</Link>
        <NavMenu signOut={signOut} />
      </div>
      {children}
    </div>
  );
}
