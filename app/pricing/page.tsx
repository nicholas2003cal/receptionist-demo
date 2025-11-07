// app/pricing/page.tsx
"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

function useHideGlobalOverlay() {
  useEffect(() => {
    document.body.classList.add("pricing-page");
    return () => document.body.classList.remove("pricing-page");
  }, []);
}

function Card({
  children,
  highlight = false,
}: {
  children: React.ReactNode;
  highlight?: boolean;
}) {
  return (
    <div
      style={{
        border: "1px solid rgba(212,175,55,0.25)",
        borderRadius: 14,
        padding: 16,
        background: "rgba(255,255,255,0.04)",
        position: "relative",
        boxShadow: highlight
          ? "0 0 0 1px rgba(212,175,55,0.35), 0 10px 24px rgba(212,175,55,0.15)"
          : "none",
      }}
    >
      {children}
    </div>
  );
}

// $5 cheaper across the board + "bestFor" blurbs
const plans = [
  {
    name: "Starter",
    price: "$145/mo",
    minutes: "~400 min / ~120 calls",
    shortCalls: "25 free short calls/mo",
    overage: "$0.04 / min after 400",
    ideal: "Solo professionals, barbers, small realtors",
    bestFor: "Great for getting started—light call volume with core features.",
    features: [
      "1 phone number",
      "24/7 AI receptionist (custom greeting)",
      "Voicemail → text/email",
      "Lead capture • Google Sheets/Zapier",
      "Spam filtering",
      "Call logs & summaries dashboard",
    ],
    popular: false,
  },
  {
    name: "Professional",
    price: "$295/mo",
    minutes: "~1,000 min / ~300 calls",
    shortCalls: "50 free short calls/mo",
    overage: "$0.035 / min after 1,000",
    ideal: "Small teams, local service businesses",
    bestFor:
      "Built for small teams that book jobs and need simple routing + bookings.",
    features: [
      "Everything in Starter",
      "IVR menu (Press 1/2 routing)",
      "Basic appointment booking (Calendly/Google)",
      "CRM sync (Zapier/BrokerSoft/Sheets)",
    ],
    popular: false,
  },
  {
    name: "Growth",
    price: "$495/mo",
    minutes: "~2,500 min / ~750 calls",
    shortCalls: "75 free short calls/mo",
    overage: "$0.03 / min after 2,500",
    ideal: "Realtors, contractors, agencies",
    bestFor:
      "For fast-growing teams that miss calls after hours or in the field.",
    features: [
      "Everything in Professional",
      "Multi-line support (up to 3 numbers)",
      "Bilingual EN/ES",
      "Missed-call text follow-ups",
    ],
    popular: true,
  },
  {
    name: "Business",
    price: "$745/mo",
    minutes: "~5,000 min / ~1,500 calls",
    shortCalls: "100 free short calls/mo",
    overage: "$0.028 / min after 5,000",
    ideal: "Multi-staff offices, clinics, real-estate teams",
    bestFor:
      "For busy offices needing branded portals, custom routing, and analytics.",
    features: [
      "Everything in Growth",
      "Branded call portal",
      "Custom call-tree routing",
      "Analytics dashboard + custom hold messages",
    ],
    popular: false,
  },
  {
    name: "Premium",
    price: "$995/mo",
    minutes: "~8,000 min / ~2,400 calls",
    shortCalls: "150 free short calls/mo",
    overage: "$0.025 / min after 8,000",
    ideal: "Restaurants, dealerships, high-traffic companies",
    bestFor:
      "For high-volume brands—live warm transfer, voice options, and insights.",
    features: [
      "Everything in Business",
      "Live warm transfer to cell/desk phone",
      "Voice cloning option",
      "Advanced analytics (intent & keywords)",
      "Priority support",
    ],
    popular: false,
  },
  {
    name: "Enterprise",
    price: "$1,495+/mo",
    minutes: "~15,000 min / ~5,000 calls",
    shortCalls: "250 free short calls/mo",
    overage: "$0.022 / min after 15,000",
    ideal: "Franchises, multi-location, 24/7 operations",
    bestFor:
      "For franchises or 24/7 ops—unlimited numbers, API/white-label, and SLAs.",
    features: [
      "Everything in Premium",
      "Unlimited numbers",
      "API access + white-label",
      "Custom AI training & SLA",
    ],
    popular: false,
  },
];

const addons = [
  { name: "Additional phone number", price: "+$25/mo", desc: "Add lines per department or agent" },
  { name: "Voice cloning", price: "$150 setup + $25/mo", desc: "Custom synthetic voice for brand tone" },
  { name: "Custom IVR / call menu", price: "+$50/mo", desc: "“Press 1 for Sales, 2 for Appointments”" },
  { name: "Missed-call text follow-ups", price: "+$40/mo", desc: "Automatic SMS: “Sorry we missed you…”" },
  { name: "Advanced CRM integrations", price: "+$50/mo", desc: "HubSpot, Salesforce, custom hooks" },
  { name: "Dedicated onboarding", price: "$99 one-time", desc: "Concierge setup & testing" },
  { name: "Priority SLA support", price: "+$100/mo", desc: "Guaranteed response & uptime monitoring" },
  { name: "White-label / Reseller", price: "+$200/mo", desc: "Sell under your own brand" },
];

export default function Page() {
  useHideGlobalOverlay();
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const toggle = (name: string) => setOpen((s) => ({ ...s, [name]: !s[name] }));

  return (
    <main>
      <div className="section" style={{ paddingTop: "3.5rem", paddingBottom: "5.5rem" }}>
        <div className="inner" style={{ maxWidth: "var(--content)" }}>
          <header style={{ marginBottom: 16 }}>
            <h1 className="section-title" style={{ marginBottom: 6 }}>
              AI Receptionist Pricing
            </h1>
            <p className="muted" style={{ maxWidth: 760 }}>
              24/7 AI answering, voicemail-to-text, lead capture, CRM integrations, and spam filtering are included on every plan.
            </p>
          </header>

          <div
            style={{
              margin: "18px 0 22px",
              border: "1px solid rgba(212,175,55,0.35)",
              background: "rgba(255,255,255,0.03)",
              borderRadius: 14,
              padding: "14px 16px",
            }}
          >
            <strong style={{ color: "var(--gold)" }}>
              Start a 7-day free trial on the Starter plan
            </strong>
            <span className="muted"> — full features, easy setup, upgrade anytime.</span>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: 16,
            }}
          >
            {plans.map((p) => {
              const isOpen = !!open[p.name];
              return (
                <Card key={p.name} highlight={p.popular}>
                  {p.popular && (
                    <div
                      style={{
                        position: "absolute",
                        top: 12,
                        right: 12,
                        fontSize: 12,
                        fontWeight: 800,
                        padding: "4px 8px",
                        borderRadius: 999,
                        background:
                          "linear-gradient(135deg, var(--gold), var(--gold-2))",
                        color: "#111",
                      }}
                    >
                      MOST POPULAR
                    </div>
                  )}

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      gap: 8,
                    }}
                  >
                    <div>
                      <h3 style={{ margin: 0, color: "var(--gold)" }}>{p.name}</h3>
                      <div style={{ marginTop: 4, fontSize: 13, color: "var(--muted)" }}>
                        {p.ideal}
                      </div>
                    </div>

                    <button
                      onClick={() => toggle(p.name)}
                      aria-expanded={isOpen}
                      aria-controls={`plan-${p.name}`}
                      style={{
                        border: "1px solid rgba(212,175,55,0.35)",
                        background: "rgba(255,255,255,0.03)",
                        color: "var(--text)",
                        borderRadius: 10,
                        height: 34,
                        padding: "0 10px",
                        cursor: "pointer",
                        fontWeight: 700,
                      }}
                      title={isOpen ? "Hide details" : "Show details"}
                    >
                      {isOpen ? "▲" : "▼"}
                    </button>
                  </div>

                  <div style={{ marginTop: 10, fontSize: 14 }}>{p.bestFor}</div>

                  {isOpen && (
                    <div id={`plan-${p.name}`} style={{ marginTop: 12 }}>
                      <div style={{ fontSize: 14, marginBottom: 8 }}>
                        <div style={{ marginBottom: 4 }}>
                          <strong>Minutes/Calls:</strong> {p.minutes}
                        </div>
                        <div style={{ marginBottom: 4 }}>
                          <strong>Short-call forgiveness:</strong> {p.shortCalls}
                        </div>
                        <div style={{ marginBottom: 8 }}>
                          <strong>Overage:</strong> {p.overage}
                        </div>
                      </div>

                      <ul
                        style={{
                          margin: "10px 0 12px 16px",
                          padding: 0,
                          lineHeight: 1.5,
                          fontSize: 14,
                        }}
                      >
                        {p.features.map((f) => (
                          <li key={f} style={{ marginBottom: 4 }}>
                            {f}
                          </li>
                        ))}
                      </ul>

                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          marginTop: 12,
                          paddingTop: 10,
                          borderTop: "1px dashed rgba(212,175,55,0.35)",
                        }}
                      >
                        <div style={{ fontWeight: 800 }}>{p.price}</div>

                        <Link
                          href={`/dashboard/onboarding?plan=${encodeURIComponent(
                            p.name
                          )}`}
                          className="btn btn-primary"
                          style={{
                            height: 42,
                            padding: "0 16px",
                            borderRadius: 10,
                            border: "1px solid var(--gold)",
                            background:
                              "linear-gradient(135deg, var(--gold), var(--gold-2))",
                            color: "#111",
                            fontWeight: 800,
                            textDecoration: "none",
                            display: "inline-flex",
                            alignItems: "center",
                          }}
                        >
                          Continue
                        </Link>
                      </div>
                    </div>
                  )}

                  {!isOpen && (
                    <div style={{ marginTop: 12, display: "flex", justifyContent: "flex-end" }}>
                      <Link
                        href={`/dashboard/onboarding?plan=${encodeURIComponent(
                          p.name
                        )}`}
                        className="btn btn-primary"
                        style={{
                          height: 42,
                          padding: "0 16px",
                          borderRadius: 10,
                          border: "1px solid var(--gold)",
                          background:
                            "linear-gradient(135deg, var(--gold), var(--gold-2))",
                          color: "#111",
                          fontWeight: 800,
                          textDecoration: "none",
                          display: "inline-flex",
                          alignItems: "center",
                        }}
                      >
                        Continue
                      </Link>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>

          <div style={{ marginTop: 20 }}>
            <Card>
              <h3 style={{ marginTop: 0, color: "var(--gold)" }}>
                Fair-Use & Short-Call Policy
              </h3>
              <p className="muted" style={{ marginTop: 6 }}>
                Calls lasting <strong>under 30 seconds</strong> are excluded from billed time up to your plan’s monthly
                short-call limit. After that, brief calls may count toward usage. Minutes beyond your plan are billed at the
                listed overage rate.
              </p>
            </Card>
          </div>

          <div style={{ marginTop: 16 }}>
            <Card>
              <h3 style={{ marginTop: 0, color: "var(--gold)" }}>Available Add-Ons</h3>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                  gap: 12,
                  marginTop: 10,
                }}
              >
                {addons.map((a) => (
                  <div
                    key={a.name}
                    style={{
                      border: "1px dashed rgba(212,175,55,0.35)",
                      borderRadius: 12,
                      padding: 12,
                      background: "rgba(255,255,255,0.03)",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                      <strong>{a.name}</strong>
                      <span style={{ color: "var(--gold-2)", fontWeight: 700 }}>
                        {a.price}
                      </span>
                    </div>
                    <div className="muted" style={{ fontSize: 14, marginTop: 6 }}>
                      {a.desc}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <div style={{ marginTop: 24, display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Link
              href="/dashboard/onboarding?plan=Starter&trial=1"
              className="btn btn-primary"
              style={{
                border: "1px solid var(--gold)",
                background: "linear-gradient(135deg, var(--gold), var(--gold-2))",
                color: "#111",
                fontWeight: 800,
                borderRadius: 999,
                padding: "10px 18px",
                textDecoration: "none",
              }}
            >
              Start your 7-day trial on Starter
            </Link>
            <Link
              href="/contact"
              className="btn btn-ghost"
              style={{
                border: "1px solid rgba(212,175,55,0.35)",
                color: "var(--text)",
                borderRadius: 999,
                padding: "10px 18px",
                textDecoration: "none",
                background: "rgba(255,255,255,0.03)",
              }}
            >
              Talk to sales
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
