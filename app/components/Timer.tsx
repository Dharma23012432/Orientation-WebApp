"use client";

import React from "react";
import Button from "@/app/components/Button";
import { Icon } from "@iconify/react";

function beep(durationMs: number = 1200, frequency: number = 650, volume: number = 0.2) {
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
    // noop
  }
}

function vibrate(pattern: number | number[] = [300, 150, 300]) {
  if (typeof navigator !== "undefined" && "vibrate" in navigator) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (navigator as any).vibrate(pattern);
  }
}

export default function Timer() {
  const [minutes, setMinutes] = React.useState<number>(0);
  const [seconds, setSeconds] = React.useState<number>(10);
  const [remaining, setRemaining] = React.useState<number>(10_000);
  const [running, setRunning] = React.useState<boolean>(false);
  const startTs = React.useRef<number | null>(null);

  React.useEffect(() => {
    setRemaining(minutes * 60_000 + seconds * 1000);
  }, [minutes, seconds]);

  React.useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setRemaining((r) => {
        const next = Math.max(0, r - 1000);
        if (next === 0) {
          setRunning(false);
          beep();
          vibrate();
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const display = React.useMemo(() => {
    const totalSec = Math.floor(remaining / 1000);
    const mm = Math.floor(totalSec / 60);
    const ss = totalSec % 60;
    return `${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
  }, [remaining]);

  const start = () => {
    if (remaining <= 0) return;
    setRunning(true);
    startTs.current = Date.now();
  };
  const pause = () => setRunning(false);
  const reset = () => {
    setRunning(false);
    setRemaining(minutes * 60_000 + seconds * 1000);
  };

  return (
    <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl text-white/90">
      <div className="flex items-center gap-2 text-white">
        <span className="inline-flex size-8 items-center justify-center rounded-lg bg-fuchsia-300/90 text-slate-900">
          <Icon icon="material-symbols:timer" width={18} height={18} />
        </span>
        <h3 className="text-base font-medium">Timer</h3>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <label className="text-xs opacity-85 flex flex-col gap-1">
          Minutes
          <input
            type="number"
            min={0}
            max={180}
            value={minutes}
            onChange={(e) => setMinutes(Math.max(0, Math.min(180, Number(e.target.value))))}
            className="px-3 py-2 rounded-lg bg-white/10 border border-white/15 text-sm outline-none focus:ring-2 ring-fuchsia-300/60"
          />
        </label>
        <label className="text-xs opacity-85 flex flex-col gap-1">
          Seconds
          <input
            type="number"
            min={0}
            max={59}
            value={seconds}
            onChange={(e) => setSeconds(Math.max(0, Math.min(59, Number(e.target.value))))}
            className="px-3 py-2 rounded-lg bg-white/10 border border-white/15 text-sm outline-none focus:ring-2 ring-fuchsia-300/60"
          />
        </label>
      </div>

      <div className="mt-4 text-center">
        <div className="text-4xl font-medium tracking-wider tabular-nums">{display}</div>
        <div className="mt-3 flex items-center justify-center gap-2">
          {!running ? (
            <Button onClick={start} className="px-4 py-2 rounded-lg text-sm bg-fuchsia-300/90 text-slate-900">Start</Button>
          ) : (
            <Button onClick={pause} className="px-4 py-2 rounded-lg text-sm bg-white text-slate-900">Pause</Button>
          )}
          <Button onClick={reset} className="px-4 py-2 rounded-lg text-sm bg-white/10 border border-white/20">Reset</Button>
        </div>
      </div>
    </div>
  );
}
