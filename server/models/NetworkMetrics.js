const mongoose = require('mongoose');

const networkMetricsSchema = new mongoose.Schema({
  generation: { type: String, enum: ['3G', '4G', '5G'], required: true },
  activeConnections: { type: Number, required: true }, // Max 60,000
  latencyMs: { type: Number, required: true },
  throughputGbps: { type: Number, required: true },
  packetLossPercent: { type: Number, required: true },
  mimoUtilization: { type: Number, default: 0 }, // Specific to 5G
}, { timestamps: true });

const NetworkMetrics = mongoose.model('NetworkMetrics', networkMetricsSchema);
module.exports = NetworkMetrics;
