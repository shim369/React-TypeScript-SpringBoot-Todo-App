import type { Todo, TodoInput } from '../types/todo';
import { request } from './client';

export const getTasks = async (): Promise<Todo[]> => (await request('/task/getAll')).json();
export const getTask = async (id: number): Promise<Todo> => (await request(`/task/get/${id}`)).json();
export const addTask = async (input: TodoInput): Promise<Todo> => (await request('/task/add', 'POST', input)).json();
export const updateTask = async (id: number, input: TodoInput): Promise<Todo> =>
  (await request(`/task/update/${id}`, 'PUT', input)).json();
export const deleteTask = async (id: number): Promise<void> => {
  await request(`/task/delete/${id}`, 'DELETE');
};
