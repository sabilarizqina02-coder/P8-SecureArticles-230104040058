// src/services/auth.service.js

const bcrypt = require("bcryptjs");
const User = require("../repositories/users.repo");
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} = require("../utils/jwt");

/**
 * Register user baru
 * - validasi email unik (409)
 * - hash password
 * - simpan user baru
 */
async function register({ name, email, password, role }) {
  // cek email sudah ada?
  const exists = await User.findOne({ email });
  if (exists) {
    const err = new Error("Email already registered");
    err.statusCode = 409;
    throw err;
  }

  // hash password
  const passwordHash = await bcrypt.hash(password, 10);

  // create user
  const user = await User.create({
    name,
    email,
    passwordHash,
    role: role || "user",
  });

  // jangan return passwordHash ke client di controller, tapi service boleh return user object
  return user;
}

/**
 * Login
 * - cek user ada
 * - compare password
 * - buat access + refresh token
 * - simpan refresh token di DB (rotate)
 */
async function login({ email, password }) {
  const user = await User.findOne({ email });
  if (!user) {
    const err = new Error("Invalid email or password");
    err.statusCode = 401;
    throw err;
  }

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    const err = new Error("Invalid email or password");
    err.statusCode = 401;
    throw err;
  }

  const payload = { id: user._id, role: user.role, email: user.email };

  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  // simpan refresh token di DB (rotate)
  user.refreshToken = refreshToken;
  await user.save();

  // return user (full) dan token; controller sebaiknya mereturn DTO tanpa passwordHash
  return { user, accessToken, refreshToken };
}

/**
 * Refresh tokens (rotate)
 * - verify refresh token signature & expiry
 * - cari user dan cocokkan refreshToken di DB
 * - buat token baru dan update DB
 */
async function refresh(refreshToken) {
  if (!refreshToken) {
    const err = new Error("Refresh token required");
    err.statusCode = 401;
    throw err;
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch (e) {
    const err = new Error("Invalid refresh token");
    err.statusCode = 401;
    throw err;
  }

  const user = await User.findById(decoded.id);
  if (!user || user.refreshToken !== refreshToken) {
    const err = new Error("Invalid refresh token");
    err.statusCode = 401;
    throw err;
  }

  const payload = { id: user._id, role: user.role, email: user.email };

  const newAccessToken = signAccessToken(payload);
  const newRefreshToken = signRefreshToken(payload);

  user.refreshToken = newRefreshToken;
  await user.save();

  return { accessToken: newAccessToken, refreshToken: newRefreshToken };
}

/**
 * Logout
 * - clear refreshToken di DB (invalidate)
 */
async function logout(userId) {
  const user = await User.findById(userId);
  if (!user) return;
  user.refreshToken = null;
  await user.save();
}

/**
 * Me
 * - ambil data user berdasarkan id tanpa passwordHash dan refreshToken
 */
async function me(userId) {
  const user = await User.findById(userId).select(
    "-passwordHash -refreshToken"
  );
  return user;
}

module.exports = {
  register,
  login,
  refresh,
  logout,
  me,
};
