import * as THREE from 'three';
import { makeToy, disposeToy } from './toys';

export function mountScene(root: HTMLElement, canvas: HTMLCanvasElement, gl: WebGL2RenderingContext) {
  const renderer = new THREE.WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(0, 1, 1, 0, 0.1, 3000);
  camera.position.z = 1500;
  const sun = new THREE.DirectionalLight('#fff7e2', 2.15);
  sun.position.set(-4, 7, 5);
  const rim = new THREE.DirectionalLight('#fff8ff', 2.65);
  rim.position.set(3, 5, -4);
  scene.add(sun, rim, new THREE.HemisphereLight('#ffffff', '#ffdcf4', 1.72));

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const items = new Map<
    HTMLElement,
    { id: string; model: THREE.Group; anchor: THREE.Group; size: number; birth: number }
  >();
  const taps = new WeakMap<HTMLElement, number>();
  function bounce(event: MouseEvent) {
    const target = event.target instanceof Element && event.target.closest<HTMLElement>('[data-toy]');
    if (target) taps.set(target, performance.now());
  }
  root.addEventListener('click', bounce);
  let frame = 0;
  let last = 0;
  let dirty = true;

  function layout() {
    const width = root.clientWidth;
    const height = root.clientHeight;
    renderer.setSize(width, height, false);
    camera.right = width;
    camera.top = height;
    camera.updateProjectionMatrix();

    for (const [el, item] of items) {
      if (!root.contains(el) || el.dataset.toy !== item.id) {
        scene.remove(item.anchor);
        disposeToy(item.model);
        items.delete(el);
      }
    }
    const bounds = root.getBoundingClientRect();
    for (const el of root.querySelectorAll<HTMLElement>('[data-toy]')) {
      const id = el.dataset.toy!;
      if (!items.has(el)) {
        const model = makeToy(id);
        const anchor = new THREE.Group();
        anchor.add(model);
        scene.add(anchor);
        items.set(el, { id, model, anchor, size: 0, birth: performance.now() });
      }
      const item = items.get(el)!;
      const rect = el.getBoundingClientRect();
      item.anchor.position.set(
        rect.left - bounds.left + rect.width / 2,
        height - (rect.top - bounds.top + rect.height / 2),
        0,
      );
      item.size = Math.min(rect.width, rect.height) / 2.8;
    }
  }

  function draw(now: number) {
    if (dirty) layout();
    const t = motion.matches ? 0 : now / 1000;
    let index = 0;
    for (const [el, { model, size, anchor, birth, id }] of items) {
      const age = Math.max(0, Math.min(1, (now - birth) / 305));
      const phase = t * 2 + index++ * 1.85;
      const selected = el.dataset.active === 'true';
      const pop = motion.matches ? 1 : 1 - (1 - age) ** 2 * Math.cos(5 * age);
      const elapsed = now - (taps.get(el) ?? -Infinity);
      const bounce = motion.matches || elapsed >= 450 ? 0 : Math.sin((elapsed / 450) * Math.PI);
      anchor.scale.setScalar(size * pop * (selected ? 1.06 : 1) * (1 + bounce * 0.055));
      anchor.rotation.y = motion.matches
        ? 0
        : (1 - age) * 1.5 + Math.sin(phase * 0.66) * (id === 'duck' ? 0.48 : 0.19);
      anchor.rotation.z = motion.matches ? 0 : Math.sin(phase) * 0.045 + bounce * 0.16;
      model.position.y = (id.endsWith(':night') ? -0.12 : 0) + (motion.matches ? 0 : 0.046 * Math.sin(phase));
    }
    renderer.render(scene, camera);
    root.dataset.ready = 'true';
    dirty = false;
    last = now;
  }

  function animate(now: number) {
    if (gl.isContextLost()) {
      delete root.dataset.ready;
      dirty = true;
    } else if (dirty || (!motion.matches && items.size && now - last >= 32)) draw(now);
    frame = requestAnimationFrame(animate);
  }
  const invalidate = () => {
    dirty = true;
  };
  const resize = new ResizeObserver(invalidate);
  resize.observe(root);
  const changes = new MutationObserver(invalidate);
  changes.observe(root, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['data-toy', 'data-active'],
  });
  motion.addEventListener('change', invalidate);
  frame = requestAnimationFrame(animate);
  return () => {
    cancelAnimationFrame(frame);
    root.removeEventListener('click', bounce);
    resize.disconnect();
    changes.disconnect();
    motion.removeEventListener('change', invalidate);
    for (const { model } of items.values()) disposeToy(model);
    renderer.dispose();
    renderer.forceContextLoss();
  };
}
