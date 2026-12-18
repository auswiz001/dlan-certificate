"use client";

import { useEffect, useState } from "react";
import Certificate from "@/components/Certificate";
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

const STORE_KEY = "dlan-certificates-v1";
const MAX_SAVED = 60;

type Saved = {
  id: string;
  name: string;
  course: string;
  program: string;
  isoDate: string;
};

function DownloadIcon() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 2.5v7.5M4.75 7.25 8 10.5l3.25-3.25M3 13h10" />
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

export default function Page() {
  const [name, setName] = useState("Aniyikaye Omololu Enoch");
  const [course, setCourse] = useState(COURSES[0]);
  const [program, setProgram] = useState("DLAN Summer Bootcamp");
  const [isoDate, setIsoDate] = useState("");
  const [saved, setSaved] = useState<Saved[]>([]);

  // Load the saved certificates once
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

  function persist(list: Saved[]) {
    setSaved(list);
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(list));
    } catch {
      /* storage full or blocked: the gallery still works for this visit */
    }
  }

  function saveCurrent() {
    const n = name.trim();
    if (!n) return;
    const exists = saved.some(
      (s) => s.name === n && s.course === course && s.program === program.trim() && s.isoDate === isoDate
    );
    if (exists) return;
    const entry: Saved = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: n,
      course,
      program: program.trim(),
      isoDate,
    };
    persist([entry, ...saved].slice(0, MAX_SAVED));
  }

  function handlePrint() {
    saveCurrent();
    window.print();
  }

  function openSaved(s: Saved) {
    setName(s.name);
    setCourse(s.course);
    setProgram(s.program);
    setIsoDate(s.isoDate);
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
            <span className="strong">Dlan</span> Certificate
          </div>
          <button type="button" className="nav-btn" onClick={handlePrint}>
            Print <DownloadIcon />
          </button>
        </header>

        <div className="layout">
          {/* Left: certificate */}
          <section className="stage-panel" aria-label="Certificate preview">
            <ScaledStage>
              <Certificate data={{ name, course, program, date: formatDate(isoDate) }} />
            </ScaledStage>
            <div className="stage-caption no-print">
              <div>
                <p className="strong">Certificate of Completion</p>
                
              </div>
              <div className="is-blue">
                <p className="strong">DLAN Academy</p>
              </div>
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

            <button type="button" className="cta" onClick={handlePrint}>
              Print or save as PDF <DownloadIcon />
            </button>
            <p className="hint">In the print dialog, choose “Save as PDF” and set margins to None.</p>
          </aside>
        </div>

        {/* Generated certificates */}
        <section className="gallery no-print" aria-label="Generated certificates">
          <div className="gallery-head">
            <h2>Generated certificates</h2>
            {saved.length ? <span className="count">{saved.length}</span> : null}
          </div>

          {saved.length === 0 ? (
            <p className="gallery-empty">Certificates you print or save as PDF will appear here.</p>
          ) : (
            <ul className="gallery-grid">
              {saved.map((s) => (
                <li key={s.id} className="gcard">
                  <div className="gcard-thumb">
                    <ScaledStage>
                      <Certificate
                        data={{ name: s.name, course: s.course, program: s.program, date: formatDate(s.isoDate) }}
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
    </main>
  );
}