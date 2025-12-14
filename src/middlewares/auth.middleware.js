const { verifyAccessToken } = require("../utils/jwt");

function verifyToken(req, res, next) {
  const header = req.headers.authorization;

  // Cek apakah header Authorization ada dan formatnya benar
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Missing or invalid Authorization header",
      cid: req.correlationId,
    });
  }

  // Ambil token tanpa kata "Bearer "
  const token = header.replace("Bearer ", "").trim();

  try {
    // Verifikasi token (hasilnya berisi id, role, email)
    const decoded = verifyAccessToken(token);
    req.user = decoded; // simpan payload token untuk dipakai di controller
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
      cid: req.correlationId,
    });
  }
}

module.exports = verifyToken;
