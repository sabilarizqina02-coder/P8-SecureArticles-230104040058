const router = require("express").Router();
const validate = require("../middlewares/validate.middleware");
const verifyToken = require("../middlewares/auth.middleware");
const requireRole = require("../middlewares/role.middleware");

const {
  createArticleSchema,
  updateArticleSchema,
  listArticlesSchema,
} = require("../utils/articles.validation");

const {
  listArticles,
  createArticle,
  updateArticle,
  deleteArticle,
} = require("../controllers/articles.controller");

// ===== PUBLIC LIST =====
router.get("/", validate(listArticlesSchema), listArticles);

// ===== PROTECTED CREATE (user/admin) =====
router.post(
  "/",
  verifyToken,
  requireRole("user", "admin"),
  validate(createArticleSchema),
  createArticle
);

// ===== PROTECTED UPDATE (owner/admin) =====
router.put("/:id", verifyToken, validate(updateArticleSchema), updateArticle);

// ===== ADMIN ONLY DELETE =====
router.delete("/:id", verifyToken, requireRole("admin"), deleteArticle);

module.exports = router;
