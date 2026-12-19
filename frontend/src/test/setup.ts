import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

// lottie-web needs a canvas, which jsdom does not have
vi.mock('lottie-web/build/player/lottie_light', () => ({
  default: {
    loadAnimation: () => ({
      addEventListener() {}, destroy() {}, play() {}, setDirection() {}, goToAndPlay() {}, goToAndStop() {},
    }),
  },
}));

window.matchMedia = vi.fn().mockReturnValue({ matches: false });
window.scrollTo = vi.fn();

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
