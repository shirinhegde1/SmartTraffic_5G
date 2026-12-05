import React, { useState } from 'react';
import axios from 'axios';
import { useSocket } from '../contexts/SocketContext';
import { ShieldAlert, CheckCircle, Navigation } from 'lucide-react';

const Emergency = () => {
  const { emergencies, signals } = useSocket();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ vehicleType: 'ambulance', vehicleId: '', currentLocation: '', targetJunction: '' });

  const triggerEmergency = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post('http://localhost:5000/api/emergencies', form);
      setForm({ vehicleType: 'ambulance', vehicleId: '', currentLocation: '', targetJunction: '' });
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const resolveEmergency = async (id) => {
    try {
      await axios.put(`http://localhost:5000/api/emergencies/${id}/resolve`);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-white">Emergency Priority Matrix</h2>
          <p className="text-gray-400 text-sm">URLLC automated green wave routing</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Dispatch Form */}
        <div className="glass-panel p-6 lg:col-span-1">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><Navigation className="text-cyber-blue"/> Dispatch Unit</h3>
          <form onSubmit={triggerEmergency} className="space-y-4">
            <div>
              <label className="block text-xs text-gray-400 uppercase mb-1">Vehicle Type</label>
              <select className="w-full bg-black/40 border border-gray-700 rounded-lg p-2 text-white" value={form.vehicleType} onChange={e => setForm({...form, vehicleType: e.target.value})}>
                <option value="ambulance">Ambulance</option>
                <option value="fire_truck">Fire Truck</option>
                <option value="police">Police Interceptor</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-400 uppercase mb-1">Vehicle ID</label>
              <input required type="text" placeholder="e.g., AMB-01" className="w-full bg-black/40 border border-gray-700 rounded-lg p-2 text-white outline-none focus:border-cyber-blue" value={form.vehicleId} onChange={e => setForm({...form, vehicleId: e.target.value})} />
            </div>
            <div>
              <label className="block text-xs text-gray-400 uppercase mb-1">Target Junction</label>
              <select required className="w-full bg-black/40 border border-gray-700 rounded-lg p-2 text-white" value={form.targetJunction} onChange={e => setForm({...form, targetJunction: e.target.value})}>
                <option value="" disabled>Select Junction to Clear</option>
                {signals.map(s => <option key={s.junctionId} value={s.junctionId}>{s.location} ({s.junctionId})</option>)}
              </select>
            </div>
            <button disabled={loading} type="submit" className="w-full bg-cyber-red hover:bg-red-600 text-white font-bold py-3 rounded-lg transition-all shadow-[0_0_15px_rgba(239,68,68,0.4)]">
              {loading ? 'Dispatching...' : 'TRIGGER GREEN WAVE'}
            </button>
          </form>
        </div>

        {/* Active Emergencies */}
        <div className="glass-panel p-6 lg:col-span-2">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><ShieldAlert className="text-cyber-red"/> Active Operations</h3>
          {emergencies.filter(e => e.status === 'active').length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-gray-500 border border-dashed border-gray-700 rounded-xl">
              <CheckCircle size={48} className="mb-2 opacity-50" />
              <p>No active emergencies. City flow normal.</p>
            </div>
          ) : (
            <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
              {emergencies.filter(e => e.status === 'active').map(em => (
                <div key={em._id} className="bg-black/40 border-l-4 border-cyber-red p-4 rounded-lg flex justify-between items-center">
                  <div>
                    <h4 className="font-bold text-white flex items-center gap-2">
                      <span className="uppercase">{em.vehicleType.replace('_', ' ')}</span> <span className="text-cyber-red">[{em.vehicleId}]</span>
                    </h4>
                    <p className="text-sm text-gray-400 mt-1">Clearing Junction: <span className="text-cyber-neon font-mono">{em.targetJunction}</span></p>
                  </div>
                  <button onClick={() => resolveEmergency(em._id)} className="bg-cyber-green/20 hover:bg-cyber-green/40 border border-cyber-green text-cyber-green px-4 py-2 rounded-lg text-sm font-bold transition-all">
                    Resolve
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Emergency;
