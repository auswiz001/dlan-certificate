import type { CSSProperties } from "react";

/** The background is fixed. Replace the file in /public (keep the 3:2 ratio) to change it. */
export const TEMPLATE_SRC = "/WPS_Photo.png";
export const CERT_W = 1536;
export const CERT_H = 1024;
export const SIGNATURE_SRC = "/sig-dlan.png";
export type CertificateData = {
  name: string;
  course: string;
  program: string;
  date: string;
  bg?: string;
};

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
/** Positions are pixel coordinates on the 1536×1024 template. */
const at = (x: number, y: number): CSSProperties => ({ left: x, top: y });

export default function Certificate({ data }: { data: CertificateData }) {
  const name = data.name.trim() || "Recipient name";
  const course = data.course.trim() || "Course title";
  const program = data.program.trim();

  // Long names and course titles shrink so they never leave the frame.
  const nameSize = clamp(92 * Math.min(1, 20 / name.length), 54, 92);
  const courseSize = clamp(60 * Math.min(1, 32 / (course.length + 2)), 34, 60);

  return (
    <div className="cert">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="cert-bg" src={data.bg || TEMPLATE_SRC} width={CERT_W} height={CERT_H} alt="" draggable={false} />

      {/* Top left: tagline, sitting around the two small diamonds in the template */}
      <span className="t r tag" style={at(248, 137)}>LEARN</span>
      <span className="t c tag" style={at(335, 137)}>GROW</span>
      <span className="t l tag" style={at(424, 137)}>ADVANCE</span>

      {/* Top right: brand mark */}
      <div className="t r brand" style={at(1395, 130)}>
        <div className="brand-name">DLAN ACADEMY</div>
        <div className="brand-sub">LEARN ACTIVELY</div>
      </div>

      {/* Inside the blue seal, under the monogram */}
      <div className="t c seal" style={at(769, 207)}>
        <div className="seal-main">DLAN</div>
        <div className="seal-sub">ACADEMY</div>
      </div>

      <h1 className="t c title" style={at(769, 335)}>CERTIFICATE OF COMPLETION</h1>
      <p className="t c certifies" style={at(769, 385)}>THIS CERTIFIES THAT</p>

      <p className="t c recipient" style={{ ...at(769, 462), fontSize: nameSize }}>{name}</p>
      <div className="name-rule" style={at(769, 522)} />

      <p className="t c connector" style={at(769, 572)}>has successfully completed the</p>
      <h2 className="t c course" style={{ ...at(769, 632), fontSize: courseSize }}>
        {`\u201C${course}\u201D`}
      </h2>

      <p className="t c wrap program" style={at(769, 690)}>
        conducted by <b>DLAN ACADEMY</b>
        {program ? (
          <>
            {" "}as part of the <b>{program}</b>
          </>
        ) : null}
        ,
      </p>

      <p className="t c wrap award" style={at(769, 783)}>
        This certificate is awarded in recognition of the participant’s successful completion of the
        program and commitment to <b>career advancement.</b>
      </p>

      {/* Inside the bottom laurel wreath */}
      <div className="t c wreath" style={at(769, 903)}>
        <div className="wreath-name">DLAN ACADEMY</div>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="#D4AF37" aria-hidden="true">
          <path d="M12 0L14.8 9.2L24 12L14.8 14.8L12 24L9.2 14.8L0 12L9.2 9.2L12 0Z" />
        </svg>
      </div>

      {/* Bottom left: trainer signature */}
            {/* Bottom left: trainer signature (fixed image from /public) */}
      <div className="sig" style={{ left: 190, top: 770, width: 333, height: 120 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={SIGNATURE_SRC} alt="Academy Trainer signature" />
      </div>
      <p className="t c caption" style={at(356, 930)}>Academy Trainer</p>

      {/* Bottom right: date of completion */}
      <p className="t c date" style={at(1186, 870)}>{data.date}</p>
      <p className="t c caption" style={at(1186, 930)}>Date of Completion</p>
    </div>
  );
}
