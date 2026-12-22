import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const smooth = (x: number) => T.MathUtils.smoothstep(x, 0, 1);
const source = [
  'import { Portfolio } from "./work";',
  '',
  'const irfan = {',
  '  role: "Software Engineer",',
  '  stack: ["Frappe", "React"],',
  '};',
  '',
  'render(<Portfolio {...irfan} />);',
].join('\n');

export function buildLaptop(parent: T.Group, desktop: HTMLElement, fallback: () => void) {
  const body = new T.Group();
  parent.add(body);
  const surface = document.createElement('canvas');
  surface.width = 1024;
  surface.height = 668;
  const ctx = surface.getContext('2d')!;
  const map = new T.CanvasTexture(surface);
  map.colorSpace = T.SRGBColorSpace;
  map.generateMipmaps = false;
  map.minFilter = T.LinearFilter;
  const display = new T.Mesh(new T.PlaneGeometry(24.9, 16.22), new T.MeshBasicMaterial({map}));
  body.add(display);
  let lid: T.Object3D | undefined;
  let alive = true;
  const keys: T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>[] = [];
  new GLTFLoader().load('/assets/models/MacBook.glb', ({scene}) => {
    if (!alive) return;
    lid = scene.getObjectByName('Screen');
    if (!lid) { fallback(); return; }
    scene.traverse(part => {
      if (!(part instanceof T.Mesh)) return;
      const material = part.material;
      if (material.name === 'ecran') part.visible = false;
      if (material.name === 'body' || material.name === 'Material.051') {
        material.color.set(material.name === 'body' ? 0xaeb7c0 : 0x949fa9);
        material.metalness = .38;
        material.roughness = .34;
      }
      if (part.parent?.name === 'touche' && material.isMeshStandardMaterial) {
        const size = new T.Box3().setFromObject(part).getSize(new T.Vector3());
        if (size.x < 2) keys.push(part);
      }
    });
    body.add(scene);
  }, undefined, () => { if (alive) fallback(); });

  let start = -1, previous = '', lastKey = -1;
  const center = new T.Vector3();
  function draw(p: number, t: number, width: number, height: number, pixels: number) {
    const enter = smooth((p - 4.23) / .49);
    const align = smooth((p - 5.24) / .64);
    const zoom = smooth((p - 6.06) / .94);
    const reveal = smooth((p - 5.85) / .12);
    const fit = Math.min(width * .86, height * .79);
    const cover = Math.max(width, height * 24.9 / 16.22);
    const screenWidth = T.MathUtils.lerp(fit, cover + 4, zoom);
    const screenHeight = screenWidth * 16.22 / 24.9;
    desktop.hidden = !reveal;
    if (reveal) {
      desktop.style.width = Math.min(width, screenWidth) + 'px';
      desktop.style.height = Math.min(height, screenHeight) + 'px';
      desktop.style.top = height * (.46 + zoom * .04) + 'px';
      desktop.style.opacity = String(reveal);
      desktop.style.setProperty('--enter', String(zoom));
    }
    body.visible = !!lid && enter > 0 && zoom < 1;
    if (!body.visible || !lid) { start = -1; return; }

    const pitch = .42 - .1 * align;
    body.rotation.set(pitch, (.44 - (1 - enter) * 1.4) * (1 - align), 0);
    const angle = (Math.PI / 2 + pitch - .18 * (1 - align)) * smooth((p - 4.46) / .47);
    lid.rotation.x = -angle;
    // The GLB hinge sits at y=.26. Rotate the typing plane with the physical lid.
    display.rotation.x = Math.PI / 2 - angle;
    display.position.set(0, 9.276, -.045).applyAxisAngle(new T.Vector3(1,0,0), display.rotation.x);
    display.position.y += .26;
    body.scale.setScalar(enter * T.MathUtils.lerp(.16, screenWidth / (24.9 * pixels), align));
    center.copy(display.position).multiplyScalar(body.scale.x).applyEuler(body.rotation);
    body.position.set(-.58, -.76, 0).lerp(center.negate(), align);
    if (p < 4.61 || p > 5.87) start = -1;
    else if (start < 0) start = t;
    const age = start < 0 ? 0 : t - start;
    const count = Math.floor(source.length * Math.max(Math.min(1, age / 4.8), smooth((p - 4.8) / .88)));
    const blink = Math.floor(t * 2) % 2;
    const state = [count, blink].join('/');
    if (state === previous) return;
    previous = state;
    if (lastKey >= 0) keys[lastKey].material.emissive.set(0);
    lastKey = keys.length && count > 0 && count < source.length ? (count * 17) % keys.length : -1;
    if (lastKey >= 0) keys[lastKey].material.emissive.set(0x1ce480);
    ctx.fillStyle = '#09171b';
    ctx.fillRect(0, 0, 1024, 668);
    ctx.fillStyle = '#1c3035';
    ctx.fillRect(0, 0, 1024, 82);
    ['#ff896f', '#ffcf74', '#51f5ae'].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(43 + i * 36, 41, 11, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.font = '32px monospace';
    ctx.fillStyle = '#eee';
    ctx.fillText('irfan / portfolio.tsx', 180, 54);
    ctx.font = 'bold 38px monospace';
    const lines = source.slice(0, count).split('\n');
    lines.forEach((line, i) => {
      ctx.fillStyle = '#65848a';
      ctx.fillText(String(i + 1), 36, 155 + i * 62);
      ctx.fillStyle = [0, 2, 7].includes(i) ? '#51f5ae' : '#fff';
      ctx.fillText(line + (i === lines.length - 1 && blink ? '▍' : ''), 100, 155 + i * 62);
    });
    map.needsUpdate = true;
  }
  return { draw, dispose: () => { alive = false; } };
}
