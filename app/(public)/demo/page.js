import Link from 'next/link';
import CarrierSearch from '../../../components/CarrierSearch.js';

export const metadata = { title: 'Free demo' };

export default function Demo() {
  return (
    <>
      <section className="phead"><div className="lab">FREE DEMO</div><h1>See the data <span className="serif">before you pay</span>.</h1><p className="sub">Preview up to 300 sample carriers with the basic filters. Phone and email are visible. View only, no downloads.</p></section>
      <section style={{ paddingTop: 30 }}>
        <CarrierSearch mode="demo" />
        <p className="note" style={{ textAlign: 'left' }}>The demo shows a fixed set of sample carriers chosen by us.</p>
      </section>
      <div className="cta2"><h2>Like what <span className="serif">you see</span>?</h2><p style={{ margin: '0 auto', maxWidth: 520, fontSize: 17 }}>Choose a package and get the full database.</p><Link className="btn" href="/pricing">Choose a package</Link></div>
    </>
  );
}
