const parsePagination = (query) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 12));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

const parseSort = (query, defaultField = 'createdAt', defaultOrder = 'desc') => {
  const sortBy = query.sortBy || defaultField;
  const sortOrder = query.sortOrder === 'asc' ? 1 : -1;
  return { [sortBy]: sortOrder };
};

const buildSearchFilter = (search, fields = []) => {
  if (!search || !fields.length) return {};
  return {
    $or: fields.map((field) => ({ [field]: { $regex: search, $options: 'i' } })),
  };
};

module.exports = { parsePagination, parseSort, buildSearchFilter };
