/* @ds-bundle: {"format":4,"namespace":"SpriteKit","components":[{"name":"Character"},{"name":"Pose"},{"name":"Walker"},{"name":"Filler"},{"name":"Bot"},{"name":"Laurel"},{"name":"Button"},{"name":"QuestionBox"}]} */
/*
 * The sprite kit: every character of rishitsrinivas.com, and the functions that draw new ones.
 * One plain script with no dependencies. It makes HTML strings and sets window.SpriteKit.
 * Load art-style.css beside it for the motion. The rules are in README.md.
 *
 *   document.body.innerHTML = SpriteKit.character("pear");
 *   SpriteKit.follow(); // eyes turn toward the mouse
 */
(function (root) {
  "use strict";

  const INK = "#1d1c1f";
  const round = (value) => Math.round(value * 10) / 10;
  const mid = ([ax, ay], [bx, by]) => [(ax + bx) / 2, (ay + by) / 2];
  const all = (parts, draw) =>
    [parts ?? []]
      .flat()
      .map((part) => (typeof part === "string" ? part : draw(part)))
      .join("");
  let clips = 0;

  /** Something that swings `by` degrees to each side of the point `at`. `phase` is 0 to 1. */
  function swing({ at: [x, y], by = 8, phase = 0, end = false }, inside) {
    const kind = end ? "limb-end" : "limb";
    return `<g transform="translate(${x} ${y})"><g class="${kind}" style="--swing:${by}deg;--phase:${phase}"><g transform="translate(${-x} ${-y})">${inside}</g></g></g>`;
  }

  /**
   * An arm, or with `boot` a leg: one curve from shoulder to hand, bent at `bend`. `toe` is the
   * side the toe points to, 1 or -1. `held` is drawn in front of the arm, `behind` behind it.
   */
  function limb({
    from,
    bend,
    to,
    by = 8,
    phase = 0,
    color = "var(--limb)",
    boot,
    toe = 1,
    held = "",
    behind = "",
  }) {
    const upper = mid(from, bend);
    const lower = mid(bend, to);
    const joint = mid(upper, lower).map(round);
    const reach = Math.hypot(to[0] - bend[0], to[1] - bend[1]);
    const [ux, uy] = [(to[0] - bend[0]) / reach, (to[1] - bend[1]) / reach];
    const heel = [round(to[0] + ux * 17), round(to[1] + uy * 17)];
    const tip = [
      round(heel[0] + (uy * toe * 0.97 - ux * 0.24) * 22),
      round(heel[1] + (-ux * toe * 0.97 - uy * 0.24) * 22),
    ];
    const shoe = boot
      ? `<g fill="none" stroke="${boot}" stroke-width="22"><path d="M${to}L${heel}"/><path d="M${heel}L${tip}" stroke-linecap="round"/></g>`
      : "";
    const half = (d, cap) =>
      `<path d="${d}" fill="none" stroke="${color}" stroke-width="20" stroke-linecap="${cap}"/>`;
    const shin = half(`M${joint}Q${lower} ${to}`, boot ? "butt" : "round");
    const forearm = swing({ at: joint, by: by * 0.6, phase, end: true }, behind + shoe + shin + held);
    return swing({ at: from, by, phase }, forearm + half(`M${from}Q${upper} ${joint}`, "round"));
  }

  /** One flat body with a darker edge along its lower right. `inside` is cut to its outline. */
  function body({ d, fill, shade, inside = "" }) {
    const clip = `sprite-clip-${++clips}`;
    return `<clipPath id="${clip}"><path d="${d}"/></clipPath><g clip-path="url(#${clip})"><path d="${d}" fill="${shade}"/><path d="${d}" fill="${fill}" transform="translate(-13 -11)"/>${inside}</g>`;
  }

  /**
   * Two eyes, pink cheeks and a mouth, each placed at [x, y]. `mood` is "worried" or "tired";
   * `smile` closes the eyes into happy arcs; `open` is a singing mouth; `plain` has no cheeks.
   */
  function face({
    left,
    right,
    mouth,
    open,
    smile,
    mood,
    plain,
    scale = 1,
    mouthScale = 1,
    tilt = 0,
  }) {
    const line = (d, width, more = "") =>
      `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${width}" stroke-linecap="round"${more}/>`;
    const eye = ([x, y], side) => {
      const cheek = `<ellipse cx="${side ? 17 : -17}" cy="21" rx="13" ry="8" fill="#ff3f62" opacity="0.3"/>`;
      const brow = line(
        mood === "worried" ? "M-11-23L9-31" : "M-11-24L10-21",
        6.5,
        side ? ' transform="scale(-1 1)"' : "",
      );
      const look =
        smile && !mood
          ? line("M-13 4Q0-14 13 4", 8)
          : `<g class="character-eye"><ellipse rx="10.5" ry="14" fill="${INK}"/><circle cx="3.5" cy="-5.5" r="3.8" fill="#fff"/></g>`;
      return `<g transform="translate(${x} ${y}) rotate(${tilt}) scale(${scale})">${plain ? "" : cheek}${mood ? brow : ""}${look}</g>`;
    };
    const lips = mood
      ? line(
          mood === "worried" ? "M-13 6Q-7-3 0 4T13 3" : "M-11 5Q0-3 11 5",
          7,
          ' stroke-linejoin="round"',
        )
      : open
        ? `<path d="M-16-2Q0 4 16-2C17 16 9 24 0 24C-9 24-17 16-16-2Z" fill="${INK}"/><path d="M-9 17Q0 9 9 17Q5 24 0 24Q-5 24-9 17Z" fill="#ff6f7d"/>`
        : line("M-13-2Q0 13 13-2", 7.5);
    const said = mouth
      ? `<g transform="translate(${mouth}) rotate(${tilt}) scale(${mouthScale})">${lips}</g>`
      : "";
    return `<g data-eyes="true">${eye(left, 0)}${eye(right, 1)}${said}</g>`;
  }

  /**
   * A character of your own. `limbs` and `bodies` are lists of limb() and body() options, or of
   * SVG strings, drawn in order. `lean` is in degrees, `pace` is the seconds of half a swing.
   */
  function sprite({ limbs, bodies, face: look, lean = 0, pace = 4, className = "" }) {
    const box = 'viewBox="0 0 400 400"';
    return `<span class="character ${className}" style="--lean:${lean}deg;--pace:${pace}s" aria-hidden="true"><svg ${box}>${all(limbs, limb)}${all(bodies, body)}</svg><svg ${box} class="character-face">${face(look)}</svg></span>`;
  }

  /**
   * One of the cast. `posed` is its big leap from the project stage. `limbs` replaces its arms
   * and legs. The rest goes to face() and sprite(): mood, smile, lean, pace, className.
   */
  function character(name, { posed, limbs, lean, pace, className = "", ...look } = {}) {
    const { limbs: calm, bodies, face: usual } = library.cast[name];
    const pose = posed ? library.poses[name] : undefined;
    return sprite({
      limbs: limbs ?? pose?.limbs ?? calm,
      bodies,
      face: { ...usual, ...look },
      lean: lean ?? pose?.lean ?? 0,
      pace: pace ?? (pose ? 2.6 : 4),
      className: `is-${name} ${className}`,
    });
  }

  /** A leg for walking to the right, hanging from the hip `at`. art-style.css moves it. */
  const leg = ([x, y], boot, far) =>
    `<g transform="translate(${x} ${y})"><g class="thigh${far ? " is-far" : ""}" fill="none" stroke-width="20"><g transform="translate(0 32)"><g class="shin"><path d="M0 22V40" stroke="${boot}" stroke-width="22"/><path d="M0 40L20 36" stroke="${boot}" stroke-width="22" stroke-linecap="round"/><path d="M0 0V24" stroke="var(--limb)" stroke-linecap="round"/></g></g><path d="M0 0V32" stroke="var(--limb)" stroke-linecap="round"/></g></g>`;

  /** One of the cast on foot, facing right. `arms` are limb() options or SVG strings. */
  function walker(name, { arms, hips, boot, className = "", ...look } = {}) {
    const usual = library.walks[name] ?? { hips: [[176, 300], [224, 300]], boot: "#ff5a45" };
    const [far, near] = hips ?? usual.hips;
    const shoe = boot ?? usual.boot;
    const swinging = library.cast[name].limbs.filter((part) => typeof part === "string" || !part.boot);
    const limbs = [leg(far, shoe, true) + leg(near, shoe), ...[arms ?? swinging].flat()];
    return `<span class="walker ${className}">${character(name, { limbs, ...look })}</span>`;
  }

  /** One of the small floating pieces, in a 100 x 100 box. Loose bits take a `color`. */
  function filler(name, { color, motion = "bob", index = 0, size = 12, className = "" } = {}) {
    const time = (3.4 + ((index * 7) % 11) * 0.1).toFixed(1);
    const start = -((index * 37) % 50) / 5;
    const style = `--time:${time}s;--start:${start}s;--drift:${(60 / size).toFixed(1)}%${color ? `;color:${color}` : ""}`;
    return `<span class="filler-piece is-${motion} ${className}" style="${style}" aria-hidden="true"><svg viewBox="0 0 100 100">${library.filler[name]}</svg></span>`;
  }

  /** A bot from Clique's story: dot, duet, muse or grok, about 100 tall around 0, 0. */
  const bot = (name, { asleep = false } = {}) => {
    const { fit, art, awake, resting } = library.bots[name];
    return `<svg viewBox="-60 -60 120 120" aria-hidden="true"><g transform="${fit}">${art}${asleep ? resting : awake}</g></svg>`;
  };

  /** Two facts in one white laurel: [{ big, small }, { big, small }]. For colored grounds. */
  function laurel(facts) {
    const branch = library.laurel;
    const items = facts.map(({ big, small }) => {
      const lines = big.length > 9 ? big.split(" ") : [big];
      const letters = Math.max(...lines.map((line) => line.length));
      return `<li><strong data-lines="${lines.length}" style="--letters:${letters}">${big}</strong> <span>${small}</span></li>`;
    });
    return `<div class="laurel">${branch}<ul>${items.join("")}</ul>${branch}</div>`;
  }

  /** Turns every pair of eyes toward the mouse, 13 of its 400 units at most. */
  function follow() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    addEventListener("pointermove", ({ pointerType, clientX, clientY }) => {
      if (pointerType !== "mouse") return;
      for (const eyes of document.querySelectorAll("[data-eyes]")) {
        const box = eyes.ownerSVGElement.getBoundingClientRect();
        const dx = clientX - (box.left + box.width / 2);
        const dy = clientY - (box.top + box.height / 2);
        const distance = Math.hypot(dx, dy) || 1;
        const pull = (Math.min(1, distance / 220) * 13) / distance;
        eyes.style.transform = `translate(${dx * pull}px, ${dy * pull}px)`;
      }
    });
  }

  /* Copied from the site by scripts/build-art-kit.mjs. Change the site and run it again. */
  // prettier-ignore
  const library = {
    "paint": {
      "pear": ["#cdbcff","#1c0d3d"],
      "glasses": ["#ffd35c","#231800"],
      "drop": ["#a6e6cd","#06281e"],
      "puzzle": ["#ffb3c9","#3a0a1c"],
      "pill": ["#92cbff","#06243d"],
      "mic": ["#bdea94","#16280a"],
      "paw": ["#9fdcf0","#04262f"],
      "crocus": ["#ffc38a","#2b1200"],
      "planet": ["#f3c4fb","#320a3b"],
      "palette": ["#b9dfb0","#0f260c"],
      "candy": ["#a9c6ff","#0a1c42"],
      "initial": ["#d3edc6","#12260f"],
    },
    "cast": {
      "puzzle": {
        "face": {"left":[200,192],"right":[256,192],"mouth":[228,218]},
        "limbs": [
          {"from":[270,254],"bend":[320,272],"to":[336,318],"phase":0.6,"by":7},
          {"from":[124,172],"bend":[76,152],"to":[62,96],"phase":0.1,"by":7},
          {"from":[172,280],"bend":[168,324],"to":[130,336],"phase":0,"by":9,"boot":"#ffbd2e"},
          {"from":[232,280],"bend":[248,318],"to":[232,350],"phase":0.42,"by":8,"boot":"#ffbd2e"},
        ],
        "bodies": [
          {"fill":"#3d78ff","shade":"#2459dc","d":"M132 122H172C180 122 182 114 178 107C166 84 180 60 200 60C220 60 234 84 222 107C218 114 220 122 228 122H268C281 122 290 131 290 144V178C290 186 298 188 305 184C328 172 352 186 352 206C352 226 328 240 305 228C298 224 290 226 290 234V268C290 281 281 290 268 290H132C119 290 110 281 110 268V234C110 226 118 224 125 228C146 238 158 224 158 206C158 188 146 174 125 184C118 188 110 186 110 178V144C110 131 119 122 132 122Z"},
        ],
      },
      "glasses": {
        "face": {"left":[118,200],"right":[282,200],"scale":1.5},
        "limbs": [
          {"from":[350,188],"bend":[390,170],"to":[382,104],"phase":0.2,"by":6},
          {"from":[52,200],"bend":[14,212],"to":[10,258],"phase":0.6},
          {"from":[118,262],"bend":[116,310],"to":[82,330],"phase":0.1,"by":10,"boot":"#ff5a45"},
          {"from":[282,262],"bend":[302,302],"to":[284,342],"phase":0.55,"by":8,"boot":"#ff5a45"},
        ],
        "bodies": [
          "<path d=\"M181.2 170.6C192.1 161.8 207.9 161.8 218.8 170.6\" fill=\"none\" stroke=\"#0a7a72\" stroke-width=\"20\"></path>",
          {"fill":"#16a99b","shade":"#0c857a","d":"M74 126H160C180 126 192 138 192 158V206C192 246 166 270 118 270C70 270 42 246 42 206V158C42 138 54 126 74 126ZM240 126H326C346 126 358 138 358 158V206C358 246 330 270 282 270C234 270 208 246 208 206V158C208 138 220 126 240 126Z"},
          "<path d=\"M82 148H152C164 148 170 154 170 166V204C170 232 152 248 118 248C84 248 64 232 64 204V166C64 154 70 148 82 148ZM248 148H318C330 148 336 154 336 166V204C336 232 316 248 282 248C248 248 230 232 230 204V166C230 154 236 148 248 148Z\" fill=\"#d9f6ef\"></path>",
        ],
      },
      "drop": {
        "face": {"left":[166,218],"right":[234,218],"mouth":[200,240],"smile":true},
        "limbs": [
          {"from":[292,230],"bend":[336,226],"to":[350,268],"phase":0.7,"by":5,"held":"<g transform=\"translate(352 266) rotate(8) scale(0.86)\"><path d=\"M0-44V-66\" stroke=\"#d95a2b\" stroke-width=\"10\"></path><path d=\"M-10-68H14Q27-68 28-56\" fill=\"none\" stroke=\"#ff7a45\" stroke-width=\"13\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><rect x=\"-17.5\" y=\"-52.5\" width=\"35\" height=\"24\" rx=\"2.5\" fill=\"#ff7a45\"></rect><rect x=\"-32\" y=\"-34\" width=\"64\" height=\"86\" rx=\"17\" fill=\"#f0a92b\"></rect><path d=\"M-15-34H8Q20-34 20-20V22Q20 41 2 41H-32V-17Q-32-34-15-34Z\" fill=\"#ffce3d\"></path><path d=\"M-6-17C-2-7 9 0 9 12A15 15 0 0 1-21 12C-21 0-10-7-6-17Z\" fill=\"#fff\"></path></g>"},
          {"from":[108,232],"bend":[64,228],"to":[50,176],"phase":0.3,"by":7},
          {"from":[172,308],"bend":[150,344],"to":[114,334],"phase":0.5,"by":9,"boot":"#3f9dff"},
          {"from":[228,308],"bend":[238,344],"to":[206,360],"phase":0.1,"by":9,"boot":"#3f9dff"},
        ],
        "bodies": [
          {"fill":"#ff6f9f","shade":"#e54c80","d":"M200 40C212 40 219 52 225 64C252 116 304 162 304 222C304 280 258 318 200 318C142 318 96 280 96 222C96 162 148 116 175 64C181 52 188 40 200 40Z","inside":"<path d=\"M126 214C128 184 142 164 156 146\" fill=\"none\" stroke=\"#ffb3cc\" stroke-width=\"13\" stroke-linecap=\"round\"></path>"},
        ],
      },
      "pear": {
        "face": {"left":[170,236],"right":[230,236],"mouth":[200,262]},
        "limbs": [
          {"from":[108,238],"bend":[64,234],"to":[46,280],"phase":0.2},
          {"from":[172,312],"bend":[168,350],"to":[134,356],"phase":0,"by":9,"boot":"#ff5a45"},
          {"from":[230,312],"bend":[250,340],"to":[238,366],"phase":0.45,"by":7,"boot":"#ff5a45"},
          "<g transform=\"translate(262 262)\"><g class=\"limb\" style=\"--swing:4deg;--phase:0.6\"><g transform=\"translate(-262 -262)\"><path d=\"M262 262Q330 304 394 256\" fill=\"none\" stroke=\"var(--limb)\" stroke-width=\"20\" stroke-linecap=\"round\"></path><g transform=\"translate(313 306) scale(0.9) translate(-298 -306)\"><path d=\"M352 226L378 148Q390 134 400 144Q404 152 398 164L372 236Z\" fill=\"#e8a14a\"></path><path d=\"M310 226C300 196 310 178 324 176C344 178 352 200 346 226Z\" fill=\"#7ccf5d\"></path><path d=\"M298 218L312 208L326 218L340 208L354 218L368 208L382 218L374 306H306Z\" fill=\"#f4cf94\"></path><path d=\"M298 218L306 306H324L318 214L312 208Z\" fill=\"#e2b36d\"></path></g></g></g></g>",
        ],
        "bodies": [
          "<path d=\"M200 86C199 68 204 56 212 46\" fill=\"none\" stroke=\"#7a4a2b\" stroke-width=\"12\" stroke-linecap=\"round\"></path>",
          "<path d=\"M210 66C222 32 262 26 282 36C276 68 242 84 210 66Z\" fill=\"#a5de6b\"></path>",
          {"fill":"#4cc27a","shade":"#2f9d5c","d":"M200 78C232 78 248 104 252 136C257 174 304 196 304 250C304 302 258 326 200 326C142 326 96 302 96 250C96 196 143 174 148 136C152 104 168 78 200 78Z"},
        ],
      },
      "pill": {
        "face": {"left":[172,126],"right":[228,126],"mouth":[200,148],"open":true},
        "limbs": [
          {"from":[140,178],"bend":[92,164],"to":[84,100],"phase":0.1,"by":7},
          {"from":[260,178],"bend":[308,164],"to":[318,102],"phase":0.45,"by":7},
          {"from":[176,288],"bend":[176,334],"to":[138,342],"phase":0.2,"by":8,"boot":"#8b63f6"},
          {"from":[224,288],"bend":[262,304],"to":[262,344],"phase":0.65,"by":7,"boot":"#8b63f6"},
        ],
        "bodies": [
          {"fill":"#ff5a45","shade":"#de3d2b","d":"M200 56C242 56 272 88 272 130V230C272 272 242 302 200 302C158 302 128 272 128 230V130C128 88 158 56 200 56Z","inside":"<path d=\"M100 40H300V184H100Z\" fill=\"#e8a010\"></path><path d=\"M187 45C229 45 259 77 259 119V184H115V119C115 77 145 45 187 45Z\" fill=\"#ffbd2e\"></path>"},
        ],
      },
      "mic": {
        "face": {"left":[168,134],"right":[232,134],"mouth":[200,158],"open":true},
        "limbs": [
          {"from":[230,250],"bend":[296,270],"to":[322,208],"phase":0.75,"by":3,"behind":"<path d=\"M328 172V100L372 88V156\" fill=\"none\" stroke=\"#ff5a45\" stroke-width=\"11\" stroke-linejoin=\"round\"></path><ellipse cx=\"317\" cy=\"174\" rx=\"17\" ry=\"13\" fill=\"#ff5a45\"></ellipse><ellipse cx=\"361\" cy=\"160\" rx=\"17\" ry=\"13\" fill=\"#ff5a45\"></ellipse>"},
          {"from":[160,250],"bend":[110,248],"to":[90,296],"phase":0.3},
          {"from":[182,306],"bend":[178,346],"to":[142,354],"phase":0.1,"by":9,"boot":"#36b36a"},
          {"from":[220,306],"bend":[230,342],"to":[200,362],"phase":0.5,"by":9,"boot":"#36b36a"},
        ],
        "bodies": [
          {"fill":"#5b3bd0","shade":"#4629ad","d":"M146 196H256L240 304Q238 318 224 318H178Q164 318 162 304Z"},
          {"fill":"#9c78ff","shade":"#7a52ee","d":"M200 40C252 40 290 78 290 128C290 178 252 214 200 214C148 214 110 178 110 128C110 78 148 40 200 40Z","inside":"<path d=\"M150 34L120 92M182 34L146 92M214 34L186 92M246 34L226 92M278 46L262 92M100 66H300M100 92H300\" stroke=\"#c4adff\" stroke-width=\"6\"></path>"},
          "<path d=\"M140 200H262\" stroke=\"#ffbd2e\" stroke-width=\"18\" stroke-linecap=\"round\"></path>",
        ],
      },
      "paw": {
        "face": {"left":[170,230],"right":[230,230],"mouth":[200,256]},
        "limbs": [
          {"from":[270,262],"bend":[332,264],"to":[366,226],"phase":0.6,"by":7},
          {"from":[118,262],"bend":[80,250],"to":[48,278],"phase":0.15},
          {"from":[162,292],"bend":[142,336],"to":[102,330],"phase":0.1,"by":10,"boot":"#3f9dff"},
          {"from":[238,292],"bend":[278,310],"to":[282,348],"phase":0.55,"by":9,"boot":"#3f9dff"},
        ],
        "bodies": [
          {"fill":"#ffab5e","shade":"#f08a35","d":"M82 132C100 122 124 144 130 172C136 200 124 214 108 212C88 210 72 190 70 168C69 150 72 138 82 132Z"},
          {"fill":"#ffab5e","shade":"#f08a35","d":"M160 66C182 62 198 86 198 114C198 142 184 156 168 154C148 152 134 132 134 106C134 84 144 68 160 66Z"},
          {"fill":"#ffab5e","shade":"#f08a35","d":"M240 66C218 62 202 86 202 114C202 142 216 156 232 154C252 152 266 132 266 106C266 84 256 68 240 66Z"},
          {"fill":"#ffab5e","shade":"#f08a35","d":"M318 132C300 122 276 144 270 172C264 200 276 214 292 212C312 210 328 190 330 168C331 150 328 138 318 132Z"},
          {"fill":"#ff8f3c","shade":"#e57020","d":"M200 166C246 166 294 214 298 260C300 296 270 314 240 307C222 303 212 301 200 301C188 301 178 303 160 307C130 314 100 296 102 260C106 214 154 166 200 166Z"},
        ],
      },
      "crocus": {
        "face": {"left":[172,204],"right":[228,204],"mouth":[200,230]},
        "limbs": [
          {"from":[268,248],"bend":[336,246],"to":[354,194],"phase":0.65,"by":7},
          {"from":[104,226],"bend":[58,232],"to":[42,180],"phase":0.2,"by":7},
          {"from":[172,296],"bend":[170,340],"to":[134,348],"phase":0.05,"by":8,"boot":"#ffbd2e"},
          {"from":[230,296],"bend":[266,314],"to":[264,354],"phase":0.5,"by":7,"boot":"#ffbd2e"},
        ],
        "bodies": [
          "<path d=\"M148 66C178 84 200 118 200 160C200 118 222 84 252 66C274 98 278 150 262 200H138C122 150 126 98 148 66Z\" fill=\"#6a3fd4\"></path>",
          "<g transform=\"translate(190 130)\"><g class=\"limb\" style=\"--swing:5deg;--phase:0.1\"><g transform=\"translate(-190 -130)\"><path d=\"M190 130C188 92 178 66 160 48\" fill=\"none\" stroke=\"#f0402c\" stroke-width=\"15\" stroke-linecap=\"round\"></path></g></g></g>",
          "<g transform=\"translate(210 130)\"><g class=\"limb\" style=\"--swing:5deg;--phase:0.6\"><g transform=\"translate(-210 -130)\"><path d=\"M210 130C212 92 222 66 240 48\" fill=\"none\" stroke=\"#f0402c\" stroke-width=\"15\" stroke-linecap=\"round\"></path></g></g></g>",
          "<g transform=\"translate(200 130)\"><g class=\"limb\" style=\"--swing:4deg;--phase:0.35\"><g transform=\"translate(-200 -130)\"><path d=\"M200 130V34\" fill=\"none\" stroke=\"#f0402c\" stroke-width=\"15\" stroke-linecap=\"round\"></path></g></g></g>",
          {"fill":"#bfa2ff","shade":"#a585f5","d":"M96 92C146 108 186 158 196 222L190 300C130 294 86 246 80 184C78 148 84 116 96 92Z"},
          {"fill":"#bfa2ff","shade":"#a585f5","d":"M304 92C254 108 214 158 204 222L210 300C270 294 314 246 320 184C322 148 316 116 304 92Z"},
          {"fill":"#9068f5","shade":"#7448dd","d":"M200 98C236 122 276 164 276 222C276 276 242 308 200 308C158 308 124 276 124 222C124 164 164 122 200 98Z"},
        ],
      },
      "planet": {
        "face": {"left":[172,166],"right":[228,154],"mouth":[204,186],"tilt":-12},
        "limbs": [
          {"from":[114,158],"bend":[70,140],"to":[44,98],"phase":0.2,"by":7},
          {"from":[286,150],"bend":[330,150],"to":[348,108],"phase":0.7,"by":7},
          {"from":[172,286],"bend":[184,332],"to":[224,336],"phase":0,"by":8,"boot":"#ff5a45","toe":-1},
          {"from":[236,284],"bend":[266,316],"to":[306,306],"phase":0.4,"by":9,"boot":"#ff5a45","toe":-1},
        ],
        "bodies": [
          "<g transform=\"rotate(-14 200 196)\"><ellipse cx=\"200\" cy=\"200\" rx=\"166\" ry=\"42\" fill=\"none\" stroke=\"#e8a010\" stroke-width=\"20\"></ellipse></g>",
          {"fill":"#45a6ff","shade":"#2583e0","d":"M200 92C258 92 304 138 304 196C304 254 258 300 200 300C142 300 96 254 96 196C96 138 142 92 200 92Z","inside":"<path d=\"M80 142Q190 128 250 90M130 306Q240 292 320 226\" fill=\"none\" stroke=\"#7cc3ff\" stroke-width=\"20\"></path>"},
          "<path transform=\"rotate(-14 200 196)\" d=\"M34 200A166 42 0 0 0 366 200\" fill=\"none\" stroke=\"#ffbd2e\" stroke-width=\"20\"></path>",
        ],
      },
      "palette": {
        "face": {"left":[130,188],"right":[194,188],"mouth":[162,214]},
        "limbs": [
          {"from":[234,282],"bend":[300,308],"to":[354,268],"phase":0.7,"by":3,"behind":"<g transform=\"translate(346 272) rotate(20)\"><path d=\"M-8-58H8L5 60Q0 72-5 60Z\" fill=\"#c98b4d\"></path><path d=\"M-11-86C-17-108-12-124 3-146C13-126 18-108 11-86Z\" fill=\"#ffe9c4\"></path><path d=\"M-14-104Q-6-96 1-103T14-104C14-118 9-133 3-146C-9-128-15-116-14-104Z\" fill=\"#3f9dff\"></path><rect x=\"-11\" y=\"-88\" width=\"22\" height=\"32\" rx=\"4\" fill=\"#b9c0d6\"></rect><path d=\"M-11-72H11\" stroke=\"#8f98b3\" stroke-width=\"5\"></path></g>"},
          {"from":[88,226],"bend":[46,236],"to":[36,284],"phase":0.3},
          {"from":[140,290],"bend":[132,332],"to":[92,338],"phase":0.1,"by":7,"boot":"#8b63f6"},
          {"from":[206,300],"bend":[206,346],"to":[170,362],"phase":0.55,"by":8,"boot":"#8b63f6"},
        ],
        "bodies": [
          {"fill":"#ff8347","shade":"#e6622a","d":"M196 70C278 70 336 122 336 186C336 226 304 238 276 234C248 231 236 250 247 270C259 292 240 310 206 310C126 310 66 260 66 190C66 120 118 70 196 70Z","inside":"<circle cx=\"132\" cy=\"122\" r=\"21\" fill=\"#3f9dff\"></circle><circle cx=\"194\" cy=\"102\" r=\"21\" fill=\"#ffd66b\"></circle><circle cx=\"256\" cy=\"120\" r=\"21\" fill=\"#5fd49a\"></circle><circle cx=\"296\" cy=\"168\" r=\"19\" fill=\"#ff9dbd\"></circle>"},
        ],
      },
      "candy": {
        "face": {"left":[170,182],"right":[230,182],"mouth":[200,206],"smile":true},
        "limbs": [
          {"from":[174,268],"bend":[172,318],"to":[134,328],"phase":0.1,"by":10,"boot":"#8b63f6"},
          {"from":[228,268],"bend":[264,298],"to":[264,342],"phase":0.55,"by":9,"boot":"#8b63f6"},
          "<g transform=\"translate(130 190)\"><g class=\"limb\" style=\"--swing:8deg;--phase:0.1\"><g transform=\"translate(-130 -190)\"><path d=\"M124 186L42 128Q32 122 32 134L44 164L22 184Q16 190 24 196L46 214L36 244Q34 256 46 250L124 200Z\" fill=\"#ffb3cc\"></path></g></g></g><g transform=\"translate(270 190)\"><g class=\"limb\" style=\"--swing:8deg;--phase:0.45\"><g transform=\"translate(-270 -190)\"><path d=\"M276 186L358 128Q368 122 368 134L356 164L378 184Q384 190 376 196L354 214L364 244Q366 256 354 250L276 200Z\" fill=\"#ffb3cc\"></path></g></g></g>",
        ],
        "bodies": [
          {"fill":"#ff78a6","shade":"#e8518a","d":"M200 98C252 98 292 140 292 190C292 242 252 284 200 284C148 284 108 242 108 190C108 140 148 98 200 98Z","inside":"<path d=\"M126 168C132 146 146 130 164 122\" fill=\"none\" stroke=\"#ffc2d6\" stroke-width=\"13\" stroke-linecap=\"round\"></path>"},
        ],
      },
      "initial": {
        "face": {"left":[155,144],"right":[236,144],"mouth":[195,193],"scale":1.8,"mouthScale":1.95,"plain":true},
        "limbs": [
          {"from":[95,189],"bend":[23,194],"to":[13,112],"phase":0.2,"by":7},
          {"from":[287,175],"bend":[359,189],"to":[366,258],"phase":0.6,"by":7},
        ],
        "bodies": [
          {"fill":"#ff7fa8","shade":"#e8517f","d":"M92.2 57H207.4C265 57 305.8 96.8 305.8 151.6C305.8 190.9 284.7 220.7 253 235.1L293.3 304.2H214.6L181 249.5H168.5V304.2H73V76.2C73 64.2 80.2 57 92.2 57Z"},
          {"fill":"#3f7bff","shade":"#2a5fdc","d":"M73 289.8H168.5V302.3C180 305.2 187.7 313.3 187.7 325.3C187.7 335.9 181 341.6 170.4 341.6H92.2C80.2 341.6 73 334.9 73 323.4Z"},
          {"fill":"#3f7bff","shade":"#2a5fdc","d":"M206 289.8H284.7L291.4 301.3C313.5 302.3 327.9 310.9 327.9 326.3C327.9 336.4 321.2 341.6 310.6 341.6H238.6C227.1 341.6 221.3 337.3 217.5 329.2Z"},
          "<path d=\"M101.3 128.5V107.4Q101.3 85.3 123.4 85.3\" fill=\"none\" stroke=\"#fff\" stroke-width=\"15\" stroke-linecap=\"round\"></path>",
        ],
      },
      "book": {
        "face": {"left":[142,178],"right":[258,178],"mouth":[200,206]},
        "limbs": [
          {"from":[310,226],"bend":[362,226],"to":[378,176],"phase":0.6,"by":7},
          {"from":[78,214],"bend":[36,214],"to":[26,264],"phase":0.2},
          {"from":[154,268],"bend":[146,314],"to":[108,322],"phase":0,"by":9,"boot":"#3f9dff"},
          {"from":[246,268],"bend":[268,308],"to":[254,346],"phase":0.5,"by":8,"boot":"#3f9dff"},
        ],
        "bodies": ["<path d=\"M200 132C168 104 116 98 70 110V270C116 260 168 264 200 290C232 264 284 260 330 270V110C284 98 232 104 200 132Z\" fill=\"#c23a2a\"></path>","<path d=\"M200 124C170 96 126 88 84 98V252C126 244 170 250 200 274C230 250 274 244 316 252V98C274 88 230 96 200 124Z\" fill=\"#fff3dc\"></path>","<path d=\"M200 124V274\" stroke=\"#ecd5a8\" stroke-width=\"8\"></path>","<path d=\"M262 92V146L276 134L290 146V92Z\" fill=\"#ff5a45\"></path>"],
      },
      "kettlebell": {
        "face": {"left":[166,212],"right":[234,212],"mouth":[200,240]},
        "limbs": [
          {"from":[108,228],"bend":[56,222],"to":[66,162],"phase":0.1,"by":7},
          {"from":[292,228],"bend":[344,222],"to":[334,162],"phase":0.5,"by":7},
          {"from":[176,300],"bend":[176,346],"to":[138,354],"phase":0.2,"by":8,"boot":"#ffbd2e"},
          {"from":[224,300],"bend":[262,316],"to":[262,356],"phase":0.65,"by":7,"boot":"#ffbd2e"},
        ],
        "bodies": [
          "<path d=\"M150 160C126 104 150 62 200 62C250 62 274 104 250 160\" fill=\"none\" stroke=\"#3b4256\" stroke-width=\"30\" stroke-linecap=\"round\"></path>",
          {"fill":"#5b6480","shade":"#434a63","d":"M200 136C260 136 302 174 302 228C302 286 260 316 200 316C140 316 98 286 98 228C98 174 140 136 200 136Z"},
        ],
      },
      "mountain": {
        "face": {"left":[152,220],"right":[214,220],"mouth":[183,246]},
        "limbs": [
          {"from":[314,262],"bend":[366,276],"to":[372,220],"phase":0.6,"by":3,"behind":"<path d=\"M362 128V356\" stroke=\"#c98b4d\" stroke-width=\"12\" stroke-linecap=\"round\"></path>"},
          {"from":[94,238],"bend":[52,226],"to":[50,172],"phase":0.2,"by":7},
          {"from":[160,292],"bend":[152,334],"to":[114,342],"phase":0,"by":9,"boot":"#ff5a45"},
          {"from":[242,292],"bend":[268,322],"to":[258,360],"phase":0.5,"by":8,"boot":"#ff5a45"},
        ],
        "bodies": [
          {"fill":"#2fae9f","shade":"#198a7d","d":"M160 74C174 52 196 52 210 74L252 146C262 130 280 130 290 146L346 258C358 284 344 304 316 304H84C56 304 42 284 54 258Z","inside":"<path d=\"M100 176L186 20L270 176L236 150L212 176L186 148L160 176L134 150Z\" fill=\"#dff5f0\"></path>"},
        ],
      },
    },
    "poses": {
      "puzzle": {
        "lean": 9,
        "limbs": [
          {"from":[270,256],"bend":[342,292],"to":[366,236],"phase":0.6,"by":7},
          {"from":[124,164],"bend":[60,150],"to":[56,62],"phase":0.1,"by":9},
          {"from":[164,278],"bend":[132,338],"to":[62,326],"phase":0,"by":7,"boot":"#ff5a45"},
          {"from":[238,278],"bend":[318,290],"to":[314,348],"phase":0.42,"by":7,"boot":"#ff5a45"},
        ],
      },
      "glasses": {
        "lean": -9,
        "limbs": [
          {"from":[346,186],"bend":[398,172],"to":[390,92],"phase":0.2,"by":5},
          {"from":[56,218],"bend":[6,262],"to":[8,188],"phase":0.6,"by":7},
          {"from":[124,260],"bend":[108,326],"to":[46,342],"phase":0.1,"by":7,"boot":"#ff5a45"},
          {"from":[276,260],"bend":[346,288],"to":[334,356],"phase":0.55,"by":7,"boot":"#ff5a45"},
        ],
      },
      "drop": {
        "lean": -11,
        "limbs": [
          {"from":[290,226],"bend":[346,214],"to":[362,160],"phase":0.7,"by":7,"held":"<g transform=\"translate(368 142) rotate(16) scale(0.92)\"><path d=\"M0-44V-66\" stroke=\"#d95a2b\" stroke-width=\"10\"></path><path d=\"M-10-68H14Q27-68 28-56\" fill=\"none\" stroke=\"#ff7a45\" stroke-width=\"13\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><rect x=\"-17.5\" y=\"-52.5\" width=\"35\" height=\"24\" rx=\"2.5\" fill=\"#ff7a45\"></rect><rect x=\"-32\" y=\"-34\" width=\"64\" height=\"86\" rx=\"17\" fill=\"#f0a92b\"></rect><path d=\"M-15-34H8Q20-34 20-20V22Q20 41 2 41H-32V-17Q-32-34-15-34Z\" fill=\"#ffce3d\"></path><path d=\"M-6-17C-2-7 9 0 9 12A15 15 0 0 1-21 12C-21 0-10-7-6-17Z\" fill=\"#fff\"></path></g>"},
          {"from":[108,236],"bend":[48,252],"to":[26,184],"phase":0.3,"by":7},
          {"from":[184,306],"bend":[164,344],"to":[176,366],"phase":0.5,"by":3,"boot":"#3f9dff","toe":-1},
          {"from":[230,302],"bend":[296,306],"to":[338,334],"phase":0.1,"by":5,"boot":"#3f9dff"},
        ],
      },
      "pear": {
        "lean": 8,
        "limbs": [
          {"from":[110,236],"bend":[44,238],"to":[32,160],"phase":0.2,"by":8},
          {"from":[166,308],"bend":[134,364],"to":[64,346],"phase":0,"by":7,"boot":"#ff5a45"},
          {"from":[236,308],"bend":[312,312],"to":[304,358],"phase":0.5,"by":7,"boot":"#ff5a45"},
          "<g transform=\"translate(262 262)\"><g class=\"limb\" style=\"--swing:6deg;--phase:0.6\"><g transform=\"translate(-262 -262)\"><path d=\"M262 262Q330 304 394 256\" fill=\"none\" stroke=\"var(--limb)\" stroke-width=\"20\" stroke-linecap=\"round\"></path><g transform=\"translate(313 306) scale(0.9) translate(-298 -306)\"><path d=\"M352 226L378 148Q390 134 400 144Q404 152 398 164L372 236Z\" fill=\"#e8a14a\"></path><path d=\"M310 226C300 196 310 178 324 176C344 178 352 200 346 226Z\" fill=\"#7ccf5d\"></path><path d=\"M298 218L312 208L326 218L340 208L354 218L368 208L382 218L374 306H306Z\" fill=\"#f4cf94\"></path><path d=\"M298 218L306 306H324L318 214L312 208Z\" fill=\"#e2b36d\"></path></g></g></g></g>",
        ],
      },
      "pill": {
        "lean": 7,
        "limbs": [
          {"from":[140,178],"bend":[78,158],"to":[52,78],"phase":0.1,"by":7},
          {"from":[260,178],"bend":[322,158],"to":[348,78],"phase":0.1,"by":-7},
          {"from":[170,284],"bend":[118,312],"to":[82,358],"phase":0.6,"by":-7,"boot":"#8b63f6","toe":-1},
          {"from":[230,284],"bend":[282,312],"to":[318,358],"phase":0.6,"by":7,"boot":"#8b63f6"},
        ],
      },
      "mic": {
        "lean": -13,
        "limbs": [
          {"from":[232,246],"bend":[318,262],"to":[344,176],"phase":0.75,"by":5,"behind":"<g transform=\"translate(22 -32)\"><path d=\"M328 172V100L372 88V156\" fill=\"none\" stroke=\"#ff5a45\" stroke-width=\"11\" stroke-linejoin=\"round\"></path><ellipse cx=\"317\" cy=\"174\" rx=\"17\" ry=\"13\" fill=\"#ff5a45\"></ellipse><ellipse cx=\"361\" cy=\"160\" rx=\"17\" ry=\"13\" fill=\"#ff5a45\"></ellipse></g>"},
          {"from":[166,248],"bend":[84,270],"to":[62,196],"phase":0.3,"by":8},
          {"from":[182,304],"bend":[130,316],"to":[108,354],"phase":0.1,"by":6,"boot":"#36b36a","toe":-1},
          {"from":[222,304],"bend":[292,312],"to":[300,366],"phase":0.5,"by":7,"boot":"#36b36a"},
        ],
      },
      "paw": {
        "lean": -22,
        "limbs": [
          {"from":[282,244],"bend":[346,226],"to":[384,164],"phase":0.6,"by":7},
          {"from":[116,254],"bend":[56,246],"to":[14,286],"phase":0.15,"by":7},
          {"from":[164,292],"bend":[106,304],"to":[84,342],"phase":0.1,"by":5,"boot":"#3f9dff","toe":-1},
          {"from":[238,292],"bend":[296,304],"to":[318,342],"phase":0.55,"by":5,"boot":"#3f9dff"},
        ],
      },
      "crocus": {
        "lean": -6,
        "limbs": [
          {"from":[104,222],"bend":[34,204],"to":[34,112],"phase":0.2,"by":7},
          {"from":[296,222],"bend":[366,204],"to":[366,112],"phase":0.2,"by":-7},
          {"from":[170,290],"bend":[98,304],"to":[104,352],"phase":0.55,"by":-5,"boot":"#36b36a","toe":-1},
          {"from":[230,290],"bend":[302,304],"to":[296,352],"phase":0.55,"by":5,"boot":"#36b36a"},
        ],
      },
      "planet": {
        "lean": -10,
        "limbs": [
          {"from":[286,158],"bend":[342,148],"to":[376,100],"phase":0.7,"by":5},
          {"from":[110,226],"bend":[58,262],"to":[18,240],"phase":0.2,"by":7},
          {"from":[158,284],"bend":[130,338],"to":[62,340],"phase":0,"by":7,"boot":"#ff5a45"},
          {"from":[212,294],"bend":[210,354],"to":[148,376],"phase":0.4,"by":7,"boot":"#ff5a45"},
        ],
      },
      "palette": {
        "lean": 7,
        "limbs": [
          {"from":[236,282],"bend":[308,300],"to":[342,226],"phase":0.7,"by":5,"behind":"<g transform=\"translate(336 234) rotate(16)\"><path d=\"M-8-58H8L5 60Q0 72-5 60Z\" fill=\"#c98b4d\"></path><path d=\"M-11-86C-17-108-12-124 3-146C13-126 18-108 11-86Z\" fill=\"#ffe9c4\"></path><path d=\"M-14-104Q-6-96 1-103T14-104C14-118 9-133 3-146C-9-128-15-116-14-104Z\" fill=\"#3f9dff\"></path><rect x=\"-11\" y=\"-88\" width=\"22\" height=\"32\" rx=\"4\" fill=\"#b9c0d6\"></rect><path d=\"M-11-72H11\" stroke=\"#8f98b3\" stroke-width=\"5\"></path></g>"},
          {"from":[88,214],"bend":[26,212],"to":[26,126],"phase":0.3,"by":8},
          {"from":[132,288],"bend":[106,340],"to":[58,352],"phase":0.1,"by":7,"boot":"#8b63f6"},
          {"from":[212,298],"bend":[290,308],"to":[284,358],"phase":0.55,"by":7,"boot":"#8b63f6"},
        ],
      },
      "candy": {
        "lean": -14,
        "limbs": [
          {"from":[182,270],"bend":[164,326],"to":[180,370],"phase":0.1,"by":5,"boot":"#8b63f6","toe":-1},
          {"from":[226,268],"bend":[292,288],"to":[336,326],"phase":0.55,"by":5,"boot":"#8b63f6"},
          "<g transform=\"translate(130 190)\"><g class=\"limb\" style=\"--swing:9deg;--phase:0.1\"><g transform=\"translate(-130 -190)\"><path d=\"M124 186L42 128Q32 122 32 134L44 164L22 184Q16 190 24 196L46 214L36 244Q34 256 46 250L124 200Z\" fill=\"#ffb3cc\"></path></g></g></g><g transform=\"translate(270 190)\"><g class=\"limb\" style=\"--swing:9deg;--phase:0.45\"><g transform=\"translate(-270 -190)\"><path d=\"M276 186L358 128Q368 122 368 134L356 164L378 184Q384 190 376 196L354 214L364 244Q366 256 354 250L276 200Z\" fill=\"#ffb3cc\"></path></g></g></g>",
        ],
      },
    },
    "walks": {
      "pear": {
        "hips": [
          [228,306],
          [176,308],
        ],
        "boot": "#ff5a45",
      },
      "paw": {
        "hips": [
          [178,296],
          [226,296],
        ],
        "boot": "#3f9dff",
      },
      "pill": {
        "hips": [
          [178,290],
          [222,290],
        ],
        "boot": "#8b63f6",
      },
      "palette": {
        "hips": [
          [148,296],
          [204,304],
        ],
        "boot": "#8b63f6",
      },
    },
    "filler": {
      "cursor": "<path d=\"M12 10L62 30C68 33 67 40 61 41L42 46L35 65C32 71 25 70 23 64L6 17C4 11 7 8 12 10Z\" fill=\"#8b63f6\"></path><rect x=\"42\" y=\"58\" width=\"54\" height=\"28\" rx=\"14\" fill=\"#ff6f9f\"></rect><path d=\"M56 72H82\" stroke=\"#fff\" stroke-width=\"7\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path>",
      "voice": "<g stroke=\"#16a99b\" stroke-width=\"10\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path class=\"f-pulse\" d=\"M22 38Q32 50 22 62\"></path><path class=\"f-pulse\" d=\"M44 24Q64 50 44 76\" style=\"animation-delay:0.4s\"></path><path class=\"f-pulse\" d=\"M66 10Q96 50 66 90\" style=\"animation-delay:0.8s\"></path></g>",
      "key": "<g stroke=\"#ffbd2e\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"32\" cy=\"32\" r=\"19\" stroke-width=\"12\"></circle><path d=\"M46 46L88 88M72 72L84 60M84 84L92 76\" stroke-width=\"11\"></path></g>",
      "serum": "<rect x=\"40\" y=\"4\" width=\"20\" height=\"28\" rx=\"10\" fill=\"#ff6f9f\"></rect><rect x=\"34\" y=\"28\" width=\"32\" height=\"14\" rx=\"4\" fill=\"#5b3bd0\"></rect><rect x=\"24\" y=\"40\" width=\"52\" height=\"56\" rx=\"13\" fill=\"#ffc7d9\"></rect><path d=\"M24 64Q37 57 50 64T76 64V83A13 13 0 0 1 63 96H37A13 13 0 0 1 24 83Z\" fill=\"#ff9dbd\"></path>",
      "suds": "<circle cx=\"37\" cy=\"61\" r=\"32\" fill=\"#55adf7\"></circle><path d=\"M60.8 39.6A32 32 0 1 0 15.6 84.8A35.8 35.8 0 0 0 60.8 39.6Z\" fill=\"#8accff\"></path><path d=\"M17.2 59.4A20.2 20.2 0 0 1 33.8 41.2\" stroke=\"#fff\" stroke-width=\"5.4\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><circle cx=\"80\" cy=\"28\" r=\"18\" fill=\"#55adf7\"></circle><path d=\"M93.4 16.0A18 18 0 1 0 68.0 41.4A20.2 20.2 0 0 0 93.4 16.0Z\" fill=\"#8accff\"></path><path d=\"M68.8 27.1A11.3 11.3 0 0 1 78.2 16.8\" stroke=\"#fff\" stroke-width=\"3.4\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><circle cx=\"85\" cy=\"75\" r=\"10.5\" fill=\"#55adf7\"></circle><path d=\"M92.8 68.0A10.5 10.5 0 1 0 78.0 82.8A11.8 11.8 0 0 0 92.8 68.0Z\" fill=\"#8accff\"></path><path d=\"M78.5 74.5A6.6 6.6 0 0 1 84.0 68.5\" stroke=\"#fff\" stroke-width=\"3.4\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path>",
      "banana": "<path d=\"M13 6C16 18 11 26 10 38C9 72 46 102 87 89L92 79C64 78 46 58 38 36C34 25 28 17 26 5Z\" fill=\"#ffd043\"></path><path d=\"M13 6C16 18 11 26 10 38C9 72 46 102 87 89L89 85C52 91 25 68 22 38C21 26 21 17 18 6Z\" fill=\"#f2b31f\"></path><path d=\"M12 9L11 4Q11 1 14 1L23 0Q26 0 26.5 3L27 8Q20 11 12 9Z\" fill=\"#7a4a2b\"></path><path d=\"M85 90Q92 89 94 82Q94 78 91 78Q85 83 85 90Z\" fill=\"#7a4a2b\"></path>",
      "tomato": "<path d=\"M50 28C74 18 95 34 93 59C91 81 73 93 50 93C27 93 9 81 7 59C5 34 26 18 50 28Z\" fill=\"#ff5a45\"></path><path d=\"M50 28L30 20M50 28L70 20M50 28L42 44M50 28L60 44M50 28V10\" stroke=\"#36b36a\" stroke-width=\"9\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path>",
      "carrot": "<path d=\"M70 30L74 8M72 30L92 26M71 30L88 12\" stroke=\"#36b36a\" stroke-width=\"9\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M74 28C84 40 80 52 68 60L22 91C13 96 6 89 11 80L42 34C50 22 64 18 74 28Z\" fill=\"#ff8f3c\"></path><path d=\"M44 42L54 50M32 60L42 68\" stroke=\"#e57020\" stroke-width=\"6\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path>",
      "pulse": "<g stroke=\"#ff5a45\" stroke-width=\"10\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 54H28L39 24L55 82L67 44L73 54H95\" opacity=\"0.28\"></path><path class=\"f-trace\" pathLength=\"100\" d=\"M5 54H28L39 24L55 82L67 44L73 54H95\"></path></g>",
      "plaster": "<g transform=\"rotate(-32 50 50)\"><rect x=\"2\" y=\"32\" width=\"96\" height=\"36\" rx=\"18\" fill=\"#ffcfa3\"></rect><rect x=\"34\" y=\"32\" width=\"32\" height=\"36\" fill=\"#f3ae78\"></rect><g fill=\"#fff3dc\"><circle cx=\"43\" cy=\"43\" r=\"3.5\"></circle><circle cx=\"57\" cy=\"43\" r=\"3.5\"></circle><circle cx=\"43\" cy=\"57\" r=\"3.5\"></circle><circle cx=\"57\" cy=\"57\" r=\"3.5\"></circle></g></g>",
      "wave": "<g stroke=\"#8b63f6\" stroke-width=\"11\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path class=\"f-bar\" d=\"M10 36V64\" style=\"animation-delay:0s\"></path><path class=\"f-bar\" d=\"M30 18V82\" style=\"animation-delay:-0.5s\"></path><path class=\"f-bar\" d=\"M50 8V92\" style=\"animation-delay:-1s\"></path><path class=\"f-bar\" d=\"M70 24V76\" style=\"animation-delay:-1.5s\"></path><path class=\"f-bar\" d=\"M90 38V62\" style=\"animation-delay:-2s\"></path></g>",
      "cards": "<rect x=\"10\" y=\"22\" width=\"70\" height=\"48\" rx=\"9\" fill=\"#ffbd2e\" transform=\"rotate(-14 45 46)\"></rect><g transform=\"rotate(7 55 56)\"><rect x=\"20\" y=\"34\" width=\"72\" height=\"48\" rx=\"9\" fill=\"#bfe0ff\"></rect><path d=\"M34 50H72M34 65H58\" stroke=\"#3f9dff\" stroke-width=\"7\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></g>",
      "pin": "<path d=\"M50 6C72 6 87 22 87 43C87 66 63 80 50 95C37 80 13 66 13 43C13 22 28 6 50 6Z\" fill=\"#3f9dff\"></path><circle cx=\"50\" cy=\"42\" r=\"14\" fill=\"#fff\"></circle>",
      "butterfly": "<g class=\"f-flap\"><path d=\"M50 48C40 12 6 8 6 34C6 52 26 58 50 54C28 58 18 72 28 84C40 94 50 74 50 56Z\" fill=\"#ff6f9f\"></path><path d=\"M50 48C60 12 94 8 94 34C94 52 74 58 50 54C72 58 82 72 72 84C60 94 50 74 50 56Z\" fill=\"#ff6f9f\"></path><circle cx=\"24\" cy=\"32\" r=\"7\" fill=\"#ffd0df\"></circle><circle cx=\"76\" cy=\"32\" r=\"7\" fill=\"#ffd0df\"></circle></g><path d=\"M50 36V74\" stroke=\"#5b3bd0\" stroke-width=\"9\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path>",
      "leaf": "<path d=\"M12 88C6 40 36 8 92 10C94 64 62 98 12 88Z\" fill=\"#6fd08f\"></path><path d=\"M12 88Q40 62 66 38\" stroke=\"#36b36a\" stroke-width=\"7\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path>",
      "chili": "<path d=\"M21.4 24.3C15.9 25.2 18.1 34.3 17.4 39.3C16.8 44.3 16.7 49.4 17.6 54.1C18.4 58.8 20.3 63.5 22.6 67.5C24.9 71.4 28 75.1 31.4 78C34.7 81 38.7 83.3 42.7 84.9C46.8 86.6 51.1 87.5 55.5 87.9C59.8 88.2 64.2 87.9 68.6 87.1C73 86.3 77.4 84.9 81.8 83.1C86.2 81.2 95.2 77.1 95 76C94.8 74.9 85 76.8 80.7 76.6C76.3 76.3 72.4 75.5 69 74.5C65.7 73.4 62.8 71.9 60.4 70.4C58 68.9 56.2 67.1 54.8 65.4C53.3 63.7 52.4 61.9 51.7 60.1C50.9 58.4 50.5 56.7 50.2 54.9C49.9 53.1 49.9 51.4 49.7 49.3C49.6 47.2 49.3 45.1 49.5 42.5C49.6 39.9 55.3 36.8 50.6 33.7C45.9 30.7 26.9 23.3 21.4 24.3Z\" fill=\"#f5402f\"></path><path d=\"M21.4 24.3C19.3 26.3 18.1 34.3 17.4 39.3C16.8 44.3 16.7 49.4 17.6 54.1C18.4 58.8 20.3 63.5 22.6 67.5C24.9 71.4 28 75.1 31.4 78C34.7 81 38.7 83.3 42.7 84.9C46.8 86.6 51.1 87.5 55.5 87.9C59.8 88.2 64.2 87.9 68.6 87.1C73 86.3 77.4 84.9 81.8 83.1C86.2 81.2 95.1 76.3 95 76C94.9 75.7 85.9 79.9 81.5 81.2C77.1 82.4 72.8 83.2 68.7 83.4C64.6 83.7 60.6 83.5 56.9 82.8C53.1 82.1 49.5 80.9 46.2 79.3C43 77.6 39.9 75.4 37.2 72.9C34.6 70.3 32.3 67.2 30.6 63.8C28.9 60.5 27.5 56.6 26.9 52.7C26.2 48.8 26.2 44.5 26.7 40.2C27.2 35.9 30.8 29.7 29.9 27C29 24.4 23.5 22.2 21.4 24.3Z\" fill=\"#d42c22\"></path><path d=\"M40.9 50.6C41.2 51.9 41.8 56 42.6 58.4C43.5 60.8 45.5 63.9 46.1 65.1\" stroke=\"#ff9d8e\" stroke-width=\"5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><g transform=\"translate(36.6 27) rotate(12)\"><path d=\"M0 -8C1 -18 6 -24 15 -26\" stroke=\"#36b36a\" stroke-width=\"7.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><path d=\"M-18 6C-18 -6 -9.9 -11 0 -11C9.9 -11 18 -6 18 6C14.4 11 9.9 10 6.4799999999999995 5C3.6 12 -3.6 12 -6.4799999999999995 5C-9.9 10 -14.4 11 -18 6Z\" fill=\"#36b36a\"></path></g>",
      "katori": "<g stroke=\"#d9cfc2\" stroke-width=\"6\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path class=\"f-steam\" d=\"M38 50Q31 41 38 32T38 14\"></path><path class=\"f-steam\" d=\"M61 50Q54 41 61 32T61 14\" style=\"animation-delay:-2.1s\"></path></g><path d=\"M8 54H92C92 80 74 94 50 94C26 94 8 80 8 54Z\" fill=\"#d0935a\"></path><ellipse cx=\"50\" cy=\"54\" rx=\"42\" ry=\"11\" fill=\"#e8b27c\"></ellipse><ellipse cx=\"50\" cy=\"55\" rx=\"33\" ry=\"7\" fill=\"#ffbd2e\"></ellipse>",
      "satellite": "<g transform=\"rotate(-24 50 50)\"><path d=\"M30 50H70M50 34V20\" stroke=\"#8f98b3\" stroke-width=\"6\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><rect x=\"0\" y=\"36\" width=\"30\" height=\"28\" rx=\"4\" fill=\"#3f9dff\"></rect><rect x=\"70\" y=\"36\" width=\"30\" height=\"28\" rx=\"4\" fill=\"#3f9dff\"></rect><path d=\"M15 36V64M85 36V64\" stroke=\"#a9d6ff\" stroke-width=\"4\"></path><rect x=\"37\" y=\"33\" width=\"26\" height=\"34\" rx=\"8\" fill=\"#b9c0d6\"></rect><circle class=\"f-pulse\" cx=\"50\" cy=\"16\" r=\"6\" fill=\"#ff5a45\"></circle></g>",
      "moon": "<path d=\"M60 6A45 45 0 1 0 94 62A37 37 0 0 1 60 6Z\" fill=\"#ffe08a\"></path><circle cx=\"30\" cy=\"56\" r=\"7\" fill=\"#f7cd5c\"></circle><circle cx=\"50\" cy=\"78\" r=\"5\" fill=\"#f7cd5c\"></circle>",
      "tube": "<g transform=\"rotate(16 50 50)\"><path d=\"M34 12H66V76A16 16 0 0 1 34 76Z\" fill=\"#d3eaff\"></path><path d=\"M34 48H66V76A16 16 0 0 1 34 76Z\" fill=\"#54c47f\"></path><rect x=\"27\" y=\"4\" width=\"46\" height=\"13\" rx=\"6\" fill=\"#8b63f6\"></rect><circle class=\"f-rise\" cx=\"45\" cy=\"78\" r=\"4.5\" fill=\"#d9f6e4\"></circle><circle class=\"f-rise\" cx=\"56\" cy=\"72\" r=\"3.5\" fill=\"#d9f6e4\" style=\"animation-delay:-2s\"></circle></g>",
      "roller": "<path d=\"M74 25H90V52H50V66\" stroke=\"#8f98b3\" stroke-width=\"8\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><rect x=\"8\" y=\"10\" width=\"68\" height=\"30\" rx=\"9\" fill=\"#16a99b\"></rect><rect x=\"40\" y=\"62\" width=\"20\" height=\"34\" rx=\"9\" fill=\"#ffbd2e\"></rect>",
      "lollipop": "<path d=\"M50 58V97\" stroke=\"#d9c3a0\" stroke-width=\"7\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path><clipPath id=\"lollipop\"><circle cx=\"50\" cy=\"32\" r=\"30\"></circle></clipPath><g clip-path=\"url(#lollipop)\"><g class=\"f-spin\"><circle cx=\"50\" cy=\"32\" r=\"30\" fill=\"#ff6f9f\"></circle><path d=\"M50.0 32.0L50.4 32.1L50.8 32.4L51.0 32.8L51.1 33.3L51.0 33.8L50.6 34.4L50.1 34.9L49.4 35.3L48.6 35.5L47.6 35.4L46.6 35.1L45.7 34.5L44.8 33.6L44.2 32.5L43.8 31.2L43.7 29.7L44.0 28.2L44.7 26.7L45.7 25.3L47.1 24.2L48.9 23.3L50.8 22.9L52.9 22.9L55.0 23.3L57.0 24.3L58.9 25.8L60.4 27.7L61.5 30.0L62.1 32.5L62.1 35.2L61.5 38.0L60.2 40.6L58.4 42.9L56.0 44.8L53.2 46.2L50.0 47.0L46.7 47.1L43.3 46.3L40.1 44.9L37.2 42.7L34.8 39.9L33.1 36.5L32.1 32.8L31.9 28.8L32.7 24.8L34.3 21.0L36.8 17.6L40.0 14.7L43.9 12.5L48.2 11.2L52.8 10.9L57.4 11.6L61.9 13.4L65.9 16.1L69.3 19.7L71.9 24.0L73.5 28.9L74.1 34.1L73.4 39.4L71.7 44.5L68.7 49.2L64.8 53.2L60.0 56.3L54.6 58.3L48.8 59.1L42.9 58.6L37.1 56.8L31.8 53.7L27.2 49.5L23.6 44.3L21.1 38.4L20.0 32.0\" stroke=\"#ffe3ec\" stroke-width=\"5.5\" fill=\"none\"></path></g></g><circle cx=\"50\" cy=\"32\" r=\"28\" fill=\"none\" stroke=\"#ff6f9f\" stroke-width=\"5\"></circle><path d=\"M30 27Q33 16 43 11\" stroke=\"#fff\" stroke-width=\"4.5\" opacity=\"0.55\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path>",
      "jellybean": "<path d=\"M18 40C22 18 46 14 56 28C62 37 72 34 82 42C98 56 88 84 62 84C34 84 12 66 18 40Z\" fill=\"#8b63f6\"></path><path d=\"M31 40Q34 31 43 32\" stroke=\"#c4adff\" stroke-width=\"8\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path>",
      "sprinkle": "<path d=\"M22 50H78\" stroke=\"currentColor\" stroke-width=\"36\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path>",
      "ring": "<circle cx=\"50\" cy=\"50\" r=\"34\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"22\"></circle>",
      "plus": "<path d=\"M50 14V86M14 50H86\" stroke=\"currentColor\" stroke-width=\"25\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path>",
      "dot": "<circle cx=\"50\" cy=\"50\" r=\"42\" fill=\"currentColor\"></circle>",
      "squiggle": "<path d=\"M8 58Q22 30 36 50T64 50T92 42\" stroke=\"currentColor\" stroke-width=\"15\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path>",
    },
    "bots": {
      "dot": {
        "fit": "translate(0 -3) scale(0.9)",
        "art": "<g transform=\"translate(0 6)\" opacity=\"0.3\"><path d=\"M-17-36C-10-49 10-49 17-36L48 16C58 33 46 45 32 45H-32C-46 45-58 33-48 16Z\" fill=\"#3a0a1c\"></path><path d=\"M-12 42L-31 33.5C-34 32-36 33.5-36 36.5V49C-36 52-34 53.5-31 52ZM-12 42L7 33.5C10 32 12 33.5 12 36.5V49C12 52 10 53.5 7 52Z\" fill=\"#3a0a1c\" stroke=\"#3a0a1c\" stroke-width=\"2\" stroke-linejoin=\"round\"></path></g><path d=\"M-17-36C-10-49 10-49 17-36L48 16C58 33 46 45 32 45H-32C-46 45-58 33-48 16Z\" fill=\"#fbd24a\"></path><path d=\"M-12 42L-31 33.5C-34 32-36 33.5-36 36.5V49C-36 52-34 53.5-31 52ZM-12 42L7 33.5C10 32 12 33.5 12 36.5V49C12 52 10 53.5 7 52Z\" fill=\"#1d1c1f\" stroke=\"#1d1c1f\" stroke-width=\"2\" stroke-linejoin=\"round\"></path><g fill=\"none\" stroke=\"#1d1c1f\" stroke-width=\"3.8\" stroke-linecap=\"round\"><ellipse cx=\"-26\" cy=\"-13\" rx=\"10\" ry=\"15.5\"></ellipse><ellipse cx=\"0\" cy=\"-12\" rx=\"10.5\" ry=\"15.5\"></ellipse><path d=\"M10.5-13H19\"></path></g>",
        "awake": "<g transform=\"translate(-25 -12)\"><g class=\"character-eye\"><ellipse rx=\"4\" ry=\"6\" fill=\"#1d1c1f\"></ellipse><circle cx=\"1.36\" cy=\"-2.4000000000000004\" r=\"1.48\" fill=\"#fff\"></circle></g></g><g transform=\"translate(1 -11)\"><g class=\"character-eye\"><ellipse rx=\"4\" ry=\"6\" fill=\"#1d1c1f\"></ellipse><circle cx=\"1.36\" cy=\"-2.4000000000000004\" r=\"1.48\" fill=\"#fff\"></circle></g></g>",
        "resting": "<path d=\"M-30.6-12.5Q-26-7-21.4-12.5M-4.6-11.5Q0-6 4.6-11.5\" fill=\"none\" stroke=\"#1d1c1f\" stroke-width=\"3.4\" stroke-linecap=\"round\"></path>",
      },
      "duet": {
        "fit": "scale(0.9)",
        "art": "<g transform=\"translate(0 6)\" opacity=\"0.3\"><path d=\"M-8.5-46C18-47 47-24 47 3.4C47 22 20 45.6-1 45.6C-24 45.6-47.6 20-47.6-1.7C-47.6-28-34-45-8.5-46Z\" fill=\"#3a0a1c\"></path><path d=\"M-54.1 14.5C-52.4 15 -47.8 17.5 -44.2 17.5C-40.6 17.5 -35.7 16.1 -32.3 14.5C-28.9 12.8 -26.4 10.3 -23.8 7.7C-21.2 5 -18.6 1.4 -17 -1.7C-15.4 -4.8 -14.2 -8.7 -14.5 -11.1C-14.7 -13.4 -17 -15.4 -18.7 -15.6C-20.4 -15.9 -23.1 -14.8 -24.7 -12.8C-26.2 -10.7 -27.9 -6.7 -28.1 -3.4C-28.2 -.1 -27.1 3.8 -25.5 6.8C-23.9 9.8 -22.1 12.7 -18.7 14.5C-15.3 16.2 -9.1 17.4 -5.1 17.5C-1.1 17.7 1.8 17.1 5.1 15.3C8.4 13.5 11.8 9.9 14.5 6.8C17.1 3.7 19.7 -.1 20.7 -3.4C21.8 -6.7 22.4 -10.5 20.9 -12.8C19.4 -15 15 -17.3 11.9 -17C8.8 -16.7 4.5 -13.9 2.6 -11.1C.6 -8.2 -.1 -3.5 0 0C.1 3.5 1.7 7.4 3.4 10.2C5.1 13 7.4 15.4 10.2 17C13 18.6 16.7 19.6 20.4 20.1C24.1 20.5 28.6 20.5 32.3 19.6C36 18.6 38.8 17.1 42.5 14.5C46.2 11.8 52.4 5.2 54.4 3.4\" transform=\"translate(0 9)\" fill=\"none\" stroke=\"#3a0a1c\" stroke-width=\"6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></g><path d=\"M-8.5-46C18-47 47-24 47 3.4C47 22 20 45.6-1 45.6C-24 45.6-47.6 20-47.6-1.7C-47.6-28-34-45-8.5-46Z\" fill=\"#cc7b5c\"></path><path d=\"M-54.1 14.5C-52.4 15 -47.8 17.5 -44.2 17.5C-40.6 17.5 -35.7 16.1 -32.3 14.5C-28.9 12.8 -26.4 10.3 -23.8 7.7C-21.2 5 -18.6 1.4 -17 -1.7C-15.4 -4.8 -14.2 -8.7 -14.5 -11.1C-14.7 -13.4 -17 -15.4 -18.7 -15.6C-20.4 -15.9 -23.1 -14.8 -24.7 -12.8C-26.2 -10.7 -27.9 -6.7 -28.1 -3.4C-28.2 -.1 -27.1 3.8 -25.5 6.8C-23.9 9.8 -22.1 12.7 -18.7 14.5C-15.3 16.2 -9.1 17.4 -5.1 17.5C-1.1 17.7 1.8 17.1 5.1 15.3C8.4 13.5 11.8 9.9 14.5 6.8C17.1 3.7 19.7 -.1 20.7 -3.4C21.8 -6.7 22.4 -10.5 20.9 -12.8C19.4 -15 15 -17.3 11.9 -17C8.8 -16.7 4.5 -13.9 2.6 -11.1C.6 -8.2 -.1 -3.5 0 0C.1 3.5 1.7 7.4 3.4 10.2C5.1 13 7.4 15.4 10.2 17C13 18.6 16.7 19.6 20.4 20.1C24.1 20.5 28.6 20.5 32.3 19.6C36 18.6 38.8 17.1 42.5 14.5C46.2 11.8 52.4 5.2 54.4 3.4\" transform=\"translate(0 9)\" fill=\"none\" stroke=\"#1d1c1f\" stroke-width=\"6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path>",
        "awake": "<g transform=\"translate(-19 -24)\"><g class=\"character-eye\"><ellipse rx=\"5.4\" ry=\"7.6\" fill=\"#1d1c1f\"></ellipse><circle cx=\"1.8360000000000003\" cy=\"-3.04\" r=\"1.998\" fill=\"#fff\"></circle></g></g><g transform=\"translate(9 -24)\"><g class=\"character-eye\"><ellipse rx=\"5.4\" ry=\"7.6\" fill=\"#1d1c1f\"></ellipse><circle cx=\"1.8360000000000003\" cy=\"-3.04\" r=\"1.998\" fill=\"#fff\"></circle></g></g>",
        "resting": "<path d=\"M-25-24.5Q-19-19-13-24.5M3-24.5Q9-19 15-24.5\" fill=\"none\" stroke=\"#1d1c1f\" stroke-width=\"4\" stroke-linecap=\"round\"></path>",
      },
      "muse": {
        "fit": "translate(-2 0) scale(0.86)",
        "art": "<g transform=\"translate(0 6)\" opacity=\"0.3\"><g fill=\"#3a0a1c\" stroke=\"#3a0a1c\" stroke-width=\"2\" stroke-linejoin=\"round\"><path class=\"cq-wave idle\" d=\"M22 2q1.2-3.5-1.9-2.5 2.3 1.8 5.5.3 1.9-4.6-.8-2.9 2.4 1.1 6.3-2.6-.3-3.4-2.6-1.1 2.5.5 4.6-2.3-.4-3.8-2.3-1.2 2.5 0 4.4-3.6-1.2-4.5-2.7-1.6 2.9-.4 4.3-5-2.1-3.4-3.2-.3 2.9-.8 3.5-4.7-1.9-3.1-2.3.1 2-1.1 2.2-5.1-.2-4.6-2.3-2.2 2.2.2 5.5-3.2 1.2-3.2 4.1-4.7-.3 2.8 1.1 3.4 2.4-1.4 5.5-.8-1.6 1.5-1 2.5 2.9.9 4.9 3.4-2 0-2 1.6 1.9 1.9 2.6 5-2-.9-2.3.4 1.8 2.3 2.2 5.5-2-1.1-2.6.4 1.6 1.5 1.7 4.7-1.8-1.2-2.3-.7 2 2.7 2.1 6-2.5-1.6-3.4-.3 1.2 3 .8 6.2-1.8-1.7-2.9-.3 1.2 2.8.5 6-1.8-2-2.9-1.1 1.4 2.4.4 5.5-1.8-2.3-2.5-2.2-.6 3.2-2.2 5.9-.6-1.8-2.3-.5-.2 2.5-2.3 4.9-.5-2.1-1.5-1.7-1.2 3.1-3.6 5.3-.3-2.5-2.2-2-2.4 3 .8 2.6-1.7-1.8-5.1-1.9-2.4-2.1-2.3 1.2 1.8-1.5 1.4-4.8-2.5-3.5-2.3-.3 1.6-1.4.7-6-3.2-2.8-3.2.5 2.4-1.6 1.9-5.8z\"></path><path d=\"M-26 -8q-2.5-.9-5.4.5 2.2 1.3 1.9 2.1-3.2.1-5.9 1.8 2.3 1 1.6 2.5-2.8.4-5.3 2.5 2.4.6 2 1.8-2.9 1.1-5 3.5 2.4.2 2 1.9-3 1.3-4.8 3.9 2.6 0 2.5 1.7-2.8.7-4.5 3.5 3-.1 3.3.7-2.2 1.2-3.4 4.2 2.2-.6 2.5.3-2.5 2-3.6 5.1 2.6-.7 3.2.9-1 2.5-.1 5.5 1.3-1.7 2.4-1.1 2.4 3.7-.8 3.3 1.7-1.9 6-1.5 4.1.5 1.6 2.5-.1-2.2 3.1-5 3.2-2.3 2.6.9-1.5-1.7-.4-5.6 3.2-2.5 2.4.6-1.4-1.8.1-5.9 3.6-2.2 3 1-2-2-.6-6.1 3.5-1.6 2.8 1.6-2-2.1-.9-5.6 3.2-3.2 2.3-.2-1.1-1.6-1.3-6.4 1.6-3.3 3.1-.4-2.8-.4-4-3.8.5-4.2 1.7-1.2-1.8-.6-3.1-5.1 1.1-3.3 2.4-.4-2.2-.4-3.4-4z\"></path><path d=\"M0 -50q-1.6-2.2-4.8-2.8 1.1 2.5.3 3-2.2-2.2-5.5-2.6 1.4 2.6.3 3.3-3.4-.5-6.5.1 1.4 1.2-.6 2.5-2.2-1.6-5.3-.5 2.3 1.7 2.3 2.4-3.6 0-6.3 1.8 2.7 1.1 2.1 2.9-3 .1-5.1 2.6 3 .3 3.3 1.2-3 1.8-4.4 4.7 2.9-.4 3.3 1.3-2.4 2.1-3.1 5.2 2.5-.9 2.9.5-1.9 1.2-2.8 4.3 2.1-.8 2.4-.1-2 2.7-3.1 5.7 2-.7 2 1.5-2.6 1.5-3.9 4.4 2.6-.4 2.8.8-2.7 1.5-4.2 4.4 2.9-.4 3.1.9-2.2 1.6-3.4 4.6 2.3-.6 2.4.7-2 1.6-3 4.7 2-.7 2.1.6-2.1 1.6-3.1 4.6 2.2-.7 2.5.4-2.5 1.2-3.6 4.3 2.8-.8 3.3-.1-2.1 1.7-2.7 4.8 2.3-1 2.7-.1-1.6 2.5-1.7 5.7 1.8-1.2 2.5.2-1.6 2.4-1.3 5.6 2-1.6 2.8-.8-1.1 2.8-.2 5.9 1.7-2.1 2.8-1.4-1.1 2.4-1.6 5.6 1.9-1 2.3 1-2 2.1-1.8 5.4 2.1-1.7 3.2-1.3 2.9 3.7-.3 3.4 1.5-1.8 6.3-1.3 3.1 1.6 0 2.1.9-1.8 4.8-2.1 3.7 1.7.5 2.3 1-2 5.4-2.3 3.4 2 .5 3.6.3-3 3.5-4.8 4.3-3.1 4.5.2-2.6-1.6-2.6-6.5 2.2 1.6-1 2.3 1-2.4 4.4-2.8 2.1 2.4 5.2 3.2-.9-2.7-.6-2.1-2.2 3.2-2.2 6.5 2.4-1.7 4.4-.6.4 2.1 3.3 3.4-.4-2 0-2.4 2.4 2.1 5.5 2.8-.9-2.4.8-2.8 1.3 1.5 4.5 2-1-1.7-.3-2 3.6 1.7 6.8 1.5-1.6-1.9.1-3.9 3.1-2.4 3 .9-2-1.5-1.9-5.3 2.3-3.8 3-.6-2.5-1-2.4-5.3 3.4-.5 2.3 2.5-1.8-2.3-.6-5.2 3.6-3.4 3.2-.2-1.8-1.7-.6-6.8 2-2.3 2 .9-1.6-1.2-1.5-4.5 2.1-4.3 2.7-1.2-2.1-1-2.5-6.1 1.3-3 2.1.1-1.8-.8-2.5-4.5 1.7-3.8 2.9-.8-2.6-.6-3.6-4.8 1.4-3.2 2.6-.2-2.3-.6-3.4-4.1 1.4-3.7 2.7-.7-2.5-.5-3.7-4.5 1.3-3.7 2.5-.7-2.3-.5-3.6-4.5 1.5-4.2 2.8-1.3-2.7-.4-4-4.8 1.3-3.1 2.4-.1-2.1-.6-3.1-4 1.8-4.5 2.8-1.4-2.6-.7-3.4-5.7 1.3-3.3 1.8-.2-1.6-.9-2-5 1.2-3.7 2.3-.7-2.1-.6-3.3-4.6.6-3.8 2.5-1.2-2.4.1-4.6-3.2-.4-3.3 2-1.2-2 .4-4.7-2.1-1.5-4 1.6-2.7-2.3 1.5-6.1-.5-3.5-3.2-.3-2.8-1.6 1.6-6.6.4-2.2-2 1-2-1.2 1.6-4.4 1.5-3.8-2.5-.6-3-1.1 2.3-5.7 2.6z\"></path></g></g><g fill=\"#eadfc8\" stroke=\"#eadfc8\" stroke-width=\"2\" stroke-linejoin=\"round\"><path class=\"cq-wave idle\" d=\"M22 2q1.2-3.5-1.9-2.5 2.3 1.8 5.5.3 1.9-4.6-.8-2.9 2.4 1.1 6.3-2.6-.3-3.4-2.6-1.1 2.5.5 4.6-2.3-.4-3.8-2.3-1.2 2.5 0 4.4-3.6-1.2-4.5-2.7-1.6 2.9-.4 4.3-5-2.1-3.4-3.2-.3 2.9-.8 3.5-4.7-1.9-3.1-2.3.1 2-1.1 2.2-5.1-.2-4.6-2.3-2.2 2.2.2 5.5-3.2 1.2-3.2 4.1-4.7-.3 2.8 1.1 3.4 2.4-1.4 5.5-.8-1.6 1.5-1 2.5 2.9.9 4.9 3.4-2 0-2 1.6 1.9 1.9 2.6 5-2-.9-2.3.4 1.8 2.3 2.2 5.5-2-1.1-2.6.4 1.6 1.5 1.7 4.7-1.8-1.2-2.3-.7 2 2.7 2.1 6-2.5-1.6-3.4-.3 1.2 3 .8 6.2-1.8-1.7-2.9-.3 1.2 2.8.5 6-1.8-2-2.9-1.1 1.4 2.4.4 5.5-1.8-2.3-2.5-2.2-.6 3.2-2.2 5.9-.6-1.8-2.3-.5-.2 2.5-2.3 4.9-.5-2.1-1.5-1.7-1.2 3.1-3.6 5.3-.3-2.5-2.2-2-2.4 3 .8 2.6-1.7-1.8-5.1-1.9-2.4-2.1-2.3 1.2 1.8-1.5 1.4-4.8-2.5-3.5-2.3-.3 1.6-1.4.7-6-3.2-2.8-3.2.5 2.4-1.6 1.9-5.8z\"></path><path d=\"M-26 -8q-2.5-.9-5.4.5 2.2 1.3 1.9 2.1-3.2.1-5.9 1.8 2.3 1 1.6 2.5-2.8.4-5.3 2.5 2.4.6 2 1.8-2.9 1.1-5 3.5 2.4.2 2 1.9-3 1.3-4.8 3.9 2.6 0 2.5 1.7-2.8.7-4.5 3.5 3-.1 3.3.7-2.2 1.2-3.4 4.2 2.2-.6 2.5.3-2.5 2-3.6 5.1 2.6-.7 3.2.9-1 2.5-.1 5.5 1.3-1.7 2.4-1.1 2.4 3.7-.8 3.3 1.7-1.9 6-1.5 4.1.5 1.6 2.5-.1-2.2 3.1-5 3.2-2.3 2.6.9-1.5-1.7-.4-5.6 3.2-2.5 2.4.6-1.4-1.8.1-5.9 3.6-2.2 3 1-2-2-.6-6.1 3.5-1.6 2.8 1.6-2-2.1-.9-5.6 3.2-3.2 2.3-.2-1.1-1.6-1.3-6.4 1.6-3.3 3.1-.4-2.8-.4-4-3.8.5-4.2 1.7-1.2-1.8-.6-3.1-5.1 1.1-3.3 2.4-.4-2.2-.4-3.4-4z\"></path><path d=\"M0 -50q-1.6-2.2-4.8-2.8 1.1 2.5.3 3-2.2-2.2-5.5-2.6 1.4 2.6.3 3.3-3.4-.5-6.5.1 1.4 1.2-.6 2.5-2.2-1.6-5.3-.5 2.3 1.7 2.3 2.4-3.6 0-6.3 1.8 2.7 1.1 2.1 2.9-3 .1-5.1 2.6 3 .3 3.3 1.2-3 1.8-4.4 4.7 2.9-.4 3.3 1.3-2.4 2.1-3.1 5.2 2.5-.9 2.9.5-1.9 1.2-2.8 4.3 2.1-.8 2.4-.1-2 2.7-3.1 5.7 2-.7 2 1.5-2.6 1.5-3.9 4.4 2.6-.4 2.8.8-2.7 1.5-4.2 4.4 2.9-.4 3.1.9-2.2 1.6-3.4 4.6 2.3-.6 2.4.7-2 1.6-3 4.7 2-.7 2.1.6-2.1 1.6-3.1 4.6 2.2-.7 2.5.4-2.5 1.2-3.6 4.3 2.8-.8 3.3-.1-2.1 1.7-2.7 4.8 2.3-1 2.7-.1-1.6 2.5-1.7 5.7 1.8-1.2 2.5.2-1.6 2.4-1.3 5.6 2-1.6 2.8-.8-1.1 2.8-.2 5.9 1.7-2.1 2.8-1.4-1.1 2.4-1.6 5.6 1.9-1 2.3 1-2 2.1-1.8 5.4 2.1-1.7 3.2-1.3 2.9 3.7-.3 3.4 1.5-1.8 6.3-1.3 3.1 1.6 0 2.1.9-1.8 4.8-2.1 3.7 1.7.5 2.3 1-2 5.4-2.3 3.4 2 .5 3.6.3-3 3.5-4.8 4.3-3.1 4.5.2-2.6-1.6-2.6-6.5 2.2 1.6-1 2.3 1-2.4 4.4-2.8 2.1 2.4 5.2 3.2-.9-2.7-.6-2.1-2.2 3.2-2.2 6.5 2.4-1.7 4.4-.6.4 2.1 3.3 3.4-.4-2 0-2.4 2.4 2.1 5.5 2.8-.9-2.4.8-2.8 1.3 1.5 4.5 2-1-1.7-.3-2 3.6 1.7 6.8 1.5-1.6-1.9.1-3.9 3.1-2.4 3 .9-2-1.5-1.9-5.3 2.3-3.8 3-.6-2.5-1-2.4-5.3 3.4-.5 2.3 2.5-1.8-2.3-.6-5.2 3.6-3.4 3.2-.2-1.8-1.7-.6-6.8 2-2.3 2 .9-1.6-1.2-1.5-4.5 2.1-4.3 2.7-1.2-2.1-1-2.5-6.1 1.3-3 2.1.1-1.8-.8-2.5-4.5 1.7-3.8 2.9-.8-2.6-.6-3.6-4.8 1.4-3.2 2.6-.2-2.3-.6-3.4-4.1 1.4-3.7 2.7-.7-2.5-.5-3.7-4.5 1.3-3.7 2.5-.7-2.3-.5-3.6-4.5 1.5-4.2 2.8-1.3-2.7-.4-4-4.8 1.3-3.1 2.4-.1-2.1-.6-3.1-4 1.8-4.5 2.8-1.4-2.6-.7-3.4-5.7 1.3-3.3 1.8-.2-1.6-.9-2-5 1.2-3.7 2.3-.7-2.1-.6-3.3-4.6.6-3.8 2.5-1.2-2.4.1-4.6-3.2-.4-3.3 2-1.2-2 .4-4.7-2.1-1.5-4 1.6-2.7-2.3 1.5-6.1-.5-3.5-3.2-.3-2.8-1.6 1.6-6.6.4-2.2-2 1-2-1.2 1.6-4.4 1.5-3.8-2.5-.6-3-1.1 2.3-5.7 2.6z\"></path></g><path d=\"M-28 4Q-32 16-31 27M29 8Q31 15 31 22\" fill=\"none\" stroke=\"#d2c3a2\" stroke-width=\"2.6\" stroke-linecap=\"round\"></path><path d=\"M0-43C14-43 21-38 21-27.5C21-17.5 14-12 0-12C-14-12-21-17.5-21-27.5C-21-38-14-43 0-43Z\" fill=\"#fdeed8\"></path><ellipse cx=\"-14\" cy=\"-21\" rx=\"4.4\" ry=\"3\" fill=\"#f7b3a4\"></ellipse><ellipse cx=\"14\" cy=\"-21\" rx=\"4.4\" ry=\"3\" fill=\"#f7b3a4\"></ellipse>",
        "awake": "<g transform=\"translate(-10 -29)\"><g class=\"character-eye\"><ellipse rx=\"3.2\" ry=\"4.4\" fill=\"#1d1c1f\"></ellipse><circle cx=\"1.088\" cy=\"-1.7600000000000002\" r=\"1.184\" fill=\"#fff\"></circle></g></g><g transform=\"translate(10 -29)\"><g class=\"character-eye\"><ellipse rx=\"3.2\" ry=\"4.4\" fill=\"#1d1c1f\"></ellipse><circle cx=\"1.088\" cy=\"-1.7600000000000002\" r=\"1.184\" fill=\"#fff\"></circle></g></g><path d=\"M-5-24H5C5-17.5-5-17.5-5-24Z\" fill=\"#7a2f2a\" stroke=\"#1d1c1f\" stroke-width=\"2\" stroke-linejoin=\"round\"></path>",
        "resting": "<path d=\"M-13.6-30Q-10-25.5-6.4-30M6.4-30Q10-25.5 13.6-30M-3.5-22.5Q0-19.5 3.5-22.5\" fill=\"none\" stroke=\"#1d1c1f\" stroke-width=\"2.6\" stroke-linecap=\"round\"></path>",
      },
      "grok": {
        "fit": "",
        "art": "<g transform=\"translate(0 6)\" opacity=\"0.3\"><circle r=\"43\" fill=\"#3a0a1c\"></circle></g><circle r=\"43\" fill=\"#111013\"></circle>",
        "awake": "<g transform=\"translate(4 -14) rotate(-33)\"><rect class=\"character-eye\" x=\"-5\" y=\"-12\" width=\"10\" height=\"24\" rx=\"5\" fill=\"#fff\"></rect></g><g transform=\"translate(23.5 -23) rotate(-33)\"><rect class=\"character-eye\" x=\"-3.6\" y=\"-11\" width=\"7.2\" height=\"22\" rx=\"3.6\" fill=\"#fff\"></rect></g>",
        "resting": "<g fill=\"none\" stroke=\"#fff\" stroke-width=\"4\" stroke-linecap=\"round\"><path d=\"M-4 0H4\" transform=\"translate(4 -14) rotate(-33)\"></path><path d=\"M-2.6 0H2.6\" transform=\"translate(23.5 -23) rotate(-33)\"></path></g>",
      },
    },
    "laurel": "<svg viewBox=\"4 22 62 156\" aria-hidden=\"true\"><path d=\"M64 165A74 74 0 0 1 59 39\" fill=\"none\" stroke=\"#fff\" stroke-width=\"4\" stroke-linecap=\"round\"></path><g transform=\"translate(59 161) rotate(-182) scale(1.36)\"><path class=\"laurel-leaf\" style=\"--i:0\" d=\"M0 0C5-10 18-10 26 0C18 10 5 10 0 0Z\" fill=\"#fff\"></path></g><g transform=\"translate(59 161) rotate(-110) scale(0.9)\"><path class=\"laurel-leaf\" style=\"--i:0.5\" d=\"M0 0C5-10 18-10 26 0C18 10 5 10 0 0Z\" fill=\"#fff\"></path></g><g transform=\"translate(38 141) rotate(-160) scale(1.28)\"><path class=\"laurel-leaf\" style=\"--i:1\" d=\"M0 0C5-10 18-10 26 0C18 10 5 10 0 0Z\" fill=\"#fff\"></path></g><g transform=\"translate(38 141) rotate(-88) scale(0.84)\"><path class=\"laurel-leaf\" style=\"--i:1.5\" d=\"M0 0C5-10 18-10 26 0C18 10 5 10 0 0Z\" fill=\"#fff\"></path></g><g transform=\"translate(27 114) rotate(-137) scale(1.2)\"><path class=\"laurel-leaf\" style=\"--i:2\" d=\"M0 0C5-10 18-10 26 0C18 10 5 10 0 0Z\" fill=\"#fff\"></path></g><g transform=\"translate(27 114) rotate(-65) scale(0.79)\"><path class=\"laurel-leaf\" style=\"--i:2.5\" d=\"M0 0C5-10 18-10 26 0C18 10 5 10 0 0Z\" fill=\"#fff\"></path></g><g transform=\"translate(27 86) rotate(-115) scale(1.12)\"><path class=\"laurel-leaf\" style=\"--i:3\" d=\"M0 0C5-10 18-10 26 0C18 10 5 10 0 0Z\" fill=\"#fff\"></path></g><g transform=\"translate(27 86) rotate(-43) scale(0.74)\"><path class=\"laurel-leaf\" style=\"--i:3.5\" d=\"M0 0C5-10 18-10 26 0C18 10 5 10 0 0Z\" fill=\"#fff\"></path></g><g transform=\"translate(38 59) rotate(-92) scale(1.03)\"><path class=\"laurel-leaf\" style=\"--i:4\" d=\"M0 0C5-10 18-10 26 0C18 10 5 10 0 0Z\" fill=\"#fff\"></path></g><g transform=\"translate(38 59) rotate(-20) scale(0.68)\"><path class=\"laurel-leaf\" style=\"--i:4.5\" d=\"M0 0C5-10 18-10 26 0C18 10 5 10 0 0Z\" fill=\"#fff\"></path></g><g transform=\"translate(59 39) rotate(-34) scale(0.95)\"><path class=\"laurel-leaf\" style=\"--i:5\" d=\"M0 0C5-10 18-10 26 0C18 10 5 10 0 0Z\" fill=\"#fff\"></path></g></svg>",
  };
  /* End of the copy. */

  root.SpriteKit = {
    character,
    sprite,
    walker,
    filler,
    bot,
    laurel,
    limb,
    body,
    face,
    swing,
    follow,
    library,
  };
})(typeof window === "undefined" ? globalThis : window);
