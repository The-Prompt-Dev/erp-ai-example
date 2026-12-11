import type { Metadata } from "next";
import Nav from "@/components/Nav";
import { resetDemo } from "@/lib/actions";
import "./globals.css";

export const metadata: Metadata = { title: "Northstar ERP — Demo", description: "Mocked ERP demo. No real data." };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <aside className="sidebar">
          <div className="brand"><span className="brand-mark">N</span><div><strong>Northstar</strong><small>ERP · demo</small></div></div>
          <Nav />
          <div className="sidebar-foot">
            <p>Mocked server data.<br />No login. No real DB.</p>
            <form action={resetDemo}><button className="reset-btn" type="submit">↺ Reset demo data</button></form>
          </div>
        </aside>
        <main className="main">{children}</main>
      </body>
    </html>
  );
}
