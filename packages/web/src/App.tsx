import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Dashboard } from './pages/Dashboard';
import { HunterRegistry } from './pages/HunterRegistry';
import { GateMonitor } from './pages/GateMonitor';
import GuildHall from './pages/GuildHall';
import ShadowArmy from './pages/ShadowArmy';
import NotFound from './pages/NotFound';

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/hunters" element={<HunterRegistry />} />
        <Route path="/gates" element={<GateMonitor />} />
        <Route path="/guilds" element={<GuildHall />} />
        <Route path="/shadow-army" element={<ShadowArmy />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
