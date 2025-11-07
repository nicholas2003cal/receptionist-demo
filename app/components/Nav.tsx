// app/components/Nav.tsx
"use client";

export default function Nav() {
  return (
    <nav className="nav">
      <div className="nav-inner">
        <a className="nav-brand" href="#home">Your AI Receptionist</a>
        <div className="nav-links">
          <a href="#how">How it works</a>
          <a className="nav-cta" href="#trial">Start Free Trial</a>
        </div>
      </div>
    </nav>
  );
}
