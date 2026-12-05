const express = require('express');
const Emergency = require('../models/Emergency');
const Signal = require('../models/Signal');
const router = express.Router();

// @route   GET /api/emergencies
// @desc    Fetch active and historical emergencies
router.get('/', async (req, res) => {
  try {
    const emergencies = await Emergency.find().sort({ createdAt: -1 }).limit(20);
    res.json(emergencies);
  } catch (error) {
    console.error('GET /api/emergencies error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
});

// @route   POST /api/emergencies
// @desc    Trigger a green wave for emergency vehicle
router.post('/', async (req, res) => {
  try {
    const { vehicleType, vehicleId, currentLocation, targetJunction } = req.body;
    
    const location = currentLocation && currentLocation.trim() ? currentLocation : 'Unknown';

    // Create emergency record
    const emergency = await Emergency.create({
      vehicleType, vehicleId, currentLocation: location, targetJunction, overriddenSignals: [targetJunction]
    });

    // Instantly force target junction to GREEN (simulate 5G URLLC)
    const signal = await Signal.findOne({ junctionId: targetJunction });
    if (signal) {
      signal.status = 'green';
      signal.isEmergency = true;
      signal.timer = 90; // Hold green for 90 seconds
      await signal.save();
    }

    const io = req.app.get('io');
    io.emit('emergency-triggered', { emergency, targetSignal: signal });

    res.status(201).json(emergency);
  } catch (error) {
    console.error('POST /api/emergencies error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
});

// @route   PUT /api/emergencies/:id/resolve
router.put('/:id/resolve', async (req, res) => {
  try {
    const emergency = await Emergency.findById(req.params.id);
    if (!emergency) return res.status(404).json({ message: 'Not found' });

    emergency.status = 'resolved';
    await emergency.save();

    // Release signal override
    await Signal.updateMany(
      { junctionId: { $in: emergency.overriddenSignals } },
      { $set: { isEmergency: false } }
    );

    const io = req.app.get('io');
    io.emit('emergency-resolved', emergency);

    res.json(emergency);
  } catch (error) {
    console.error('PUT /api/emergencies/:id/resolve error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
});

module.exports = router;
