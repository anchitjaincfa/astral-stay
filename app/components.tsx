import Link from "next/link";
import type { EvidenceKind, Stay } from "./data";

export function Mark() {
  return (
    <Link className="mark" href="/">
      <span aria-hidden="true">✣</span>
      <b>Astral Stay</b>
      <small>FIELD INDEX / 01</small>
    </Link>
  );
}

export function Nav() {
  return (
    <header>
      <Mark />
      <nav aria-label="Primary">
        <Link href="/stays">Stay index</Link>
        <Link href="/methodology">Method</Link>
        <Link href="/host">For hosts</Link>
      </nav>
      <Link className="button ghost header-cta" href="/stays">
        <span className="desktop-label">Explore stays ↗</span>
        <span className="mobile-label">Stays →</span>
      </Link>
    </header>
  );
}

export function Footer() {
  return (
    <footer>
      <Mark />
      <p>Places for clear nights and quieter days.<br />All demonstration listings and observations are synthetic.</p>
      <div><Link href="/methodology">Scoring method</Link><br /><Link href="/host">List a place</Link></div>
    </footer>
  );
}

export function Score({ value, label = "Astral score" }: { value: number; label?: string }) {
  return <div className="score" aria-label={`${label}: ${value} out of 100`}><strong>{value}</strong><span>/100<br />{label}</span></div>;
}

export function Evidence({ kind }: { kind: EvidenceKind }) {
  const content = kind === "measured" ? "● Measured" : kind === "modeled" ? "◇ Modeled" : "↻ Forecast";
  return <span className={`evidence ${kind}`}>{content}</span>;
}

export function StayCard({ stay, index }: { stay: Stay; index: number }) {
  return (
    <article className="stay-card">
      <Link href={`/stays/${stay.slug}`} aria-label={`View ${stay.name}`}>
        <div className={`landscape ${stay.className}`}><span>0{index + 1} / {stay.place}</span><i /></div>
        <div className="card-top">
          <div><p className="eyebrow">{stay.region}</p><h3>{stay.name}</h3></div>
          <Score value={stay.score} />
        </div>
        <p>{stay.description}</p>
        <div className="metrics four">
          <span><b>{stay.sky}</b> dark sky</span>
          <span><b>{stay.quiet}</b> quiet</span>
          <span><b>{stay.wild}</b> wildness</span>
          <span><b>{stay.stewardship}</b> stewardship</span>
        </div>
        <div className="price">From <b>{stay.price}</b> / night <span>View field notes →</span></div>
      </Link>
    </article>
  );
}
