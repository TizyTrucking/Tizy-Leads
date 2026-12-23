import './public.css';
import Intro from '../../components/public/Intro.js';
import PublicHeader from '../../components/public/PublicHeader.js';
import PublicFooter from '../../components/public/PublicFooter.js';
import PublicEffects from '../../components/public/PublicEffects.js';

export default function PublicLayout({ children }) {
  return (
    <div className="pub">
      <Intro />
      <PublicHeader />
      <main>{children}</main>
      <PublicFooter />
      <PublicEffects />
    </div>
  );
}
