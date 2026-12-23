import BookForm from '../../../components/public/BookForm.js';

export const metadata = { title: 'Book a call' };

export default function Book() {
  return (
    <>
      <section className="phead c"><div className="lab">BOOK A CALL</div><h1>Let’s talk <span className="serif">carriers</span>.</h1><p className="sub">Tell us about your business and we will contact you.</p></section>
      <section style={{ paddingTop: 30 }}><BookForm /></section>
    </>
  );
}
