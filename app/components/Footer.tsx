"use client";

import React from "react";
import { Icon } from "@iconify/react";

export default function Footer() {
  return (
    <footer className="mt-20">
      <div className="mx-auto max-w-6xl px-4">
        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6 text-white">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs opacity-80">© {new Date().getFullYear()} Cosmic Starter. All rights reserved.</p>
            <div className="flex items-center gap-3">
              <a className="size-8 grid place-items-center rounded-lg bg-white/5 border border-white/10 hover:bg-white/10" href="#" aria-label="Twitter">
                <Icon icon="mdi:twitter" width={16} height={16} />
              </a>
              <a className="size-8 grid place-items-center rounded-lg bg-white/5 border border-white/10 hover:bg-white/10" href="#" aria-label="GitHub">
                <Icon icon="mdi:github" width={16} height={16} />
              </a>
              <a className="size-8 grid place-items-center rounded-lg bg-white/5 border border-white/10 hover:bg-white/10" href="#" aria-label="LinkedIn">
                <Icon icon="mdi:linkedin" width={16} height={16} />
              </a>
              <a className="size-8 grid place-items-center rounded-lg bg-white/5 border border-white/10 hover:bg-white/10" href="#" aria-label="Email">
                <Icon icon="material-symbols:mail" width={16} height={16} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
