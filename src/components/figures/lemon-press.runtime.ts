// Module script of app-leadslemonade/docs/figures/lemon-press/lemon-press.html,
// sha256 8892ede42145c4f4d52cfab266a8284872ec34e723fd1656cf64e32628190a9b.
// Edits: types added; `mount` exported; the two closing lines that mounted it on #fig dropped, and so were four
// constants the script never reads (CONE_Z0, RIM_Z, LEMON_TOP_Z, CONTACT_T), with one word of a comment to match;
// the line under the figure also says what a tap does and when it is paused, and every tap redraws to show it at once.
// Pure state model for the lemon press figure. A lemon is a lead; only a delivered good one costs a credit.
const START_CREDITS = 10;

const GOOD_PATH = ["loading", "testing", "verified", "pressing", "delivered"];
const BAD_PATH = ["loading", "testing", "unverified", "rejected"];

const initial = () => ({ lemon: 1, good: true, phase: "loading", credits: START_CREDITS });
type State = ReturnType<typeof initial>;

function next(state: State) {
  const path = state.good ? GOOD_PATH : BAD_PATH;
  const phase = path[path.indexOf(state.phase) + 1];
  if (phase) {
    const cost = phase === "delivered" ? 1 : 0;
    return { ...state, phase, credits: Math.max(0, state.credits - cost) };
  }
  const lemon = state.lemon + 1;
  const good = lemon % 2 === 1;
  if (good && state.credits === 0) return initial();
  return { ...state, lemon, good, phase: "loading" };
}

// The figure rests with a lemon in the "loading" phase, so that one reads as "ready".
const readout = ({ lemon, phase, credits }: State) =>
  `lemon ${lemon} · ${phase === "loading" ? "ready" : phase} · ${credits} credit${credits === 1 ? "" : "s"} left`;
// Press stroke as a slider-crank in build.mjs's x-z plane (z up). Model units; radians from +x toward +z.
// ponytail: copies, because build.mjs draws and writes files on import; re-copy if the drawing moves, or share a geometry module.
const RAM_X = 12; // AXIS[0]: ram axis
const PIVOT = { x: -22, z: 159 }; // PIVOT: fixed lever pivot
const CRANK_R = 34; // CRANK_R: pivot to the pin joining links and lever
const RAISED = (33 * Math.PI) / 180; // RAISED: lever angle as drawn
const LINK = 18; // LINK: lever pin to ram pin
// The lemon has no literal in build.mjs; measured from GOOD (placeLemon, lemonRadius).
const CONTACT_DROP = 12.65; // ram drop when the cone surface first meets the skin, 1.2 off the axis
const SQUASH = 3; // press past contact

const linkage = (angle: number) => {
  const crankPin = { x: PIVOT.x + CRANK_R * Math.cos(angle), z: PIVOT.z + CRANK_R * Math.sin(angle) };
  const ramPin = { x: RAM_X, z: crankPin.z - Math.sqrt(LINK ** 2 - (RAM_X - crankPin.x) ** 2) };
  return { crankPin, ramPin };
};

const REST_PIN_Z = linkage(RAISED).ramPin.z; // RAM_PIN

// Inverse: the lever angle that puts the ram pin `drop` below rest (law of cosines).
const angleAt = (drop: number) => {
  const [x, z] = [RAM_X - PIVOT.x, REST_PIN_Z - drop - PIVOT.z];
  const span = Math.hypot(x, z);
  return Math.atan2(z, x) + Math.acos((CRANK_R ** 2 + span ** 2 - LINK ** 2) / (2 * CRANK_R * span));
};

const STROKE = RAISED - angleAt(CONTACT_DROP + SQUASH); // full lever travel

// t: 0 as drawn, 1 fully pressed, linear in lever angle. NaN counts as 0.
function pose(t: number) {
  const lever = -STROKE * (t > 0 ? Math.min(t, 1) : 0);
  const { crankPin, ramPin } = linkage(RAISED + lever);
  const link = Math.atan2(ramPin.z - crankPin.z, ramPin.x - crankPin.x);
  return { lever, crankPin, ramPin, link, drop: REST_PIN_Z - ramPin.z };
}
// The press story on the drawn figure, driven by model.mjs. `stage` is a <button> around the SVG, so Enter and Space
// arrive as clicks. build.mjs inlines model.mjs, pose.mjs and this file into lemon-press.html: keep each import and
// export on its own line.

// Milliseconds per phase: about six seconds for a good lemon, five for a bad one.
const TIMES: Record<string, number> = { loading: 800, testing: 1200, verified: 600, pressing: 2000, delivered: 1400, unverified: 900, rejected: 2200 };
const BEAT = 500; // before the automatic run starts
const HOLD = 1600; // how long each still shows with reduced motion
const LIFT_OFF = 0.065; // share of the arc after which the bad lemon is clear of the near rim and goes on top

const clamp = (u: number) => Math.max(0, Math.min(1, u));
const ease = (u: number) => (1 - Math.cos(Math.PI * clamp(u))) / 2;

// The kit's camera, from svg[data-rig]: azimuth, elevation, px per unit, origin.
const cameraOf = ([azimuth, elevation, k, ox, oy]: number[]) => {
  const [a, e] = [azimuth * (Math.PI / 180), elevation * (Math.PI / 180)];
  return { sinA: Math.sin(a), cosA: Math.cos(a), sinE: Math.sin(e), cosE: Math.cos(e), k, ox, oy };
};
const tenth = (v: number) => Math.round(v * 10) / 10;
const path = (points: number[][], close?: boolean) => `M${points.map(([x, y]) => `${tenth(x)} ${tenth(y)}`).join("L")}${close ? "Z" : ""}`;

function hull(points: number[][]) {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = ([ox, oy]: number[], [ax, ay]: number[], [bx, by]: number[]) => (ax - ox) * (by - oy) - (ay - oy) * (bx - ox);
  return [sorted, [...sorted].reverse()].flatMap((run) => {
    const chain: number[][] = [];
    for (const point of run) {
      while (chain.length > 1 && cross(chain.at(-2)!, chain.at(-1)!, point) <= 1e-9) chain.pop();
      chain.push(point);
    }
    return chain.slice(0, -1);
  });
}

// A flat bar turning in the x-z plane shows its thickness differently in every pose, which no SVG transform can
// give, so it is drawn anew: the kit's prismOf for a stadium. build.mjs holds the two to each other.
function bar(rig: number[], angle: number, [x, z]: number[], [r0, r1, length, y, depth]: number[]) {
  const { sinA, cosA, sinE, cosE, k, ox, oy } = cameraOf(rig);
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const circle = (cx: number, r: number) => Array.from({ length: 32 }, (_, i) => [cx + r * Math.cos((i / 32) * Math.PI * 2), r * Math.sin((i / 32) * Math.PI * 2)]);
  const ring = hull([...circle(0, r0), ...circle(length, r1)]);
  const face = (s: number) =>
    ring.map(([u, v]) => {
      const [px, py, pz] = [x + cos * u - sin * v, y + s, z + sin * u + cos * v];
      return [ox + (px * sinA - py * cosA) * k, oy + ((px * cosA + py * sinA) * sinE - pz * cosE) * k];
    });
  const [back, front] = [face(0), face(depth)];
  const tone = (nx: number, ny: number, nz: number) => [0, 0.2, 0.42, 0.62].filter((band) => (ny * cosA - nx * sinA + nz * 1.2) / Math.hypot(sinA, cosA, 1.2) >= band).length;
  const shades = ["", "", "", "", ""];
  let crease = "";
  ring.forEach(([u, v], i) => {
    const j = (i + 1) % ring.length;
    const [du, dv] = [ring[j][0] - u, ring[j][1] - v];
    const size = Math.hypot(du, dv);
    const [nx, nz] = [(cos * dv + sin * du) / size, (sin * dv - cos * du) / size];
    if (nx * cosA * cosE + nz * sinE <= 1e-6) return;
    shades[tone(nx, 0, nz)] += path([back[i], back[j], front[j], front[i]], true);
    crease += path([front[i], front[j]]);
  });
  shades[tone(0, 1, 0)] += path(front, true);
  return { edge: path(hull([...back, ...front]), true), shades: shades.slice(0, 4), crease };
}

const solid = ({ edge, shades, crease }: ReturnType<typeof bar>) =>
  `<g class="iso-solid"><path class="iso-fill" d="${edge}"/>${shades.map((d, i) => (d ? `<path class="iso-shade" data-shade="${i}" d="${d}"/>` : "")).join("")}<path class="iso-line iso-crease" data-tone="faint" d="${crease}"/><path class="iso-line iso-edge" data-tone="hi" d="${edge}"/></g>`;

// SVG matrices at stroke position t for what only has to move, one per data-move kind.
// ponytail: the round parts of the lever follow their axis by one affine map, so they end up under 3 px off a true
// redraw at full stroke and their shade bands stay as drawn. If the stroke grows, draw them here as bar() does.
function matrices(t: number, rig: number[]) {
  const { sinA, cosA, sinE, cosE, k } = cameraOf(rig);
  const [a, b, c] = [sinA * k, cosA * sinE * k, -cosE * k]; // a model point (x, z) lands at (a·x, b·x + c·z)
  const rest = pose(0);
  const now = pose(t);
  const [dx, dz] = [now.crankPin.x - rest.crankPin.x, now.crankPin.z - rest.crankPin.z];
  const axis = (angle: number) => {
    const [x, y] = [a * Math.cos(angle), b * Math.cos(angle) + c * Math.sin(angle)];
    const length = Math.hypot(x, y);
    return [x / length, y / length, length];
  };

  return {
    slide: () => [1, 0, 0, 1, 0, -c * now.drop],
    crank: () => [1, 0, 0, 1, a * dx, b * dx + c * dz],
    // Widths stay as drawn: only the axis swings and foreshortens, about the pivot at (x, y).
    shaft: ([x, y]: number[]) => {
      const [p, q, before] = axis(RAISED);
      const [r, s, after] = axis(RAISED + now.lever);
      const g = after / before;
      const [m0, m1, m2, m3] = [g * r * p + s * q, g * s * p - r * q, g * r * q - s * p, g * s * q + r * p];
      return [m0, m1, m2, m3, x - m0 * x - m2 * y, y - m1 * x - m3 * y];
    },
    // Squash about the seat on the rim, so the skin under the cone travels down with it.
    // ponytail: a vertical screen scale with no sideways bulge; redraw the lemon if the squash ever grows.
    lemon: ([seat, top]: number[]) => {
      const f = 1 + (c * Math.max(0, now.drop - CONTACT_DROP)) / (seat - top);
      return [1, 0, 0, f, 0, seat * (1 - f)];
    },
  };
}

// Sets or (with null) removes an attribute, touching the DOM only when something changes.
const set = (node: Element, name: string, value: string | number | null) => {
  if (value === null) node.removeAttribute(name);
  else if (node.getAttribute(name) !== String(value)) node.setAttribute(name, value as string);
};
const place = (node: Element, opacity: number, transform: string | null = null) => {
  set(node, "display", opacity > 0 ? null : "none");
  set(node, "opacity", opacity > 0 && opacity < 1 ? opacity.toFixed(3) : null);
  set(node, "transform", transform);
};

// Returns the cleanup function; cleanup.seek(lemon, phase, u) holds any moment of the story, for captures and checks.
export function mount(stage: HTMLElement) {
  const svg = stage.querySelector("svg")!;
  const [line, live] = ["[data-readout]", "[data-live]"].map((selector) => stage.parentNode!.querySelector(selector)!);
  const rig = svg.dataset.rig!.split(" ").map(Number);
  const story = JSON.parse(svg.dataset.story!);
  const [lemon, probe, needle, envelope, shadow, tray, under, dud, fly, ghost] = ["part=lemon", "part=probe", "part=needle", "part=envelope", "shadow", "part=reject-lemon", "under", "dud", "fly", "ghost"].map((name) => svg.querySelector(`[data-${name}]`)!);
  const moving = [...svg.querySelectorAll<SVGElement>("[data-move]")].map((node) => ({ node, kind: node.dataset.move!, at: (node.dataset.at ?? "").split(" ").map(Number), drawn: node.innerHTML }));
  const [rod, ...ball] = probe.children;
  const coins = [...svg.querySelectorAll("[data-part^=coin-]:not([data-part=coin-holder])")];
  // Copies, not <use>: the kit's descendant selectors (non-scaling strokes) do not reach into a <use> tree.
  for (const holder of [dud, fly]) holder.replaceChildren(...[...tray.children].map((child) => child.cloneNode(true)));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let state = initial();
  let share = 1; // of the current phase gone by
  let mode = "rest"; // rest, play or pause
  let own = false; // the reader started this run, so its results are announced
  let said: string[] = []; // one line for each lemon finished in this run
  let toured = false;
  let onScreen = false;
  let frame = 0;
  let last: number | null = null;
  let pressed = 0;

  // Moves the press to stroke position t.
  const stroke = (t: number) => {
    if (t === pressed) return;
    pressed = t;
    const now = pose(t);
    const by = matrices(t, rig);
    for (const { node, kind, at, drawn } of moving) {
      if (kind === "plate") node.innerHTML = t > 0 ? solid(bar(rig, RAISED + now.lever, [PIVOT.x, PIVOT.z], at)) : drawn;
      else if (kind === "link") node.innerHTML = t > 0 ? solid(bar(rig, now.link, [now.crankPin.x, now.crankPin.z], at)) : drawn;
      else set(node, "transform", t > 0 ? `matrix(${by[kind as keyof typeof by](at).join(" ")})` : null);
    }
  };

  // Everything on screen follows from the model's state and u.
  const draw = () => {
    const { good, phase, credits } = state;
    const u = reduced.matches ? +good : share; // stills: a good phase at its end, the bad verdict at its start
    const span = (from: number, to: number) => ease((u - from) / (to - from));
    const retract = phase === "verified" || phase === "unverified" ? 1 - span(0.4, 1) : 0;
    const reach = phase === "testing" ? span(0, 0.65) : retract;
    const swing = phase === "testing" ? span(0.55, 1) : retract;

    stroke(phase === "pressing" ? Math.min(ease(u / 0.425), ease((1 - u) / 0.425)) : 0);
    // The rod stretches out of its barrel along its own axis, keeping its width, and the ball rides on its end.
    const [dx, dy] = story.touch[good ? 0 : 1].map((v: number) => v * reach);
    const [ax, ay, vx, vy] = story.rod;
    const [by, from] = [(dx * vx + dy * vy) / (vx * vx + vy * vy) ** 2, ax * vx + ay * vy];
    set(rod, "transform", reach ? `matrix(${[1 + by * vx * vx, by * vx * vy, by * vx * vy, 1 + by * vy * vy, -by * from * vx, -by * from * vy]})` : null);
    for (const dot of ball) set(dot, "transform", reach ? `translate(${dx} ${dy})` : null);
    set(needle, "transform", `rotate(${tenth(135 + 270 * (good ? 0.8 : 0.12) * swing)})`);

    // A new lemon settles from just above; a used good one fades where it is.
    const height = phase === "loading" ? 10 * (1 - ease(u)) : 0;
    const arrived = phase === "loading" ? span(0, 0.5) : 1;
    place(lemon, good ? arrived * (phase === "delivered" ? 1 - span(0.65, 1) : 1) : 0, height ? `translate(0 ${-height})` : null);

    // A bad one leaves for the tray once the older one has faded.
    const flight = phase === "rejected" ? span(0.25, 1) : 0;
    const flying = !good && flight >= LIFT_OFF && u < 1;
    const [c0, c1, c2, c3] = story.arc;
    const along = () => {
      const w = flight;
      const [x, y] = [0, 1].map((i) => (1 - w) ** 3 * c0[i] + 3 * w * (1 - w) ** 2 * c1[i] + 3 * w * w * (1 - w) * c2[i] + w ** 3 * c3[i]);
      return `translate(${x} ${y - height}) scale(${story.grow + (1 - story.grow) * w}) translate(${-c3[0]} ${-c3[1]})`;
    };
    const cupped = !good && flight < LIFT_OFF;
    place(dud, cupped ? arrived : 0, cupped ? along() : null);
    place(fly, flying ? 1 : 0, flying ? along() : null);
    const swapping = !good && phase === "rejected" && u < 1;
    place(tray, swapping ? 1 - span(0, 0.25) : 1);
    place(under, swapping ? (u < 0.25 ? 1 - span(0, 0.25) : span(0.85, 1)) : 1);

    // The last envelope is taken before the press comes down; the next slides out of the slot after it.
    const inside = good && phase === "delivered" ? story.inside * (1 - span(0, 0.75)) : 0;
    const paper = !good ? 1 : phase === "verified" ? 1 - span(0, 0.6) : phase === "pressing" ? 0 : phase === "delivered" ? span(0, 0.12) : 1;
    const [gx, gy, rx, ry, rc] = story.ground;
    const s = clamp(1 - inside / story.clear) - 1; // scales the shadow back to the sill
    place(envelope, paper, inside ? `translate(${story.slot.map((v: number) => v * inside)})` : null);
    place(shadow, paper * (1 + s), s ? `matrix(${[1 + s * gx * rx, s * gy * rx, s * gx * ry, 1 + s * gy * ry, -s * gx * rc, -s * gy * rc].join(" ")})` : null);

    // The stack always holds `credits` coins; the one just spent is a separate coin lifting off it.
    // After the reset the refilled stack fades in from the bottom up.
    const refill = phase === "loading" && state.lemon === 1 && u < 1;
    coins.forEach((coin, i) => {
      set(coin, "display", i < credits ? null : "none");
      set(coin, "opacity", refill ? span(i * 0.05, i * 0.05 + 0.4).toFixed(3) : null);
    });
    const spending = good && phase === "delivered" && u < 1;
    if (spending) set(ghost, "y", +coins[credits].firstElementChild!.getAttribute("y")! - 26 * ease(u / 0.7));
    place(ghost, spending ? 1 - span(0.35, 0.75) : 0);

    const text = readout(state) + ({ rest: " · tap to play", play: " · tap to pause", pause: " · paused, tap to play" } as Record<string, string>)[mode];
    if (line.textContent !== text) line.textContent = text;
  };

  // A run is one good lemon and one bad one; it ends with the next good lemon settled in the cup.
  const resting = () => state.good && state.phase === "loading";
  // With reduced motion a run jumps between two stills on the way: the good lemon's result and the bad one's verdict.
  const step = () => {
    do {
      if (state.phase === "delivered" || state.phase === "rejected") said.push(readout(state));
      state = next(state);
    } while (reduced.matches && !resting() && state.phase !== (state.good ? "delivered" : "unverified"));
    share = reduced.matches && resting() ? 1 : 0;
  };
  const end = () => {
    mode = "rest";
    if (own) live.textContent = said.join(". ");
  };

  const tick = (time: number) => {
    const dt = last === null ? 0 : Math.min(100, time - last);
    last = time;
    share = Math.min(1, share + dt / (reduced.matches ? HOLD : TIMES[state.phase]));
    if (share >= 1 && !resting()) step();
    if (share >= 1 && resting()) end();
    if (share >= 0) draw(); // below zero is the beat before the automatic run: the resting picture stays
    frame = mode === "play" ? requestAnimationFrame(tick) : 0;
  };
  const halt = () => {
    cancelAnimationFrame(frame);
    frame = 0;
  };
  const run = () => {
    if (mode !== "play" || frame || !onScreen || document.hidden) return;
    last = null;
    frame = requestAnimationFrame(tick);
  };

  const press = () => {
    toured = true; // the reader has taken over
    if (mode === "play") {
      mode = "pause";
      draw();
      halt();
      return;
    }
    if (mode === "rest") {
      [own, said] = [true, []];
      step();
    }
    mode = "play";
    draw(); // not left to the next frame: none draws during the opening beat
    run();
  };
  const wake = () => (document.hidden ? halt() : run());
  const calm = () => {
    if (!reduced.matches || mode === "rest") return;
    halt();
    while (!resting()) step();
    share = 1;
    end();
    draw();
  };
  // Once at least half visible, one run plays by itself; offscreen, everything waits.
  const watcher = new IntersectionObserver(
    (entries) => {
      const { isIntersecting, intersectionRatio } = entries.at(-1)!;
      onScreen = isIntersecting;
      if (intersectionRatio >= 0.49 && !toured && !reduced.matches) {
        [toured, mode] = [true, "play"];
        step();
        share = -BEAT / TIMES.testing;
      }
      if (onScreen) run();
      else halt();
    },
    { threshold: [0, 0.5] },
  );

  stage.addEventListener("click", press);
  document.addEventListener("visibilitychange", wake);
  reduced.addEventListener("change", calm);
  watcher.observe(stage);

  const cleanup = () => {
    stage.removeEventListener("click", press);
    document.removeEventListener("visibilitychange", wake);
    reduced.removeEventListener("change", calm);
    watcher.disconnect();
    halt();
    // toured and onScreen: an observer entry already queued must not start anything.
    [state, share, mode, said, toured, onScreen] = [initial(), 1, "rest", [], true, false];
    live.textContent = "";
    draw();
  };
  cleanup.seek = (number: number, phase: string, progress = 1) => {
    halt();
    [toured, mode] = [true, "rest"];
    state = initial();
    for (let i = 0; state.lemon !== number || state.phase !== phase; i++) {
      if (i > 200) throw new Error(`no ${phase} in lemon ${number}`);
      state = next(state);
    }
    share = progress;
    draw();
  };
  return cleanup;
}
