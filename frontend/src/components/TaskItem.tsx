import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import type { AnimationItem } from 'lottie-web';
import Lottie, { prefersReducedMotion } from '../lottie/Lottie';
import { burst, pencil, trash } from '../lottie/animations';
import { displayUrl, isHttpUrl } from '../lib/url';
import type { Todo } from '../types/todo';
import { GlobeIcon } from './Icons';

interface Props {
  task: Todo;
  isNew: boolean;
  /** Resolves to true when the task was deleted on the server */
  onDelete: (task: Todo) => Promise<boolean>;
  /** Called after the leave animation */
  onRemoved: (id: number) => void;
}

export default function TaskItem({ task, isNew, onDelete, onRemoved }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const editIcon = useRef<AnimationItem>(null);
  const deleteIcon = useRef<AnimationItem>(null);
  const [highlight, setHighlight] = useState<'on' | 'fading' | 'off'>(isNew ? 'on' : 'off');
  const [showBurst, setShowBurst] = useState(isNew);
  const [deleting, setDeleting] = useState(false);
  const [leaveHeight, setLeaveHeight] = useState<number>();
  const leaving = leaveHeight !== undefined;

  useEffect(() => {
    if (!isNew) return;
    const fade = setTimeout(() => setHighlight('fading'), 4000);
    const end = setTimeout(() => setHighlight('off'), 4400);
    return () => { clearTimeout(fade); clearTimeout(end); };
  }, [isNew]);

  const tiltLid = (direction: 1 | -1) => {
    if (prefersReducedMotion()) return;
    deleteIcon.current?.setDirection(direction);
    deleteIcon.current?.play();
  };

  const handleDelete = async () => {
    setDeleting(true);
    if (await onDelete(task)) setLeaveHeight(root.current?.offsetHeight ?? 0);
    else setDeleting(false);
  };

  const classes = ['item', isNew && !leaving && 'enter', highlight === 'on' && 'new', leaving && 'leave'];

  return (
    <div
      ref={root}
      className={classes.filter(Boolean).join(' ')}
      style={{ height: leaveHeight }}
      onAnimationEnd={(e) => { if (leaving && e.target === e.currentTarget) onRemoved(task.id); }}
    >
      <div className="num">{task.id}</div>
      <div className="body">
        {isHttpUrl(task.url)
          ? <a className="title" href={task.url} target="_blank" rel="noopener noreferrer">{task.title}</a>
          : <span className="title">{task.title}</span>}
        {highlight !== 'off' && <span className="tag-new" style={{ opacity: highlight === 'on' ? 1 : 0 }}>NEW</span>}
        <div className="url"><GlobeIcon />{displayUrl(task.url)}</div>
      </div>
      <Link className="ib e" to={`/tasks/${task.id}/edit`} aria-label={`Edit ${task.title}`}
        onMouseEnter={() => { if (!prefersReducedMotion()) editIcon.current?.goToAndPlay(0, true); }}>
        <Lottie create={pencil} autoplay={false} player={editIcon} />
      </Link>
      <button className="ib d" type="button" aria-label={`Delete ${task.title}`} disabled={deleting}
        onClick={handleDelete} onMouseEnter={() => tiltLid(1)} onMouseLeave={() => tiltLid(-1)}>
        <Lottie create={trash} autoplay={false} player={deleteIcon} />
      </button>
      {showBurst && !prefersReducedMotion() && (
        <div className="burst" style={{ left: -19, top: -19 }}>
          <Lottie create={burst} onComplete={() => setShowBurst(false)} />
        </div>
      )}
    </div>
  );
}
