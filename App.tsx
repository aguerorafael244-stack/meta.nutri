
import React, { useState, useEffect } from 'react';
import { Settings, Home, Target, ListChecks, BarChart3, Bell, User, Edit3, ChevronDown, ChevronUp, Award, Zap, ChevronRight } from 'lucide-react';
import Dashboard from './components/Dashboard.tsx';
import Goals from './components/Goals.tsx';
import Diet from './components/Diet.tsx';
import Evolution from './components/Evolution.tsx';
import ProfileView from './components/ProfileView.tsx';
import SettingsView from './components/SettingsView.tsx';
import AuthFlow from './components/AuthFlow.tsx';
import { BrandLogo } from './components/BrandLogo.tsx';
import { AppTab } from './types.ts';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');
  
  // User Profile State
  const [user, setUser] = useState<any>(null);

  // Load user from storage if session exists
  useEffect(() => {
    const sessionEmail = localStorage.getItem('metanutri_active_session');
    if (sessionEmail) {
      const userData = localStorage.getItem(`user_${sessionEmail}`);
      if (userData) {
        setUser(JSON.parse(userData));
        setIsAuthenticated(true);
      }
    }
  }, []);

  const handleLogin = (userData: any) => {
    setUser(userData);
    setIsAuthenticated(true);
    localStorage.setItem('metanutri_active_session', userData.email);
    localStorage.setItem(`user_${userData.email}`, JSON.stringify(userData));
  };

  const handleUpdateUser = (newData: any) => {
    setUser(newData);
    localStorage.setItem(`user_${newData.email}`, JSON.stringify(newData));
  };

  const handleLogout = () => {
    localStorage.removeItem('metanutri_active_session');
    setIsAuthenticated(false);
    setUser(null);
    setActiveTab('dashboard');
  };

  if (!isAuthenticated) {
    return <AuthFlow onComplete={handleLogin} />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard user={user} />;
      case 'goals': return <Goals user={user} />;
      case 'diet': return <Diet user={user} />;
      case 'evolution': return <Evolution user={user} />;
      case 'profile': return <ProfileView user={user} onSave={handleUpdateUser} />;
      case 'settings': return <SettingsView user={user} onSave={handleUpdateUser} onLogout={handleLogout} />;
      default: return <Dashboard user={user} />;
    }
  };

  return (
    <div className="min-h-screen max-w-md mx-auto relative px-5 py-6 flex flex-col gap-6 pb-20">
      {/* Brand Header */}
      <header className="flex flex-col gap-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <BrandLogo size={40} className="rounded-xl shadow-lg shadow-blue-500/20" />
            <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
              Meta<span className="text-blue-500">Nutri</span>
            </span>
          </div>
          <div className="flex gap-2">
            <button className="w-10 h-10 rounded-full glass flex items-center justify-center text-gray-400 hover:text-white transition-colors relative">
              <Bell size={20} />
              {user.notifications && (
                <span className="absolute top-2 right-2 w-2 h-2 bg-blue-500 rounded-full border-2 border-[#0B1020]"></span>
              )}
            </button>
            <button 
              className={`w-10 h-10 rounded-full glass flex items-center justify-center transition-colors ${activeTab === 'settings' ? 'text-blue-400 border-blue-500/30 bg-blue-500/5 shadow-[0_0_10px_rgba(59,130,246,0.3)]' : 'text-gray-400 hover:text-white'}`} 
              onClick={() => setActiveTab('settings')}
            >
              <Settings size={20} />
            </button>
          </div>
        </div>

        {/* Simplified Profile Header Card - Navigates to Tab */}
        <div 
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-4 glass rounded-[28px] p-4 transition-all duration-300 border-blue-500/10 cursor-pointer hover:bg-white/5 group ${activeTab === 'profile' ? 'bg-blue-500/10 border-blue-500/30' : ''}`}
        >
          <div className="relative">
            <img 
              src={user.profilePic || 'https://picsum.photos/150/150?random=1'} 
              alt="Profile" 
              className="w-12 h-12 rounded-full border-2 border-blue-500/30 p-0.5 transition-colors group-hover:border-blue-500 object-cover"
            />
            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-[#0B1020] rounded-full"></div>
          </div>
          
          <div className="flex-1">
            <h2 className="text-gray-400 text-[9px] font-bold uppercase tracking-[0.2em]">Olá,</h2>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-black tracking-tight group-hover:text-blue-400 transition-colors">{user.name}</h1>
              <ChevronRight size={14} className="text-gray-600 group-hover:text-blue-400 transition-transform group-hover:translate-x-1" />
            </div>
            <p className="text-[9px] text-blue-400 font-bold uppercase tracking-widest mt-0.5">
              Nível {user.level} • {user.status}
            </p>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto px-1">
        {renderContent()}
      </main>

      {/* Navigation Bar */}
      <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[95%] max-w-[400px] glass rounded-[32px] p-2 flex justify-between items-center z-50 shadow-2xl shadow-blue-900/40 border-white/5">
        <NavButton 
          active={activeTab === 'dashboard'} 
          onClick={() => setActiveTab('dashboard')} 
          icon={<Home size={22} />} 
          label="Início" 
        />
        <NavButton 
          active={activeTab === 'goals'} 
          onClick={() => setActiveTab('goals')} 
          icon={<Target size={22} />} 
          label="Metas" 
        />
        <NavButton 
          active={activeTab === 'diet'} 
          onClick={() => setActiveTab('diet')} 
          icon={<ListChecks size={22} />} 
          label="Dieta" 
        />
        <NavButton 
          active={activeTab === 'evolution'} 
          onClick={() => setActiveTab('evolution')} 
          icon={<BarChart3 size={22} />} 
          label="Status" 
        />
        <NavButton 
          active={activeTab === 'profile'} 
          onClick={() => setActiveTab('profile')} 
          icon={<User size={22} />} 
          label="Perfil" 
        />
      </nav>
    </div>
  );
};

interface NavButtonProps {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}

const NavButton: React.FC<NavButtonProps> = ({ active, onClick, icon, label }) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center justify-center py-2 px-3 rounded-[24px] transition-all duration-300 ${
      active ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg shadow-blue-600/20 scale-105' : 'text-gray-500 hover:text-gray-300'
    }`}
  >
    {icon}
    <span className={`text-[10px] mt-1 font-medium transition-all duration-300 ${active ? 'opacity-100 max-h-4' : 'opacity-0 max-h-0 overflow-hidden'}`}>
      {label}
    </span>
  </button>
);

export default App;
