import Lottie from '../lottie/Lottie';
import { hero } from '../lottie/animations';

// Changing the key remounts the number, which replays the pop animation
export default function Hero({ total, today }: { total: number; today: number }) {
  return (
    <div className="hero">
      <div className="txt">
        <span className="eyebrow">Today's focus</span>
        <h2>Keep every task<br /><em>in one place.</em></h2>
        <p>Save a title and a reference URL, then edit or clear it when you're done. Simple, fast, and a little more fun.</p>
        <div className="stats">
          <div className="stat"><b key={total} className="pop">{total}</b><small>Total tasks</small></div>
          <div className="stat"><b key={today} className="pop" style={{ color: 'var(--blue)' }}>+{today}</b><small>Added today</small></div>
        </div>
      </div>
      <Lottie className="hero-anim" create={hero} loop />
    </div>
  );
}
