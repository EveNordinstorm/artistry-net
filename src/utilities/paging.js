// The page number in the address bar
export function pageFromQuery(query) {
  const page = parseInt(query.page, 10);
  return page > 0 ? page : 1;
}

export function readPaging(response, page, pageSize) {
  const total = parseInt(response.headers?.["x-total-count"], 10);
  if (Number.isNaN(total)) {
    return { totalPages: null, hasNext: response.data.length === pageSize };
  }
  return {
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
    hasNext: page * pageSize < total,
  };
}
