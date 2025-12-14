// src/utils/auth.validation.js

const Joi = require("joi");

// =========================
// Register Validation
// =========================
const registerSchema = Joi.object({
  body: Joi.object({
    name: Joi.string().min(3).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    role: Joi.string().valid("user", "admin").optional(),
  }),

  params: Joi.object({}),
  query: Joi.object({}),
});

// =========================
// Login Validation
// =========================
const loginSchema = Joi.object({
  body: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
  }),

  params: Joi.object({}),
  query: Joi.object({}),
});

// =========================
// Refresh Token Validation
// =========================
const refreshSchema = Joi.object({
  body: Joi.object({
    refreshToken: Joi.string().required(),
  }),

  params: Joi.object({}),
  query: Joi.object({}),
});

module.exports = {
  registerSchema,
  loginSchema,
  refreshSchema,
};
