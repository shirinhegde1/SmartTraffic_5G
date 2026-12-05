const express = require('express');
const Signal = require('../models/Signal');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

// @route   GET /api/signals
router.get('/', protect, async (req, res) => {
  try {
    const signals = await Signal.find({});
    res.json(signals);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

// @route   PUT /api/signals/:id
// @desc    Manual override of a signal
router.put('/:id', protect, async (req, res) => {
  try {
    const signal = await Signal.findById(req.params.id);
    if (!signal) return res.status(404).json({ message: 'Signal not found' });

    signal.status = req.body.status || signal.status;
    signal.manualOverride = req.body.manualOverride !== undefined ? req.body.manualOverride : signal.manualOverride;
    
    if(signal.manualOverride) {
        signal.timer = 60; // reset timer on manual override
    }

    const updatedSignal = await signal.save();
    
    // Broadcast manual override immediately
    const io = req.app.get('io');
    io.emit('signal-override', updatedSignal);

    res.json(updatedSignal);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

module.exports = router;
