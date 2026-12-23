
export const metadata = { title: "Style guide" };

export default function Page() {
  return (
    <>

<section className="phead"><div className="lab">DESIGN SYSTEM</div><h1>Tizy Leads <span className="serif">style guide</span>.</h1><p className="sub">The 60 / 30 / 10 rule: black is the base, white carries text, lime is the accent.</p></section>
<section style={{ paddingTop: "30px" }}><div className="grid">
<div><div className="sw" style={{ background: "#08080C" }}></div><div className="ttl">Midnight Black</div><div className="dim">#08080C · 60%</div></div>
<div><div className="sw" style={{ background: "#fff" }}></div><div className="ttl">Pure White</div><div className="dim">#FFFFFF · 30%</div></div>
<div><div className="sw" style={{ background: "#C6F432" }}></div><div className="ttl">Lime Green</div><div className="dim">#C6F432 · 10%, buttons and highlights only</div></div>
</div>
<h2 style={{ marginTop: "70px" }}>Type</h2><div className="glass"><div style={{ fontSize: "48px", fontWeight: "500" }}>Space Grotesk <span className="serif">Instrument Serif italic</span></div><div className="dim">Headlines 500, numbers 700, body 400. The serif italic marks one accent word per heading.</div></div>
<h2 style={{ marginTop: "70px" }}>Components</h2><div className="grid">
<div className="glass"><div className="dim">Buttons</div><div style={{ display: "flex", gap: "10px", marginTop: "12px", flexWrap: "wrap" }}><span className="btn main sm">Primary</span><span className="btn sm">Secondary</span></div></div>
<div className="glass"><div className="dim">Chips</div><div className="chips"><span className="on">Selected</span><span>Default</span></div></div>
<div className="glass"><div className="dim">Input</div><label className="fld" style={{ margin: "0" }}>Label<input placeholder="Placeholder" readOnly /></label></div>
<div className="glass"><div className="dim">Glass card</div><div className="ttl">Blur, thin border, 20px radius</div></div>
</div>
<h2 style={{ marginTop: "70px" }}>Motion</h2><div className="grid">
<div className="glass"><div className="ttl">Intro</div><div className="dim">Monogram, then full logo, then the site.</div></div>
<div className="glass"><div className="ttl">Cards</div><div className="dim">Rise from below and flip upright, or pop in.</div></div>
<div className="glass"><div className="ttl">Numbers</div><div className="dim">Count up when they come into view.</div></div>
<div className="glass"><div className="ttl">Lime panel</div><div className="dim">Grows to full width while scrolling.</div></div>
</div></section>
    </>
  );
}
