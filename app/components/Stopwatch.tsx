"use client";

import React from "react";
import Button from "@/app/components/Button";
import { Icon } from "@iconify/react";

function formatMs(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const millis = Math.floor((ms % 1000) / 10);
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}.${String(millis).padStart(2, "0")}`;
}

export default function Stopwatch() {
  const [running, setRunning] = React.useState<boolean>(false);
  const [elapsed, setElapsed] = React.useState<number>(0);
  const startRef = React.useRef<number | null>(null);
  const rafRef = React.useRef<number | null>(null);
  const [laps, setLaps] = React.useState<number[]>([]);

  const tick = React.useCallback(() => {
    if (!running || startRef.current === null) return;
    const now = performance.now();
    setElapsed((prev) => prev + (now - (startRef.current as number)));
    startRef.current = now;
    rafRef.current = requestAnimationFrame(tick);
  }, [running]);

  React.useEffect(() => {
    if (running) {
      startRef.current = performance.now();
      rafRef.current = requestAnimationFrame(tick);
    }
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [running, tick]);

  const handleStartStop = () => setRunning((p) => !p);
  const handleReset = () => {
    setRunning(false);
    setElapsed(0);
    setLaps([]);
    startRef.current = null;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
  };
  const handleLap = () => {
    if (!running) return;
    setLaps((l) => [elapsed, ...l].slice(0, 5));
  };

  return (
    <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl text-white/90">
      <div className="flex items-center gap-2 text-white">
        <span className="inline-flex size-8 items-center justify-center rounded-lg bg-emerald-300/90 text-slate-900">
          <Icon icon="mdi:stopwatch" width={18} height={18} />
        </span>
        <h3 className="text-base font-medium">Stopwatch</h3>
      </div>

      <div className="mt-4 text-center">
        <div className="text-4xl font-medium tracking-wider tabular-nums">
          {formatMs(elapsed)}
        </div>
        <div className="mt-4 flex items-center justify-center gap-2">
          <Button
            onClick={handleStartStop}
            className={`px-4 py-2 rounded-lg text-sm ${
              running ? "bg-white text-slate-900" : "bg-emerald-300/90 text-slate-900"
            }`}
          >
            {running ? "Pause" : "Start"}
          </Button>
          <Button onClick={handleLap} className="px-4 py-2 rounded-lg text-sm bg-white/10 border border-white/20">
            Lap
          </Button>
          <Button onClick={handleReset} className="px-4 py-2 rounded-lg text-sm bg-white/10 border border-white/20">
            Reset
          </Button>
        </div>

        {laps.length > 0 && (
          <div className="mt-4 text-left text-xs opacity-85 max-h-28 overflow-auto">
            {laps.map((l, i) => (
              <div key={i} className="flex items-center justify-between py-1 border-b border-white/10">
                <span className="text-white/80">Lap {laps.length - i}</span>
                <span className="tabular-nums">{formatMs(l)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
