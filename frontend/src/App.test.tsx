import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { expect, test, vi } from 'vitest';
import App from './App';
import { displayUrl, isHttpUrl } from './lib/url';
import type { Todo } from './types/todo';

/** In-memory version of the Spring Boot API */
function mockApi(initial: Partial<Todo>[]) {
  let tasks = initial.map((t) => ({ createdAt: null, ...t }) as Todo);
  const mock = vi.fn(async (url: string, init: RequestInit = {}) => {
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
  return mock;
}

const renderAt = (path: string) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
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
  expect(fetchMock).toHaveBeenCalledTimes(1); // the old page polled in an endless loop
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
  expect(fetchMock).toHaveBeenCalledTimes(1);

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
  expect(fetchMock).toHaveBeenLastCalledWith('/task/update/1', expect.objectContaining({ method: 'PUT' }));
});

test('reports a missing task and a failed load', async () => {
  mockApi([]);
  renderAt('/tasks/9/edit').unmount();
  renderAt('/tasks/9/edit');
  expect(await screen.findByText('This task does not exist.')).toBeVisible();
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')));
  renderAt('/');
  expect(await screen.findByText("Couldn't load your tasks")).toBeVisible();
});
