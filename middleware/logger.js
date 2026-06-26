const ActivityLog = require('../models/ActivityLog');

exports.logActivity = (action) => async (req, res, next) => {
  res.on('finish', async () => {
    if (req.user && res.statusCode < 400) {
      try {
        await ActivityLog.create({
          userId: req.user._id,
          action,
          details: { method: req.method, path: req.path, body: req.body },
          ip: req.ip
        });
      } catch (e) {
        // Silently fail - logging should not break requests
      }
    }
  });
  next();
};
