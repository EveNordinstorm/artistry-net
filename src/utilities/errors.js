// Turns a failed request into a readable message
export function getErrorMessage(error, fallback) {
  const { status, data } = error.response || {};

  if (status === 401) return "Your session has expired. Please log in again.";
  if (!status || status >= 500) return fallback;

  const validationError = Object.values(data?.errors || {}).flat()[0];
  return data?.message || validationError || fallback;
}
