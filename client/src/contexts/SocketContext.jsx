import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import axios from 'axios';

const SocketContext = createContext();

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [signals, setSignals] = useState([]);
  const [emergencies, setEmergencies] = useState([]);

  useEffect(() => {
    // Connect to Backend Simulation
    const newSocket = io('http://localhost:5000');
    setSocket(newSocket);

    newSocket.on('network-metrics', (data) => {
      setMetrics(data);
    });

    newSocket.on('traffic-update', (data) => {
      setSignals((prev) => {
        // Merge updates efficiently
        const updated = [...prev];
        data.forEach(sig => {
          const idx = updated.findIndex(s => s.junctionId === sig.junctionId);
          if (idx >= 0) updated[idx] = sig;
          else updated.push(sig);
        });
        return updated;
      });
    });

    newSocket.on('emergency-triggered', (data) => {
      setEmergencies((prev) => [data.emergency, ...prev].slice(0, 20));
    });

    newSocket.on('emergency-resolved', (data) => {
      setEmergencies((prev) => prev.map(em => em._id === data._id ? data : em));
    });

    // Initial Fetch for Signals and Emergencies
    axios.get('http://localhost:5000/api/signals').then(res => setSignals(res.data)).catch(err => console.error(err));
    axios.get('http://localhost:5000/api/emergencies').then(res => setEmergencies(res.data)).catch(err => console.error(err));

    return () => newSocket.close();
  }, []);

  const changeNetworkMode = async (mode) => {
    try {
      await axios.post('http://localhost:5000/api/simulation/mode', { mode });
    } catch (err) {
      console.error('Failed to change mode', err);
    }
  };

  return (
    <SocketContext.Provider value={{ socket, metrics, signals, emergencies, changeNetworkMode }}>
      {children}
    </SocketContext.Provider>
  );
};
