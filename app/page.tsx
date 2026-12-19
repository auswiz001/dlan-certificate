"use client";

import { useEffect, useRef, useState } from "react";
import Certificate, { CERT_H, CERT_W } from "@/components/Certificate";
import ScaledStage from "@/components/ScaledStage";
import { formatDate } from "@/lib/format";

const COURSES = [
  "Cybersecurity",
  "Web Development",
  "Programming",
  "Microsoft Office Suite",
  "Graphics Design",
  "Computer Networking",
];

/* Certificate backgrounds. To add one: put the image in /public and add a line here. */
const BACKGROUNDS = [
  { id: "design-1", label: "Design 1", src: "/WPS_Photo.png" },
  { id: "design-2", label: "Design 2", src: "/layout-1.jpeg" },
  { id: "design-3", label: "Design 3", src: "/layout-2.jpeg" },
  { id: "design-4", label: "Design 4", src: "/layout-4.jpeg" },
  { id: "design-5", label: "Design 5", src: "/layout-3.jpeg" },
];
const DEFAULT_BG = BACKGROUNDS[0].src;

const STORE_KEY = "dlan-certificates-v1";
const MAX_SAVED = 60;
const RECENT_IN_MODAL = 4;

type Saved = {
  id: string;
  name: string;
  course: string;
  program: string;
  isoDate: string;
  bg?: string;
};

type Done = { id: string; file: string };

function fileName(name: string, course: string) {
  const base = `${name} - ${course}`
    .replace(/[\\/:*?"<>|]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return `${base || "certificate"}.pdf`;
}

function PrintIcon() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4.5 6V2.5h7V6M4.5 11.5H3.25a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h9.5a1 1 0 0 1 1 1v3.5a1 1 0 0 1-1 1H11.5M4.5 9.5h7v4h-7z" />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 2.5v7.5M4.75 7.25 8 10.5l3.25-3.25M3 13h10" />
    </svg>
  );
}

function PdfIcon() {
  return (
    <svg viewBox="0 0 16 16" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 1.75h5.25L12.5 5v8.25a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-10.5a1 1 0 0 1 1-1zM9 1.75V5h3.5" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <path d="M4 4l8 8M12 4l-8 8" />
    </svg>
  );
}

function CheckIcon({ size = 12 }: { size?: number }) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3.5 8.5l3 3 6-7" />
    </svg>
  );
}

function ChevronIcon({ dir }: { dir: "left" | "right" }) {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {dir === "left" ? <path d="M10 3.5L5.5 8 10 12.5" /> : <path d="M6 3.5L10.5 8 6 12.5" />}
    </svg>
  );
}

export default function Page() {
  const [name, setName] = useState("Aniyikaye Omololu Enoch");
  const [course, setCourse] = useState(COURSES[0]);
  const [program, setProgram] = useState("DLAN Summer Bootcamp");
  const [isoDate, setIsoDate] = useState("");
  const [bg, setBg] = useState(DEFAULT_BG);
  const [saved, setSaved] = useState<Saved[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<Done | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const previewRef = useRef<HTMLDivElement>(null);
  const doneBtnRef = useRef<HTMLButtonElement>(null);
  const pickerRef = useRef<HTMLDivElement>(null);

  // Check if the background picker can scroll left or right
  function updateScrollIndicators() {
    const el = pickerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }

  useEffect(() => {
    updateScrollIndicators();
    window.addEventListener("resize", updateScrollIndicators);
    return () => window.removeEventListener("resize", updateScrollIndicators);
  }, []);

  function scrollPicker(dir: "left" | "right") {
    const el = pickerRef.current;
    if (!el) return;
    const amount = dir === "left" ? -180 : 180;
    el.scrollBy({ left: amount, behavior: "smooth" });
  }

  // Load the recent downloads once
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return;
      const list = JSON.parse(raw);
      if (Array.isArray(list)) setSaved(list);
    } catch {
      /* ignore */
    }
  }, []);

  // Modal: Escape closes it, the page behind it doesn't scroll
  useEffect(() => {
    if (!done) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDone(null);
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    doneBtnRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [done]);

  function persist(list: Saved[]) {
    setSaved(list);
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(list));
    } catch {
      /* storage full or blocked: the list still works for this visit */
    }
  }

  // Adds this certificate to recent downloads (newest first, no duplicates)
  function recordDownload(): Saved {
    const n = name.trim();
    const p = program.trim();
    const found = saved.find(
      (s) =>
        s.name === n &&
        s.course === course &&
        s.program === p &&
        s.isoDate === isoDate &&
        (s.bg || DEFAULT_BG) === bg
    );
    const entry: Saved = found ?? {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: n,
      course,
      program: p,
      isoDate,
      bg,
    };
    persist([entry, ...saved.filter((s) => s.id !== entry.id)].slice(0, MAX_SAVED));
    return entry;
  }

  function handlePrint() {
    window.print();
  }

  async function downloadPdf() {
    if (busy) return;
    const n = name.trim();
    if (!n) {
      setError("Add a recipient name first.");
      return;
    }
    const node = previewRef.current?.querySelector<HTMLElement>(".cert");
    if (!node) return;

    setError("");
    setBusy(true);
    try {
      if ("fonts" in document) await document.fonts.ready;
      const [{ toJpeg }, { jsPDF }] = await Promise.all([import("html-to-image"), import("jspdf")]);

      const options = {
        quality: 0.95,
        pixelRatio: 2,
        width: CERT_W,
        height: CERT_H,
        backgroundColor: "#faf8f3",
      };
      // Safari needs one warm-up render before images and fonts show up
      if (/^((?!chrome|android).)*safari/i.test(navigator.userAgent)) {
        await toJpeg(node, options);
      }
      const image = await toJpeg(node, options);

      const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: [297, 198], compress: true });
      pdf.addImage(image, "JPEG", 0, 0, 297, 198);
      const file = fileName(n, course);
      pdf.save(file);

      const entry = recordDownload();
      setDone({ id: entry.id, file });
    } catch {
      setError("Couldn’t create the PDF. Use Print and choose “Save as PDF” instead.");
    } finally {
      setBusy(false);
    }
  }

  function openSaved(s: Saved) {
    setName(s.name);
    setCourse(s.course);
    setProgram(s.program);
    setIsoDate(s.isoDate);
    setBg(s.bg || DEFAULT_BG);
    setDone(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function removeSaved(id: string) {
    persist(saved.filter((s) => s.id !== id));
  }

  return (
    <main className="shell">
      <div className="card">
        <header className="nav no-print">
          <div className="brand">
            <strong>Dlan</strong> Certificate
          </div>
          <button type="button" className="nav-btn" onClick={handlePrint} disabled={busy}>
            Print <PrintIcon />
          </button>
        </header>

        <div className="layout">
          {/* Left: certificate + background switcher */}
          <section className="preview" aria-label="Certificate preview">
            <div ref={previewRef}>
              <ScaledStage>
                <Certificate data={{ name, course, program, date: formatDate(isoDate), bg }} />
              </ScaledStage>
            </div>

            <div className="bg-picker-wrap no-print">
              <div
                className={`bg-fade bg-fade-left${canScrollLeft ? " is-visible" : ""}`}
                aria-hidden="true"
              />
              {canScrollLeft ? (
                <button
                  type="button"
                  className="bg-arrow bg-arrow-left"
                  onClick={() => scrollPicker("left")}
                  aria-label="Scroll backgrounds left"
                >
                  <ChevronIcon dir="left" />
                </button>
              ) : null}

              <div
                ref={pickerRef}
                className="bg-picker"
                role="group"
                aria-label="Certificate background"
                onScroll={updateScrollIndicators}
              >
                {BACKGROUNDS.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    className={`bg-thumb${bg === b.src ? " is-active" : ""}`}
                    onClick={() => setBg(b.src)}
                    aria-pressed={bg === b.src}
                    aria-label={`Use ${b.label} background`}
                    title={b.label}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={b.src} alt="" draggable={false} />
                  </button>
                ))}
              </div>

              <div
                className={`bg-fade bg-fade-right${canScrollRight ? " is-visible" : ""}`}
                aria-hidden="true"
              />
              {canScrollRight ? (
                <button
                  type="button"
                  className="bg-arrow bg-arrow-right"
                  onClick={() => scrollPicker("right")}
                  aria-label="Scroll backgrounds right"
                >
                  <ChevronIcon dir="right" />
                </button>
              ) : null}
            </div>
          </section>

          {/* Right: inputs */}
          <aside className="form no-print">
            <div className="title-field">
              <label htmlFor="name" className="eyebrow">Recipient name</label>
              <input
                id="name"
                type="text"
                className="title-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full name"
                autoComplete="off"
              />
            </div>

            <div className="field">
              <div className="label-row"><label htmlFor="course">Course title</label></div>
              <select
                id="course"
                className="pill pill-select"
                value={course}
                onChange={(e) => setCourse(e.target.value)}
              >
                {COURSES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="field">
              <div className="label-row"><label htmlFor="program">Program or cohort</label></div>
              <input id="program" type="text" className="pill" value={program} onChange={(e) => setProgram(e.target.value)} placeholder="e.g. DLAN Summer Bootcamp" autoComplete="off" />
            </div>

            <div className="field">
              <div className="label-row">
                <label htmlFor="date">Date of completion</label>
                {isoDate ? (
                  <button type="button" className="chip" onClick={() => setIsoDate("")}>Clear</button>
                ) : null}
              </div>
              <input id="date" type="date" className="pill" value={isoDate} onChange={(e) => setIsoDate(e.target.value)} />
            </div>

            <button type="button" className="cta" onClick={downloadPdf} disabled={busy}>
              {busy ? (
                <>
                  <span className="spinner" aria-hidden="true" /> Creating PDF…
                </>
              ) : (
                <>
                  Download PDF <DownloadIcon />
                </>
              )}
            </button>
            {error ? <p className="hint is-error" role="alert">{error}</p> : null}
          </aside>
        </div>

        {/* Recent downloads */}
        <section className="gallery no-print" aria-label="Recent downloads">
          <div className="gallery-head">
            <h2>Recent downloads</h2>
            {saved.length ? <span className="count">{saved.length}</span> : null}
          </div>

          {saved.length === 0 ? (
            <p className="gallery-empty">PDFs you download will appear here.</p>
          ) : (
            <ul className="gallery-grid">
              {saved.map((s) => (
                <li key={s.id} className="gcard">
                  <div className="gcard-thumb">
                    <ScaledStage>
                      <Certificate
                        data={{ name: s.name, course: s.course, program: s.program, date: formatDate(s.isoDate), bg: s.bg }}
                      />
                    </ScaledStage>
                  </div>
                  <div className="gcard-meta">
                    <span className="gcard-name">{s.name}</span>
                    <span className="gcard-course">{s.course}</span>
                  </div>
                  <button
                    type="button"
                    className="gcard-open"
                    onClick={() => openSaved(s)}
                    aria-label={`Open certificate for ${s.name}`}
                  />
                  <button
                    type="button"
                    className="gcard-del"
                    onClick={() => removeSaved(s.id)}
                    aria-label={`Delete certificate for ${s.name}`}
                  >
                    <CloseIcon />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* PDF downloaded modal */}
      {done ? (
        <div className="modal-backdrop no-print" onClick={() => setDone(null)}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pdf-done-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-head">
              <span className="modal-badge"><CheckIcon size={20} /></span>
              <div className="modal-text">
                <h2 id="pdf-done-title">PDF downloaded</h2>
                <p>Saved to your recent downloads.</p>
              </div>
            </div>

            <div className="modal-file">
              <PdfIcon />
              <span>{done.file}</span>
            </div>

            <div>
              <div className="modal-label">Recent downloads</div>
              <ul className="modal-grid">
                {saved.slice(0, RECENT_IN_MODAL).map((s) => (
                  <li key={s.id} className={`gcard${s.id === done.id ? " is-new" : ""}`}>
                    <div className="gcard-thumb">
                      <ScaledStage>
                        <Certificate
                          data={{ name: s.name, course: s.course, program: s.program, date: formatDate(s.isoDate), bg: s.bg }}
                        />
                      </ScaledStage>
                    </div>
                    <div className="gcard-meta">
                      <span className="gcard-name">{s.name}</span>
                      <span className="gcard-course">{s.course}</span>
                    </div>
                    <button
                      type="button"
                      className="gcard-open"
                      onClick={() => openSaved(s)}
                      aria-label={`Open certificate for ${s.name}`}
                    />
                  </li>
                ))}
              </ul>
            </div>

            <button ref={doneBtnRef} type="button" className="cta modal-done" onClick={() => setDone(null)}>
              Done
            </button>
          </div>
        </div>
      ) : null}
    </main>
  );
}