import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Evidence, Score } from "../../components";
import { stays, tonight } from "../../data";

export function generateStaticParams() {
  return stays.map((stay) => ({ slug: stay.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const stay = stays.find((item) => item.slug === slug);
  if (!stay) return { title: "Stay not found" };
  return { title: stay.name, description: `${stay.description} Synthetic demonstration listing.` };
}

export default async function Detail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const stay = stays.find((item) => item.slug === slug);
  if (!stay) notFound();

  return (
    <>
      <section className="detail-hero">
        <div>
          <p className="kicker">Field record / {stay.coordinates}</p>
          <h1>{stay.name}</h1>
          <p className="lede">{stay.description}</p>
          <div className="actions"><a className="button" href="#reserve">Check sample availability →</a><Link href="/stays">← Field index</Link></div>
        </div>
        <div className={`landscape large ${stay.className}`}><span>{stay.place} · {stay.elevation}</span><i /></div>
      </section>
      <section className="record">
        <aside><Score value={stay.score} /><p>Weighted from sky 40%, quiet 30%, wild access 20%, and stewardship 10%.</p></aside>
        <div>
          <p className="kicker">Evidence record</p><h2>What we found</h2>
          {stay.measurements.map((measurement) => <div className="observation" key={measurement.label}><div><span>{measurement.label}</span><Evidence kind={measurement.kind} /></div><b>{measurement.value}</b></div>)}
          <div className="observation"><div><span>Stewardship subscore</span><Evidence kind="modeled" /></div><b>{stay.stewardship} / 100</b></div>
        </div>
        <div className="tonight">
          <p className="kicker">Fixed sample forecast</p>
          <Evidence kind="forecast" />
          <h3>{tonight.visibility}</h3>
          <dl><div><dt>Cloud</dt><dd>{tonight.cloud}</dd></div><div><dt>Moon</dt><dd>{tonight.moon}</dd></div><div><dt>Best window</dt><dd>{tonight.window}</dd></div></dl>
          <small>Illustrative values shared across all demo properties—not live or location-specific. Forecast conditions never change the site score.</small>
        </div>
      </section>
      <section className="booking" id="reserve"><div><p className="kicker">Demonstration listing</p><h2>Stay close to<br />the night.</h2></div><div><span>From</span><strong>{stay.price}</strong><span>/ night</span><button className="button" disabled>Reservations coming soon</button></div></section>
    </>
  );
}
