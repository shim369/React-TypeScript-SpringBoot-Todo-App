import { useEffect, useRef, useState } from 'react';
import type { AnimationItem } from 'lottie-web';
import { Link, useNavigate, useParams } from 'react-router';
import { hasStatus } from '../api/client';
import { getTask, updateTask } from '../api/tasks';
import { BackIcon, PencilIcon } from '../components/Icons';
import TaskForm from '../components/TaskForm';
import { useToast } from '../components/Toast';
import Lottie, { prefersReducedMotion } from '../lottie/Lottie';
import { update, write } from '../lottie/animations';
import NotFound from './NotFound';
import type { Todo, TodoInput } from '../types/todo';

export default function TaskEdit() {
  const id = Number(useParams().id);
  const navigate = useNavigate();
  const toast = useToast();
  const updateIcon = useRef<AnimationItem>(null);
  const [task, setTask] = useState<Todo>();
  const [problem, setProblem] = useState<'missing' | 'failed'>();

  useEffect(() => {
    let current = true;
    setTask(undefined);
    setProblem(undefined);
    if (!Number.isSafeInteger(id)) {
      setProblem('missing');
      return;
    }
    getTask(id).then(
      (found) => { if (current) setTask(found); },
      (error: unknown) => {
        if (!current) return;
        setProblem(hasStatus(error, 404) ? 'missing' : 'failed');
      },
    );
    return () => { current = false; };
  }, [id]);

  const handleUpdate = async (input: TodoInput) => {
    try {
      const saved = await updateTask(id, input);
      if (!prefersReducedMotion()) updateIcon.current?.goToAndPlay(0, true);
      toast('Task updated', `"${saved.title}" was saved.`);
      return true;
    } catch (error) {
      if (hasStatus(error, 401)) toast('Logged out', 'Please log in again.', 'error');
      else if (hasStatus(error, 404)) setProblem('missing');
      else toast('Task not updated', 'Something went wrong. Please try again.', 'error');
      return false;
    }
  };

  if (problem === 'missing') {
    return <NotFound title="Task not found" message="This task doesn't exist. It may have been deleted." />;
  }

  return (
    <section className="view">
      <Link className="back" to="/"><BackIcon />Back to Top</Link>
      <div className="edit-grid">
        <div className="card" style={{ padding: 34 }}>
          <h3><span className="ic"><PencilIcon /></span>Edit Task {task && <span className="idtag">#{task.id}</span>}</h3>
          <div className="sub">Update the title or link, then save.</div>
          {problem ? <div className="err" role="alert">Couldn't load the task. Check that the Spring Boot API is running.</div> : (
            <TaskForm key={task?.id ?? 'loading'} initial={task} disabled={!task} onSubmit={handleUpdate}>
              {(busy) => (
                <div className="actions">
                  <button className="btn2" type="button" onClick={() => navigate('/')}>Cancel</button>
                  <button className="btn" type="submit" disabled={busy}>
                    <Lottie create={update} autoplay={false} player={updateIcon} />Update Task
                  </button>
                </div>
              )}
            </TaskForm>
          )}
        </div>
        <div className="card edit-side">
          <Lottie create={write} loop />
          <b>Polish the details</b>
          <small>Changes are saved to Spring Boot API</small>
        </div>
      </div>
    </section>
  );
}
