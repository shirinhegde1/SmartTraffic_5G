import React, { useEffect, useState } from 'react';
import { useSocket } from '../contexts/SocketContext';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { RadioTower, Activity, Wifi } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

const Simulation = () => {
  const { metrics } = useSocket();
  const [history, setHistory] = useState({ labels: [], latency: [], throughput: [] });

  useEffect(() => {
    if (!metrics) return;
    setHistory(prev => {
      const newLabels = [...prev.labels, new Date().toLocaleTimeString()].slice(-20);
      const newLatency = [...prev.latency, metrics.latencyMs].slice(-20);
      const newThroughput = [...prev.throughput, metrics.throughputMbps].slice(-20);
      return { labels: newLabels, latency: newLatency, throughput: newThroughput };
    });
  }, [metrics]);

  const latencyData = {
    labels: history.labels,
    datasets: [{
      label: 'Latency (ms)',
      data: history.latency,
      borderColor: metrics?.generation === '5G' ? '#10b981' : metrics?.generation === '4G' ? '#0ea5e9' : '#ef4444',
      backgroundColor: metrics?.generation === '5G' ? 'rgba(16,185,129,0.1)' : metrics?.generation === '4G' ? 'rgba(14,165,233,0.1)' : 'rgba(239,68,68,0.1)',
      fill: true,
      tension: 0.4
    }]
  };

  const chartOptions = { responsive: true, maintainAspectRatio: false, animation: { duration: 0 }, scales: { x: { display: false }, y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.05)' } } }, plugins: { legend: { display: false } } };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-white">5G NR Massive MIMO Simulation</h2>
          <p className="text-gray-400 text-sm">Real-time degradation & physics analysis</p>
        </div>
        <div className={`px-6 py-2 rounded-lg font-bold text-xl border ${metrics?.generation === '5G' ? 'bg-cyber-green/20 text-cyber-green border-cyber-green' : metrics?.generation === '4G' ? 'bg-cyber-blue/20 text-cyber-blue border-cyber-blue' : 'bg-cyber-yellow/20 text-cyber-yellow border-cyber-yellow'}`}>
          {metrics?.generation || 'OFFLINE'} MODE
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Latency Chart */}
        <div className="glass-panel p-6 h-80 flex flex-col">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><Activity className="text-cyber-blue"/> Real-Time Latency</h3>
          <div className="flex-1 w-full"><Line data={latencyData} options={chartOptions} /></div>
        </div>

        {/* MIMO Visualization */}
        <div className="glass-panel p-6 flex flex-col justify-center relative overflow-hidden">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2 absolute top-6 left-6 z-10"><RadioTower className="text-cyber-neon"/> Antenna Array Status</h3>
          
          {metrics?.generation === '5G' ? (
            <div className="flex flex-col items-center justify-center mt-8">
              <div className="relative w-48 h-48 rounded-full border-2 border-cyber-green border-dashed flex items-center justify-center animate-[spin_10s_linear_infinite]">
                <div className="absolute w-32 h-32 rounded-full border border-cyber-green/50 flex items-center justify-center">
                  <Wifi size={48} className="text-cyber-green animate-pulse" />
                </div>
              </div>
              <div className="mt-8 text-center z-10">
                <p className="text-cyber-green font-bold text-xl">Massive MIMO Active</p>
                <p className="text-gray-400 text-sm">Beamforming handling 60,000 devices</p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full mt-8 opacity-50">
              <RadioTower size={64} className="text-gray-500 mb-4" />
              <p className="text-gray-400 text-center">Massive MIMO Disabled<br/>Available only in 5G Mode</p>
            </div>
          )}
        </div>
      </div>

      {/* Physics Stats Table */}
      <div className="glass-panel p-6">
        <h3 className="text-lg font-bold mb-4">Network Physics Telemetry</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-black/40 p-4 rounded-lg">
            <p className="text-gray-400 text-xs uppercase mb-1">Simulated Load</p>
            <p className="font-mono text-xl text-white">60,000 users</p>
          </div>
          <div className="bg-black/40 p-4 rounded-lg">
            <p className="text-gray-400 text-xs uppercase mb-1">Throughput</p>
            <p className="font-mono text-xl text-cyber-blue">{metrics?.throughputMbps > 1000 ? (metrics.throughputMbps/1000).toFixed(2) + ' Gbps' : Math.round(metrics?.throughputMbps || 0) + ' Mbps'}</p>
          </div>
          <div className="bg-black/40 p-4 rounded-lg">
            <p className="text-gray-400 text-xs uppercase mb-1">Packet Loss</p>
            <p className={`font-mono text-xl ${metrics?.packetLossPercent > 2 ? 'text-cyber-red' : 'text-cyber-green'}`}>{(metrics?.packetLossPercent || 0).toFixed(2)}%</p>
          </div>
          <div className="bg-black/40 p-4 rounded-lg">
            <p className="text-gray-400 text-xs uppercase mb-1">Data Frame Size</p>
            <p className="font-mono text-xl text-white">1048 bytes</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Simulation;
