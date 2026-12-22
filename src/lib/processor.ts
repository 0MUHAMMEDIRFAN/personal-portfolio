import { buildLaptop } from './laptop';
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const ease = (x: number) => T.MathUtils.smoothstep(x, 0, 1);
const tau = Math.PI * 2;
function artwork(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext('2d')!;
}

export function mount(root: HTMLElement, fallback: () => void) {
  const view = root.querySelector<HTMLElement>('.story-view')!;
  const canvas = view.querySelector('canvas')!;
  const words = [...view.querySelectorAll<HTMLElement>('.story-copy')];
  const bar = view.querySelector('b')!;
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, .1, 50);
  camera.position.z = 15;
  const focus = new T.Group(), chip = new T.Group();
  scene.add(focus);
  focus.add(chip);
  const laptop = buildLaptop(focus, view.querySelector<HTMLElement>(".work-display")!, fallback);
  const end = words.length + 1;
  const key = new T.DirectionalLight(0xfff9ed, 3);
  const rim = new T.DirectionalLight(0x8bffe3, 2);
  rim.position.set(-3, 2, -1);
  scene.add(key, rim, new T.HemisphereLight(0xffffff, 0x647976, 1.8));

  const stamp = artwork(512, 512);
  stamp.fillStyle = '#fff';
  stamp.font = '900 310px Arial';
  stamp.textAlign = 'center';
  stamp.fillText('MI', 256, 366);
  const pixels = stamp.getImageData(0, 0, 512, 512).data;
  const starts: number[] = [];
  for (let y = 0; y < 512; y += 5) for (let x = 0; x < 512; x += 5) {
    if (pixels[(y * 512 + x) * 4 + 3]) starts.push((x - 256) / 88, (256 - y) / 88);
  }
  const points = new Float32Array(starts.length / 2 * 3);
  const geometry = new T.BufferGeometry();
  const attribute = new T.BufferAttribute(points, 3);
  geometry.setAttribute('position', attribute);
  const dust = new T.Points(geometry, new T.PointsMaterial({ color: 0x074738, transparent: true, depthWrite: false }));
  dust.frustumCulled = false;
  focus.add(dust);

  // Draw the circuit traces once. Each tier has its own etched face.
  const tiers = ['DATA', 'LOGIC', 'MI'].map((name, index) => {
    const layer = new T.Group();
    chip.add(layer);
    const plate = new T.Mesh(new RoundedBoxGeometry(3, 3, .23, 4, .11),
      new T.MeshStandardMaterial({ color: [0x65736f, 0x1ce480, 0xd1ddd8][index], roughness: .24, metalness: .48 }));
    layer.add(plate);
    const face = artwork(768, 768);
    face.fillStyle = ['#253632', '#095843', '#122724'][index];
    face.beginPath();
    face.roundRect(0, 0, 768, 768, 28);
    face.fill();
    face.translate(384, 384);
    for (let side = 0; side < 4; side++) {
      face.rotate(Math.PI / 2);
      for (let i = -14; i <= 14; i++) {
        const x = i * 23;
        face.fillStyle = '#dcb779';
        face.fillRect(x - 5, 338, 10, 35);
        face.strokeStyle = i % 3 ? '#699b88' : '#24ed9b';
        face.lineWidth = 2;
        face.beginPath();
        face.moveTo(x, 338);
        face.lineTo(x, 310 - (i % 4) * 6);
        face.lineTo(x * .58, 198);
        face.lineTo(x * .58, 164);
        face.stroke();
      }
    }
    face.strokeStyle = '#9ab5ac';
    face.strokeRect(-160, -160, 320, 320);
    face.fillStyle = '#effff8';
    face.font = 'bold ' + (index === 2 ? 178 : 78) + 'px Arial';
    face.textAlign = 'center';
    face.fillText(name, 0, index === 2 ? 49 : 18);
    face.font = '22px monospace';
    face.fillStyle = '#52f4b6';
    face.fillText('IRFAN  /  0' + (3 - index), 0, 116);
    const map = new T.CanvasTexture(face.canvas);
    map.colorSpace = T.SRGBColorSpace;
    const label = new T.Mesh(new T.PlaneGeometry(2.86, 2.86), new T.MeshBasicMaterial({ map, transparent: true }));
    label.position.z = .119;
    layer.add(label);
    return layer;
  });

  const strip = artwork(4096, 160);
  strip.fillStyle = '#102d25';
  strip.font = 'bold 106px Arial';
  strip.textAlign = 'center';
  strip.fillText('REACT   /   FRAPPE   /   ERPNext   /   NEXT.JS   /   REACT NATIVE   /   ZERO NEXA   /', 2048, 118, 4050);
  const map = new T.CanvasTexture(strip.canvas);
  map.colorSpace = T.SRGBColorSpace;
  const ring = new T.Mesh(new T.CylinderGeometry(2.68, 2.68, .57, 112, 1, true),
    new T.MeshBasicMaterial({ map, transparent: true, side: T.FrontSide, depthWrite: false }));
  focus.add(ring);
  const shade = artwork(256, 256);
  const fade = shade.createRadialGradient(128, 128, 0, 128, 128, 128);
  fade.addColorStop(0, '#06161399');
  fade.addColorStop(1, '#06161300');
  shade.fillStyle = fade;
  shade.fillRect(0, 0, 256, 256);
  const shadow = new T.Mesh(new T.PlaneGeometry(4.8, 1.2), new T.MeshBasicMaterial({
    map: new T.CanvasTexture(shade.canvas), transparent: true, depthWrite: false,
  }));
  focus.add(shadow);
  const pointer = new T.Vector2(100, 100);
  let frame = 0, visible = false, width = 1, height = 1, travel = 1, scale = 1;
  let compact = false, progress = -1;
  function resize() {
    width = view.clientWidth;
    height = view.clientHeight || 1;
    compact = height > 520 && (width < 768 || width <= height);
    travel = Math.max(1, root.offsetHeight - height);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
    renderer.setSize(width, height, false);
    lastPaint = -1;
    scale = compact ? Math.min(width * .134, height * .063) : Math.min(width * .081, height * .114);
    scale = Math.max(1, scale);
    camera.right = width / scale / 2;
    camera.left = -camera.right;
    camera.top = height / scale / 2;
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
  }
  let previousTime = 0, lastPaint = -1;
  function draw(time: number) {
    const blend = 1 - Math.exp(-Math.max(1, time - previousTime) / 84);
    previousTime = time;
    const target = Math.min(end, Math.max(0, -root.getBoundingClientRect().top / travel * end));
    progress = progress < 0 || target === end || Math.abs(target - progress) < .001 ? target : progress + (target - progress) * blend;
    const p = progress, t = time / 1000;
    const night = ease((p - 1.94) / .84);
    const assemble = ease((p - .16) / .58);
    const spread = ease((p - 1.2) / .7) - ease((p - 2.07) / .8);
    const field = ease((p - 2.18) / .72) - ease((p - 3.08) / .81);
    const side = Math.cos(Math.PI * ease(p % 1)) * (Math.floor(p) % 2 ? -1 : 1);
    focus.position.set(compact ? 0 : width * .227 * side / scale, compact ? height * .15 / scale : -.12, 0);
    const align = ease((p - 5.24) / .64);
    const zoom = ease((p - 6.06) / .94);
    focus.position.x *= 1 - align;
    focus.position.y = T.MathUtils.lerp(focus.position.y, height * .04 * (1 - zoom) / scale, align);
    bar.parentElement!.parentElement!.style.opacity = String(1 - ease((p - 5.42) / .42));
    bar.parentElement!.parentElement!.inert = p > 5.75;
    view.style.backgroundColor = new T.Color(0xeef0e9).lerp(new T.Color(0x161b1e), night).getStyle();
    view.style.color = night > .8 ? '#effff7' : '#122420';
    bar.style.transform = 'scaleX(' + (.025 + p / end * .975) + ')';
    words.forEach((word, i) => {
      const alpha = 1 - ease((Math.abs(p - i) - .21) / .27);
      word.style.opacity = String(alpha);
      word.style.pointerEvents = alpha > .5 ? 'auto' : 'none';
      word.style.translate = '0 ' + (i - p) * 95 + 'px';
    });
    key.position.set(5 * Math.cos(p * 2), 4 * Math.sin(p * 2), 3);
    shadow.position.set(-.52 * Math.cos(p * 2), -2.03 - spread * .6, -4);
    shadow.material.opacity = assemble * (1 - night) * .62;
    const dock = ease((p - 4.07) / .51);

    focus.scale.setScalar(1 + (compact ? .22 : 0) * ease((p - 4.4) / .4) * (1 - align));
    laptop.draw(p, t, width, height, scale * focus.scale.x);
    chip.visible = assemble > 0 && dock < 1;
    chip.position.y = -.74 * dock;
    chip.scale.setScalar(assemble * (1 - dock) * (1 - spread * .16 - field * .35));
    chip.rotation.set(-.48 - .52 * spread + .07 * Math.sin(t), .38 * Math.cos(p * Math.PI) + tau * ease(p - 2), -.24 + .23 * Math.sin(p * 2));
    tiers.forEach((layer, i) => { layer.position.z = (i - 1) * (.29 + spread * 1.65); });
    ring.rotation.set(.34, t * .24 + p * 2, -.24);
    ring.material.opacity = ease((p - .65) / .27) - ease((p - 1.1) / .35);
    ring.visible = ring.material.opacity > 0;
    dust.material.opacity = 1 - ease((p - .42) / .36) + field;
    dust.visible = dust.material.opacity > 0;
    if (dust.visible) {
      const burst = ease(p / .54);
      dust.material.color.set(field ? 0x38ffaf : 0x074738);
      dust.material.size = Math.max(1.6, scale * .048) * renderer.getPixelRatio();
      for (let i = 0; i < starts.length / 2; i++) {
        const a = i * 2.4 + p * 4 + t * .22;
        const radius = 1.6 + 1.25 * Math.sin(i * 41 + t * .7) + .36 * Math.sin(a * 5 + t);
        let x = starts[i * 2] * (1 - burst) + burst * Math.cos(a) * radius;
        let y = starts[i * 2 + 1] * (1 - burst) + burst * Math.sin(a) * radius;
        const dx = x + focus.position.x - pointer.x, dy = y + focus.position.y - pointer.y;
        const push = .84 * Math.exp(-(dx * dx + dy * dy) * 2);
        x += dx * push;
        y += dy * push;
        attribute.setXYZ(i, x, y, burst * Math.sin(i + t) * 1.4);
      }
      attribute.needsUpdate = true;
    }
    // The HTML workspace needs no continuous GPU updates once the lid is aligned.
    if (p < 5.88 || p !== lastPaint) renderer.render(scene, camera);
    lastPaint = p;
    if (visible) frame = requestAnimationFrame(draw);
  }
  function move(event: PointerEvent) {
    pointer.set((event.clientX - width / 2) / scale, (height / 2 - event.clientY) / scale);
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    cancelAnimationFrame(frame);
    if (visible) frame = requestAnimationFrame(draw);
    else if (entry.boundingClientRect.bottom <= 0) draw(performance.now());
  });
  resize();
  observer.observe(root);
  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', move);
  canvas.addEventListener('webglcontextlost', fallback);
  return () => {
    visible = false;
    observer.disconnect();
    cancelAnimationFrame(frame);
    window.removeEventListener('resize', resize);
    window.removeEventListener('pointermove', move);
    canvas.removeEventListener('webglcontextlost', fallback);
    scene.traverse(object => {
      if (object instanceof T.Mesh || object instanceof T.Points) {
        if (object instanceof T.InstancedMesh) object.dispose();
        object.geometry.dispose();
        object.material.map?.dispose();
        object.material.dispose();
      }
    });
    laptop.dispose();
    renderer.dispose();
  };
}
