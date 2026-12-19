import type { Todo, TodoInput } from '../types/todo';

// Empty by default: the dev server proxies /task/ to Spring Boot (see vite.config.ts)
const BASE = `${import.meta.env.VITE_API_BASE_URL ?? ''}/task`;

export class ApiError extends Error {
  constructor(readonly status: number) {
    super(`Request failed with status ${status}`);
  }
}

async function request(path: string, method = 'GET', body?: TodoInput): Promise<Response> {
  const response = await fetch(BASE + path, {
    method,
    credentials: 'omit',
    ...(body && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
  });
  if (!response.ok) throw new ApiError(response.status);
  return response;
}

export const getTasks = async (): Promise<Todo[]> => (await request('/getAll')).json();
export const getTask = async (id: number): Promise<Todo> => (await request(`/get/${id}`)).json();
export const addTask = async (input: TodoInput): Promise<Todo> => (await request('/add', 'POST', input)).json();
export const updateTask = async (id: number, input: TodoInput): Promise<Todo> =>
  (await request(`/update/${id}`, 'PUT', input)).json();
export const deleteTask = async (id: number): Promise<void> => {
  await request(`/delete/${id}`, 'DELETE');
};
