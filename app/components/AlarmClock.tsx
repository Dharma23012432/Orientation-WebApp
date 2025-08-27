"use client";

import React from "react";
import Button from "@/app/components/Button";
import { Icon } from "@iconify/react";

function beep(durationMs: number = 1200, frequency: number = 700, volume: number = 0.2) {
  try {
    const Ctx = (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext || AudioContext;
    const ctx = new Ctx();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sine";
    o.frequency.value = frequency;
    g.gain.value = volume;
    o.connect(g);
    g.connect(ctx.destination);
    o.start();
    setTimeout(() => {
      o.stop();
      ctx.close();
    }, durationMs);
  } catch {
    // noop if AudioContext blocked
  }
}

function vibrate(pattern: number | number[] = [200, 100, 200]) {
  if (typeof navigator !== "undefined" && "vibrate" in navigator) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (navigator as any).vibrate(pattern);
  }
}

export default function AlarmClock() {
  const [time, setTime] = React.useState<string>(() => {
    const now = new Date();
    now.setMinutes(now.getMinutes() + 1);
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    return `${hh}:${mm}`;
  });
  const [active, setActive] = React.useState<boolean>(false);
  const [ringing, setRinging] = React.useState<boolean>(false);

  React.useEffect(() => {
    if (!active) return;

    const id = setInterval(() => {
      const now = new Date();
      const current = `${String(now.getHours()).padStart(2, "0")}:${String(
        now.getMinutes()
      ).padStart(2, "0")}`;
      if (current === time) {
        setRinging(true);
        beep();
        vibrate([300, 150, 300, 150, 300]);
      }
    }, 1000);
    return () => clearInterval(id);
  }, [active, time]);

  const nextOccurrence = React.useMemo(() => {
    const [h, m] = time.split(":").map((n) => parseInt(n, 10));
    const now = new Date();
    const target = new Date();
    target.setHours(h, m, 0, 0);
    if (target.getTime() <= now.getTime()) target.setDate(target.getDate() + 1);
    const diffMs = target.getTime() - now.getTime();
    const mins = Math.floor(diffMs / 60000);
    const hours = Math.floor(mins / 60);
    const remMins = mins % 60;
    if (hours <= 0) return `${remMins}m`;
    return `${hours}h ${remMins}m`;
  }, [time]);

  return (
    <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl text-white/90">
      <div className="flex items-center gap-2 text-white">
        <span className="inline-flex size-8 items-center justify-center rounded-lg bg-cyan-400/90 text-slate-900">
          <Icon icon="material-symbols:alarm" width={18} height={18} />
        </span>
        <h3 className="text-base font-medium">Alarm</h3>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <input
          aria-label="Alarm time"
          type="time"
          value={time}
          onChange={(e) => setTime(e.target.value)}
          className="px-3 py-2 rounded-lg bg-white/10 border border-white/15 text-sm outline-none focus:ring-2 ring-cyan-300/60"
        />
        <Button
          onClick={() => setActive((p) => !p)}
          className={`px-4 py-2 rounded-lg text-sm ${
            active ? "bg-white/10 border border-white/20" : "bg-cyan-400/90 text-slate-900"
          }`}
          variant={active ? "outline" : "favourite"}
        >
          {active ? "Cancel" : "Set"}
        </Button>
      </div>

      <p className="mt-3 text-xs opacity-80">Rings in: {nextOccurrence}</p>

      {ringing && (
        <div className="mt-4 p-3 rounded-lg bg-cyan-400/20 border border-cyan-300/30 text-sm flex items-center justify-between">
          <span className="flex items-center gap-2 text-cyan-100">
            <Icon icon="material-symbols:notifications-active" width={18} height={18} />
            Alarm ringing!
          </span>
          <Button
            onClick={() => {
              setRinging(false);
              setActive(false);
            }}
            className="px-3 py-1.5 rounded-md bg-white text-slate-900 text-xs"
          >
            Dismiss
          </Button>
        </div>
      )}
    </div>
  );
}
