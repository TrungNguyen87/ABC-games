import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const dark = '#251937';
const gold = '#ffbf0b';
const pink = '#ff647b';

// Each toy is centered on the origin in a 2.8-unit square.
export function makeToy(id: string) {
  const toy = new THREE.Group();
  function add(geometry: THREE.BufferGeometry, color: string, x = 0, y = 0, z = 0) {
    const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color, roughness: 0.48 }));
    mesh.position.set(x, y, z);
    toy.add(mesh);
    return mesh;
  }
  function oval(color: string, x: number, y: number, z: number, w: number, h = w, d = w) {
    const part = add(new THREE.SphereGeometry(1, 24, 16), color, x, y, z);
    part.scale.set(w, h, d);
    return part;
  }
  function eyes(x: number, y: number, z: number, r: number) {
    for (const side of [-1, 1]) {
      oval(dark, side * x, y, z, r, r * 1.22, r * 0.75);
      oval('white', side * x - r * 0.3, y + r * 0.47, z + r * 0.66, r * 0.31);
      oval('white', side * x + r * 0.32, y - r * 0.38, z + r * 0.67, r * 0.13);
    }
  }
  function smile(y: number, z: number) {
    add(new THREE.TorusGeometry(0.14, 0.035, 10, 26, Math.PI), dark, 0, y, z).rotation.z = Math.PI;
  }
  function paintLabel(letter: string, y: number, z: number, size: number, color: string) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.textAlign = 'center';
    ctx.fillStyle = color;
    ctx.font = '220px "Lilita One", sans-serif';
    ctx.fillText(letter, 128, 203);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    const label = new THREE.Mesh(
      new THREE.PlaneGeometry(size, size),
      new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
    );
    label.position.set(0, y, z);
    toy.add(label);
  }

  if (id.startsWith('letter:')) {
    const [, letter, color, theme] = id.split(':');
    add(new RoundedBoxGeometry(1.7, 1.8, 0.85, 6, 0.29), color);
    paintLabel(
      letter,
      -0.19,
      0.43,
      1.48,
      new THREE.Color(color).getHSL({ h: 0, s: 0, l: 0 }).l > 0.67 ? '#233464' : 'white',
    );
    for (const side of [-1, 1]) {
      oval('white', side * 0.28, 0.58, 0.41, 0.226, 0.255, 0.13);
      oval(pink, side * 0.6, 0.36, 0.42, 0.113, 0.067, 0.033);
      oval(color, side * 0.92, -0.13, 0, 0.15, 0.41, 0.16).rotation.z = side * 0.51;
      oval('white', side * 1.08, -0.42, 0, 0.186, 0.19, 0.19);
      oval(color, side * 0.45, -0.91, 0.1, 0.325, 0.207, 0.445);
      oval('white', side * 0.45, -1, 0.1, 0.33, 0.15, 0.46);
    }
    eyes(0.27, 0.57, 0.53, 0.122);
    if (theme) {
      // Carry the small character portraits' distinctive accessories onto the stage.
      for (const s of [-1, 1]) {
        if (letter === 'B' || letter === 'K') {
          oval(letter === 'B' ? '#ba84ff' : '#fff3ce', s * 0.96, 0.39, -0.2, 0.26, 0.56, 0.11).rotation.z =
            -s * 0.48;
          oval('#ff81b5', s * 1.08, 0.57, -0.09, 0.125, 0.18, 0.04).rotation.z = -s * 0.48;
        } else if (letter === 'I') {
          add(new THREE.TorusGeometry(0.23, 0.035, 10, 36), dark, s * 0.275, 0.575, 0.57);
        } else if (letter === 'G' || letter === 'F') {
          oval(letter === 'F' ? '#fc3e59' : dark, s * 0.286, 0.78, 0.55, 0.213, 0.047, 0.05).rotation.z =
            s * 0.31;
        } else if (letter === 'X') {
          oval('#8044d4', s * 0.49, 0.56, 0.39, 0.397, 0.26, 0.072);
        }
      }
      if (letter === 'I') oval(dark, 0, 0.585, 0.57, 0.07, 0.035, 0.035);
      if (letter === 'Z')
        add(new THREE.TorusGeometry(1.13, 0.05, 12, 48), gold, 0, -0.17, -0.28).rotation.set(1.24, 0, 0.11);
      if (theme === 'day' && ['A', 'M', 'P'].includes(letter)) {
        const color = letter === 'P' ? '#eb56ab' : gold;
        add(new THREE.CylinderGeometry(0.37, 0.34, 0.16, 32), color, 0, 0.916, 0.02);
        for (let i = -1; i <= 1; i++) {
          const y = i ? 1.058 : 1.135;
          add(new THREE.ConeGeometry(0.15, 0.26, 16), color, i * 0.215, y, 0.02).rotation.z = -i * 0.39;
          oval('#fff1aa', i * 0.259, y + 0.134, 0.02, 0.05);
        }
      }
    }
    if (theme === 'night') {
      add(new THREE.CylinderGeometry(0.84, 0.84, 0.105, 32), dark, 0, 0.9, 0);
      add(new THREE.ConeGeometry(0.58, 0.65, 32), dark, 0, 1.2, 0);
      add(new THREE.CylinderGeometry(0.46, 0.547, 0.1, 32), '#ff7014', 0, 1.02, 0);
      toy.scale.setScalar(0.85);
      toy.position.y = -0.12;
    }
  } else if (id === 'duck') {
    oval(gold, 0, -0.42, -0.07, 0.81, 0.56, 0.78);
    oval('#ffda23', 0, 0.28, 0.1, 0.73, 0.68, 0.68);
    oval('#ffd329', -0.08, 0.91, 0.05, 0.11, 0.21, 0.08).rotation.z = 0.63;
    oval('#ff9610', 0, 0.104, 0.813, 0.34, 0.12, 0.29);
    oval('#ff6819', 0, 0.022, 0.79, 0.27, 0.11, 0.26);
    eyes(0.305, 0.356, 0.716, 0.11);
    for (const s of [-1, 1]) {
      oval(pink, s * 0.455, 0.148, 0.603, 0.106, 0.065, 0.044);
      oval('#ffdb23', s * 0.697, -0.37, 0.11, 0.22, 0.355, 0.49).rotation.z = s * 0.65;
    }
    add(new THREE.TorusGeometry(0.975, 0.037, 8, 56), '#bcfdff', 0, -0.83, 0).rotation.x = 1.27;
  } else if (['lion', 'monkey', 'bunny', 'bear', 'panda', 'frog'].includes(id)) {
    const fur = {
      lion: '#ffb619',
      monkey: '#975030',
      bunny: '#fff1ed',
      bear: '#d88645',
      panda: '#f9faff',
      frog: '#67d63e',
    }[id]!;
    if (id === 'lion') {
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        oval('#ff6722', 0.81 * Math.cos(a), 0.81 * Math.sin(a), -0.2, 0.37);
      }
    }
    const bunny = id === 'bunny';
    const frog = id === 'frog';
    const panda = id === 'panda';
    const base = bunny ? -0.25 : -0.06;
    oval(fur, 0, base, 0, 0.885, 0.797, 0.704);
    for (const s of [-1, 1]) {
      const x = s * (bunny ? 0.39 : frog ? 0.462 : 0.69);
      const y = bunny ? 0.617 : 0.5;
      oval(panda ? dark : fur, x, y, -0.09, 0.32, bunny ? 0.64 : 0.33, 0.28).rotation.z = -s * 0.18;
      if (!panda)
        oval(frog ? 'white' : '#ff9586', x, y, 0.047, 0.21, bunny ? 0.51 : 0.215, 0.15).rotation.z =
          -s * 0.18;
      if (panda || id === 'monkey')
        oval(
          panda ? '#443956' : '#ffd19a',
          s * 0.334,
          base + 0.067,
          0.516,
          panda ? 0.249 : 0.38,
          panda ? 0.279 : 0.431,
          0.16,
        );
      oval(pink, s * 0.531, base - 0.17, 0.573, 0.108, 0.07, 0.036);
    }
    if (!frog) {
      oval('#fff1cf', 0, base - 0.199, 0.676, 0.353, 0.25, 0.124);
      oval(dark, 0, base - 0.117, 0.785, 0.096, 0.067, 0.05);
    }
    if (frog) eyes(0.462, 0.51, 0.22, 0.115);
    else eyes(0.34, base + 0.108, 0.677, 0.119);
    smile(base - 0.209, frog ? 0.69 : 0.792);
  } else {
    const colors: Record<string, string> = {
      circle: '#159fff',
      square: '#ff4f81',
      triangle: '#52db4c',
      star: gold,
      heart: '#ff354e',
      hexagon: '#a972ff',
    };
    const shape = new THREE.Shape();
    if (id === 'circle') shape.absarc(0, 0, 0.9, 0, 2 * Math.PI, false);
    else if (id === 'heart') {
      shape.moveTo(0, -0.91);
      shape.bezierCurveTo(-2, 0.37, -0.65, 1.35, 0, 0.53);
      shape.bezierCurveTo(0.65, 1.35, 2, 0.37, 0, -0.91);
    } else {
      const sides = id === 'triangle' ? 3 : id === 'star' ? 10 : id === 'square' ? 4 : 6;
      for (let i = 0; i < sides; i++) {
        const a = (i * 2 * Math.PI) / sides + (sides === 4 ? Math.PI / 4 : 0);
        const r = sides === 10 && i % 2 ? 0.595 : sides === 4 ? 1.095 : 1.02;
        const x = r * Math.sin(a),
          y = r * Math.cos(a) - (sides === 3 ? 0.16 : 0);
        if (i === 0) shape.moveTo(x, y);
        else shape.lineTo(x, y);
      }
      shape.closePath();
    }
    add(
      new THREE.ExtrudeGeometry(shape, {
        depth: 0.38,
        bevelSegments: 6,
        bevelThickness: 0.11,
        bevelSize: 0.108,
      }),
      colors[id],
      0,
      0,
      -0.19,
    );
    eyes(0.245, 0.039, 0.309, 0.096);
    smile(-0.16, 0.325);
    for (const s of [-1, 1]) oval(pink, s * 0.368, -0.123, 0.304, 0.083, 0.05, 0.02);
  }
  return toy;
}

export function disposeToy(toy: THREE.Group) {
  toy.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.geometry.dispose();
      child.material.map?.dispose();
      child.material.dispose();
    }
  });
}
