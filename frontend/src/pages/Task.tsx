import { useCallback, useEffect, useRef, useState } from 'react';
import type { AnimationItem } from 'lottie-web';
import { hasStatus } from '../api/client';
import { addTask, deleteTask, getTasks } from '../api/tasks';
import Hero from '../components/Hero';
import { ListIcon, PlusIcon } from '../components/Icons';
import { EmptyState, ErrorState, LoadingState } from '../components/ListStates';
import TaskForm from '../components/TaskForm';
import TaskItem from '../components/TaskItem';
import { useToast } from '../components/Toast';
import { isToday } from '../lib/date';
import Lottie, { prefersReducedMotion } from '../lottie/Lottie';
import { submit } from '../lottie/animations';
import type { Todo, TodoInput } from '../types/todo';

export default function Task() {
  const toast = useToast();
  const submitIcon = useRef<AnimationItem>(null);
  const [tasks, setTasks] = useState<Todo[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [newIds, setNewIds] = useState<number[]>([]);

  const load = useCallback(async () => {
    setStatus('loading');
    try {
      setTasks(await getTasks());
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const handleAdd = async (input: TodoInput) => {
    try {
      const task = await addTask(input);
      if (!prefersReducedMotion()) submitIcon.current?.goToAndPlay(0, true);
      setTimeout(() => submitIcon.current?.goToAndStop(0, true), 1400);
      setNewIds((ids) => [...ids, task.id]);
      setTasks((list) => [...list, task]);
      toast('Task added', `"${task.title}" was added.`);
      return true;
    } catch (error) {
      if (hasStatus(error, 401)) toast('Logged out', 'Please log in again.', 'error');
      else toast('Task not added', 'Something went wrong. Please try again.', 'error');
      return false;
    }
  };

  const handleDelete = async (task: Todo) => {
    try {
      await deleteTask(task.id);
      return true;
    } catch (error) {
      // Already gone on the server: just take it off the list
      if (hasStatus(error, 404)) return true;
      if (hasStatus(error, 401)) toast('Logged out', 'Please log in again.', 'error');
      else toast('Task not deleted', 'Something went wrong. Please try again.', 'error');
      return false;
    }
  };

  const newestFirst = [...tasks].sort((a, b) => b.id - a.id);

  return (
    <section className="view">
      <Hero total={tasks.length} today={tasks.filter((t) => isToday(t.createdAt)).length} />
      <div className="grid">
        <div className="card">
          <h3><span className="ic"><PlusIcon /></span>Add Task</h3>
          <div className="sub">Give it a title and a link you'll need later.</div>
          <TaskForm onSubmit={handleAdd} disabled={status !== 'ready'} resetOnSuccess>
            {(busy) => (
              <button className="btn" type="submit" disabled={busy}>
                <Lottie create={submit} autoplay={false} player={submitIcon} />Submit
              </button>
            )}
          </TaskForm>
        </div>
        <div className="card">
          <div className="list-h">
            <h3><span className="ic"><ListIcon /></span>Tasks</h3>
            <span className="cnt">{tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}</span>
          </div>
          {status === 'loading' && <LoadingState />}
          {status === 'error' && <ErrorState onRetry={load} />}
          {status === 'ready' && tasks.length === 0 && <EmptyState />}
          {status === 'ready' && newestFirst.map((task) => (
            <TaskItem key={task.id} task={task} isNew={newIds.includes(task.id)} onDelete={handleDelete}
              onRemoved={(id) => setTasks((list) => list.filter((t) => t.id !== id))} />
          ))}
        </div>
      </div>
    </section>
  );
}
