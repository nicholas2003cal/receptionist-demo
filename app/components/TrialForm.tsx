// app/components/TrialForm.tsx
"use client";

import { useState } from "react";

export default function TrialForm() {
  const [loading, setLoading] = useState(false);

  return (
    <form
      className="demo-form"
      onSubmit={async (e) => {
        e.preventDefault();
        setLoading(true);

        const data = Object.fromEntries(new FormData(e.currentTarget).entries());

        try {
          const res = await fetch("/api/trial", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
          });

          const json = await res.json().catch(() => ({}));

          if (res.ok && json.ok !== false) {
            alert("Thanks! We’ll set up your free trial and email you shortly.");
          } else {
            alert(
              `Something went wrong. ${
                json?.error ? "Details: " + json.error : "Please try again later."
              }`
            );
          }
        } catch (err) {
          console.error("❌ Error submitting trial form:", err);
          alert("Network error — please try again later.");
        } finally {
          (e.currentTarget as HTMLFormElement).reset();
          setLoading(false);
        }
      }}
    >
      <input name="name" placeholder="Your name" required />
      <input name="email" type="email" placeholder="Work email" required />
      <input name="company" placeholder="Company (optional)" />
      <button className="btn btn-primary" type="submit" disabled={loading}>
        {loading ? "Submitting..." : "Start Free Trial"}
      </button>
    </form>
  );
}
