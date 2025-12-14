// src/services/articles.service.js

const Article = require("../repositories/articles.repo");

/**
 * Ambil daftar artikel (pagination, filter, search, sort)
 * Query: { page, limit, status, tag, q, sortBy, order }
 */
async function getAllArticles(query) {
  const page = Number(query.page || 1);
  const limit = Number(query.limit || 10);
  const skip = (page - 1) * limit;

  const filter = {};

  // Filter status
  if (query.status) filter.status = query.status;

  // Filter tag (exact match)
  if (query.tag) filter.tags = query.tag;

  // Search keyword di title / content
  if (query.q) {
    filter.$or = [
      { title: { $regex: query.q, $options: "i" } },
      { content: { $regex: query.q, $options: "i" } },
    ];
  }

  // Sorting
  const sortBy = query.sortBy || "createdAt";
  const order = query.order === "asc" ? 1 : -1;

  const results = await Article.find(filter)
    .skip(skip)
    .limit(limit)
    .sort({ [sortBy]: order });

  const total = await Article.countDocuments(filter);

  return { page, limit, total, results };
}

/**
 * Buat artikel baru
 * data: { title, content, tags, status, ... }
 * user: payload dari JWT (mengandung id, email, role, dll)
 */
async function createArticle(data, user) {
  const article = new Article({
    ...data,
    // set author otomatis dari JWT
    author: user.email || user.id || "unknown",
    // jika ingin menyimpan reference id juga:
    authorId: user.id || user._id || null,
  });

  return await article.save();
}

/**
 * Update artikel berdasarkan id
 * - hanya owner atau admin yang boleh update
 * - user: payload JWT
 */
async function updateArticle(id, data, user) {
  const article = await Article.findById(id);
  if (!article) return null;

  // owner check (jika menyimpan authorId pada schema)
  // convert to string agar perbandingan aman
  const ownerId = article.authorId ? String(article.authorId) : null;
  const requesterId = user.id || String(user._id);

  const isOwner = ownerId && ownerId === String(requesterId);
  const isAdmin = user.role === "admin";

  if (!isOwner && !isAdmin) {
    const err = new Error("Forbidden: not owner");
    err.statusCode = 403;
    throw err;
  }

  Object.assign(article, data);
  return await article.save();
}

/**
 * Delete artikel (simple)
 * Note: modul contoh sebelumnya hanya memanggil findByIdAndDelete(id)
 * Jika ingin proteksi delete, lakukan cek owner/admin sebelum memanggil fungsi ini.
 */
async function deleteArticle(id) {
  return await Article.findByIdAndDelete(id);
}

module.exports = {
  getAllArticles,
  createArticle,
  updateArticle,
  deleteArticle,
};
