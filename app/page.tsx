// app/page.tsx
import Reveal from "./components/Reveal";
import TrialForm from "./components/TrialForm";

const FEATURES = [
  { title: "24/7 Availability", copy: "Never miss a lead. Your AI receptionist answers instantly at any hour." },
  { title: "Natural Conversations", copy: "Trained on real human dialogue — feels friendly, not robotic." },
  { title: "Instant Lead Capture", copy: "Collects names, messages, and sends them straight to your CRM." },
];

const STEPS = [
  { title: "Connect", copy: "Point us at your site or intake questions. No heavy setup." },
  { title: "Train", copy: "We learn your tone, FAQs, and handoff rules in minutes." },
  { title: "Go Live", copy: "Install one snippet. Start greeting visitors instantly." },
];

export default function HomePage() {
  return (
    <>
      <div className="page-bg" aria-hidden />

      <section className="hero" id="home">
        <div className="hero-inner">
          <Reveal effect="fade-up">
            <h1>Your AI Receptionist</h1>
          </Reveal>

          <Reveal effect="fade-in" delay={80}>
            <p className="tagline">Go live in 10 minutes. No setup fee.</p>
          </Reveal>

          <Reveal effect="fade-up" delay={140}>
            <div className="cta-row">
              <a className="btn btn-primary" href="#trial">Start Free Trial</a>
              <a className="btn btn-ghost" href="#how">See How It Works</a>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section trusted">
        <div className="inner">
          <Reveal effect="fade-in">
            <p className="muted">Trusted by teams who care about first impressions</p>
          </Reveal>
          <div className="logo-row">
            <span className="logo-box">ARCADIA</span>
            <span className="logo-box">NORTH & CO</span>
            <span className="logo-box">LUMEN</span>
            <span className="logo-box">ASTER</span>
          </div>
        </div>
      </section>

      <section className="features">
        {FEATURES.map((f, i) => (
          <Reveal key={f.title} effect="fade-up" delay={120 * i} className="feature">
            <h3>{f.title}</h3>
            <p>{f.copy}</p>
          </Reveal>
        ))}
      </section>

      <section className="section" id="how">
        <div className="inner">
          <Reveal effect="fade-up">
            <h2 className="section-title">How it works</h2>
          </Reveal>

          <div className="steps">
            {STEPS.map((s, i) => (
              <Reveal key={s.title} effect="fade-up" delay={120 * i} className="step">
                <div className="pill">{i + 1}</div>
                <h4>{s.title}</h4>
                <p>{s.copy}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section demo" id="trial">
        <div className="inner">
          <Reveal effect="fade-up">
            <h2 className="section-title">Start your free trial</h2>
          </Reveal>

          <Reveal effect="fade-up" delay={120}>
            <TrialForm />
          </Reveal>
        </div>
      </section>

      <footer className="footer">
        <div className="inner">
          <span className="muted">© {new Date().getFullYear()} Your AI Receptionist</span>
          <a className="muted" href="#home">Back to top ↑</a>
        </div>
      </footer>
    </>
  );
}
