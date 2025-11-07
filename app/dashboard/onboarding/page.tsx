// app/dashboard/onboarding/page.tsx
import Link from "next/link";

export default function OnboardingPage({
  searchParams,
}: {
  searchParams: { tid?: string };
}) {
  const tid = searchParams?.tid ?? "unknown";

  return (
    <main className="section">
      <div className="inner">
        <h1 className="section-title">Your AI Receptionist is live 🎉</h1>
        <p className="muted">
          Tenant ID: <code>{tid}</code>
        </p>

        <div style={{ marginTop: 16 }}>
          <p>Next steps you can try right now:</p>
          <ul>
            <li>• Make a test call in your browser</li>
            <li>• Update greeting, hours, and handoff rules (coming next)</li>
          </ul>
        </div>

        <div className="cta-row" style={{ marginTop: 20 }}>
          <Link className="btn btn-primary" href={`/demo/call?tid=${tid}`}>
            Open web call demo
          </Link>
          <Link className="btn btn-ghost" href="/">
            Back to site
          </Link>
        </div>
      </div>
    </main>
  );
}
