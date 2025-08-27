"use client";

import React from "react";
import { Icon } from "@iconify/react";
import { motion, AnimatePresence } from "framer-motion";

const navItems: { href: string; label: string }[] = [];

export default function Navbar() {
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setOpen(false);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="fixed top-0 inset-x-0 z-50">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mt-3 backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.12)]">
          <div className="h-14 flex items-center justify-between px-4 text-white">
            <a href="#" className="flex items-center gap-2 text-sm font-medium tracking-tight">
              <span className="inline-flex size-6 items-center justify-center rounded-lg bg-cyan-400/90 text-slate-900">
                <Icon icon="material-symbols:screen-rotation" width="16" height="16" />
              </span>
              Orientation Tools
            </a>

            <div className="hidden md:flex items-center gap-6 text-sm">
              {navItems.map((item) => (
                <a key={item.href} href={item.href} className="opacity-90 hover:opacity-100 transition-opacity">
                  {item.label}
                </a>
              ))}
            </div>

            <button
              aria-label="Menu"
              className="md:hidden inline-flex items-center justify-center size-9 rounded-lg border border-white/15 bg-white/5"
              onClick={() => setOpen((p) => !p)}
            >
              <Icon icon={open ? "material-symbols:close" : "material-symbols:menu"} width={22} height={22} />
            </button>
          </div>

          <AnimatePresence>
            {open && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="md:hidden overflow-hidden"
              >
                <div className="px-4 pb-4 flex flex-col gap-2 text-sm text-white/90">
                  {navItems.length === 0 ? (
                    <div className="px-3 py-2 rounded-lg bg-white/5 border border-white/10">
                      Rotate your device to switch tools.
                    </div>
                  ) : (
                    navItems.map((item) => (
                      <a
                        key={item.href}
                        href={item.href}
                        className="px-3 py-2 rounded-lg bg-white/5 border border-white/10"
                        onClick={() => setOpen(false)}
                      >
                        {item.label}
                      </a>
                    ))
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}