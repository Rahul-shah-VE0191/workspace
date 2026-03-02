module.exports = (data, page, limit) => {
  const start = (page - 1) * limit;
  const end = page * limit;
  return data.slice(start, end);
};