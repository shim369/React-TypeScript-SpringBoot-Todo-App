import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { expect, test, vi } from 'vitest';
import App from './App';
import { displayUrl, isHttpUrl } from './lib/url';
import type { Todo } from './types/todo';

/** In-memory version of the Spring Boot API */
function mockApi(initial: Partial<Todo>[], user: string | null = 'alice') {
  document.cookie = 'XSRF-TOKEN=token';
  const accounts = new Map([['alice', 'alice-password']]);
  let tasks = initial.map((t) => ({ createdAt: null, ...t }) as Todo);
  const mock = vi.fn(async (url: string, init: RequestInit = {}) => {
    if (url === '/auth/me') return user ? Response.json({ username: user }) : new Response(null, { status: 204 });
    if (url === '/auth/logout') user = null;
    if (url === '/auth/login') {
      const form = init.body as URLSearchParams;
      const name = form.get('username')!;
      if (accounts.get(name) !== form.get('password')) return new Response(null, { status: 401 });
      user = name;
    }
    if (url === '/auth/register') {
      const { username, password } = JSON.parse(String(init.body));
      if (accounts.has(username)) return new Response(null, { status: 409 });
      accounts.set(username, password);
    }
    if (url.startsWith('/auth/')) return new Response(null, { status: 204 });
    if (!user) return new Response(null, { status: 401 });
    const id = Number(url.split('/').pop());
    const body = init.body ? JSON.parse(String(init.body)) : undefined;
    const found = tasks.find((t) => t.id === id);
    if (url === '/task/getAll') return Response.json(tasks);
    if (url === '/task/add') {
      const task = { id: 100, createdAt: new Date().toISOString(), ...body };
      tasks.push(task);
      return Response.json(task, { status: 201 });
    }
    if (!found) return new Response(null, { status: 404 });
    if (init.method === 'DELETE') {
      tasks = tasks.filter((t) => t !== found);
      return new Response(null, { status: 204 });
    }
    return Response.json(Object.assign(found, body));
  });
  vi.stubGlobal('fetch', mock);
  return Object.assign(mock, { endSession: () => { user = null; } });
}

const renderAt = (path: string) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
const calls = (mock: ReturnType<typeof mockApi>, url: string) => mock.mock.calls.filter((c) => c[0] === url).length;
const docs = { id: 1, title: 'Docs', url: 'https://spring.io/guides/' };

test('only http(s) URLs are treated as links', () => {
  expect(isHttpUrl('https://react.dev')).toBe(true);
  for (const bad of ['javascript:alert(1)', 'data:text/html,x', 'react.dev', 'https://', '']) {
    expect(isHttpUrl(bad)).toBe(false);
  }
  expect(displayUrl('https://spring.io/guides/')).toBe('spring.io/guides');
});

test('lists tasks and never links a dangerous stored URL', async () => {
  const fetchMock = mockApi([docs, { id: 2, title: 'Bad', url: 'javascript:alert(1)' }]);
  renderAt('/');
  expect(await screen.findByRole('link', { name: 'Docs' })).toHaveAttribute('rel', 'noopener noreferrer');
  expect(screen.getByText('Bad')).not.toHaveAttribute('href');
  expect(calls(fetchMock, '/task/getAll')).toBe(1); // the old page polled in an endless loop
});

test('validates, then adds a task', async () => {
  const user = userEvent.setup();
  const fetchMock = mockApi([]);
  renderAt('/');
  await screen.findByText('No tasks yet');
  await user.click(screen.getByRole('button', { name: 'Submit' }));
  expect(screen.getByText('Task title is required!')).toBeVisible();
  expect(screen.getByText('Task URL is required!')).toBeVisible();

  await user.type(screen.getByLabelText('Task Title'), 'New one');
  await user.type(screen.getByLabelText('Task URL'), 'javascript:alert(1)');
  await user.click(screen.getByRole('button', { name: 'Submit' }));
  expect(screen.getByText(/starts with http/)).toBeVisible();
  expect(calls(fetchMock, '/task/add')).toBe(0);

  await user.clear(screen.getByLabelText('Task URL'));
  await user.type(screen.getByLabelText('Task URL'), 'https://react.dev');
  await user.click(screen.getByRole('button', { name: 'Submit' }));
  expect(await screen.findByRole('link', { name: 'New one' })).toBeVisible();
  expect(screen.getByText('+1')).toBeVisible();
  expect(screen.getByLabelText('Task Title')).toHaveValue('');
});

test('deletes a task after the leave animation', async () => {
  mockApi([docs]);
  const { container } = renderAt('/');
  await userEvent.click(await screen.findByRole('button', { name: 'Delete Docs' }));
  await waitFor(() => expect(container.querySelector('.item.leave')).not.toBeNull());
  // jsdom has no AnimationEvent, so React listens for the prefixed name there
  fireEvent(container.querySelector('.item.leave')!, new Event('webkitAnimationEnd', { bubbles: true }));
  expect(await screen.findByText('No tasks yet')).toBeVisible();
});

test('edits a task', async () => {
  const fetchMock = mockApi([docs]);
  renderAt('/tasks/1/edit');
  await waitFor(() => expect(screen.getByLabelText('Task Title')).toHaveValue('Docs'));
  await userEvent.type(screen.getByLabelText('Task Title'), ' v2');
  await userEvent.click(screen.getByRole('button', { name: 'Update Task' }));
  expect(await screen.findByText('"Docs v2" was saved.')).toBeVisible();
  expect(fetchMock).toHaveBeenLastCalledWith('/task/update/1', expect.objectContaining({
    method: 'PUT', headers: expect.objectContaining({ 'X-XSRF-TOKEN': 'token' }),
  }));
});

test('shows 404 for unknown pages and missing tasks', async () => {
  mockApi([], null);
  const { unmount } = renderAt('/no/such/page');
  expect(screen.getByText('Page not found')).toBeVisible();
  unmount();
  mockApi([]);
  renderAt('/tasks/9/edit');
  expect(await screen.findByText('Task not found')).toBeVisible();
});

test('reports that the API cannot be reached', async () => {
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')));
  renderAt('/');
  expect(await screen.findByText("Couldn't load your tasks")).toBeVisible();
});

async function fillIn(username: string, password: string, button: string) {
  for (const [label, value] of [['Username', username], ['Password', password]]) {
    await userEvent.clear(await screen.findByLabelText(label));
    await userEvent.type(screen.getByLabelText(label), value);
  }
  await userEvent.click(screen.getByRole('button', { name: button }));
}

test('asks for a login, returns to the requested page, and logs out', async () => {
  mockApi([docs], null);
  renderAt('/tasks/1/edit');
  await fillIn('alice', 'wrong', 'Log in');
  expect(await screen.findByText('Wrong username or password.')).toBeVisible();
  await fillIn('alice', 'alice-password', 'Log in');
  await waitFor(() => expect(screen.getByLabelText('Task Title')).toHaveValue('Docs'));
  await userEvent.click(screen.getByRole('button', { name: 'Log out' }));
  expect(await screen.findByLabelText('Password')).toBeVisible();
});

test('creates an account and logs in', async () => {
  mockApi([], null);
  renderAt('/register');
  await fillIn('bob', 'short', 'Create account');
  expect(screen.getByText('Use 10 to 64 characters.')).toBeVisible();
  await fillIn('alice', 'long-enough-1', 'Create account');
  expect(await screen.findByText('This username is already taken.')).toBeVisible();
  await fillIn('bob', 'long-enough-1', 'Create account');
  expect(await screen.findByText('No tasks yet')).toBeVisible();
  expect(screen.getByText('bob')).toBeVisible();
});

test('goes to the login page when the session has ended', async () => {
  const fetchMock = mockApi([docs]);
  renderAt('/');
  const button = await screen.findByRole('button', { name: 'Delete Docs' });
  fetchMock.endSession();
  await userEvent.click(button);
  expect(await screen.findByLabelText('Password')).toBeVisible();
  expect(screen.getByText('Please log in again.')).toBeVisible();
});
