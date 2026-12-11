// Shared helpers for pagination, search and ownership checks.
import { ApiError } from './ApiError.js';

export const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export const searchRegex = (s) => new RegExp(escapeRegex(s), 'i');
export const isStaff = (user) => user.role === 'admin' || user.role === 'analyst';

export async function paginate(Model, filter, { page = 1, limit = 10 }, { sort = { createdAt: -1 }, populate } = {}) {
  let query = Model.find(filter).sort(sort).skip((page - 1) * limit).limit(limit);
  if (populate) query = query.populate(populate);
  const [data, total] = await Promise.all([query, Model.countDocuments(filter)]);
  return { data, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}

// Loads a document and hides it (404) from users who may not see it.
export async function findAccessible(Model, id, user, { allow = isStaff, name = 'Record' } = {}) {
  const doc = await Model.findById(id);
  if (!doc || (String(doc.user_id) !== String(user._id) && !allow(user))) throw new ApiError(404, `${name} not found`);
  return doc;
}
