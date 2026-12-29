import { useEffect, useRef, type ReactNode } from 'react';

// Keep real buttons and their accessible labels in the DOM. One WebGL canvas
// draws all visible toys. With WebGL disabled the buttons retain their artwork.
export default function ToyBoard({ children, className = '' }: { children: ReactNode; className?: string }) {
  const board = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = board.current!;
    const canvas = root.querySelector('canvas')!;
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: true });
    if (!gl) return;
    let disposed = false;
    let cleanup: (() => void) | undefined;
    import('./toyScene')
      .then(({ mountScene }) => {
        if (!disposed) cleanup = mountScene(root, canvas, gl);
      })
      .catch((error) => console.warn('Using flat toy illustrations.', error));
    return () => {
      disposed = true;
      cleanup?.();
    };
  }, []);

  return (
    <div ref={board} className={'toy-board ' + className}>
      {children}
      <canvas aria-hidden="true" />
    </div>
  );
}
