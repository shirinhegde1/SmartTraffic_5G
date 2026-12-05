import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { Activity, Radio, LayoutDashboard, ShieldAlert, Cpu } from 'lucide-react';
import { useSocket } from '../contexts/SocketContext';

const Layout = () => {
  const { metrics, changeNetworkMode } = useSocket();

  const handleModeSwap = (mode) => {
    changeNetworkMode(mode);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-cyber-dark">
      {/* Sidebar */}
      <aside className="w-64 glass-panel border-r-0 rounded-none flex flex-col z-20">
        <div className="p-6 flex items-center gap-3 border-b border-gray-700/50">
          <Radio className="text-cyber-neon" size={28} />
          <div>
            <h1 className="text-lg font-bold text-white tracking-wide">SmartFlow <span className="text-cyber-neon">5G</span></h1>
            <p className="text-xs text-gray-400 font-mono">Massive MIMO Sim</p>
          </div>
        </div>

        <nav className="flex-1 p-4 flex flex-col gap-2">
          <NavLink to="/" className={({isActive}) => `flex items-center gap-3 p-3 rounded-lg transition-all ${isActive ? 'bg-cyber-blue/20 text-cyber-neon border border-cyber-blue/30' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}>
            <LayoutDashboard size={20} /> Dashboard
          </NavLink>
          <NavLink to="/simulation" className={({isActive}) => `flex items-center gap-3 p-3 rounded-lg transition-all ${isActive ? 'bg-cyber-blue/20 text-cyber-neon border border-cyber-blue/30' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}>
            <Cpu size={20} /> Network 5G NR
          </NavLink>
          <NavLink to="/emergency" className={({isActive}) => `flex items-center gap-3 p-3 rounded-lg transition-all ${isActive ? 'bg-cyber-blue/20 text-cyber-neon border border-cyber-blue/30' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}>
            <ShieldAlert size={20} /> Emergency Priority
          </NavLink>
          <NavLink to="/analytics" className={({isActive}) => `flex items-center gap-3 p-3 rounded-lg transition-all ${isActive ? 'bg-cyber-blue/20 text-cyber-neon border border-cyber-blue/30' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}>
            <Activity size={20} /> KPIs & Logs
          </NavLink>
        </nav>

        {/* Live Network Widget in Sidebar */}
        <div className="p-4 border-t border-gray-700/50">
          <p className="text-xs text-gray-500 uppercase font-bold mb-2">Simulated Network</p>
          <div className="flex bg-black/40 rounded-lg p-1">
            {['3G', '4G', '5G'].map(mode => (
              <button 
                key={mode}
                onClick={() => handleModeSwap(mode)}
                className={`flex-1 text-sm py-1.5 rounded-md font-bold transition-all ${metrics?.generation === mode ? (mode === '5G' ? 'bg-cyber-green text-black' : mode === '4G' ? 'bg-cyber-blue text-black' : 'bg-cyber-yellow text-black') : 'text-gray-500 hover:text-white'}`}
              >
                {mode}
              </button>
            ))}
          </div>
          <div className="mt-3 text-xs text-gray-400 flex justify-between font-mono">
            <span>Users:</span>
            <span className={metrics?.activeDevices > 0 ? 'text-cyber-green' : ''}>
              {metrics?.activeDevices.toLocaleString() || '0'}
            </span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative z-10 overflow-y-auto">
        {/* Background glow effects */}
        <div className="fixed top-[-20%] left-[20%] w-[500px] h-[500px] bg-cyber-blue/10 rounded-full blur-[120px] pointer-events-none z-[-1]"></div>
        <div className="fixed bottom-[-10%] right-[-10%] w-[400px] h-[400px] bg-cyber-green/10 rounded-full blur-[100px] pointer-events-none z-[-1]"></div>
        
        <div className="p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;
