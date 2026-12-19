import { useEffect } from 'react';
import { Link } from 'react-router';
import Lottie from '../lottie/Lottie';
import { notFound } from '../lottie/animations';

interface Props {
  title?: string;
  message?: string;
}

export default function NotFound({
  title = 'Page not found',
  message = "The page you're looking for doesn't exist or has moved.",
}: Props) {
  useEffect(() => {
    const before = document.title;
    document.title = `404 ${title} | ${before}`;
    return () => { document.title = before; };
  }, [title]);

  return (
    <section className="view">
      <div className="card lost">
        <div className="code" role="img" aria-label="404">
          <span aria-hidden="true">4</span><Lottie create={notFound} loop /><span aria-hidden="true">4</span>
        </div>
        <h2>{title}</h2>
        <p>{message}</p>
        <Link className="btn" to="/">Back to Top</Link>
      </div>
    </section>
  );
}
