function requireRole(...roles) {
  return (req, res, next) => {
    // Pastikan user sudah di-set oleh verifyToken()
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: insufficient role",
        cid: req.correlationId,
      });
    }

    next();
  };
}

module.exports = requireRole;
