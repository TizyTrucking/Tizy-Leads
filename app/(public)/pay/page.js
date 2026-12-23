import PayForm from '../../../components/public/PayForm.js';

export const metadata = { title: 'Pay and get access' };

export default function Pay() {
  return (
    <>
      <section className="phead"><div className="lab">PAY AND GET ACCESS</div><h1>Pay, upload, <span className="serif">start</span>.</h1><p className="sub">Send your payment, upload a screenshot, and we send access to your email once we have checked it.</p></section>
      <section style={{ paddingTop: 30 }}>
        <div className="grid" style={{ marginTop: 0 }}>
          <div className="glass step"><b>01</b><div className="ttl">Choose a plan</div></div>
          <div className="glass step"><b>02</b><div className="ttl">Send the payment</div></div>
          <div className="glass step"><b>03</b><div className="ttl">Upload the screenshot</div></div>
          <div className="glass step"><b>04</b><div className="ttl">Get access by email</div></div>
        </div>
        <PayForm />
      </section>
    </>
  );
}
