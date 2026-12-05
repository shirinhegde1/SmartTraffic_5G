const express = require('express');
const { protect, admin } = require('../middleware/authMiddleware');
const { setMode, getMode } = require('../simulation/engine');
const router = express.Router();

// @route   GET /api/simulation/mode
// @desc    Get current network mode
router.get('/mode', (req, res) => {
  res.json({ currentMode: getMode() });
});

// @route   POST /api/simulation/mode
// @desc    Switch network simulation mode (3G, 4G, 5G)
router.post('/mode', (req, res) => {
  const { mode } = req.body;
  if (setMode(mode)) {
    // Broadcast the change to all connected clients
    const io = req.app.get('io');
    io.to('simulation-room').emit('mode-changed', { mode });
    
    res.json({ success: true, message: `Switched to ${mode} simulation mode.` });
  } else {
    res.status(400).json({ message: 'Invalid mode. Must be 3G, 4G, or 5G.' });
  }
});

module.exports = router;
