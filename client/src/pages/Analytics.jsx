import React from 'react';
import { useSocket } from '../contexts/SocketContext';
import { Activity } from 'lucide-react';

const Analytics = () => {
  const { metrics } = useSocket();

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-white">System Analytics</h2>
      <div className="glass-panel p-6 flex flex-col items-center justify-center h-64 text-gray-400">
        <Activity size={48} className="mb-4 text-cyber-blue opacity-50" />
        <p>Historical DB logging active.</p>
        <p className="text-sm">Current Generation: {metrics?.generation || 'N/A'}</p>
        <p className="text-sm">Packet Loss: {metrics?.packetLossPercent?.toFixed(2) || 0}%</p>
      </div>
    </div>
  );
};

export default Analytics;
