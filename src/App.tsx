import { Routes, Route } from 'react-router-dom';
import BottomNav from './components/layout/BottomNav';
import Home from './pages/Home';
import Log from './pages/Log';
import Balance from './pages/Balance';
import PersonDetail from './pages/PersonDetail';
import Settings from './pages/Settings';

export default function App() {
  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/log" element={<Log />} />
        <Route path="/balance" element={<Balance />} />
        <Route path="/person/:id" element={<PersonDetail />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
      <BottomNav />
    </div>
  );
}
