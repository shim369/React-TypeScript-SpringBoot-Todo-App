import Lottie from '../lottie/Lottie';
import { empty, spin } from '../lottie/animations';

export function LoadingState() {
  return (
    <div className="loading" role="status" aria-label="Loading tasks">
      <Lottie create={spin} loop />
      <div className="sk">
        {[60, 48].map((width, i) => (
          <div className="item" style={{ opacity: 1 - i * 0.4 }} key={width}>
            <div className="num" />
            <div className="body">
              <div className="bone" style={{ width: `${width}%` }} />
              <div className="bone" style={{ width: `${width * 0.6}%`, height: 8, marginTop: 8 }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function EmptyState() {
  return (
    <div className="state">
      <Lottie create={empty} loop />
      <b>No tasks yet</b>
      <small>Add your first task to get started.</small>
    </div>
  );
}

export function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="state" role="alert">
      <b>Couldn't load your tasks</b>
      <small>Check that the Spring Boot API is running.</small>
      <button className="btn2" type="button" onClick={onRetry}>Try again</button>
    </div>
  );
}
