"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { CERT_W } from "./Certificate";

/** Shrinks the fixed 1536×1024 certificate to fit whatever width it is given. */
export default function ScaledStage({ children }: { children: ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);

  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const update = () => setScale(el.clientWidth / CERT_W);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={wrap} className="stage">
      <div className="stage-inner" style={{ transform: `scale(${scale})` }}>
        {children}
      </div>
    </div>
  );
}
