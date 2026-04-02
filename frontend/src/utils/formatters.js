export function formatApiError(error, fallback = 'Something went wrong.') {
  const serverValidation = error?.response?.data?.details;
  if (serverValidation && typeof serverValidation === 'object') {
    const firstEntry = Object.entries(serverValidation)[0];
    if (firstEntry) {
      return `${firstEntry[0]}: ${firstEntry[1]}`;
    }
  }

  const serverError = error?.response?.data?.error || error?.response?.data?.message;
  if (serverError) {
    return serverError;
  }

  if (error?.response?.status) {
    return `Request failed with status ${error.response.status}.`;
  }

  if (error?.request) {
    return 'Backend is unreachable. Make sure Spring Boot is running on http://localhost:8080.';
  }

  return error?.message || fallback;
}

export function formatDateTime(value) {
  if (!value) return '-';
  return new Date(value).toLocaleString();
}
