import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import type { AnimationItem } from 'lottie-web';
import lottie from 'lottie-web/build/player/lottie_light';
import type { AnimationData } from './builder';

interface Props {
  /** Must be a stable function. Called once per mount, because lottie-web mutates its data. */
  create: () => AnimationData;
  className?: string;
  loop?: boolean;
  autoplay?: boolean;
  player?: RefObject<AnimationItem | null>;
  onComplete?: () => void;
}

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function Lottie({ create, className = 'lot', loop = false, autoplay = true, player, onComplete }: Props) {
  const container = useRef<HTMLSpanElement>(null);
  const complete = useRef(onComplete);

  useEffect(() => {
    complete.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const data = create();
    const reduce = prefersReducedMotion();
    const item = lottie.loadAnimation({
      container: container.current!,
      renderer: 'svg',
      loop,
      autoplay: autoplay && !reduce,
      animationData: data,
    });
    item.addEventListener('complete', () => complete.current?.());
    // With reduced motion, show the finished picture of animations that would have played
    if (reduce && autoplay) item.addEventListener('DOMLoaded', () => item.goToAndStop(data.op - 1, true));
    if (player) player.current = item;
    return () => {
      if (player) player.current = null;
      item.destroy();
    };
  }, [create, loop, autoplay, player]);

  return <span ref={container} className={className} aria-hidden="true" />;
}
