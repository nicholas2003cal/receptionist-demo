"use client";


import { useEffect, useRef, useState, useCallback } from "react";

type ConversationState = "IDLE" | "AI_SPEAKING" | "WAITING_FOR_USER" | "USER_SPEAKING";
type Message = { id: number; speaker: "user" | "ai"; text: string; timestamp: string };

const qp = (k: string) => {
  if (typeof window === "undefined") return "unknown";
  return new URLSearchParams(window.location.search).get(k) ?? "unknown";
};

export default function CallDemo() {
  const [tid, setTid] = useState("unknown");

  // WebRTC
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const dcRef = useRef<RTCDataChannel | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);

  // Audio
  const remoteAudioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const aiGainRef = useRef<GainNode | null>(null);
  const micAnalyserRef = useRef<AnalyserNode | null>(null);
  const aiAnalyserRef = useRef<AnalyserNode | null>(null);

  // UI
  const [connecting, setConnecting] = useState(false);
  const [connected, setConnected] = useState(false);
  const [muted, setMuted] = useState(false);
  const [status, setStatus] = useState("Click Start call to connect");
  const [error, setError] = useState<string | null>(null);
  const [micLevel, setMicLevel] = useState(0);
  const [aiLevel, setAiLevel] = useState(0);
  const [volume, setVolume] = useState(0.9);
  const [bytesRx, setBytesRx] = useState(0);
  const [log, setLog] = useState<string[]>([]);

  // Conversation
  const [convState, setConvState] = useState<ConversationState>("IDLE");
  const [chatHistory, setChatHistory] = useState<Message[]>([]);
  const streamingRef = useRef<string>("");

  const logLine = (s: string) =>
    setLog((L) => [`${new Date().toLocaleTimeString()} — ${s}`, ...L].slice(0, 250));

  // Nuke overlays even if globals.css/layout still try to show them
  useEffect(() => {
    const style = document.createElement("style");
    style.innerHTML = `
      .page-bg, .scrim, .overlay, .page-dim, .backdrop, .hero::before {
        display:none!important; opacity:0!important; visibility:hidden!important; pointer-events:none!important;
      }
      body{ background:#0a0a0a!important; }
    `;
    document.head.appendChild(style);
    return () => style.remove();
  }, []);

  useEffect(() => {
    setTid(qp("tid"));
    if (!audioCtxRef.current) {
      const Ctx = (window.AudioContext || (window as any).webkitAudioContext) as typeof AudioContext;
      audioCtxRef.current = new Ctx();
      logLine("🎧 AudioContext initialized");
    } else if (audioCtxRef.current.state === "suspended") {
      audioCtxRef.current.resume().catch(() => {});
    }
  }, []);

  // meters
  const startMicMeter = useCallback((stream: MediaStream) => {
    const ctx = audioCtxRef.current;
    if (!ctx) return;
    const src = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 2048;
    src.connect(analyser);
    micAnalyserRef.current = analyser;

    const data = new Uint8Array(analyser.frequencyBinCount);
    const tick = () => {
      analyser.getByteTimeDomainData(data);
      let min = 255, max = 0;
      for (let v of data) { if (v < min) min = v; if (v > max) max = v; }
      const amp = (max - min) / 255;
      setMicLevel(Math.min(100, Math.round(amp * 300)));
      requestAnimationFrame(tick);
    };
    tick();
  }, []);

  const startAiAudio = useCallback((stream: MediaStream) => {
    const ctx = audioCtxRef.current;
    if (!ctx) return;

    // HTMLAudio (autoplay unlock helper)
    const tag = remoteAudioRef.current;
    if (tag) {
      tag.srcObject = stream;
      tag.muted = false;
      tag.volume = volume;
      tag.play().catch((e) => logLine(`⚠️ tag.play blocked: ${e.message}`));
    }

    // WebAudio (gain + analyser)
    try {
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      const gain = ctx.createGain();
      gain.gain.value = volume;
      src.connect(analyser);
      analyser.connect(gain);
      gain.connect(ctx.destination);
      aiGainRef.current = gain;
      aiAnalyserRef.current = analyser;

      const data = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        analyser.getByteTimeDomainData(data);
        let min = 255, max = 0;
        for (let v of data) { if (v < min) min = v; if (v > max) max = v; }
        const amp = (max - min) / 255;
        setAiLevel(Math.min(100, Math.round(amp * 300)));
        requestAnimationFrame(tick);
      };
      tick();
    } catch (e: any) {
      logLine(`❌ WebAudio route failed: ${e.message}`);
    }
  }, [volume]);

  useEffect(() => {
    if (aiGainRef.current) aiGainRef.current.gain.value = volume;
    if (remoteAudioRef.current) remoteAudioRef.current.volume = volume;
  }, [volume]);

  const teardown = useCallback(() => {
    try { dcRef.current?.close(); } catch {}
    try { pcRef.current?.getSenders().forEach((s) => s.track?.stop()); pcRef.current?.close(); } catch {}
    try { localStreamRef.current?.getTracks().forEach((t) => t.stop()); } catch {}
    pcRef.current = null;
    dcRef.current = null;
    localStreamRef.current = null;
    setConnected(false);
    setConnecting(false);
    setStatus("Click Start call to connect");
    setConvState("IDLE");
    setChatHistory([]);
    streamingRef.current = "";
  }, []);

  const sendQuery = useCallback((text: string) => {
    const dc = dcRef.current;
    if (!dc || dc.readyState !== "open") return logLine("❌ datachannel not open");
    setChatHistory((h) => [...h, { id: Date.now(), speaker: "user", text, timestamp: new Date().toLocaleTimeString() }]);
    dc.send(JSON.stringify({
      type: "response.create",
      response: { modalities: ["audio", "text"], conversation: "continue", voice: "alloy", instructions: text }
    }));
  }, []);

  async function startCall() {
    setError(null);
    setConnecting(true);
    setStatus("Requesting mic & session…");
    if (audioCtxRef.current?.state === "suspended") {
      await audioCtxRef.current.resume().catch(() => {});
    }

    try {
      const r = await fetch(`/api/realtime?tid=${encodeURIComponent(tid)}`);
      const j = await r.json();
      if (!r.ok || !j?.client_secret) throw new Error(j?.error || "Failed to get ephemeral token");
      const clientSecret: string = j.client_secret;
      const model: string = j.model || "gpt-4o-realtime-preview-2024-12-17";
      logLine(`Got client_secret; model=${model}`);

      const local = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
      localStreamRef.current = local;
      startMicMeter(local);

      const pc = new RTCPeerConnection();
      pcRef.current = pc;
      local.getTracks().forEach((t) => pc.addTrack(t, local));
      try { pc.addTransceiver("audio", { direction: "recvonly" }); } catch {}

      pc.ontrack = (ev) => {
        const stream = ev.streams?.[0] ?? new MediaStream([ev.track]);
        if (stream.getAudioTracks().length > 0) {
          logLine("🔊 remote audio track received");
          startAiAudio(stream);
        }
      };

      // bytes meter
      const rxPoll = window.setInterval(async () => {
        if (!pcRef.current) return;
        try {
          const rx = pcRef.current.getReceivers().find((r) => r.track && r.track.kind === "audio");
          if (!rx) return;
          const stats = await rx.getStats();
          stats.forEach((s: any) => {
            if (s.type === "inbound-rtp" && s.kind === "audio" && typeof s.bytesReceived === "number") {
              setBytesRx(s.bytesReceived);
            }
          });
        } catch {}
      }, 1000);

      pc.onconnectionstatechange = () => {
        logLine(`pc state: ${pc.connectionState}`);
        if (pc.connectionState === "connected") setConnected(true);
        if (["failed", "disconnected", "closed"].includes(pc.connectionState)) {
          window.clearInterval(rxPoll);
        }
      };

      const dc = pc.createDataChannel("oai-events");
      dcRef.current = dc;

      dc.onopen = () => {
        logLine("datachannel open");
        dc.send(JSON.stringify({
          type: "session.update",
          session: { voice: "alloy", turn_detection: { type: "server_vad" }, modalities: ["audio", "text"] }
        }));
        const greet = "Hello! I’m your AI receptionist. How can I help you today?";
        setConvState("AI_SPEAKING");
        setChatHistory((h) => [...h, { id: Date.now(), speaker: "ai", text: greet, timestamp: new Date().toLocaleTimeString() }]);
        dc.send(JSON.stringify({
          type: "response.create",
          response: { modalities: ["audio", "text"], conversation: "none", voice: "alloy", instructions: greet }
        }));
      };

      dc.onmessage = (evt) => {
        try {
          const msg = JSON.parse(evt.data);
          if (msg.type === "response.text.delta" || msg.type === "response.output_text.delta") {
            streamingRef.current += msg.delta || "";
          }
          if (msg.type === "response.completed") {
            if (streamingRef.current.trim()) {
              setChatHistory((h) => [...h, { id: Date.now(), speaker: "ai", text: streamingRef.current, timestamp: new Date().toLocaleTimeString() }]);
            }
            streamingRef.current = "";
            setConvState("WAITING_FOR_USER");
          }
          if (msg.type === "warning") logLine(`⚠️ ${msg.message || "warning"}`);
          if (msg.type === "error") logLine(`❌ Model error: ${msg.error?.message || "unknown"}`);
        } catch {}
      };

      // SDP
      setStatus("Creating offer…");
      const offer = await pc.createOffer({ offerToReceiveAudio: true });
      await pc.setLocalDescription(offer);

      setStatus("Exchanging SDP…");
      const resp = await fetch(`https://api.openai.com/v1/realtime?model=${encodeURIComponent(model)}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${clientSecret}`,
          "Content-Type": "application/sdp",
          "OpenAI-Beta": "realtime=v1"
        },
        body: offer.sdp || ""
      });

      logLine(`Realtime POST status: ${resp.status}`);
      if (!resp.ok) throw new Error(`Realtime SDP failed: ${await resp.text()}`);

      const answer = await resp.text();
      await pc.setRemoteDescription({ type: "answer", sdp: answer });
      setStatus("Connected! Speak now.");
      setConnected(true);
      logLine(`Set remote description, answer length: ${answer.length}`);
      setConnecting(false);
    } catch (e: any) {
      console.error(e);
      setError(e?.message || String(e));
      setStatus("Error connecting.");
      setConnecting(false);
      teardown();
    }
  }

  const toggleMute = () => {
    setMuted((m) => {
      const next = !m;
      localStreamRef.current?.getAudioTracks().forEach((t) => (t.enabled = !next));
      return next;
    });
  };

  useEffect(() => () => teardown(), [teardown]);

  const convText = (() => {
    switch (convState) {
      case "AI_SPEAKING": return "AI is speaking…";
      case "WAITING_FOR_USER": return "Listening. Please speak now.";
      case "USER_SPEAKING": return "You are speaking…";
      default: return connected ? "Connected." : status;
    }
  })();

  return (
    <main style={{ padding: 24, maxWidth: 880, margin: "0 auto", color: "#fff", background: "#0a0a0a", minHeight: "100vh" }}>
      <style jsx global>{`
        .page-bg{display:none!important;opacity:0!important;visibility:hidden!important}
        body{background:#0a0a0a!important}
      `}</style>

      <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 4 }}>Web Call Demo</h1>
      <p style={{ color: "#9aa0a6" }}>Tenant ID: <code>{tid}</code></p>
      <p style={{ marginTop: 8, fontWeight: 600 }}>{convText}</p>
      {error && <p style={{ color: "#f66", marginTop: 8 }}>Error: <code>{error}</code></p>}

      <div style={{ marginTop: 16, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        {!connected ? (
          <button
            onClick={startCall}
            disabled={connecting}
            style={{ padding: "10px 16px", borderRadius: 10, background: connecting ? "#bfa64a" : "#ffd85a", color: "#111", fontWeight: 700, border: "1px solid #d4af37", cursor: connecting ? "not-allowed" : "pointer" }}
          >
            {connecting ? "Connecting…" : "Start call"}
          </button>
        ) : (
          <>
            <button onClick={teardown} style={{ padding: "10px 16px", borderRadius: 10, background: "#888", color: "#111", border: "1px solid #666", fontWeight: 700 }}>
              End call
            </button>
            <button onClick={toggleMute} style={{ padding: "10px 16px", borderRadius: 10, background: muted ? "#f66" : "#222", color: "#fff", border: "1px solid #444", fontWeight: 700 }}>
              {muted ? "Unmute mic" : "Mute mic"}
            </button>
            <button
              onClick={() => {
                const el = remoteAudioRef.current;
                if (!el) return;
                el.muted = false; el.volume = 1;
                el.play().catch((err) => logLine("play() blocked: " + err.message));
                audioCtxRef.current?.resume().catch(() => {});
              }}
              style={{ padding: "10px 16px", borderRadius: 10, background: "#222", color: "#fff", border: "1px solid #444", fontWeight: 700 }}
            >
              Tap to Unmute
            </button>
            {/* Test Beep */}
            <button
              onClick={() => {
                const Ctx = (window.AudioContext || (window as any).webkitAudioContext) as typeof AudioContext;
                const ctx = new Ctx();
                const o = ctx.createOscillator();
                const g = ctx.createGain();
                g.gain.value = 0.08;
                o.type = "sine";
                o.frequency.value = 880;
                o.connect(g).connect(ctx.destination);
                o.start();
                setTimeout(() => o.stop(), 260);
              }}
              style={{ padding: "10px 16px", borderRadius: 10, background: "#ffd85a", color: "#111", border: "1px solid #d4af37", fontWeight: 700 }}
            >
              Test Beep
            </button>

            <label style={{ fontSize: 12, color: "#b6b3ac" }}>Volume</label>
            <input type="range" min={0} max={1} step={0.01} value={volume} onChange={(e) => setVolume(Number(e.target.value))} style={{ width: 200 }} />
            <span style={{ color: "#9aa0a6", fontSize: 12 }}>inbound bytes: {bytesRx}</span>
          </>
        )}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginTop: 14 }}>
        <div>
          <div style={{ fontSize: 12, color: "#b6b3ac", marginBottom: 4 }}>Mic level</div>
          <div style={{ height: 10, background: "#333", borderRadius: 6 }}>
            <div style={{ width: `${micLevel}%`, height: "100%", background: "linear-gradient(90deg,#ffd85a,#d4af37)", transition: "width 80ms linear" }} />
          </div>
        </div>
        <div>
          <div style={{ fontSize: 12, color: "#b6b3ac", marginBottom: 4 }}>AI level (remote)</div>
          <div style={{ height: 10, background: "#333", borderRadius: 6 }}>
            <div style={{ width: `${aiLevel}%`, height: "100%", background: "linear-gradient(90deg,#9bd0ff,#4aa3ff)", transition: "width 80ms linear" }} />
          </div>
        </div>
      </div>

      <div style={{ marginTop: 20, border: "1px solid #444", borderRadius: 12, padding: 16, background: "#1a1a1a", maxHeight: 400, overflowY: "auto" }}>
        <div style={{ fontWeight: 700, marginBottom: 8 }}>Conversation Log</div>
        {chatHistory.map((m) => (
          <div key={m.id} style={{ marginBottom: 12 }}>
            <div style={{ fontWeight: 700, fontSize: 14, color: m.speaker === "ai" ? "#4aa3ff" : "#ffd85a" }}>
              {m.speaker === "ai" ? "Receptionist AI" : "You"}{" "}
              <span style={{ fontWeight: 400, fontSize: 11, color: "#777" }}>({m.timestamp})</span>
            </div>
            <p style={{ margin: 0, fontSize: 14, color: "#ccc", whiteSpace: "pre-wrap" }}>{m.text}</p>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 18, border: "1px solid rgba(212,175,55,0.25)", borderRadius: 12, padding: 12, maxHeight: 280, overflow: "auto", background: "#111" }}>
        <div style={{ fontWeight: 700, marginBottom: 6 }}>Diagnostics</div>
        <pre style={{ margin: 0, fontSize: 12, lineHeight: 1.35, color: "#ccc" }}>{log.join("\n")}</pre>
      </div>

      {(connecting || connected) && (
        <audio ref={remoteAudioRef} autoPlay playsInline controls style={{ position: "fixed", right: 16, bottom: 16, zIndex: 9999 }} />
      )}
    </main>
  );
}
