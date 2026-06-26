const TechnicianLocation = require('../models/TechnicianLocation');

// Haversine formula
const haversine = (lat1, lon1, lat2, lon2) => {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

exports.updateLocation = async (req, res) => {
  try {
    const { latitude, longitude } = req.body;
    const loc = await TechnicianLocation.findOneAndUpdate(
      { technicianId: req.user._id },
      { latitude, longitude, lastUpdated: new Date() },
      { upsert: true, new: true }
    );

    const io = req.app.get('io');
    io.emit(`location_${req.user._id}`, { latitude, longitude });

    res.json({ success: true, location: loc });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getLocation = async (req, res) => {
  try {
    const loc = await TechnicianLocation.findOne({ technicianId: req.params.technicianId });
    if (!loc) return res.status(404).json({ success: false, message: 'Location not found.' });

    const { customerLat, customerLon } = req.query;
    let proximity = null;
    if (customerLat && customerLon) {
      const dist = haversine(loc.latitude, loc.longitude, parseFloat(customerLat), parseFloat(customerLon));
      proximity = dist < 2 ? 'Technician is nearby' : dist < 10 ? 'Technician is arriving' : 'Technician is on the way';
    }

    res.json({ success: true, location: loc, proximity });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
