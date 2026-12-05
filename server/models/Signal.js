const mongoose = require('mongoose');

const signalSchema = new mongoose.Schema({
  junctionId: { type: String, required: true, unique: true },
  location: { type: String, required: true },
  coordinates: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true }
  },
  status: { type: String, enum: ['red', 'yellow', 'green'], default: 'red' },
  timer: { type: Number, default: 30 }, // time left before switch
  density: { type: Number, default: 0 }, // 0 to 100% traffic congestion
  vehicleCount: { type: Number, default: 0 },
  isEmergency: { type: Boolean, default: false }, // Overridden by emergency vehicle
  manualOverride: { type: Boolean, default: false },
}, { timestamps: true });

const Signal = mongoose.model('Signal', signalSchema);
module.exports = Signal;
