import { request } from './client';

export interface Credentials {
  username: string;
  password: string;
}

/** The name of the logged-in user, or null */
export async function getUsername(): Promise<string | null> {
  const response = await request('/auth/me');
  return response.status === 204 ? null : (await response.json()).username;
}

export const login = async ({ username, password }: Credentials) => {
  await request('/auth/login', 'POST', new URLSearchParams({ username, password }));
};
export const register = async ({ username, password }: Credentials) => {
  await request('/auth/register', 'POST', { username, password });
};
export const logout = async () => {
  await request('/auth/logout', 'POST');
};
