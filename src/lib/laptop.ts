import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const smooth = (x: number) => T.MathUtils.smoothstep(x, 0, 1);
const source = [
  'import frappe',
  '',
  'orders = frappe.get_all(',
  '    "Sales Order",',
  '    fields=["name", "status"],',
  '    limit=12',
  ')',
].join('\n');

export function buildLaptop(parent: T.Group) {
  const body = new T.Group(), hinge = new T.Group();
  parent.add(body);
  body.add(hinge);
  const silver = new T.MeshStandardMaterial({color: 0xbacacb, metalness: .52, roughness: .28});
  const black = new T.MeshStandardMaterial({color: 0x11191f});
  function box(group: T.Group, size: [number, number, number], pos: [number, number, number], material: T.Material) {
    const mesh = new T.Mesh(new RoundedBoxGeometry(...size, 3, .075), material);
    mesh.position.set(...pos);
    group.add(mesh);
  }
  box(body, [4.5, .14, 2.92], [0, -.08, 1.46], silver);
  box(body, [1.55, .017, .86], [0, -.001, 2.34], new T.MeshStandardMaterial({color: 0x91a2a6}));
  box(body, [4.16, .04, 1.62], [0, .012, 1], black);
  box(hinge, [4.5, 2.92, .1], [0, 1.46, -.055], silver);
  box(hinge, [4.45, 2.87, .03], [0, 1.46, .005], black);
  const keys = new T.InstancedMesh(new RoundedBoxGeometry(.24, .052, .24, 1, .022),
    new T.MeshStandardMaterial({roughness: .65}), 70);
  body.add(keys);
  const matrix = new T.Matrix4();
  const color = new T.Color();
  function press(index: number, down: boolean) {
    keys.setMatrixAt(index, matrix.makeTranslation((index % 14 - 6.5) * .293, down ? .043 : .068, .4 + Math.floor(index / 14) * .3));
    keys.setColorAt(index, color.set(down ? 0x36f7ad : 0x465364));
    keys.instanceMatrix.needsUpdate = true;
    keys.instanceColor!.needsUpdate = true;
  }
  for (let i = 0; i < 70; i++) press(i, false);
  const surface = document.createElement('canvas');
  surface.width = 1024;
  surface.height = 640;
  const ctx = surface.getContext('2d')!;
  const map = new T.CanvasTexture(surface);
  map.colorSpace = T.SRGBColorSpace;
  map.generateMipmaps = false;
  map.minFilter = T.LinearFilter;
  const display = new T.Mesh(new T.PlaneGeometry(4.26, 2.66), new T.MeshBasicMaterial({map}));
  display.position.set(0, 1.49, .024);
  hinge.add(display);
  const mint = '#51f5ae';
  const text = (s: string, x: number, y: number, fill = '#effffc', font = 'bold 39px monospace') => {
    ctx.fillStyle = fill;
    ctx.font = font;
    ctx.fillText(s, x, y);
  };
  let start = -1, previous = '', lastKey = -1;
  return (p: number, t: number) => {
    const enter = smooth((p - 4.23) / .49);
    body.visible = enter > 0;
    if (!body.visible) { start = -1; return; }
    const zoom = smooth((p - 5.25) / .72);
    body.scale.setScalar(enter * (.93 + zoom * .22));
    body.rotation.set(.38 - zoom * .31, .42 * (1 - zoom) - (1 - enter) * 1.4, 0);
    body.position.set(-.47 * (1 - zoom), -.79 - zoom * .72, 0);
    hinge.rotation.x = 1.57 - 1.73 * smooth((p - 4.47) / .46);
    if (p < 4.61 || p > 5.54) start = -1;
    else if (start < 0) start = t;
    const age = start < 0 ? 0 : t - start;
    const count = Math.floor(source.length * Math.max(Math.min(1, age / 4.4), smooth((p - 4.74) / .65)));
    const blink = Math.floor(t * 2) % 2;
    const chart = Math.round(60 * smooth((p - 5.45) / .5));
    const state = [count, blink, chart].join('/');
    if (state === previous) return;
    previous = state;
    if (lastKey >= 0) press(lastKey, false);
    lastKey = count > 0 && count < source.length ? (count * 17) % 70 : -1;
    if (lastKey >= 0) press(lastKey, true);
    ctx.fillStyle = '#09171b';
    ctx.fillRect(0, 0, 1024, 640);
    ctx.fillStyle = '#1c3035';
    ctx.fillRect(0, 0, 1024, 82);
    ['#ff896f', '#ffcf74', mint].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(43 + i * 36, 41, 11, 0, Math.PI * 2);
      ctx.fill();
    });
    text(chart ? 'ERPNext    /    Preview' : 'orders.py', 180, 54, '#d3ece7', '32px monospace');
    if (!chart) {
      const lines = source.slice(0, count).split('\n');
      lines.forEach((line, i) => {
        text(String(i + 1), 35, 156 + i * 63, '#65848a');
        text(line + (i === lines.length - 1 && blink ? '▍' : ''), 103, 156 + i * 63, i === 0 || i > 2 ? mint : '#fff');
      });
      if (count === source.length) text('✓  12 orders loaded', 100, 601, mint, '32px monospace');
    } else {
      text('Sales orders', 60, 185, '#fff', 'bold 68px Arial');
      text('12', 842, 185, mint, 'bold 80px Arial');
      ['Completed', 'To deliver', 'On hold'].forEach((label, i) => {
        const n = [7, 3, 2][i], y = 280 + 116 * i;
        text(label, 60, y);
        text(String(n), 915, y);
        ctx.fillStyle = '#233b40';
        ctx.fillRect(60, y + 24, 900, 23);
        ctx.fillStyle = [mint, '#8caafa', '#ffcf74'][i];
        ctx.fillRect(60, y + 24, 900 * n / 12 * chart / 60, 23);
      });
    }
    map.needsUpdate = true;
  };
}
