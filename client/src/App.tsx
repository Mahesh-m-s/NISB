import { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Home } from './pages/Home';
import { TeamDashboard } from './pages/TeamDashboard';
import { IslandView } from './pages/IslandView';
import { Leaderboard } from './pages/Leaderboard';
import { LiveLeaderboard } from './pages/LiveLeaderboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { Rules } from './pages/Rules';
import { socket, fetchJson } from './services/api';

export function App() {
  const [activeTab, setActiveTab] = useState<string>('home');
  const [currentTeam, setCurrentTeam] = useState<any>(null);
  const [activeIslandId, setActiveIslandId] = useState<number>(1);
  const [showLiveLeaderboard, setShowLiveLeaderboard] = useState<boolean>(false);

  // Restore logged in team from localStorage if available
  useEffect(() => {
    const savedTeam = localStorage.getItem('ithaca_current_team');
    if (savedTeam) {
      try {
        const teamObj = JSON.parse(savedTeam);
        // Refresh team profile from server
        fetchJson(`/api/teams/${teamObj.id}`)
          .then(t => {
            setCurrentTeam(t);
            setActiveIslandId(Math.min(t.current_island || 1, 4));
          })
          .catch(() => {
            localStorage.removeItem('ithaca_current_team');
          });
      } catch (e) {}
    }
  }, []);

  // Listen for socket updates to keep current team state in sync
  useEffect(() => {
    const handleUpdate = async (evt: any) => {
      if (currentTeam && evt.payload?.teamId === currentTeam.id) {
        try {
          const updated = await fetchJson(`/api/teams/${currentTeam.id}`);
          setCurrentTeam(updated);
          localStorage.setItem('ithaca_current_team', JSON.stringify(updated));
        } catch (e) {}
      }
    };

    socket.on('event_update', handleUpdate);
    return () => {
      socket.off('event_update', handleUpdate);
    };
  }, [currentTeam]);

  const handleLoginSuccess = (team: any) => {
    setCurrentTeam(team);
    localStorage.setItem('ithaca_current_team', JSON.stringify(team));
    setActiveIslandId(Math.min(team.current_island || 1, 4));
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    setCurrentTeam(null);
    localStorage.removeItem('ithaca_current_team');
    setActiveTab('home');
  };

  const handleNavigateToIsland = (islandId: number) => {
    if (islandId > 4) {
      setActiveTab('dashboard');
      return;
    }
    setActiveIslandId(islandId);
    setActiveTab('island');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#070b19] text-slate-100 selection:bg-amber-500 selection:text-slate-950">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentTeam={currentTeam}
        onLogout={handleLogout}
        onOpenAdmin={() => setActiveTab('admin')}
      />

      <main className="flex-1">
        {activeTab === 'home' && (
          <Home
            onLoginSuccess={handleLoginSuccess}
            setActiveTab={setActiveTab}
          />
        )}

        {activeTab === 'dashboard' && currentTeam && (
          <TeamDashboard
            team={currentTeam}
            onNavigateToIsland={handleNavigateToIsland}
          />
        )}

        {activeTab === 'island' && currentTeam && (
          <IslandView
            islandId={activeIslandId}
            team={currentTeam}
            onUpdateTeam={(updated) => {
              setCurrentTeam(updated);
              localStorage.setItem('ithaca_current_team', JSON.stringify(updated));
            }}
            onNavigateToIsland={handleNavigateToIsland}
          />
        )}

        {activeTab === 'leaderboard' && (
          <Leaderboard
            onOpenLiveMode={() => setShowLiveLeaderboard(true)}
          />
        )}

        {activeTab === 'rules' && <Rules />}

        {activeTab === 'admin' && <AdminDashboard />}
      </main>

      {/* Live Projector Overlay */}
      {showLiveLeaderboard && (
        <LiveLeaderboard onClose={() => setShowLiveLeaderboard(false)} />
      )}
    </div>
  );
}

export default App;
