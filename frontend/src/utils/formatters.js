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

export function formatDate(value) {
  if (!value) return '-';
  return new Date(value).toLocaleDateString();
}

export function formatBytes(value = 0) {
  if (!value) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const exponent = Math.min(Math.floor(Math.log(value) / Math.log(1024)), units.length - 1);
  const size = value / 1024 ** exponent;
  return `${size.toFixed(size >= 10 || exponent === 0 ? 0 : 1)} ${units[exponent]}`;
}

export function formatPercent(value = 0) {
  return `${Math.round(Number(value) || 0)}%`;
}
