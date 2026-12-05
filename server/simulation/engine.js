const Signal = require('../models/Signal');
const NetworkMetrics = require('../models/NetworkMetrics');

// Global simulation state
const state = {
  currentMode: '5G', // Default mode
  activeDevices: 60000,
  latency: 1,
  throughput: 10,
  packetLoss: 0.01,
  mimoActive: true,
  intervalId: null
};

// Seed signals if empty
const initSignals = async () => {
  const count = await Signal.countDocuments();
  if (count === 0) {
    const defaultSignals = [
      { junctionId: 'JNC-01', location: 'Downtown Central', coordinates: { lat: 40.7128, lng: -74.0060 } },
      { junctionId: 'JNC-02', location: 'Tech Park Avenue', coordinates: { lat: 40.7135, lng: -74.0110 } },
      { junctionId: 'JNC-03', location: 'Hospital Road', coordinates: { lat: 40.7142, lng: -74.0085 } },
      { junctionId: 'JNC-04', location: 'Highway Exit 5', coordinates: { lat: 40.7115, lng: -74.0132 } }
    ];
    await Signal.insertMany(defaultSignals);
    console.log('✅ Default traffic signals seeded.');
  }
};

// Calculate physics based on mode
const calculateNetworkMetrics = () => {
  const variation = Math.random() * 0.2 - 0.1; // -10% to +10% jitter

  switch (state.currentMode) {
    case '3G':
      state.latency = Math.floor(150 + (Math.random() * 150)); // 150-300ms
      state.throughput = Math.max(1, 10 + (10 * variation)); // ~10 Mbps
      state.packetLoss = 5 + (Math.random() * 10); // 5-15% loss
      state.mimoActive = false;
      break;
    case '4G':
      state.latency = Math.floor(30 + (Math.random() * 30)); // 30-60ms
      state.throughput = Math.max(10, 150 + (150 * variation)); // ~150 Mbps
      state.packetLoss = 1 + (Math.random() * 2); // 1-3% loss
      state.mimoActive = false;
      break;
    case '5G':
      state.latency = Math.floor(1 + (Math.random() * 4)); // 1-5ms (URLLC)
      state.throughput = Math.max(100, 10000 + (10000 * variation)); // ~10 Gbps (eMBB)
      state.packetLoss = 0.01 + (Math.random() * 0.09); // <0.1% loss
      state.mimoActive = true; // Massive MIMO arrays handling 60k connections easily
      break;
  }
};

// Traffic logic affected by latency
const calculateTrafficDensity = async (io) => {
  const signals = await Signal.find();
  const updates = [];

  for (let sig of signals) {
    if (sig.manualOverride || sig.isEmergency) {
      // Don't auto-update if manually controlled or emergency active
      updates.push(sig);
      continue;
    }

    // Traffic builds up faster if latency is high (simulating slow sensor response/sync)
    let densityIncrease = Math.random() * 5; 
    if (state.currentMode === '3G') densityIncrease += 8; // Heavy buildup
    else if (state.currentMode === '4G') densityIncrease += 3;
    else if (state.currentMode === '5G') densityIncrease -= 2; // Real-time optimization

    sig.density += densityIncrease;
    if (sig.density > 100) sig.density = 100;
    if (sig.density < 0) sig.density = 0;

    // Auto-switch colors based on density and timer
    sig.timer -= 1;
    if (sig.timer <= 0) {
      if (sig.status === 'green') {
        sig.status = 'yellow';
        sig.timer = 5;
      } else if (sig.status === 'yellow') {
        sig.status = 'red';
        sig.timer = 30;
      } else {
        // Red to green logic based on density threshold
        if (sig.density > 60) {
          sig.status = 'green';
          sig.timer = 45; // Longer green for heavy traffic
          sig.density -= 30; // Clearing traffic
        } else {
          sig.status = 'green';
          sig.timer = 20;
          sig.density -= 15;
        }
      }
    }

    // Packet loss randomly drops the update to DB (Simulating 3G/4G failures)
    const dropPacket = (Math.random() * 100) < state.packetLoss;
    if (!dropPacket) {
      await sig.save();
      updates.push(sig);
    }
  }

  // Push updates to UI
  if (updates.length > 0) {
    io.to('simulation-room').emit('traffic-update', updates);
  }
};

const runSimulation = async (io) => {
  await initSignals();

  state.intervalId = setInterval(async () => {
    calculateNetworkMetrics();
    
    // Broadcast live KPIs
    io.to('simulation-room').emit('network-metrics', {
      generation: state.currentMode,
      activeDevices: state.activeDevices,
      latencyMs: state.latency,
      throughputMbps: state.throughput,
      packetLossPercent: state.packetLoss,
      mimoActive: state.mimoActive
    });

    // Save history periodically (10% chance per tick to save DB overhead)
    if (Math.random() < 0.1) {
      await NetworkMetrics.create({
        generation: state.currentMode,
        activeConnections: state.activeDevices,
        latencyMs: state.latency,
        throughputGbps: state.throughput / 1000,
        packetLossPercent: state.packetLoss,
        mimoUtilization: state.mimoActive ? Math.floor(80 + Math.random() * 20) : 0
      });
    }

    await calculateTrafficDensity(io);
  }, 1000); // 1-second ticks
};

const setMode = (mode) => {
  if (['3G', '4G', '5G'].includes(mode)) {
    state.currentMode = mode;
    return true;
  }
  return false;
};

const getMode = () => state.currentMode;

module.exports = { runSimulation, setMode, getMode };
