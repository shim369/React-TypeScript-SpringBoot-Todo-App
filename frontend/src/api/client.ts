export class ApiError extends Error {
  constructor(readonly status: number) {
    super(`Request failed with status ${status}`);
  }
}

export const hasStatus = (error: unknown, status: number) => error instanceof ApiError && error.status === status;

let onUnauthorized = () => {};
/** Called when a request other than the login itself finds that the session has ended */
export const setUnauthorizedHandler = (handler: () => void) => { onUnauthorized = handler; };

const csrfToken = () => /(?:^|; )XSRF-TOKEN=([^;]+)/.exec(document.cookie)?.[1];

/** Calls the Spring Boot API on the same origin. URLSearchParams are sent as a form, other objects as JSON. */
export async function request(path: string, method = 'GET', body?: object): Promise<Response> {
  const headers: Record<string, string> = {};
  if (method !== 'GET') {
    // Any GET makes Spring Security set the cookie
    if (!csrfToken()) await fetch('/auth/me');
    headers['X-XSRF-TOKEN'] = csrfToken() ?? '';
  }
  const isForm = body instanceof URLSearchParams;
  if (body && !isForm) headers['Content-Type'] = 'application/json';
  const response = await fetch(path, { method, headers, body: isForm ? body : body && JSON.stringify(body) });
  if (!response.ok) {
    if (response.status === 401 && path !== '/auth/login') onUnauthorized();
    throw new ApiError(response.status);
  }
  return response;
}
