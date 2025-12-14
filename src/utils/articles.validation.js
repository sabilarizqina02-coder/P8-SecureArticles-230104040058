const Joi = require("joi");

const createArticleSchema = Joi.object({
  body: Joi.object({
    title: Joi.string().min(3).max(120).required(),
    content: Joi.string().min(10).required(),
    tags: Joi.array().items(Joi.string().min(1).max(30)).default([]),
    status: Joi.string().valid("draft", "published").default("draft"),
    author: Joi.string().optional(),
  }).required(), // <-- pastikan body wajib untuk create
  params: Joi.object({}).optional(),
  query: Joi.object({}).optional(),
});

const updateArticleSchema = Joi.object({
  body: Joi.object({
    title: Joi.string().min(3).max(120).optional(),
    content: Joi.string().min(10).optional(),
    tags: Joi.array().items(Joi.string().min(1).max(30)).optional(),
    status: Joi.string().valid("draft", "published").optional(),
  })
    .min(1) // minimal 1 field di body yang diubah
    .required(), // body harus ada (walau minimal 1 field)
  params: Joi.object({
    // jika id adalah MongoDB ObjectId, validasi lebih ketat:
    id: Joi.string().hex().length(24).required(),
  }).required(),
  query: Joi.object({}).optional(),
});

const listArticlesSchema = Joi.object({
  body: Joi.object({}).optional(),
  params: Joi.object({}).optional(),
  query: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    status: Joi.string().valid("draft", "published").optional(),
    tag: Joi.string().optional(),
    q: Joi.string().min(1).max(80).optional(), // search keyword
    sortBy: Joi.string().valid("createdAt", "title").default("createdAt"),
    order: Joi.string().valid("asc", "desc").default("desc"),
  }).optional(),
});

module.exports = {
  createArticleSchema,
  updateArticleSchema,
  listArticlesSchema,
};
