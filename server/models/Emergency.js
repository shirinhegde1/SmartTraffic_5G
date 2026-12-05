const mongoose = require('mongoose');

const emergencySchema = new mongoose.Schema({
  vehicleType: { type: String, enum: ['ambulance', 'fire_truck', 'police'], required: true },
  vehicleId: { type: String, required: true },
  currentLocation: { type: String, default: 'Unknown' },
  targetJunction: { type: String, required: true },
  priority: { type: String, enum: ['high', 'critical'], default: 'high' },
  status: { type: String, enum: ['active', 'resolved'], default: 'active' },
  overriddenSignals: [{ type: String }], // Array of junctionIds turned green
}, { timestamps: true });

const Emergency = mongoose.model('Emergency', emergencySchema);
module.exports = Emergency;
