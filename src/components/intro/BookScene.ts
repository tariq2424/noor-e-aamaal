// Asli 3D kitaab (Three.js): peeche ka cover, pannon ke do dher, spine, aur aage ka cover jo spine ke
// chaaron taraf ghoom kar khulta hai, saath mein teen panne palatte hain. Koi images ki slideshow nahi.
// Har frame par sab kuch time `t` (second) se nikalta hai (timeline.ts), isliye hamesha ek jaisa chalta hai.

import * as THREE from "three";
import { drawContactShadow, drawCover, drawEdge, drawPage, drawSpark, drawSpine } from "./bookTextures";
import { T, clamp01, easeInOut, easeOut, lerp, lightEnv, seg } from "./timeline";

// Naap (units): cover ki chaudai W, lambai D, cover motai TC, pannon ke har dher ki motai H.
const W = 3;
const D = 4;
const TC = 0.07;
const H = 0.22;
const YH = TC + H; // hinge (spine) ki unchai
const LEAVES = 3;
const LEAF_W = W - 0.32;
const LEAF_D = D - 0.36;
const COLS = 20;
const SPARKS = 46;

export interface Layout {
  cx: number; // khuli kitaab ka beech (screen px)
  cy: number;
  spreadW: number; // khuli kitaab ki screen par chaudai
  bottomY: number; // kitaab ka neeche ka kinara (naam iske neeche aata hai)
}

export interface BookScene {
  resize(w: number, h: number): void;
  render(t: number): Layout;
  lowQuality(): void; // dheere phone par tasveer ki baarikee kam
  dispose(): void;
}

function tex(c: HTMLCanvasElement, renderer: THREE.WebGLRenderer, repeat?: [number, number]): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  return t;
}

export function createBookScene(host: HTMLElement, logo: HTMLImageElement | null): BookScene {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;";
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);

  // ---- roshni ----
  scene.add(new THREE.HemisphereLight(0xfff3d6, 0x0b3a28, 0.85));
  const sun = new THREE.DirectionalLight(0xfff0cc, 1.35);
  sun.position.set(-3, 8, 5);
  scene.add(sun);
  const glow = new THREE.PointLight(0xffd36a, 0, 9, 1.6);
  glow.position.set(0, 1.1, 0);
  scene.add(glow);

  // ---- textures aur materials ----
  const coverTex = tex(drawCover(logo), renderer);
  const pageR = tex(drawPage("right"), renderer);
  const pageL = tex(drawPage("left"), renderer);
  const edgeTexZ = tex(drawEdge(), renderer, [1, 1]);
  const spineTex = tex(drawSpine(), renderer);
  const shadowTex = tex(drawContactShadow(), renderer);
  const sparkTex = tex(drawSpark(), renderer);

  const leather = new THREE.MeshStandardMaterial({ color: 0x0a5a37, roughness: 0.62, metalness: 0.05 });
  const cover = new THREE.MeshStandardMaterial({ map: coverTex, roughness: 0.55, metalness: 0.08 });
  const pastedown = new THREE.MeshStandardMaterial({ color: 0xf0e2b8, roughness: 0.9 });
  const edge = new THREE.MeshStandardMaterial({ map: edgeTexZ, roughness: 0.35, metalness: 0.45 });
  const pageRMat = new THREE.MeshStandardMaterial({ map: pageR, roughness: 0.85 });
  const pageLMat = new THREE.MeshStandardMaterial({ map: pageL, roughness: 0.85 });
  const spineMat = new THREE.MeshStandardMaterial({ map: spineTex, roughness: 0.6 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x07281c, roughness: 1 });

  const disposables: Array<{ dispose(): void }> = [renderer, coverTex, pageR, pageL, edgeTexZ, spineTex, shadowTex, sparkTex, leather, cover, pastedown, edge, pageRMat, pageLMat, spineMat, dark];
  const keep = <T extends { dispose(): void }>(o: T): T => (disposables.push(o), o);

  // Box ke 6 muh: +x, -x, +y, -y, +z, -z
  const box = (w: number, h: number, d: number, mats: THREE.Material[], x: number, y: number, z = 0) => {
    const m = new THREE.Mesh(keep(new THREE.BoxGeometry(w, h, d)), mats);
    m.position.set(x, y, z);
    return m;
  };

  const yaw = new THREE.Group(); // kitaab ko apne beech par thoda ghumane ke liye
  const root = new THREE.Group(); // band hone par kitaab ka beech x = W/2 par hota hai, isliye khisakti hai
  yaw.add(root);
  scene.add(yaw);

  const PW = W - 0.3;
  const PD = D - 0.34;
  // peeche ka cover
  root.add(box(W, TC, D, [leather, leather, leather, leather, leather, leather], W / 2, TC / 2));
  // dayein pannon ka dher
  root.add(box(PW, H, PD, [edge, edge, pageRMat, edge, edge, edge], W / 2 + 0.0, TC + H / 2));
  // spine (khulne par neeche chali jaati hai)
  const spine = box(0.1, TC * 2 + H * 2, D, [leather, spineMat, leather, leather, leather, leather], -0.04, (TC * 2 + H * 2) / 2);
  root.add(spine);
  // gutter ka andhera
  root.add(box(0.06, 0.02, PD, [dark, dark, dark, dark, dark, dark], 0, TC + 0.005));

  // aage ka cover + uske neeche chipka baayein pannon ka dher: spine par ghoomta hai
  const hinge = new THREE.Group();
  hinge.position.set(0, YH, 0);
  root.add(hinge);
  hinge.add(box(W, TC, D, [leather, leather, cover, leather, leather, leather], W / 2, H + TC / 2));
  hinge.add(box(PW, H, PD, [edge, edge, leather, pageLMat, edge, edge], W / 2 + 0.0, H / 2));

  // ---- palatne wale panne (jhukte hue) ----
  const leafGeos: THREE.BufferGeometry[] = [];
  const leaves: THREE.Mesh[] = [];
  const leafMats = [pageRMat, pageLMat];
  for (let i = 0; i < LEAVES; i++) {
    const g = new THREE.BufferGeometry();
    const n = (COLS + 1) * 2;
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const uv = new Float32Array(n * 2);
    for (let k = 0; k <= COLS; k++) {
      uv.set([k / COLS, 0], (k * 2) * 2);
      uv.set([k / COLS, 1], (k * 2 + 1) * 2);
    }
    g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    const idx: number[] = [];
    for (let k = 0; k < COLS; k++) {
      const a = k * 2, b = k * 2 + 1, c = (k + 1) * 2, d = (k + 1) * 2 + 1;
      idx.push(a, c, b, b, c, d);
    }
    g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: i % 2 === 0 ? pageR : pageL, roughness: 0.85, side: THREE.DoubleSide }));
    m.frustumCulled = false;
    root.add(m);
    leaves.push(m);
    leafGeos.push(g);
    disposables.push(g, m.material as THREE.Material);
  }
  void leafMats;

  function updateLeaf(i: number, p: number) {
    const g = leafGeos[i];
    const pos = g.getAttribute("position") as THREE.BufferAttribute;
    const theta = p * Math.PI;
    const bend = -1.0 * Math.sin(p * Math.PI); // panne ka kinara peeche rehta hai
    const y0 = YH - 0.003 * (LEAVES - i);
    let x = 0, y = y0;
    const ds = LEAF_W / COLS;
    for (let k = 0; k <= COLS; k++) {
      if (k > 0) {
        const phi = theta + bend * (k / COLS) * 0.9;
        x += Math.cos(phi) * ds;
        y += Math.sin(phi) * ds;
      }
      pos.setXYZ(k * 2, x, y, -LEAF_D / 2);
      pos.setXYZ(k * 2 + 1, x, y, LEAF_D / 2);
    }
    pos.needsUpdate = true;
    g.computeVertexNormals();
  }

  // zameen par halki parchhai
  const shadow = new THREE.Mesh(
    keep(new THREE.PlaneGeometry(W * 2.5, D * 1.35)),
    keep(new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.8, depthWrite: false })),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -0.02;
  scene.add(shadow);

  // ---- sunehri chingariyan (sirf roshni ke waqt) ----
  const sg = keep(new THREE.BufferGeometry());
  const sp = new Float32Array(SPARKS * 3);
  const seeds = Array.from({ length: SPARKS }, (_, i) => ({ a: (i * 2.399) % (Math.PI * 2), r: 0.15 + ((i * 0.37) % 1) * 1.1, s: 0.5 + ((i * 0.61) % 1), o: ((i * 0.173) % 1) * 1.4 }));
  sg.setAttribute("position", new THREE.BufferAttribute(sp, 3));
  const sparkMat = keep(new THREE.PointsMaterial({ map: sparkTex, size: 0.34, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffe08a }));
  const sparks = new THREE.Points(sg, sparkMat);
  sparks.frustumCulled = false;
  scene.add(sparks);

  // ---- camera ----
  let vw = 1, vh = 1;
  const PITCH = (52 * Math.PI) / 180;
  const v = new THREE.Vector3();
  function fitDist(widthUnits: number) {
    const vf = (camera.fov * Math.PI) / 180;
    const hf = 2 * Math.atan(Math.tan(vf / 2) * camera.aspect);
    const dw = (widthUnits / 2 / Math.tan(hf / 2)) * 1.1;
    // neeche naam ki jagah chhodte hain (lete hue phone par kam height, isliye kitaab chhoti)
    const dv = ((D * 0.8 + 0.8) / 2 / Math.tan(vf / 2)) * 1.2 * (vh / Math.max(vh - 150, vh * 0.4));
    return Math.max(dw, dv);
  }
  function resize(w: number, h: number) {
    vw = Math.max(1, w);
    vh = Math.max(1, h);
    renderer.setSize(vw, vh, false);
    camera.aspect = vw / vh;
    // kitaab ko screen ke thoda upar rakhne ke liye (neeche naam ki jagah)
    camera.setViewOffset(vw, vh, 0, vh * 0.04, vw, vh);
    camera.updateProjectionMatrix();
  }

  function project(x: number, y: number, z: number): [number, number] {
    v.set(x, y, z);
    root.localToWorld(v);
    v.project(camera);
    return [((v.x + 1) / 2) * vw, ((1 - v.y) / 2) * vh];
  }

  function render(t: number): Layout {
    const appear = easeOut(t / T.appear);
    const open = easeInOut(seg(t, T.openStart, T.openEnd));
    const cam = easeInOut(seg(t, T.openStart - 0.2, T.openEnd));

    // camera: band kitaab ke paas, khulte waqt peeche hat-ta hai
    const dist = lerp(fitDist(W * 1.75), fitDist(W * 2 + 0.5), cam);
    camera.position.set(0, Math.sin(PITCH) * dist, Math.cos(PITCH) * dist);
    camera.lookAt(0, 0.1, 0);

    // kitaab: halki tirchhi hoti hui saamne aati hai, khulte waqt seedhi
    const closedHold = 1 - open;
    yaw.rotation.y = -0.34 * closedHold + Math.sin(t * 1.3) * 0.025 * closedHold;
    yaw.scale.setScalar(lerp(0.88, 1, appear));
    root.position.x = -(W / 2) * (1 - open);
    renderer.domElement.style.opacity = String(appear);

    hinge.rotation.z = easeInOut(seg(t, T.openStart, T.openEnd)) * Math.PI;
    spine.position.y = lerp((TC * 2 + H * 2) / 2, -0.4, easeInOut(seg(t, T.openStart, T.openStart + 0.7)));

    for (let i = 0; i < LEAVES; i++) {
      const p = easeInOut(seg(t, T.leafStart[i], T.leafStart[i] + T.leafLen));
      leaves[i].visible = p > 0 && p < 1;
      if (leaves[i].visible) updateLeaf(i, p);
    }
    // jo panna palat chuka, uski jagah dikhne ke liye chhota sa ghar: (baayein dher ke upar rakhna)
    // (neeche wale pannon ka dher hi dikhta hai, isliye alag mesh ki zarurat nahi)

    // roshni
    const env = lightEnv(t);
    glow.intensity = env * 14;
    sparkMat.opacity = env * 0.9;
    const arr = sg.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < SPARKS; i++) {
      const s = seeds[i];
      const life = ((t - T.lightIn) * 0.45 * s.s + s.o) % 1.6;
      const spread = Math.min(1, life * 1.2) * s.r;
      arr.setXYZ(i, Math.cos(s.a) * spread, YH + 0.1 + life * (0.9 + s.s), Math.sin(s.a) * spread * 0.7);
    }
    arr.needsUpdate = true;

    renderer.render(scene, camera);

    const [cx, cy] = project(0, YH, 0);
    const [lx] = project(-W, YH, 0);
    const [rx] = project(W, YH, 0);
    const [, by] = project(0, 0, D / 2 + 0.1);
    return { cx, cy, spreadW: Math.abs(rx - lx), bottomY: by };
  }

  // pehli baar ke liye saaf shuruaat
  resize(host.clientWidth || 360, host.clientHeight || 640);

  return {
    resize,
    render,
    lowQuality() {
      renderer.setPixelRatio(1);
      renderer.setSize(vw, vh, false);
    },
    dispose() {
      if (renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement);
      for (const d of disposables) {
        try {
          d.dispose();
        } catch {
          /* koi baat nahi */
        }
      }
      renderer.forceContextLoss();
    },
  };
}

void clamp01;
