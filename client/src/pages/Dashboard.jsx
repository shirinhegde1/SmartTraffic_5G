import React from 'react';
import { useSocket } from '../contexts/SocketContext';
import { TrafficCone, Zap } from 'lucide-react';

const Dashboard = () => {
  const { signals, metrics } = useSocket();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-white tracking-wide">City Traffic Control</h2>
        <div className="px-4 py-2 bg-cyber-card border border-cyber-green text-cyber-green rounded-lg shadow-[0_0_15px_rgba(16,185,129,0.2)]">
          <span className="animate-pulse mr-2">●</span> Live Status
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 flex flex-col items-center justify-center">
          <h3 className="text-gray-400 text-sm uppercase tracking-wider mb-2">Active Junctions</h3>
          <p className="text-4xl font-bold text-cyber-blue">{signals?.length || 4}</p>
        </div>
        <div className="glass-panel p-6 flex flex-col items-center justify-center">
          <h3 className="text-gray-400 text-sm uppercase tracking-wider mb-2">Connected Vehicles</h3>
          <p className="text-4xl font-bold text-cyber-neon">{metrics?.activeDevices?.toLocaleString() || '60,000'}</p>
        </div>
        <div className="glass-panel p-6 flex flex-col items-center justify-center border-cyber-yellow/30">
          <h3 className="text-gray-400 text-sm uppercase tracking-wider mb-2">System Latency</h3>
          <p className={`text-4xl font-bold ${metrics?.latencyMs < 10 ? 'text-cyber-green' : metrics?.latencyMs < 100 ? 'text-cyber-yellow' : 'text-cyber-red'}`}>
            {metrics?.latencyMs || 0} ms
          </p>
        </div>
      </div>

      {/* Traffic Map Grid */}
      <div className="glass-panel p-6">
        <h3 className="text-lg font-bold mb-6 flex items-center gap-2"><TrafficCone className="text-cyber-blue" /> Junction Nodes</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {(signals || []).map((sig) => (
            <div key={sig.junctionId} className={`p-4 rounded-xl border ${sig.isEmergency ? 'border-cyber-red bg-cyber-red/10 animate-pulse' : 'border-gray-700 bg-black/40'}`}>
              <div className="flex justify-between items-center mb-4">
                <span className="font-mono text-xs text-gray-400">{sig.junctionId}</span>
                {sig.isEmergency && <span className="text-xs bg-cyber-red text-white px-2 py-1 rounded">EMERGENCY</span>}
              </div>
              <h4 className="font-bold text-sm mb-4 truncate">{sig.location}</h4>
              
              <div className="flex justify-between items-end">
                <div className="flex flex-col items-center gap-2">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center shadow-lg ${sig.status === 'red' ? 'bg-cyber-red shadow-cyber-red/50' : sig.status === 'yellow' ? 'bg-cyber-yellow shadow-cyber-yellow/50' : 'bg-cyber-green shadow-cyber-green/50'}`}>
                    <Zap size={20} className={sig.status === 'yellow' ? 'text-black' : 'text-white'} />
                  </div>
                  <span className="font-mono font-bold">{sig.timer}s</span>
                </div>
                
                <div className="flex flex-col items-end w-1/2">
                  <span className="text-xs text-gray-400 mb-1">Density</span>
                  <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-1000 ${sig.density > 70 ? 'bg-cyber-red' : sig.density > 40 ? 'bg-cyber-yellow' : 'bg-cyber-green'}`} 
                      style={{ width: `${sig.density}%` }}
                    ></div>
                  </div>
                  <span className="text-xs mt-1 font-mono">{Math.round(sig.density)}%</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
