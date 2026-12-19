"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";

const PASSCODE = "482915"; // change this to your own 6 digits
const KEY = "dlan-unlocked";

export default function PasscodeGate({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [code, setCode] = useState("");
  const [wrong, setWrong] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(KEY) === "yes") setUnlocked(true);
    } catch {
      /* ignore */
    }
    setReady(true);
  }, []);

  function onChange(value: string) {
    const digits = value.replace(/\D/g, "").slice(0, 6);
    setCode(digits);
    setWrong(false);
    if (digits.length < 6) return;

    if (digits === PASSCODE) {
      try {
        sessionStorage.setItem(KEY, "yes");
      } catch {
        /* ignore */
      }
      setUnlocked(true);
    } else {
      setWrong(true);
      setTimeout(() => setCode(""), 400);
    }
  }

  if (!ready) return null;
  if (unlocked) return <>{children}</>;

  return (
    <div className="gate">
      <div className="gate-card">
        <h1>Enter passcode</h1>
        <p>Enter the 6-digit passcode to continue.</p>
        <input
          className={`gate-input${wrong ? " is-wrong" : ""}`}
          type="password"
          inputMode="numeric"
          autoComplete="off"
          autoFocus
          maxLength={6}
          value={code}
          onChange={(e) => onChange(e.target.value)}
          placeholder="••••••"
          aria-label="6-digit passcode"
        />
        <p className="gate-msg">{wrong ? "Wrong passcode. Try again." : ""}</p>
      </div>

      <style>{`
        .gate { min-height: 100vh; display: grid; place-items: center; padding: 24px 16px; }
        .gate-card {
          width: 100%; max-width: 380px; padding: 32px 24px; text-align: center;
          background: #fff; border-radius: 28px;
          box-shadow: 0 1px 2px rgba(18, 39, 89, 0.1), 0 22px 44px -22px rgba(18, 39, 89, 0.28);
        }
        .gate-card h1 { margin: 0; font-size: 24px; font-weight: 500; color: #262626; }
        .gate-card p { margin: 6px 0 22px; font-size: 14px; color: #8b8b8b; }
        .gate-input {
          width: 100%; height: 58px; padding: 0 0 0 0.5em;
          font: inherit; font-size: 26px; letter-spacing: 0.5em; text-align: center;
          color: #262626; background: linear-gradient(180deg, #f0f0f0, #fafafa);
          border: 0; border-radius: 999px; outline: none;
          box-shadow: inset 0 2px 3px rgba(0, 0, 0, 0.13), inset 0 0 0 1px rgba(0, 0, 0, 0.07), inset 0 -1px 0 rgba(255, 255, 255, 0.9);
        }
        .gate-input:focus {
          background: #fff;
          box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.08), 0 0 0 2px rgba(20, 109, 252, 0.55);
        }
        .gate-input.is-wrong {
          box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.08), 0 0 0 2px #e5484d;
        }
        .gate-card .gate-msg { margin: 14px 0 0; min-height: 20px; font-size: 13px; color: #e5484d; }
      `}</style>
    </div>
  );
}