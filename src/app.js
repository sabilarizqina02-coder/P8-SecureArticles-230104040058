// src/app.js
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const pinoHttp = require("pino-http");
const YAML = require("yamljs");
const swaggerUI = require("swagger-ui-express");

const logger = require("./utils/logger");

// Helper: resolve CommonJS / ESM default / named exports
function resolveModule(mod, name) {
  if (!mod) return undefined;
  if (mod.default) return mod.default;
  if (name && Object.prototype.hasOwnProperty.call(mod, name)) return mod[name];
  return mod;
}

// Safe require with clearer error
function safeRequire(path) {
  try {
    return require(path);
  } catch (err) {
    throw new Error(`Failed to require '${path}': ${err.message}`);
  }
}

// Load modules (use safeRequire so error message is clearer)
const correlationIdMod = safeRequire("./middlewares/correlationId.middleware");
const notFoundMod = safeRequire("./middlewares/notFound.middleware");
const errorHandlerMod = safeRequire("./middlewares/error.middleware");
const rateLimitMod = safeRequire("./middlewares/rateLimit.middleware");

const systemRoutesMod = safeRequire("./routes/system.routes");
const articlesRoutesMod = safeRequire("./routes/articles.routes");
const authRoutesMod = safeRequire("./routes/auth.routes");

// Resolve default/named exports
const correlationId = resolveModule(correlationIdMod);
const notFound = resolveModule(notFoundMod);
const errorHandler = resolveModule(errorHandlerMod);
// NOTE: resolve without name so it works whether the module exports the function
// directly (module.exports = limiter) or as default (export default limiter)
const generalLimiter = resolveModule(rateLimitMod);

const systemRoutes = resolveModule(systemRoutesMod);
const articlesRoutes = resolveModule(articlesRoutesMod);
const authRoutes = resolveModule(authRoutesMod);

// Validate middleware/router types before using them
function assertMiddleware(fn, name) {
  if (!fn) {
    throw new Error(
      `Module '${name}' resolved to undefined. Check the file exists and that it exports a middleware/router using module.exports = ...`
    );
  }
  const t = typeof fn;
  if (t !== "function") {
    throw new Error(
      `Module '${name}' is not a function. It resolved to type '${t}'. Make sure you export the router/middleware correctly (module.exports = router or module.exports = (req,res,next)=>{})`
    );
  }
}

// Run quick assertions (will throw with clear message if something wrong)
assertMiddleware(correlationId, "./middlewares/correlationId.middleware");
assertMiddleware(notFound, "./middlewares/notFound.middleware");
assertMiddleware(errorHandler, "./middlewares/error.middleware");
assertMiddleware(systemRoutes, "./routes/system.routes");
assertMiddleware(articlesRoutes, "./routes/articles.routes");
assertMiddleware(authRoutes, "./routes/auth.routes");
assertMiddleware(generalLimiter, "./middlewares/rateLimit.middleware");

let openapiSpec;
try {
  openapiSpec = YAML.load("./src/docs/openapi.yaml");
} catch (err) {
  // If docs fail to load, keep server working but log a warning.
  console.warn("Warning: failed to load OpenAPI spec:", err.message);
  openapiSpec = null;
}

const app = express();

// ========== Core parsers ==========
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

// ========== Security hardening ==========
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization", "x-correlation-id"],
  })
);
app.use(helmet());
app.use(generalLimiter); // rate limit global

// ========== Observability ==========
app.use(correlationId); // correlation ID harus duluan

app.use(
  pinoHttp({
    logger,
    customProps: (req) => ({
      cid: req.correlationId,
      userId: req.user?.id,
    }),
  })
);

// ========== Routes ==========
app.use(systemRoutes); // e.g. routes that mount their own path like /health
app.use("/api/auth", authRoutes);
app.use("/api/articles", articlesRoutes);

// ========== Docs (optional) ==========
if (openapiSpec) {
  app.use("/docs", swaggerUI.serve, swaggerUI.setup(openapiSpec));
}

// ========== Not found & error ==========
app.use(notFound);
app.use(errorHandler);

module.exports = app;
