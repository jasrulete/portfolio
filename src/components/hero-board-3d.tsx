import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import {
  CanvasTexture,
  DoubleSide,
  FrontSide,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  PlaneGeometry,
  ShaderMaterial,
  Vector2,
  Vector3,
  type BufferGeometry,
  type Group,
  type PerspectiveCamera,
} from "three";
import { FRAME_MS, WHEEL, flapFrames } from "./flap-frames";

// The WebGL hero board (docs/superpowers/specs, "3D"): the two big rows and
// the Cebu clock as real split flaps, drawn over the DOM strip in
// hero-board.tsx, which paints first and stays underneath as the fallback and
// the copy screen readers get. Each cell is three instanced quads: the top
// half, the bottom half and the leaf that falls between them. The cells sit
// exactly on the DOM cells (measured with offsetLeft/offsetTop, so CSS
// transforms never skew them), seen by a camera that maps one unit to one CSS
// pixel at the board's plane. Frames are drawn on demand: for a flip, the
// pointer or a scroll, and never while the board is off screen.

const FLIP_MS = 100;
const RIPPLE_RADIUS = 1.6; // in cell widths
const RIPPLE_WAVE_MS = 60;
const RIPPLE_COOLDOWN_MS = 700;
const MAX_TILT = 0.35; // radians (about 20°), once the hero has scrolled away
// The viewing distance, in CSS pixels: far enough that a falling leaf stays in
// its column (a fixed FOV over a canvas this short put the camera ~200 px
// away, and leaves drifted most of a cell sideways).
const CAMERA_Z = 1500;
const LIGHT_Z = 120;

// The glyph atlas: one tile per wheel glyph at the cell's 0.72 by 1.2 em, with
// a gutter so mipmaps never borrow a neighbour's ink.
const FONT_PX = 100;
const TILE = { w: 72, h: 120 };
const GUTTER = 4;
const STRIDE = { w: TILE.w + 2 * GUTTER, h: TILE.h + 2 * GUTTER };
const GLYPHS = Array.from(WHEEL);
const COLS = 9;
const ROWS = Math.ceil(GLYPHS.length / COLS);
const GLYPH_INDEX = new Map(GLYPHS.map((g, i) => [g, i]));
const glyphOf = (c: string | undefined) => GLYPH_INDEX.get((c ?? " ").toUpperCase()) ?? 0;

const VERT = /* glsl */ `
attribute float aGlyph;
#if PART == 2
attribute float aBack;
attribute float aAngle;
#endif
varying vec2 vLocal;
varying vec2 vSize;
varying float vGlyph;
varying float vBack;
varying vec3 vWorld;
varying vec3 vNormal;
void main() {
  vec3 p = position;
  vec3 n = vec3(0.0, 0.0, 1.0);
  vGlyph = aGlyph;
  vBack = aGlyph;
#if PART == 2
  // The leaf turns on its hinge (y = 0) toward the viewer and down.
  float s = sin(aAngle);
  float c = cos(aAngle);
  p = vec3(p.x, p.y * c, p.y * s);
  n = vec3(0.0, -s, c);
  vBack = aBack;
#endif
  vLocal = position.xy;
  vSize = vec2(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz));
  vec4 world = modelMatrix * instanceMatrix * vec4(p, 1.0);
  vWorld = world.xyz;
  vNormal = normalize(mat3(modelMatrix) * n);
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

const FRAG = /* glsl */ `
uniform sampler2D uAtlas;
uniform vec2 uAtlasSize;
uniform vec2 uStride;
uniform vec2 uTile;
uniform float uGutter;
uniform float uCols;
uniform vec3 uBoard;
uniform vec3 uInk;
uniform vec3 uLine;
uniform vec3 uLight;
varying vec2 vLocal;
varying vec2 vSize;
varying float vGlyph;
varying float vBack;
varying vec3 vWorld;
varying vec3 vNormal;
void main() {
  vec2 local = vLocal;
  float glyph = vGlyph;
  vec3 n = vNormal;
#if PART == 2
  // The leaf's back is the lower half of the glyph it lands on.
  if (!gl_FrontFacing) {
    local.y = -local.y;
    glyph = vBack;
    n = -n;
  }
#endif
  float col = mod(glyph, uCols);
  float row = floor(glyph / uCols);
  vec2 inTile = local + 0.5;
  vec2 px = vec2(
    col * uStride.x + uGutter + inTile.x * uTile.x,
    row * uStride.y + uGutter + (1.0 - inTile.y) * uTile.y
  );
  float ink = texture2D(uAtlas, vec2(px.x / uAtlasSize.x, 1.0 - px.y / uAtlasSize.y)).a;
  vec3 base = mix(uBoard, uInk, ink);
  // The cell's 1px border and the hairline across its middle, as in the DOM.
  vec2 edge = (0.5 - abs(vLocal)) * vSize;
  if (min(edge.x, edge.y) < 1.0 || abs(vLocal.y) * vSize.y < 0.5) base = uLine;
  // A point light that follows the pointer, so the flaps catch it.
  vec3 toLight = uLight - vWorld;
  float d = length(toLight);
  vec3 l = toLight / d;
  float att = 1.0 / (1.0 + d * d / 102400.0);
  float diffuse = max(dot(n, l), 0.0) * att;
  vec3 v = normalize(cameraPosition - vWorld);
  float spec = pow(max(dot(reflect(-l, n), v), 0.0), 48.0) * att;
  gl_FragColor = vec4(base * (0.9 + 0.3 * diffuse) + vec3(0.06 * spec), 1.0);
}
`;

type Cell = {
  row: number;
  at: number;
  /** Centre in strip pixels (y down), and size; w = 0 until measured. */
  cx: number;
  cy: number;
  w: number;
  h: number;
  from: number;
  to: number;
  /** When the current leaf started falling, or -1 at rest. */
  start: number;
  rippled: number;
};

type Play = { row: number; frames: string[]; t0: number };

function rgb(css: string, out: Vector3) {
  const [r, g, b] = css.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0];
  out.set(r / 255, g / 255, b / 255);
}

function createBoard(texts: readonly string[]) {
  const cells: Cell[] = [];
  texts.forEach((text, row) =>
    Array.from(text).forEach((c, at) => {
      if (c === " ") return;
      const g = glyphOf(c);
      cells.push({ row, at, cx: 0, cy: 0, w: 0, h: 0, from: g, to: g, start: -1, rippled: -Infinity });
    }),
  );
  const n = cells.length;
  let shown = [...texts];
  const plays: Play[] = [];
  let width = 0;
  let height = 0;

  const atlas = document.createElement("canvas");
  atlas.width = COLS * STRIDE.w;
  atlas.height = ROWS * STRIDE.h;
  const texture = new CanvasTexture(atlas);
  texture.anisotropy = 4;

  const uniforms = {
    uAtlas: { value: texture },
    uAtlasSize: { value: new Vector2(atlas.width, atlas.height) },
    uStride: { value: new Vector2(STRIDE.w, STRIDE.h) },
    uTile: { value: new Vector2(TILE.w, TILE.h) },
    uGutter: { value: GUTTER },
    uCols: { value: COLS },
    uBoard: { value: new Vector3(0.08, 0.08, 0.09) },
    uInk: { value: new Vector3(0.95, 0.94, 0.89) },
    uLine: { value: new Vector3(0.16, 0.17, 0.19) },
    uLight: { value: new Vector3(0, 0, 400) },
  };

  const half = (top: boolean) => new PlaneGeometry(1, 0.5).translate(0, top ? 0.25 : -0.25, 0);
  const attr = (geo: BufferGeometry, name: string) => {
    const a = new InstancedBufferAttribute(new Float32Array(n), 1);
    geo.setAttribute(name, a);
    return a;
  };
  const mesh = (geo: BufferGeometry, part: 0 | 1 | 2) => {
    const material = new ShaderMaterial({
      uniforms,
      vertexShader: VERT,
      fragmentShader: FRAG,
      defines: { PART: part },
      side: part === 2 ? DoubleSide : FrontSide,
    });
    const m = new InstancedMesh(geo, material, n);
    m.frustumCulled = false;
    return m;
  };

  const topGeo = half(true);
  const bottomGeo = half(false);
  const leafGeo = half(true);
  const topGlyph = attr(topGeo, "aGlyph");
  const bottomGlyph = attr(bottomGeo, "aGlyph");
  const leafFront = attr(leafGeo, "aGlyph");
  const leafBack = attr(leafGeo, "aBack");
  const leafAngle = attr(leafGeo, "aAngle");
  const top = mesh(topGeo, 0);
  const bottom = mesh(bottomGeo, 1);
  const leaf = mesh(leafGeo, 2);

  const place = () => {
    const m = new Matrix4();
    cells.forEach((c, j) => {
      // Pivot space: the board tilts on its bottom edge, at y = 0.
      const x = c.cx - width / 2;
      const y = height - c.cy;
      m.makeScale(c.w || 0.0001, c.h || 0.0001, c.h || 0.0001).setPosition(x, y, 0);
      top.setMatrixAt(j, m);
      bottom.setMatrixAt(j, m);
      m.setPosition(x, y, 0.5);
      leaf.setMatrixAt(j, m);
    });
    for (const im of [top, bottom, leaf]) im.instanceMatrix.needsUpdate = true;
  };

  return {
    meshes: [top, bottom, leaf] as const,
    atlasReady: false,

    get measured() {
      return width > 0 && cells.every((c) => c.w > 0);
    },

    drawAtlas() {
      const ctx = atlas.getContext("2d");
      if (!ctx) return;
      const family =
        getComputedStyle(document.documentElement).getPropertyValue("--font-display").trim() ||
        '"Barlow Condensed", "Arial Narrow", sans-serif';
      ctx.clearRect(0, 0, atlas.width, atlas.height);
      ctx.fillStyle = "#fff";
      ctx.font = `700 ${FONT_PX}px ${family}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      GLYPHS.forEach((g, i) => {
        if (g === " ") return;
        const m = ctx.measureText(g);
        const ascent = m.fontBoundingBoxAscent ?? FONT_PX * 0.8;
        const descent = m.fontBoundingBoxDescent ?? FONT_PX * 0.2;
        const cx = (i % COLS) * STRIDE.w + GUTTER + TILE.w / 2;
        const cy = Math.floor(i / COLS) * STRIDE.h + GUTTER + TILE.h / 2;
        // As in a CSS line box: the font's ascent and descent centred.
        ctx.fillText(g, cx, cy + (ascent - descent) / 2);
      });
      texture.needsUpdate = true;
      this.atlasReady = true;
    },

    /** Reads every cell's place and the board's colours from the DOM strip. */
    measure(strip: HTMLElement, w: number, h: number) {
      width = w;
      height = h;
      const rows = strip.querySelectorAll<HTMLElement>(".flap-row");
      let colours = false;
      for (const c of cells) {
        const el = rows[c.row]?.querySelector<HTMLElement>(`.flap-cell[data-i="${c.at}"]`);
        c.w = 0;
        if (!el) continue;
        let x = 0;
        let y = 0;
        for (let e: HTMLElement | null = el; e && e !== strip; e = e.offsetParent as HTMLElement | null) {
          x += e.offsetLeft;
          y += e.offsetTop;
        }
        c.w = el.offsetWidth;
        c.h = el.offsetHeight;
        c.cx = x + c.w / 2;
        c.cy = y + c.h / 2;
        if (!colours) {
          colours = true;
          const style = getComputedStyle(el);
          rgb(style.backgroundColor, uniforms.uBoard.value);
          rgb(style.color, uniforms.uInk.value);
          rgb(style.borderTopColor, uniforms.uLine.value);
        }
      }
      place();
    },

    setTexts(next: readonly string[], now: number) {
      next.forEach((text, row) => {
        if (text === shown[row]) return;
        plays.push({ row, frames: flapFrames(shown[row], text), t0: now });
      });
      shown = [...next];
    },

    /** Lights the board from the pointer, or from above left when it is away. */
    setLight(px: number | null, py: number) {
      const light = uniforms.uLight.value;
      const before = light.clone();
      if (px === null) light.set(-width * 0.3, height, 400);
      else light.set(px - width / 2, height / 2 - py, LIGHT_Z);
      return !light.equals(before);
    },

    /** Idle cells near the pointer flap once, nearest first. */
    ripple(px: number, py: number, now: number) {
      if (plays.length) return false;
      let any = false;
      for (const c of cells) {
        if (!c.w || c.start >= 0 || now - c.rippled < RIPPLE_COOLDOWN_MS) continue;
        const r = RIPPLE_RADIUS * c.w;
        const d = Math.hypot(px - c.cx, py - c.cy);
        if (d > r) continue;
        c.from = c.to;
        c.start = now + (d / r) * RIPPLE_WAVE_MS;
        c.rippled = now;
        any = true;
      }
      return any;
    },

    /** Advances every flip to `now`; true while anything is still moving. */
    tick(now: number) {
      let busy = false;
      for (let p = plays.length - 1; p >= 0; p--) {
        const play = plays[p];
        const last = play.frames.length - 1;
        const k = Math.min(Math.floor((now - play.t0) / FRAME_MS), last);
        for (const c of cells) {
          if (c.row !== play.row) continue;
          const g = glyphOf(play.frames[k][c.at]);
          if (g === c.to) continue;
          c.from = c.to;
          c.to = g;
          c.start = now;
        }
        if (k < last) busy = true;
        else plays.splice(p, 1);
      }
      cells.forEach((c, j) => {
        let angle = 0;
        let below = c.to;
        if (c.start >= 0) {
          const p = (now - c.start) / FLIP_MS;
          if (p >= 1) c.start = -1;
          else {
            busy = true;
            if (p > 0) {
              angle = p * p * Math.PI; // it falls, gathering speed
              below = c.from;
            }
          }
        }
        topGlyph.setX(j, c.to);
        bottomGlyph.setX(j, below);
        leafFront.setX(j, angle > 0 ? c.from : c.to);
        leafBack.setX(j, c.to);
        leafAngle.setX(j, angle);
      });
      for (const a of [topGlyph, bottomGlyph, leafFront, leafBack, leafAngle]) a.needsUpdate = true;
      return busy;
    },

    dispose() {
      texture.dispose();
      for (const m of [top, bottom, leaf]) {
        m.geometry.dispose();
        (m.material as ShaderMaterial).dispose();
        m.dispose();
      }
    },
  };
}

type Props = { lines: readonly [string, string]; clock: string; onReady: () => void };

function Board({ lines, clock, onReady }: Props) {
  const gl = useThree((s) => s.gl);
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const width = useThree((s) => s.size.width);
  const height = useThree((s) => s.size.height);
  const invalidate = useThree((s) => s.invalidate);
  const [board] = useState(() => createBoard([lines[0], lines[1], clock]));
  const pivot = useRef<Group>(null);
  const onScreen = useRef(true);
  const readySent = useRef(false);
  const onReadyRef = useRef(onReady);
  const sizeRef = useRef({ width, height });

  useEffect(() => {
    onReadyRef.current = onReady;
    sizeRef.current = { width, height };
  });

  useEffect(() => () => board.dispose(), [board]);

  // The atlas waits up to 3 s for Barlow Condensed, then draws in whatever
  // face the CSS stack falls back to.
  useEffect(() => {
    let alive = true;
    const timeout = new Promise((resolve) => setTimeout(resolve, 3000));
    Promise.race([document.fonts.load('700 96px "Barlow Condensed"'), timeout])
      .catch(() => undefined)
      .then(() => {
        if (!alive) return;
        board.drawAtlas();
        invalidate();
      });
    return () => {
      alive = false;
    };
  }, [board, invalidate]);

  // One CSS pixel per unit at the board's plane.
  useEffect(() => {
    if (!height) return;
    camera.fov = (2 * Math.atan(height / 2 / CAMERA_Z) * 180) / Math.PI;
    camera.position.set(0, 0, CAMERA_Z);
    camera.near = 10;
    camera.far = CAMERA_Z * 2;
    camera.updateProjectionMatrix();
    const strip = gl.domElement.closest<HTMLElement>("[data-board-strip]");
    if (strip) board.measure(strip, width, height);
    invalidate();
  }, [board, camera, gl, invalidate, width, height]);

  useEffect(() => {
    board.setTexts([lines[0], lines[1], clock], performance.now());
    if (onScreen.current) invalidate();
  }, [board, invalidate, lines, clock]);

  useEffect(() => {
    const canvas = gl.domElement;
    const strip = canvas.closest<HTMLElement>("[data-board-strip]");
    if (!strip) return;
    const hero = strip.closest<HTMLElement>("section") ?? strip;
    const kick = () => {
      if (onScreen.current) invalidate();
    };
    const measure = () => {
      const { width, height } = sizeRef.current;
      if (!height) return;
      board.measure(strip, width, height);
      kick();
    };
    const tilt = () => {
      const t = Math.min(1, Math.max(0, window.scrollY / Math.max(1, hero.offsetHeight)));
      if (pivot.current) pivot.current.rotation.x = -t * MAX_TILT;
      kick();
    };
    const onMove = (e: PointerEvent) => {
      if (!onScreen.current || e.pointerType === "touch") return;
      const r = canvas.getBoundingClientRect();
      const px = e.clientX - r.left;
      const py = e.clientY - r.top;
      const inside = px >= 0 && py >= 0 && px <= r.width && py <= r.height;
      const near = px > -120 && py > -120 && px < r.width + 120 && py < r.height + 120;
      const lit = board.setLight(near ? px : null, py);
      const rippled = inside && board.ripple(px, py, performance.now());
      if (lit || rippled) invalidate();
    };

    // Cells appear in the DOM strip as its intro lands; the strip resizes
    // with its type.
    const mutations = new MutationObserver(measure);
    mutations.observe(strip, { childList: true, subtree: true });
    const resizes = new ResizeObserver(measure);
    resizes.observe(strip);
    const visibility = new IntersectionObserver(([entry]) => {
      onScreen.current = entry.isIntersecting;
      kick();
    });
    visibility.observe(canvas);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", tilt, { passive: true });
    board.setLight(null, 0);
    tilt();
    return () => {
      mutations.disconnect();
      resizes.disconnect();
      visibility.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", tilt);
    };
  }, [board, gl, invalidate]);

  useFrame((state) => {
    if (board.tick(performance.now()) && onScreen.current) state.invalidate();
    if (!readySent.current && board.atlasReady && board.measured) {
      readySent.current = true;
      // The frame being drawn now is the first with the atlas on it.
      requestAnimationFrame(() => onReadyRef.current());
    }
  });

  return (
    <group ref={pivot} position-y={-height / 2}>
      {board.meshes.map((m) => (
        <primitive key={m.uuid} object={m} />
      ))}
    </group>
  );
}

/** The canvas, sized to its parent: the DOM strip's own box. */
export default function HeroBoard3D(props: Props) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 1.5]}
      flat
      linear
      gl={{ alpha: true, antialias: true }}
      camera={{ near: 10, far: CAMERA_Z * 2, position: [0, 0, CAMERA_Z] }}
      // Nothing here reads R3F's pointer events, so its size need not follow
      // scrolling (which would draw a frame per scroll, even off screen).
      resize={{ scroll: false }}
      aria-hidden
      style={{ pointerEvents: "none" }}
    >
      <Board {...props} />
    </Canvas>
  );
}
