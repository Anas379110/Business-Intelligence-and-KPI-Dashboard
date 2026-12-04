import { NavLink, Route, Routes } from 'react-router-dom';
import { Overview } from './pages/Overview';
import { Builder } from './pages/Builder';
import { Reports } from './pages/Reports';
import { SelfTest } from './pages/SelfTest';

export default function App() {
  return (
    <div className="shell">
      <aside className="side">
        <div className="brand"><span className="brand-mark">م</span> Mizan BI</div>
        <nav>
          <NavLink to="/" end>Overview</NavLink>
          <NavLink to="/builder">Builder</NavLink>
          <NavLink to="/reports">Reports</NavLink>
        </nav>
        <p className="side-note">Fictional company dataset for a portfolio BI build.</p>
      </aside>
      <main>
        <Routes>
          <Route path="/" element={<Overview />} />
          <Route path="/builder" element={<Builder />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/selftest" element={<SelfTest />} />
        </Routes>
      </main>
    </div>
  );
}
