(() => {
  const CANVAS_W = 3200;
  const CANVAS_H = 2400;
  const S = CANVAS_W / 2400; // 1.3333x scale factor from base 2400x1800 geometry

  const pt = (x, y) => ({ x: x * S, y: y * S });

  // Perspective geometry presets (base 2400x1800 coordinates scaled by S)
  const STYLE_CONFIGS = {
    style1: {
      side: "left",
      lidQuad: [
        pt(315, 345),   // Top-Left
        pt(1615, 250),  // Top-Right
        pt(1755, 1022), // Bottom-Right
        pt(455, 1220),  // Bottom-Left
      ],
      deckQuad: [
        pt(445, 1216),  // Back-Left
        pt(1765, 1018), // Back-Right
        pt(2210, 1292), // Front-Right
        pt(790, 1530),  // Front-Left
      ],
    },
    style2: {
      side: "front",
      lidQuad: [
        pt(425, 160),   // Top-Left
        pt(1975, 160),  // Top-Right
        pt(1955, 1075), // Bottom-Right
        pt(445, 1075),  // Bottom-Left
      ],
      deckQuad: [
        pt(440, 1077),  // Back-Left
        pt(1960, 1077), // Back-Right
        pt(2135, 1500), // Front-Right
        pt(265, 1500),  // Front-Left
      ],
    },
    style3: {
      side: "right",
      lidQuad: [
        pt(785, 250),   // Top-Left
        pt(2085, 345),  // Top-Right
        pt(1945, 1220), // Bottom-Right
        pt(645, 1022),  // Bottom-Left
      ],
      deckQuad: [
        pt(635, 1018),  // Back-Left
        pt(1955, 1216), // Back-Right
        pt(1610, 1530), // Front-Right
        pt(190, 1292),  // Front-Left
      ],
    },
  };

  const FINISH_PALETTES = {
    "space-gray": {
      deckTop: ["#a4a6ab", "#898b90", "#76787d"],
      rimLight: "#dcdee2",
      rimMid: "#828489",
      rimDark: "#36383c",
      baseFront: ["#96989d", "#686a6f", "#383a3e", "#1d1e21"],
      baseSide: ["#7b7d82", "#4e5054", "#282a2d", "#151618"],
      wellBg: "#0d0e11",
      keyTop: "#27292e",
      keyTopHi: "#32353b",
      keyEdge: "#07080a",
      keyLabel: "rgba(246, 248, 252, 0.94)",
      trackpadBg: "rgba(32, 34, 38, 0.14)",
      trackpadBorder: "rgba(18, 20, 24, 0.68)",
      speakerDot: "rgba(18, 19, 22, 0.62)",
      notchOuter: "#43454a",
      notchInner: "#d4d6db",
      rubberFoot: "#121315",
    },
    silver: {
      deckTop: ["#eaecf0", "#d4d7dc", "#c0c3c9"],
      rimLight: "#ffffff",
      rimMid: "#d4d7dc",
      rimDark: "#8c9096",
      baseFront: ["#e2e4e8", "#b4b7bd", "#80848a", "#56595e"],
      baseSide: ["#c7cad0", "#95989e", "#66696f", "#45484d"],
      wellBg: "#101114",
      keyTop: "#26282d",
      keyTopHi: "#31343a",
      keyEdge: "#08090b",
      keyLabel: "rgba(246, 248, 252, 0.94)",
      trackpadBg: "rgba(120, 124, 132, 0.12)",
      trackpadBorder: "rgba(85, 89, 96, 0.55)",
      speakerDot: "rgba(38, 40, 46, 0.45)",
      notchOuter: "#9ea2a8",
      notchInner: "#f5f7fa",
      rubberFoot: "#1a1b1e",
    },
    midnight: {
      deckTop: ["#434a56", "#313742", "#242932"],
      rimLight: "#768091",
      rimMid: "#3c4350",
      rimDark: "#15181e",
      baseFront: ["#3d434e", "#272c34", "#15181d", "#0b0d10"],
      baseSide: ["#2e333c", "#1d2027", "#101216", "#08090b"],
      wellBg: "#0b0c0f",
      keyTop: "#21242b",
      keyTopHi: "#2b2f38",
      keyEdge: "#050608",
      keyLabel: "rgba(242, 245, 252, 0.9)",
      trackpadBg: "rgba(16, 18, 24, 0.25)",
      trackpadBorder: "rgba(8, 10, 14, 0.78)",
      speakerDot: "rgba(8, 10, 14, 0.72)",
      notchOuter: "#242830",
      notchInner: "#666f80",
      rubberFoot: "#090a0c",
    },
    black: {
      deckTop: ["#222327", "#17181c", "#101114"],
      rimLight: "#43464d",
      rimMid: "#191a1e",
      rimDark: "#0b0c0e",
      baseFront: ["#1d1e22", "#121316", "#0c0d0f", "#060708"],
      baseSide: ["#16171a", "#0d0e11", "#08090b", "#040506"],
      wellBg: "#07080a",
      keyTop: "#1c1d21",
      keyTopHi: "#24252a",
      keyEdge: "#030304",
      keyLabel: "rgba(242, 244, 250, 0.92)",
      trackpadBg: "rgba(10, 11, 14, 0.22)",
      trackpadBorder: "rgba(255, 255, 255, 0.14)",
      speakerDot: "rgba(6, 7, 9, 0.75)",
      notchOuter: "#111215",
      notchInner: "#4a4d55",
      rubberFoot: "#050506",
    },
  };

  function adjustHex(hex, delta) {
    const clean = hex.replace("#", "");
    const r = Math.min(255, Math.max(0, parseInt(clean.slice(0, 2), 16) + delta));
    const g = Math.min(255, Math.max(0, parseInt(clean.slice(2, 4), 16) + delta));
    const b = Math.min(255, Math.max(0, parseInt(clean.slice(4, 6), 16) + delta));
    return `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
  }

  function buildCustomPalette(hex) {
    const clean = hex.replace("#", "");
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    const luma = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    const isDark = luma < 0.32;

    return {
      deckTop: [adjustHex(hex, 16), hex, adjustHex(hex, -16)],
      rimLight: adjustHex(hex, isDark ? 48 : 36),
      rimMid: adjustHex(hex, -8),
      rimDark: adjustHex(hex, -36),
      baseFront: [adjustHex(hex, 8), adjustHex(hex, -18), adjustHex(hex, -34), adjustHex(hex, -50)],
      baseSide: [adjustHex(hex, -8), adjustHex(hex, -28), adjustHex(hex, -44), adjustHex(hex, -60)],
      wellBg: "#0b0c0f",
      keyTop: "#222429",
      keyTopHi: "#2c2f36",
      keyEdge: "#060709",
      keyLabel: "rgba(244, 246, 252, 0.92)",
      trackpadBg: isDark ? "rgba(0, 0, 0, 0.16)" : "rgba(0, 0, 0, 0.08)",
      trackpadBorder: isDark ? "rgba(255, 255, 255, 0.18)" : "rgba(0, 0, 0, 0.34)",
      speakerDot: "rgba(18, 19, 22, 0.55)",
      notchOuter: adjustHex(hex, -26),
      notchInner: adjustHex(hex, 42),
      rubberFoot: "#0b0c0e",
    };
  }

  const SIZE_PROFILES = {
    "13": {
      frameScale: 0.85,
      wellXRatio: 0.042,
      wellWRatio: 0.916,
      tpWRatio: 0.41,
      notchHalfW: 0.076,
      baseThickness: 0.92,
    },
    "15": {
      frameScale: 0.94,
      wellXRatio: 0.065,
      wellWRatio: 0.87,
      tpWRatio: 0.38,
      notchHalfW: 0.068,
      baseThickness: 0.96,
    },
    "16": {
      frameScale: 1.0,
      wellXRatio: 0.105,
      wellWRatio: 0.79,
      tpWRatio: 0.35,
      notchHalfW: 0.062,
      baseThickness: 1.08,
    },
  };

  const state = {
    style: "style1",
    size: "15",
    image: null,
    fitMode: "stretch",
    screenBgColor: "#ffffff",
    finish: "space-gray",
    customFinishColor: "#2b2d32",
    bgMode: "studio-gray",
    customBgColor: "#a5a5a5",
    padMode: "full",
    padPx: 420,
    glare: true,
    shadow: true,
    layers: [],
    selectedLayerId: null,
  };

  // DOM Elements
  const canvas = document.getElementById("mockupCanvas");
  const displayCtx = canvas.getContext("2d");
  let ctx = displayCtx;
  const styleGroup = document.getElementById("styleGroup");
  const sizeGroup = document.getElementById("sizeGroup");
  const themeToggle = document.getElementById("themeToggle");
  const dropzone = document.getElementById("dropzone");
  const imageInput = document.getElementById("imageInput");
  const fileNameEl = document.getElementById("fileName");
  const resetSampleBtn = document.getElementById("resetSampleBtn");
  const fitModeGroup = document.getElementById("fitModeGroup");
  const screenBgGroup = document.getElementById("screenBgGroup");
  const screenBgColor = document.getElementById("screenBgColor");
  const screenBgHex = document.getElementById("screenBgHex");
  const finishGroup = document.getElementById("finishGroup");
  const customFinishSwatch = document.getElementById("customFinishSwatch");
  const customFinishColor = document.getElementById("customFinishColor");
  const bgPresetGroup = document.getElementById("bgPresetGroup");
  const customBgColor = document.getElementById("customBgColor");
  const paddingGroup = document.getElementById("paddingGroup");
  const paddingSlider = document.getElementById("paddingSlider");
  const paddingValue = document.getElementById("paddingValue");
  const glareToggle = document.getElementById("glareToggle");
  const shadowToggle = document.getElementById("shadowToggle");
  const downloadBtn = document.getElementById("downloadBtn");

  // Overlay Canvas Controls (Canva-style text & images)
  const addTextBtn = document.getElementById("addTextBtn");
  const addOverlayImgBtn = document.getElementById("addOverlayImgBtn");
  const overlayImageInput = document.getElementById("overlayImageInput");
  const overlayLayerList = document.getElementById("overlayLayerList");
  const overlayInspector = document.getElementById("overlayInspector");
  const textStyleControls = document.getElementById("textStyleControls");
  const imageStyleControls = document.getElementById("imageStyleControls");
  const olTextInput = document.getElementById("olTextInput");
  const olFontFamily = document.getElementById("olFontFamily");
  const olBoldBtn = document.getElementById("olBoldBtn");
  const olItalicBtn = document.getElementById("olItalicBtn");
  const olAlignGroup = document.getElementById("olAlignGroup");
  const olTextColor = document.getElementById("olTextColor");
  const olBgToggle = document.getElementById("olBgToggle");
  const olBgColor = document.getElementById("olBgColor");
  const olFontSize = document.getElementById("olFontSize");
  const olFontSizeVal = document.getElementById("olFontSizeVal");
  const olImgScale = document.getElementById("olImgScale");
  const olImgScaleVal = document.getElementById("olImgScaleVal");
  const olImgRadius = document.getElementById("olImgRadius");
  const olImgRadiusVal = document.getElementById("olImgRadiusVal");
  const olRotation = document.getElementById("olRotation");
  const olRotationVal = document.getElementById("olRotationVal");
  const olOpacity = document.getElementById("olOpacity");
  const olOpacityVal = document.getElementById("olOpacityVal");
  const olShadowToggle = document.getElementById("olShadowToggle");
  const olZGroup = document.getElementById("olZGroup");
  const olDeleteBtn = document.getElementById("olDeleteBtn");

  // Ultra-HD Retina Screen Buffer (3200 x 2000 base, scales up to 4096 for 4K images)
  const screenBuffer = document.createElement("canvas");
  screenBuffer.width = 3200;
  screenBuffer.height = 2000;
  const screenBufCtx = screenBuffer.getContext("2d");
  screenBufCtx.imageSmoothingEnabled = true;
  screenBufCtx.imageSmoothingQuality = "high";

  // High-DPI Flat Deck Detail Buffer (Keyboard + Speakers + Trackpad + Hinge AO)
  const deckBuffer = document.createElement("canvas");
  deckBuffer.width = 2400;
  deckBuffer.height = 1400;
  const deckBufCtx = deckBuffer.getContext("2d");

  // Cached offscreen 4K layers for instant 60fps color picking & shadow toggling
  const shadowLayer = document.createElement("canvas");
  shadowLayer.width = CANVAS_W;
  shadowLayer.height = CANVAS_H;
  const shadowCtx = shadowLayer.getContext("2d");

  const laptopLayer = document.createElement("canvas");
  laptopLayer.width = CANVAS_W;
  laptopLayer.height = CANVAS_H;
  const laptopCtx = laptopLayer.getContext("2d");
  laptopCtx.imageSmoothingEnabled = true;
  laptopCtx.imageSmoothingQuality = "high";

  // Full 4K master composite (for crisp export) + 2x progressive downsample layer for 1:1 preview
  const composite4K = document.createElement("canvas");
  composite4K.width = CANVAS_W;
  composite4K.height = CANVAS_H;
  const composite4KCtx = composite4K.getContext("2d");
  composite4KCtx.imageSmoothingEnabled = true;
  composite4KCtx.imageSmoothingQuality = "high";

  const halfLayer = document.createElement("canvas");
  halfLayer.width = CANVAS_W / 2;
  halfLayer.height = CANVAS_H / 2;
  const halfCtx = halfLayer.getContext("2d");
  halfCtx.imageSmoothingEnabled = true;
  halfCtx.imageSmoothingQuality = "high";

  const dirty = {
    screenBuf: true,
    deckBuf: true,
    shadow: true,
    laptop: true,
    composite: true,
  };
  let rafId = null;

  // Offscreen WebGL canvas for anisotropic mipmapped perspective warping
  const glCanvas = document.createElement("canvas");
  glCanvas.width = CANVAS_W;
  glCanvas.height = CANVAS_H;
  const glState = initWebGL(glCanvas);

  // ---------------- Homography Math ----------------

  function computeHomography(quad) {
    const [p0, p1, p2, p3] = quad;
    const dx1 = p1.x - p2.x;
    const dx2 = p3.x - p2.x;
    const dx3 = p0.x - p1.x + p2.x - p3.x;
    const dy1 = p1.y - p2.y;
    const dy2 = p3.y - p2.y;
    const dy3 = p0.y - p1.y + p2.y - p3.y;

    let g = 0;
    let h = 0;
    if (Math.abs(dx3) > 1e-6 || Math.abs(dy3) > 1e-6) {
      const det = dx1 * dy2 - dx2 * dy1;
      g = (dx3 * dy2 - dx2 * dy3) / det;
      h = (dx1 * dy3 - dx3 * dy1) / det;
    }

    const a = p1.x - p0.x + g * p1.x;
    const b = p3.x - p0.x + h * p3.x;
    const c = p0.x;
    const d = p1.y - p0.y + g * p1.y;
    const e = p3.y - p0.y + h * p3.y;
    const f = p0.y;

    return [a, b, c, d, e, f, g, h, 1];
  }

  function invert3x3(m) {
    const [a, b, c, d, e, f, g, h, i] = m;
    const A = e * i - f * h;
    const B = -(d * i - f * g);
    const C = d * h - e * g;
    const D = -(b * i - c * h);
    const E = a * i - c * g;
    const F = -(a * h - b * g);
    const G = b * f - c * e;
    const H = -(a * f - c * d);
    const I = a * e - b * d;
    const det = a * A + b * B + c * C;
    return [A / det, D / det, G / det, B / det, E / det, H / det, C / det, F / det, I / det];
  }

  function projectPoint(H, u, v) {
    const x = H[0] * u + H[1] * v + H[2];
    const y = H[3] * u + H[4] * v + H[5];
    const w = H[6] * u + H[7] * v + H[8];
    return { x: x / w, y: y / w };
  }

  function projectRect(H, u0, v0, u1, v1) {
    return [
      projectPoint(H, u0, v0),
      projectPoint(H, u1, v0),
      projectPoint(H, u1, v1),
      projectPoint(H, u0, v1),
    ];
  }

  function scaleQuadAroundCenter(quad, scale) {
    if (scale === 1.0) return quad;
    const cx = CANVAS_W * 0.5;
    const cy = CANVAS_H * 0.52;
    return quad.map((p) => ({
      x: cx + (p.x - cx) * scale,
      y: cy + (p.y - cy) * scale,
    }));
  }

  let cachedGeomKey = "";
  let cachedGeomVal = null;

  function getActiveGeometry() {
    const cfg = STYLE_CONFIGS[state.style];
    const profile = SIZE_PROFILES[state.size] || SIZE_PROFILES["15"];
    const heightScale = 1.0;

    const key = `${state.style}|${state.size}`;
    if (key === cachedGeomKey && cachedGeomVal) return cachedGeomVal;

    const lidQuad = scaleQuadAroundCenter(cfg.lidQuad, profile.frameScale);
    const deckQuad = scaleQuadAroundCenter(cfg.deckQuad, profile.frameScale);
    const hLid = computeHomography(lidQuad);
    const hDeck = computeHomography(deckQuad);
    const screenQuad = projectRect(hLid, 0.017, 0.021, 0.983, 0.966);
    const hScreen = computeHomography(screenQuad);

    cachedGeomKey = key;
    cachedGeomVal = {
      side: cfg.side,
      isFront: cfg.side === "front",
      heightScale,
      profile,
      frameScale: profile.frameScale,
      lidQuad,
      deckQuad,
      screenQuad,
      hLid,
      hDeck,
      invHDeck: invert3x3(hDeck),
      hScreen,
      invHScreen: invert3x3(hScreen),
    };
    return cachedGeomVal;
  }

  // ---------------- WebGL2 / WebGL1 Perspective Renderer ----------------

  function initWebGL(targetCanvas) {
    let isWebGL2 = true;
    let gl = targetCanvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true });
    if (!gl) {
      isWebGL2 = false;
      gl = targetCanvas.getContext("webgl", { alpha: true, premultipliedAlpha: true });
    }
    if (!gl) return null;

    const vsSource = `
      attribute vec2 a_pos;
      void main() {
        gl_Position = vec4(a_pos, 0.0, 1.0);
      }
    `;

    const fsSource = `
      precision highp float;
      uniform sampler2D u_tex;
      uniform mat3 u_invH;
      uniform vec2 u_res;
      uniform float u_lodBias;
      void main() {
        vec2 canvasPos = vec2(gl_FragCoord.x, u_res.y - gl_FragCoord.y);
        vec3 p = u_invH * vec3(canvasPos, 1.0);
        vec2 uv = p.xy / p.z;
        if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
          discard;
        }
        gl_FragColor = texture2D(u_tex, uv, u_lodBias);
      }
    `;

    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    };

    const program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, vsSource));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fsSource));
    gl.linkProgram(program);
    gl.useProgram(program);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const aPos = gl.getAttribLocation(program, "a_pos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    const anisoExt =
      gl.getExtension("EXT_texture_filter_anisotropic") ||
      gl.getExtension("WEBKIT_EXT_texture_filter_anisotropic");

    return {
      gl,
      isWebGL2,
      tex,
      anisoExt,
      uInvH: gl.getUniformLocation(program, "u_invH"),
      uRes: gl.getUniformLocation(program, "u_res"),
      uLodBias: gl.getUniformLocation(program, "u_lodBias"),
    };
  }

  function renderWarpedTextureWebGL(sourceCanvas, invH, lodBias = 0.0) {
    const { gl, isWebGL2, tex, anisoExt, uInvH, uRes, uLodBias } = glState;
    gl.viewport(0, 0, CANVAS_W, CANVAS_H);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sourceCanvas);

    if (isWebGL2) {
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      if (anisoExt) {
        const maxAniso = gl.getParameter(anisoExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT);
        gl.texParameterf(gl.TEXTURE_2D, anisoExt.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(16, maxAniso));
      }
    } else {
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    }

    const colMajor = new Float32Array([
      invH[0], invH[3], invH[6],
      invH[1], invH[4], invH[7],
      invH[2], invH[5], invH[8],
    ]);

    gl.uniformMatrix3fv(uInvH, false, colMajor);
    gl.uniform2f(uRes, CANVAS_W, CANVAS_H);
    gl.uniform1f(uLodBias, isWebGL2 ? lodBias : 0.0);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  // Fallback 2D triangle-mesh warp if WebGL is unavailable
  function drawTexturedTriangle(targetCtx, img, p0, p1, p2, uv0, uv1, uv2) {
    const w = img.width;
    const h = img.height;
    const sx0 = uv0.u * w, sy0 = uv0.v * h;
    const sx1 = uv1.u * w, sy1 = uv1.v * h;
    const sx2 = uv2.u * w, sy2 = uv2.v * h;

    targetCtx.save();
    targetCtx.beginPath();
    targetCtx.moveTo(p0.x, p0.y);
    targetCtx.lineTo(p1.x, p1.y);
    targetCtx.lineTo(p2.x, p2.y);
    targetCtx.closePath();
    targetCtx.clip();

    const denom = sx0 * (sy2 - sy1) - sx1 * sy2 + sx2 * sy1 + (sx1 - sx2) * sy0;
    if (Math.abs(denom) > 1e-5) {
      const m11 = -(sy0 * (p2.x - p1.x) - sy1 * p2.x + sy2 * p1.x + (sy1 - sy2) * p0.x) / denom;
      const m12 = (sy1 * p2.y + sy0 * (p1.y - p2.y) - sy2 * p1.y + (sy2 - sy1) * p0.y) / denom;
      const m21 = (sx0 * (p2.x - p1.x) - sx1 * p2.x + sx2 * p1.x + (sx1 - sx2) * p0.x) / denom;
      const m22 = -(sx1 * p2.y + sx0 * (p1.y - p2.y) - sx2 * p1.y + (sx2 - sx1) * p0.y) / denom;
      const dx = (sx0 * (sy2 * p1.x - sy1 * p2.x) + sy0 * (sx1 * p2.x - sx2 * p1.x) + (sx2 * sy1 - sx1 * sy2) * p0.x) / denom;
      const dy = (sx0 * (sy2 * p1.y - sy1 * p2.y) + sy0 * (sx1 * p2.y - sx2 * p1.y) + (sx2 * sy1 - sx1 * sy2) * p0.y) / denom;
      targetCtx.transform(m11, m12, m21, m22, dx, dy);
      targetCtx.drawImage(img, 0, 0);
    }
    targetCtx.restore();
  }

  function renderWarpedFallback2D(targetCtx, sourceCanvas, H) {
    const cols = 30;
    const rows = 20;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const u0 = c / cols, u1 = (c + 1) / cols;
        const v0 = r / rows, v1 = (r + 1) / rows;
        const p00 = projectPoint(H, u0, v0);
        const p10 = projectPoint(H, u1, v0);
        const p11 = projectPoint(H, u1, v1);
        const p01 = projectPoint(H, u0, v1);
        drawTexturedTriangle(targetCtx, sourceCanvas, p00, p10, p11, { u: u0, v: v0 }, { u: u1, v: v0 }, { u: u1, v: v1 });
        drawTexturedTriangle(targetCtx, sourceCanvas, p00, p11, p01, { u: u0, v: v0 }, { u: u1, v: v1 }, { u: u0, v: v1 });
      }
    }
  }

  // ---------------- Drawing Helpers ----------------

  function tracePoly(targetCtx, pts) {
    targetCtx.beginPath();
    targetCtx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      targetCtx.lineTo(pts[i].x, pts[i].y);
    }
    targetCtx.closePath();
  }

  function traceRoundedQuadCustom(targetCtx, pts, radii) {
    targetCtx.beginPath();
    for (let i = 0; i < 4; i++) {
      const prev = pts[(i + 3) % 4];
      const curr = pts[i];
      const next = pts[(i + 1) % 4];
      const v1x = prev.x - curr.x;
      const v1y = prev.y - curr.y;
      const v2x = next.x - curr.x;
      const v2y = next.y - curr.y;
      const len1 = Math.hypot(v1x, v1y);
      const len2 = Math.hypot(v2x, v2y);
      const rad = radii[i];
      const r1 = Math.min(rad, len1 * 0.25);
      const r2 = Math.min(rad, len2 * 0.25);
      const startX = curr.x + (v1x / len1) * r1;
      const startY = curr.y + (v1y / len1) * r1;
      const endX = curr.x + (v2x / len2) * r2;
      const endY = curr.y + (v2y / len2) * r2;
      if (i === 0) targetCtx.moveTo(startX, startY);
      else targetCtx.lineTo(startX, startY);
      targetCtx.quadraticCurveTo(curr.x, curr.y, endX, endY);
    }
    targetCtx.closePath();
  }

  function traceRoundedQuad(targetCtx, pts, radius = 14) {
    traceRoundedQuadCustom(targetCtx, pts, [radius, radius, radius, radius]);
  }

  function roundRectPath(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.lineTo(x + w - r, y);
    c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r);
    c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r);
    c.quadraticCurveTo(x, y, x + r, y);
    c.closePath();
  }

  // ---------------- Screen Buffer & High-Res Sample UI ----------------

  function prepareScreenBuffer(geom) {
    const img = state.image;
    const targetW = img ? Math.max(3200, Math.min(4096, img.width)) : 3200;
    const targetH = Math.round((targetW * geom.heightScale) / 1.6);
    if (screenBuffer.width !== targetW || screenBuffer.height !== targetH) {
      screenBuffer.width = targetW;
      screenBuffer.height = targetH;
      screenBufCtx.imageSmoothingEnabled = true;
      screenBufCtx.imageSmoothingQuality = "high";
    }

    const bw = screenBuffer.width;
    const bh = screenBuffer.height;
    screenBufCtx.clearRect(0, 0, bw, bh);

    if (!img) return;

    screenBufCtx.fillStyle = state.screenBgColor;
    screenBufCtx.fillRect(0, 0, bw, bh);

    if (state.fitMode === "stretch") {
      screenBufCtx.drawImage(img, 0, 0, bw, bh);
      return;
    }

    const imgRatio = img.width / img.height;
    const bufRatio = bw / bh;
    let drawW, drawH, drawX, drawY;

    if (state.fitMode === "cover") {
      if (imgRatio > bufRatio) {
        drawH = bh;
        drawW = bh * imgRatio;
        drawX = (bw - drawW) / 2;
        drawY = 0;
      } else {
        drawW = bw;
        drawH = bw / imgRatio;
        drawX = 0;
        drawY = (bh - drawH) / 2;
      }
    } else {
      if (imgRatio > bufRatio) {
        drawW = bw;
        drawH = bw / imgRatio;
        drawX = 0;
        drawY = (bh - drawH) / 2;
      } else {
        drawH = bh;
        drawW = bh * imgRatio;
        drawX = (bw - drawW) / 2;
        drawY = 0;
      }
    }

    screenBufCtx.drawImage(img, drawX, drawY, drawW, drawH);
  }

  function createSampleUIImage() {
    const sc = document.createElement("canvas");
    sc.width = 2560;
    sc.height = 1600;
    const c = sc.getContext("2d");

    // Top white editorial section
    c.fillStyle = "#f8f9fa";
    c.fillRect(0, 0, 2560, 752);

    // Portrait card
    const grad = c.createLinearGradient(176, 100, 896, 656);
    grad.addColorStop(0, "#d9dee6");
    grad.addColorStop(1, "#b4becc");
    c.fillStyle = grad;
    c.fillRect(176, 104, 736, 544);

    c.fillStyle = "#8e9bb0";
    c.beginPath();
    c.arc(544, 312, 108, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.ellipse(544, 576, 200, 136, 0, Math.PI, Math.PI * 2);
    c.fill();

    // Editorial typography
    c.fillStyle = "#18181b";
    c.font = "700 66px -apple-system, BlinkMacSystemFont, sans-serif";
    c.fillText("FEATURED DESIGN PREVIEW", 1008, 192);

    c.fillStyle = "#52525b";
    c.font = "600 28px -apple-system, BlinkMacSystemFont, sans-serif";
    c.fillText("RETINA 4K MOCKUP TEMPLATE  •  16:10 DISPLAY", 1008, 256);

    c.fillStyle = "#3f3f46";
    c.font = "400 35px -apple-system, BlinkMacSystemFont, sans-serif";
    const lines = [
      "Unggah gambar UI, landing page, atau dashboard Anda di panel",
      "sebelah kiri untuk langsung melihat hasilnya di atas layar MacBook",
      "perspektif ini dengan ketajaman Retina dan pencahayaan realistis.",
    ];
    lines.forEach((line, idx) => {
      c.fillText(line, 1008, 352 + idx * 58);
    });

    // Accent CTA button
    c.fillStyle = "#b91c1c";
    c.fillRect(1008, 552, 304, 86);
    c.fillStyle = "#ffffff";
    c.font = "700 28px -apple-system, BlinkMacSystemFont, sans-serif";
    c.fillText("GET STARTED", 1066, 606);

    // Dark footer section
    c.fillStyle = "#111214";
    c.fillRect(0, 752, 2560, 848);

    c.fillStyle = "#222428";
    c.fillRect(576, 848, 1808, 176);

    c.fillStyle = "#ffffff";
    c.font = "700 44px -apple-system, BlinkMacSystemFont, sans-serif";
    c.fillText("STUDIO", 176, 920);
    c.fillText("MOCKUP", 176, 976);

    c.fillStyle = "#e4e4e7";
    c.font = "600 42px -apple-system, BlinkMacSystemFont, sans-serif";
    c.fillText("EXPERIENCE PIXEL-PERFECT PRESENTATIONS", 640, 932);

    c.fillStyle = "#a1a1aa";
    c.font = "400 28px -apple-system, BlinkMacSystemFont, sans-serif";
    c.fillText("Drag & drop PNG, JPG, WebP, or SVG directly onto the canvas.", 640, 982);

    c.fillStyle = "#ffffff";
    c.fillRect(2048, 896, 288, 76);
    c.fillStyle = "#111214";
    c.font = "700 24px -apple-system, BlinkMacSystemFont, sans-serif";
    c.fillText("UPLOAD IMAGE", 2098, 944);

    const cols = [
      { title: "TEMPLATES", items: ["MacBook Pro 16\"", "Studio Gray", "Transparent PNG"] },
      { title: "FIT MODES", items: ["Cover Fill", "Contain Fit", "Custom Stretch"] },
      { title: "EXPORT", items: ["3200 × 2400 px", "4K Retina Sharp", "Zero Dependencies"] },
    ];
    cols.forEach((col, i) => {
      const cx = 176 + i * 608;
      c.fillStyle = "#ffffff";
      c.font = "700 28px -apple-system, BlinkMacSystemFont, sans-serif";
      c.fillText(col.title, cx, 1168);
      c.fillStyle = "#a1a1aa";
      c.font = "400 28px -apple-system, BlinkMacSystemFont, sans-serif";
      col.items.forEach((item, j) => {
        c.fillText(item, cx, 1240 + j * 58);
      });
    });

    return sc;
  }

  // ---------------- High-Res MacBook Pro Deck Texture ----------------

  function renderDeckDetailBuffer(pal, profile) {
    const W = deckBuffer.width;
    const H = deckBuffer.height;
    const c = deckBufCtx;
    c.clearRect(0, 0, W, H);

    // 1. Dark hinge clutch bar
    c.fillStyle = "#131417";
    roundRectPath(c, W * 0.12, -10, W * 0.76, 46, 8);
    c.fill();
    c.strokeStyle = "rgba(255, 255, 255, 0.08)";
    c.lineWidth = 2;
    c.stroke();

    // 3. Recessed Keyboard Well (width adapts to 13", 15", or 16" MacBook proportions)
    const wellX = W * profile.wellXRatio;
    const wellY = H * 0.062;
    const wellW = W * profile.wellWRatio;
    const wellH = H * 0.478;

    c.save();
    roundRectPath(c, wellX, wellY, wellW, wellH, 16);
    c.fillStyle = pal.wellBg;
    c.fill();
    c.strokeStyle = "rgba(255, 255, 255, 0.12)";
    c.lineWidth = 2;
    c.stroke();
    c.restore();

    // 5. Full MacBook Pro / Air Keycap Layout with 3D Bevels, Apple Icons & Legends
    const keyRows = [
      [
        { w: 1.5, l: "esc", align: "left" },
        { w: 1, l: "F1", icon: "bright-down" }, { w: 1, l: "F2", icon: "bright-up" },
        { w: 1, l: "F3", icon: "mission" }, { w: 1, l: "F4", icon: "search" },
        { w: 1, l: "F5", icon: "mic" }, { w: 1, l: "F6", icon: "moon" },
        { w: 1, l: "F7", icon: "rew" }, { w: 1, l: "F8", icon: "play" },
        { w: 1, l: "F9", icon: "fwd" }, { w: 1, l: "F10", icon: "mute" },
        { w: 1, l: "F11", icon: "vol-down" }, { w: 1, l: "F12", icon: "vol-up" },
        { w: 1, l: "", touchId: true },
      ],
      [
        { w: 1, l: "`", top: "~" }, { w: 1, l: "1", top: "!" }, { w: 1, l: "2", top: "@" },
        { w: 1, l: "3", top: "#" }, { w: 1, l: "4", top: "$" }, { w: 1, l: "5", top: "%" },
        { w: 1, l: "6", top: "^" }, { w: 1, l: "7", top: "&" }, { w: 1, l: "8", top: "*" },
        { w: 1, l: "9", top: "(" }, { w: 1, l: "0", top: ")" }, { w: 1, l: "-", top: "_" },
        { w: 1, l: "=", top: "+" }, { w: 1.5, l: "delete", align: "right" },
      ],
      [
        { w: 1.5, l: "tab", align: "left" },
        { w: 1, l: "Q" }, { w: 1, l: "W" }, { w: 1, l: "E" }, { w: 1, l: "R" },
        { w: 1, l: "T" }, { w: 1, l: "Y" }, { w: 1, l: "U" }, { w: 1, l: "I" },
        { w: 1, l: "O" }, { w: 1, l: "P" },
        { w: 1, l: "[", top: "{" }, { w: 1, l: "]", top: "}" }, { w: 1, l: "\\", top: "|" },
      ],
      [
        { w: 1.75, l: "caps lock", align: "left" },
        { w: 1, l: "A" }, { w: 1, l: "S" }, { w: 1, l: "D" }, { w: 1, l: "F" },
        { w: 1, l: "G" }, { w: 1, l: "H" }, { w: 1, l: "J" }, { w: 1, l: "K" },
        { w: 1, l: "L" }, { w: 1, l: ";", top: ":" }, { w: 1, l: "'", top: "\"" },
        { w: 1.75, l: "return", align: "right" },
      ],
      [
        { w: 2.25, l: "shift", align: "left" },
        { w: 1, l: "Z" }, { w: 1, l: "X" }, { w: 1, l: "C" }, { w: 1, l: "V" },
        { w: 1, l: "B" }, { w: 1, l: "N" }, { w: 1, l: "M" },
        { w: 1, l: ",", top: "<" }, { w: 1, l: ".", top: ">" }, { w: 1, l: "/", top: "?" },
        { w: 2.25, l: "shift", align: "right" },
      ],
      [
        { w: 1, l: "fn", align: "left" },
        { w: 1, l: "control", sym: "⌃", symPos: "tr" },
        { w: 1, l: "option", sym: "⌥", symPos: "tr" },
        { w: 1.25, l: "command", sym: "⌘", symPos: "tr" },
        { w: 5.0, l: "" },
        { w: 1.25, l: "command", sym: "⌘", symPos: "tl" },
        { w: 1, l: "option", sym: "⌥", symPos: "tl" },
        { w: 1, l: "◀" }, { w: 1, l: "▲▼", splitArrow: true }, { w: 1, l: "▶" },
      ],
    ];

    const padX = 16;
    const padY = 14;
    const kbX = wellX + padX;
    const kbY = wellY + padY;
    const kbW = wellW - padX * 2;
    const kbH = wellH - padY * 2;
    const gap = 9;
    const rowH = (kbH - gap * (keyRows.length - 1)) / keyRows.length;

    keyRows.forEach((row, rIdx) => {
      const totalUnits = row.reduce((sum, k) => sum + k.w, 0);
      const unitW = (kbW - gap * (row.length - 1)) / totalUnits;
      const ky = kbY + rIdx * (rowH + gap);
      let curX = kbX;

      row.forEach((key) => {
        const kw = key.w * unitW;

        if (key.splitArrow) {
          const halfH = (rowH - 5) / 2;
          drawKeycap(c, curX, ky, kw, halfH, { l: "▲" }, pal);
          drawKeycap(c, curX, ky + halfH + 5, kw, halfH, { l: "▼" }, pal);
        } else {
          drawKeycap(c, curX, ky, kw, rowH, key, pal);
        }

        curX += kw + gap;
      });
    });

    // 6. Matte Anodized Force Touch Trackpad
    const tpW = W * profile.tpWRatio;
    const tpX = (W - tpW) * 0.5;
    const tpY = H * 0.57;
    const tpH = H * 0.38;

    c.save();
    roundRectPath(c, tpX, tpY, tpW, tpH, 24);
    c.fillStyle = pal.trackpadBg;
    c.fill();
    c.strokeStyle = pal.trackpadBorder;
    c.lineWidth = 3;
    c.stroke();

    roundRectPath(c, tpX + 2, tpY + 2, tpW - 4, tpH - 4, 22);
    c.strokeStyle = "rgba(255, 255, 255, 0.09)";
    c.lineWidth = 1.5;
    c.stroke();
    c.restore();
  }

  function drawFunctionIcon(c, type, cx, cy, color) {
    c.save();
    c.strokeStyle = color;
    c.fillStyle = color;
    c.lineWidth = 1.8;
    c.lineCap = "round";
    c.lineJoin = "round";

    if (type === "bright-down" || type === "bright-up") {
      const rCore = type === "bright-up" ? 4.2 : 3.2;
      const rIn = type === "bright-up" ? 6.5 : 5.0;
      const rOut = type === "bright-up" ? 9.5 : 7.2;
      c.beginPath();
      c.arc(cx, cy, rCore, 0, Math.PI * 2);
      c.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        c.beginPath();
        c.moveTo(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn);
        c.lineTo(cx + Math.cos(a) * rOut, cy + Math.sin(a) * rOut);
        c.stroke();
      }
    } else if (type === "mission") {
      c.strokeRect(cx - 8, cy - 5, 6, 4);
      c.strokeRect(cx + 1, cy - 5, 7, 4);
      c.strokeRect(cx - 5, cy + 1, 10, 4);
    } else if (type === "search") {
      c.beginPath();
      c.arc(cx - 1.5, cy - 1.5, 5, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.moveTo(cx + 2.2, cy + 2.2);
      c.lineTo(cx + 6.5, cy + 6.5);
      c.stroke();
    } else if (type === "mic") {
      roundRectPath(c, cx - 2.6, cy - 7, 5.2, 8.5, 2.6);
      c.stroke();
      c.beginPath();
      c.arc(cx, cy - 1, 5.2, 0.15, Math.PI - 0.15);
      c.stroke();
      c.beginPath();
      c.moveTo(cx, cy + 4.2);
      c.lineTo(cx, cy + 7.2);
      c.moveTo(cx - 3.2, cy + 7.2);
      c.lineTo(cx + 3.2, cy + 7.2);
      c.stroke();
    } else if (type === "moon") {
      c.beginPath();
      c.arc(cx, cy, 6.2, -0.7, Math.PI + 0.9);
      c.arc(cx + 3.2, cy - 1.5, 5.2, Math.PI + 0.7, -0.5, true);
      c.closePath();
      c.fill();
    } else if (type === "rew") {
      for (const ox of [-4.5, 2.5]) {
        c.beginPath();
        c.moveTo(cx + ox - 4, cy);
        c.lineTo(cx + ox + 2.5, cy - 4.2);
        c.lineTo(cx + ox + 2.5, cy + 4.2);
        c.closePath();
        c.fill();
      }
    } else if (type === "play") {
      c.beginPath();
      c.moveTo(cx - 6.5, cy - 4.2);
      c.lineTo(cx - 0.5, cy);
      c.lineTo(cx - 6.5, cy + 4.2);
      c.closePath();
      c.fill();
      c.fillRect(cx + 2, cy - 4, 2, 8);
      c.fillRect(cx + 5.5, cy - 4, 2, 8);
    } else if (type === "fwd") {
      for (const ox of [-2.5, 4.5]) {
        c.beginPath();
        c.moveTo(cx + ox + 4, cy);
        c.lineTo(cx + ox - 2.5, cy - 4.2);
        c.lineTo(cx + ox - 2.5, cy + 4.2);
        c.closePath();
        c.fill();
      }
    } else if (type === "mute" || type === "vol-down" || type === "vol-up") {
      const sx = type === "mute" ? cx : cx - 2.5;
      c.beginPath();
      c.moveTo(sx - 5.5, cy - 2.4);
      c.lineTo(sx - 2.5, cy - 2.4);
      c.lineTo(sx + 1.5, cy - 5.8);
      c.lineTo(sx + 1.5, cy + 5.8);
      c.lineTo(sx - 2.5, cy + 2.4);
      c.lineTo(sx - 5.5, cy + 2.4);
      c.closePath();
      c.fill();
      if (type === "vol-down" || type === "vol-up") {
        c.beginPath();
        c.arc(sx + 2.5, cy, 3.8, -0.75, 0.75);
        c.stroke();
      }
      if (type === "vol-up") {
        c.beginPath();
        c.arc(sx + 2.5, cy, 6.8, -0.8, 0.8);
        c.stroke();
      }
    }
    c.restore();
  }

  function drawKeycap(c, x, y, w, h, key, pal) {
    // 3D drop shadow / key wall
    roundRectPath(c, x, y + 4, w, h, 9);
    c.fillStyle = pal.keyEdge;
    c.fill();

    // Keycap top flat solid color
    roundRectPath(c, x, y, w, h - 2, 9);
    c.fillStyle = pal.keyTop;
    c.fill();

    // Crisp top specular edge
    c.strokeStyle = "rgba(255, 255, 255, 0.16)";
    c.lineWidth = 1.4;
    c.stroke();

    if (key.touchId) {
      // Recessed circular Touch ID sensor
      const r = Math.min(w, h) * 0.31;
      c.fillStyle = "rgba(10, 11, 14, 0.55)";
      c.beginPath();
      c.arc(x + w / 2, y + h / 2 - 1, r, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = "rgba(255, 255, 255, 0.32)";
      c.lineWidth = 2.2;
      c.stroke();
      return;
    }

    const label = key.l;
    if (!label && !key.icon) return;

    c.fillStyle = pal.keyLabel;
    c.textBaseline = "middle";

    // Function key with monochrome vector icon above small F1..F12 label
    if (key.icon) {
      drawFunctionIcon(c, key.icon, x + w / 2, y + h * 0.36, pal.keyLabel);
      c.textAlign = "center";
      c.font = `600 11px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
      c.fillText(label, x + w / 2, y + h * 0.74);
      return;
    }

    // Modifier key with symbol + text (fn, control, option, command)
    if (key.sym) {
      c.font = `500 17px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
      if (key.symPos === "bl") {
        c.textAlign = "left";
        c.fillText(key.sym, x + 10, y + h * 0.72);
        c.textAlign = "right";
        c.font = `500 14px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
        c.fillText(label, x + w - 10, y + h * 0.28);
      } else if (key.symPos === "tr") {
        c.textAlign = "right";
        c.fillText(key.sym, x + w - 10, y + h * 0.28);
        c.textAlign = "center";
        c.font = `500 14px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
        c.fillText(label, x + w / 2, y + h * 0.72);
      } else {
        c.textAlign = "left";
        c.fillText(key.sym, x + 10, y + h * 0.28);
        c.textAlign = "center";
        c.font = `500 14px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
        c.fillText(label, x + w / 2, y + h * 0.72);
      }
      return;
    }

    if (key.top) {
      c.textAlign = "center";
      c.font = `500 15px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
      c.fillText(key.top, x + w / 2, y + h * 0.3);
      c.font = `600 19px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
      c.fillText(label, x + w / 2, y + h * 0.69);
    } else if (key.align === "left") {
      c.textAlign = "left";
      c.font = `500 16px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
      c.fillText(label, x + 13, y + h * 0.7);
    } else if (key.align === "right") {
      c.textAlign = "right";
      c.font = `500 16px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
      c.fillText(label, x + w - 13, y + h * 0.7);
    } else {
      c.textAlign = "center";
      c.font = `500 24px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
      c.fillText(label, x + w / 2, y + h * 0.48);
    }
  }

  // ---------------- Studio Background & Chassis Rendering ----------------

  function drawBackground() {
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    if (state.bgMode === "transparent") return;

    if (state.bgMode === "studio-gray") {
      ctx.fillStyle = "#a5a5a5";
    } else if (state.bgMode === "light") {
      ctx.fillStyle = "#eceef2";
    } else if (state.bgMode === "dark") {
      ctx.fillStyle = "#1b1d22";
    } else {
      ctx.fillStyle = state.customBgColor;
    }

    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  }

  function drawStudioShadow(geom) {
    const sc = geom.frameScale;
    const sPoly = (pts) => scaleQuadAroundCenter(pts, sc);
    ctx.save();
    if (geom.isFront) {
      // 1. Wide soft symmetric ambient shadow
      ctx.filter = `blur(${48 * S * sc}px)`;
      ctx.fillStyle = "rgba(0, 0, 0, 0.24)";
      tracePoly(ctx, sPoly([
        pt(240, 1120),
        pt(2160, 1120),
        pt(2155, 1595),
        pt(245, 1595),
      ]));
      ctx.fill();

      // 2. Medium penumbra shadow beneath front base
      ctx.filter = `blur(${20 * S * sc}px)`;
      ctx.fillStyle = "rgba(0, 0, 0, 0.36)";
      tracePoly(ctx, sPoly([
        pt(290, 1485),
        pt(2110, 1485),
        pt(2105, 1572),
        pt(295, 1572),
      ]));
      ctx.fill();

      // 3. Tight contact shadow right below front lip
      ctx.filter = `blur(${7 * S * sc}px)`;
      ctx.fillStyle = "rgba(0, 0, 0, 0.54)";
      tracePoly(ctx, sPoly([
        pt(325, 1510),
        pt(2075, 1510),
        pt(2070, 1548),
        pt(330, 1548),
      ]));
      ctx.fill();
    } else if (geom.side === "right") {
      // 1. Wide soft ambient floor shadow extending right-back
      ctx.filter = `blur(${52 * S * sc}px)`;
      ctx.fillStyle = "rgba(0, 0, 0, 0.24)";
      tracePoly(ctx, sPoly([
        pt(2200, 1255),
        pt(665, 1030),
        pt(185, 1325),
        pt(1630, 1598),
      ]));
      ctx.fill();

      // 2. Medium penumbra shadow under base
      ctx.filter = `blur(${22 * S * sc}px)`;
      ctx.fillStyle = "rgba(0, 0, 0, 0.36)";
      tracePoly(ctx, sPoly([
        pt(1945, 1250),
        pt(665, 1048),
        pt(215, 1318),
        pt(1595, 1572),
      ]));
      ctx.fill();

      // 3. Tight contact shadow right beneath chassis
      ctx.filter = `blur(${7 * S * sc}px)`;
      ctx.fillStyle = "rgba(0, 0, 0, 0.52)";
      tracePoly(ctx, sPoly([
        pt(1918, 1236),
        pt(675, 1038),
        pt(225, 1310),
        pt(1578, 1554),
      ]));
      ctx.fill();
    } else {
      // 1. Wide soft ambient floor shadow extending left-back
      ctx.filter = `blur(${52 * S * sc}px)`;
      ctx.fillStyle = "rgba(0, 0, 0, 0.24)";
      tracePoly(ctx, sPoly([
        pt(200, 1255),
        pt(1735, 1030),
        pt(2215, 1325),
        pt(770, 1598),
      ]));
      ctx.fill();

      // 2. Medium penumbra shadow under base
      ctx.filter = `blur(${22 * S * sc}px)`;
      ctx.fillStyle = "rgba(0, 0, 0, 0.36)";
      tracePoly(ctx, sPoly([
        pt(455, 1250),
        pt(1735, 1048),
        pt(2185, 1318),
        pt(805, 1572),
      ]));
      ctx.fill();

      // 3. Tight contact shadow right beneath chassis
      ctx.filter = `blur(${7 * S * sc}px)`;
      ctx.fillStyle = "rgba(0, 0, 0, 0.52)";
      tracePoly(ctx, sPoly([
        pt(482, 1236),
        pt(1725, 1038),
        pt(2175, 1310),
        pt(822, 1554),
      ]));
      ctx.fill();
    }
    ctx.restore();
  }

  function drawBaseChassis(pal, geom) {
    const [bl, br, fr, fl] = geom.deckQuad;
    const sc = geom.frameScale;
    const th = geom.profile.baseThickness * sc;
    // Order matches [bl, br, fr, fl]: generous rounded corners on front left/right
    const deckRadii = geom.isFront
      ? [14 * S * sc, 14 * S * sc, 28 * S * sc, 28 * S * sc]
      : geom.side === "right"
      ? [12 * S * sc, 12 * S * sc, 32 * S * sc, 24 * S * sc]
      : [12 * S * sc, 12 * S * sc, 24 * S * sc, 32 * S * sc];

    const steps = 12;
    const makeExtrudedQuad = (t) => {
      const inward = t > 0.65 ? ((t - 0.65) / 0.35) * 4 * S * sc : 0;
      if (geom.isFront) {
        return [
          { x: bl.x + 2 * t * S * sc, y: bl.y + 14 * t * S * th },
          { x: br.x - 2 * t * S * sc, y: br.y + 14 * t * S * th },
          { x: fr.x - 5 * t * S * sc - inward, y: fr.y + 22 * t * S * th },
          { x: fl.x + 5 * t * S * sc + inward, y: fl.y + 22 * t * S * th },
        ];
      }
      if (geom.side === "right") {
        return [
          { x: bl.x + 2 * t * S * sc, y: bl.y + 14 * t * S * th },
          { x: br.x - 4 * t * S * sc, y: br.y + 16 * t * S * th },
          { x: fr.x - 5 * t * S * sc - inward, y: fr.y + 24 * t * S * th },
          { x: fl.x + 3 * t * S * sc + inward, y: fl.y + 18 * t * S * th },
        ];
      }
      return [
        { x: bl.x + 4 * t * S * sc, y: bl.y + 16 * t * S * th },
        { x: br.x - 2 * t * S * sc, y: br.y + 14 * t * S * th },
        { x: fr.x - 3 * t * S * sc - inward, y: fr.y + 18 * t * S * th },
        { x: fl.x + 5 * t * S * sc + inward, y: fl.y + 24 * t * S * th },
      ];
    };

    // Smooth extruded MacBook unibody lower shell (front & curved corners)
    ctx.fillStyle = pal.baseFront[1];
    for (let i = steps; i >= 1; i--) {
      const q = makeExtrudedQuad(i / steps);
      traceRoundedQuadCustom(ctx, q, deckRadii);
      ctx.fill();
    }

    // Subtle solid flank shading wrapping into the closer curved corner
    if (!geom.isFront) {
      ctx.save();
      ctx.beginPath();
      if (geom.side === "right") {
        ctx.moveTo(br.x + 10 * S, br.y - 10 * S);
        ctx.lineTo(fr.x - 12 * S, fr.y - 10 * S);
        ctx.lineTo(fr.x - 18 * S, fr.y + 40 * S);
        ctx.lineTo(br.x + 10 * S, br.y + 40 * S);
      } else {
        ctx.moveTo(bl.x - 10 * S, bl.y - 10 * S);
        ctx.lineTo(fl.x + 12 * S, fl.y - 10 * S);
        ctx.lineTo(fl.x + 18 * S, fl.y + 40 * S);
        ctx.lineTo(bl.x - 10 * S, bl.y + 40 * S);
      }
      ctx.closePath();
      ctx.clip();

      ctx.fillStyle = pal.baseSide[1];
      for (let i = steps; i >= 1; i--) {
        const q = makeExtrudedQuad(i / steps);
        traceRoundedQuadCustom(ctx, q, deckRadii);
        ctx.fill();
      }
      ctx.restore();
    }

    // Centered front thumb notch
    if (geom.isFront) {
      const nLTop = { x: fl.x + (fr.x - fl.x) * 0.442, y: fl.y };
      const nRTop = { x: fl.x + (fr.x - fl.x) * 0.558, y: fl.y };
      const nLBot = { x: nLTop.x + 3 * S, y: nLTop.y + 12 * S };
      const nRBot = { x: nRTop.x - 3 * S, y: nRTop.y + 12 * S };

      ctx.fillStyle = pal.notchOuter;
      tracePoly(ctx, [nLTop, nRTop, nRBot, nLBot]);
      ctx.fill();

      ctx.fillStyle = pal.notchInner;
      tracePoly(ctx, [
        { x: nLTop.x + 2 * S, y: nLTop.y + 8 * S },
        { x: nRTop.x - 2 * S, y: nRTop.y + 8 * S },
        { x: nRBot.x - 1 * S, y: nRBot.y + 1 * S },
        { x: nLBot.x + 1 * S, y: nLBot.y + 1 * S },
      ]);
      ctx.fill();
    } else {
      const nLTop = {
        x: fl.x + (fr.x - fl.x) * 0.442,
        y: fl.y + (fr.y - fl.y) * 0.442,
      };
      const nRTop = {
        x: fl.x + (fr.x - fl.x) * 0.558,
        y: fl.y + (fr.y - fl.y) * 0.558,
      };
      const shiftX = geom.side === "right" ? -2 * S : 2 * S;
      const nLBot = { x: nLTop.x + shiftX, y: nLTop.y + (geom.side === "right" ? 11 : 12) * S };
      const nRBot = { x: nRTop.x + shiftX, y: nRTop.y + (geom.side === "right" ? 12 : 11) * S };

      ctx.fillStyle = pal.notchOuter;
      tracePoly(ctx, [nLTop, nRTop, nRBot, nLBot]);
      ctx.fill();

      ctx.fillStyle = pal.notchInner;
      tracePoly(ctx, [
        { x: nLTop.x + 2 * S, y: nLTop.y + (geom.side === "right" ? 7 : 8) * S },
        { x: nRTop.x - 2 * S, y: nRTop.y + (geom.side === "right" ? 8 : 7) * S },
        { x: nRBot.x - 1 * S, y: nRBot.y + 1 * S },
        { x: nLBot.x + 1 * S, y: nLBot.y + 1 * S },
      ]);
      ctx.fill();
    }

    // Top deck solid aluminum surface with rounded MacBook corners
    ctx.fillStyle = pal.deckTop[1];
    traceRoundedQuadCustom(ctx, geom.deckQuad, deckRadii);
    ctx.fill();

    // Warp high-res keyboard, trackpad, and hinge onto the deck
    ctx.save();
    traceRoundedQuadCustom(ctx, geom.deckQuad, deckRadii);
    ctx.clip();
    if (glState) {
      renderWarpedTextureWebGL(deckBuffer, geom.invHDeck, -0.75);
      ctx.drawImage(glCanvas, 0, 0);
    } else {
      renderWarpedFallback2D(ctx, deckBuffer, geom.hDeck);
    }
    ctx.restore();

    // Crisp machined chamfered top-edge highlight following the rounded unibody rim
    ctx.save();
    ctx.strokeStyle = pal.rimLight;
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 2.0 * S;
    traceRoundedQuadCustom(ctx, geom.deckQuad, deckRadii);
    ctx.stroke();
    ctx.restore();
  }

  function drawLidAndScreen(pal, geom) {
    const [tl, tr, br, bl] = geom.lidQuad;
    const u = S * geom.frameScale;

    // Outer anodized aluminum lid rim
    const rimQuad = geom.isFront
      ? [
          { x: tl.x - 7 * u, y: tl.y - 5 * u },
          { x: tr.x + 7 * u, y: tr.y - 5 * u },
          { x: br.x + 4 * u, y: br.y },
          { x: bl.x - 4 * u, y: bl.y },
        ]
      : geom.side === "right"
      ? [
          { x: tl.x + 2 * u, y: tl.y - 4 * u },
          { x: tr.x + 11 * u, y: tr.y - 2 * u },
          { x: br.x + 10 * u, y: br.y - 1 * u },
          { x: bl.x, y: bl.y },
        ]
      : [
          { x: tl.x - 11 * u, y: tl.y - 2 * u },
          { x: tr.x - 2 * u, y: tr.y - 4 * u },
          { x: br.x, y: br.y },
          { x: bl.x - 10 * u, y: bl.y - 1 * u },
        ];
    ctx.fillStyle = pal.rimMid;
    traceRoundedQuadCustom(ctx, rimQuad, [36 * u, 36 * u, 24 * u, 24 * u]);
    ctx.fill();

    // Thin dark rubber display gasket between aluminum shell and glass bezel
    const gasketQuad = geom.isFront
      ? [
          { x: tl.x - 2 * u, y: tl.y - 2 * u },
          { x: tr.x + 2 * u, y: tr.y - 2 * u },
          { x: br.x + 1 * u, y: br.y },
          { x: bl.x - 1 * u, y: bl.y },
        ]
      : geom.side === "right"
      ? [
          { x: tl.x, y: tl.y - 1 * u },
          { x: tr.x + 3 * u, y: tr.y - 1 * u },
          { x: br.x + 3 * u, y: br.y },
          { x: bl.x, y: bl.y },
        ]
      : [
          { x: tl.x - 3 * u, y: tl.y - 1 * u },
          { x: tr.x, y: tr.y - 1 * u },
          { x: br.x, y: br.y },
          { x: bl.x - 3 * u, y: bl.y },
        ];
    ctx.fillStyle = "#18191c";
    traceRoundedQuadCustom(ctx, gasketQuad, [35 * u, 35 * u, 23 * u, 23 * u]);
    ctx.fill();

    // Pure black glass bezel
    ctx.fillStyle = "#000000";
    traceRoundedQuadCustom(ctx, geom.lidQuad, [34 * u, 34 * u, 22 * u, 22 * u]);
    ctx.fill();

    // Perspective-warped Liquid Retina Display (all 4 inner corners cleanly rounded)
    ctx.save();
    traceRoundedQuadCustom(ctx, geom.screenQuad, [24 * u, 24 * u, 22 * u, 22 * u]);
    ctx.clip();

    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    if (glState) {
      renderWarpedTextureWebGL(screenBuffer, geom.invHScreen, -1.2);
      ctx.drawImage(glCanvas, 0, 0);
    } else {
      renderWarpedFallback2D(ctx, screenBuffer, geom.hScreen);
    }
    ctx.restore();

    // MacBook Notch (width adapts proportionally to 13", 15", or 16")
    const nw = geom.profile.notchHalfW;
    const nL = 0.5 - nw;
    const nR = 0.5 + nw;
    const nTopL = projectPoint(geom.hScreen, nL, -0.012);
    const nSideL = projectPoint(geom.hScreen, nL, 0.025);
    const nBotCtrlL = projectPoint(geom.hScreen, nL, 0.032);
    const nBotL = projectPoint(geom.hScreen, nL + 0.007, 0.032);
    const nBotR = projectPoint(geom.hScreen, nR - 0.007, 0.032);
    const nBotCtrlR = projectPoint(geom.hScreen, nR, 0.032);
    const nSideR = projectPoint(geom.hScreen, nR, 0.025);
    const nTopR = projectPoint(geom.hScreen, nR, -0.012);

    ctx.fillStyle = "#000000";
    ctx.beginPath();
    ctx.moveTo(nTopL.x, nTopL.y);
    ctx.lineTo(nSideL.x, nSideL.y);
    ctx.quadraticCurveTo(nBotCtrlL.x, nBotCtrlL.y, nBotL.x, nBotL.y);
    ctx.lineTo(nBotR.x, nBotR.y);
    ctx.quadraticCurveTo(nBotCtrlR.x, nBotCtrlR.y, nSideR.x, nSideR.y);
    ctx.lineTo(nTopR.x, nTopR.y);
    ctx.closePath();
    ctx.fill();

    // Optional studio glass glare across the entire display glass
    if (state.glare) {
      ctx.save();
      traceRoundedQuadCustom(ctx, geom.lidQuad, [34 * S, 34 * S, 22 * S, 22 * S]);
      ctx.clip();
      const glareGrad = ctx.createLinearGradient(tl.x, tl.y, br.x, br.y);
      glareGrad.addColorStop(0, "rgba(255, 255, 255, 0.14)");
      glareGrad.addColorStop(0.36, "rgba(255, 255, 255, 0.03)");
      glareGrad.addColorStop(0.37, "rgba(255, 255, 255, 0.0)");
      glareGrad.addColorStop(1, "rgba(255, 255, 255, 0.02)");
      ctx.fillStyle = glareGrad;
      tracePoly(ctx, geom.lidQuad);
      ctx.fill();
      ctx.restore();
    }
  }

  const exportCanvas = document.createElement("canvas");
  const exportCtx = exportCanvas.getContext("2d");

  // Fast preview-resolution caches (size = display canvas, ~10x fewer pixels than 4K for 120fps dragging)
  const previewSceneCanvas = document.createElement("canvas");
  const previewSceneCtx = previewSceneCanvas.getContext("2d");
  const previewLaptopCanvas = document.createElement("canvas");
  const previewLaptopCtx = previewLaptopCanvas.getContext("2d");
  const baseLaptop4K = document.createElement("canvas");
  baseLaptop4K.width = CANVAS_W;
  baseLaptop4K.height = CANVAS_H;
  const baseLaptop4KCtx = baseLaptop4K.getContext("2d");

  let lastCropKey = "";
  let previewCacheDirty = true;

  function getCropRect(geom) {
    if (state.padMode === "full") {
      return { x: 0, y: 0, w: CANVAS_W, h: CANVAS_H };
    }

    const sc = geom.frameScale;
    const th = geom.profile.baseThickness * sc;
    const allPts = [...geom.lidQuad, ...geom.deckQuad];
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const p of allPts) {
      if (p.x < minX) minX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.x > maxX) maxX = p.x;
      if (p.y > maxY) maxY = p.y;
    }

    const rimPad = 14 * S * sc;
    const botPad = 26 * S * th;
    const shPad = state.shadow ? 48 * S * sc : 0;
    const shLeft = state.shadow && geom.side === "left" ? 56 * S * sc : shPad * 0.5;
    const shRight = state.shadow && geom.side === "right" ? 56 * S * sc : shPad * 0.5;

    const pad = state.padPx;
    const x0 = Math.max(0, Math.floor(minX - rimPad - shLeft - pad));
    const y0 = Math.max(0, Math.floor(minY - rimPad - pad));
    const x1 = Math.min(CANVAS_W, Math.ceil(maxX + rimPad + shRight + pad));
    const y1 = Math.min(CANVAS_H, Math.ceil(maxY + botPad + shPad + pad));

    return {
      x: x0,
      y: y0,
      w: Math.max(64, x1 - x0),
      h: Math.max(64, y1 - y0),
    };
  }

  function syncPreviewCanvasSize(crop) {
    const wrapper = canvas.parentElement;
    if (!wrapper) return false;
    const cropKey = `${crop.x}|${crop.y}|${crop.w}|${crop.h}`;
    if (cropKey !== lastCropKey) {
      lastCropKey = cropKey;
      wrapper.style.setProperty("--canvas-ar", `${crop.w} / ${crop.h}`);
      wrapper.style.setProperty("--canvas-ar-num", (crop.w / crop.h).toFixed(4));
      downloadBtn.textContent = `Download PNG (${crop.w}×${crop.h})`;
      previewCacheDirty = true;
    }
    const rect = wrapper.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return false;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const targetW = Math.min(crop.w, Math.max(1, Math.round(rect.width * dpr)));
    const targetH = Math.min(crop.h, Math.max(1, Math.round(rect.height * dpr)));
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
      previewCacheDirty = true;
      return true;
    }
    return false;
  }

  // ---------------- Canva-Style Overlay Layers (Text & Images) ----------------

  let nextLayerId = 1;

  function getSelectedLayer() {
    return state.layers.find((l) => l.id === state.selectedLayerId) || null;
  }

  function measureLayerBox(layer) {
    if (layer.type === "image") {
      return {
        w: Math.max(24, layer.baseW * layer.scale),
        h: Math.max(24, layer.baseH * layer.scale),
        lines: [],
        lineHeight: 0,
        padX: 0,
        padY: 0,
      };
    }

    const lines = (layer.text || "Teks").split("\n");
    composite4KCtx.save();
    composite4KCtx.font = `${layer.fontStyle} ${layer.fontWeight} ${layer.fontSize}px ${layer.fontFamily}`;
    let maxW = 60;
    for (const ln of lines) {
      maxW = Math.max(maxW, composite4KCtx.measureText(ln || " ").width);
    }
    composite4KCtx.restore();

    const lineHeight = layer.fontSize * 1.24;
    const padX = layer.bgEnabled ? layer.fontSize * 0.45 : layer.fontSize * 0.14;
    const padY = layer.bgEnabled ? layer.fontSize * 0.25 : layer.fontSize * 0.1;
    return {
      w: maxW + padX * 2,
      h: lines.length * lineHeight + padY * 2,
      lines,
      lineHeight,
      padX,
      padY,
    };
  }

  function drawOverlayLayers(targetCtx, zPos, crop = null, destW = CANVAS_W, destH = CANVAS_H) {
    const scaleX = crop ? destW / crop.w : 1;
    const scaleY = crop ? destH / crop.h : 1;
    const offsetX = crop ? crop.x : 0;
    const offsetY = crop ? crop.y : 0;

    for (const layer of state.layers) {
      if (layer.zIndex !== zPos) continue;
      const box = measureLayerBox(layer);

      targetCtx.save();
      targetCtx.translate((layer.x - offsetX) * scaleX, (layer.y - offsetY) * scaleY);
      targetCtx.scale(scaleX, scaleY);
      targetCtx.rotate((layer.rotation * Math.PI) / 180);
      targetCtx.globalAlpha = layer.opacity;

      if (layer.shadow) {
        targetCtx.shadowColor = "rgba(0, 0, 0, 0.35)";
        targetCtx.shadowBlur = crop ? 10 : 24;
        targetCtx.shadowOffsetX = 0;
        targetCtx.shadowOffsetY = crop ? 4 : 10;
      }

      if (layer.type === "text") {
        if (layer.bgEnabled) {
          targetCtx.fillStyle = layer.bgColor;
          roundRectPath(targetCtx, -box.w / 2, -box.h / 2, box.w, box.h, Math.min(24, layer.fontSize * 0.28));
          targetCtx.fill();
          targetCtx.shadowColor = "transparent";
        }

        targetCtx.fillStyle = layer.color;
        targetCtx.font = `${layer.fontStyle} ${layer.fontWeight} ${layer.fontSize}px ${layer.fontFamily}`;
        targetCtx.textBaseline = "middle";
        targetCtx.textAlign = layer.align;

        const textX =
          layer.align === "left"
            ? -box.w / 2 + box.padX
            : layer.align === "right"
            ? box.w / 2 - box.padX
            : 0;
        const startY = -((box.lines.length - 1) * box.lineHeight) / 2;

        box.lines.forEach((ln, idx) => {
          targetCtx.fillText(ln, textX, startY + idx * box.lineHeight);
        });
      } else if (layer.type === "image" && layer.img) {
        const hw = box.w / 2;
        const hh = box.h / 2;
        const maxR = Math.min(hw, hh);
        const rad = Math.min(maxR, layer.borderRadius * layer.scale * 2);

        if (layer.shadow && rad > 0) {
          targetCtx.fillStyle = "rgba(0, 0, 0, 1)";
          roundRectPath(targetCtx, -hw, -hh, box.w, box.h, rad);
          targetCtx.fill();
          targetCtx.shadowColor = "transparent";
        }

        if (rad > 0) {
          roundRectPath(targetCtx, -hw, -hh, box.w, box.h, rad);
          targetCtx.clip();
        }
        targetCtx.imageSmoothingEnabled = true;
        targetCtx.imageSmoothingQuality = dragSession ? "medium" : "high";
        targetCtx.drawImage(layer.img, -hw, -hh, box.w, box.h);
      }

      targetCtx.restore();
    }
  }

  function drawSelectionOverlayOnPreview(crop) {
    const layer = getSelectedLayer();
    if (!layer) return;

    const pw = canvas.width;
    const ph = canvas.height;
    const sx = pw / crop.w;
    const sy = ph / crop.h;
    const box = measureLayerBox(layer);
    const cx = (layer.x - crop.x) * sx;
    const cy = (layer.y - crop.y) * sy;
    const w = box.w * sx;
    const h = box.h * sy;

    displayCtx.save();
    displayCtx.translate(cx, cy);
    displayCtx.rotate((layer.rotation * Math.PI) / 180);

    // Selection bounding rectangle
    displayCtx.strokeStyle = "#3b82f6";
    displayCtx.lineWidth = 2;
    displayCtx.setLineDash([6, 4]);
    displayCtx.strokeRect(-w / 2, -h / 2, w, h);
    displayCtx.setLineDash([]);

    // Rotation stem & handle above top center
    const rotY = -h / 2 - 26;
    displayCtx.beginPath();
    displayCtx.moveTo(0, -h / 2);
    displayCtx.lineTo(0, rotY);
    displayCtx.stroke();

    displayCtx.fillStyle = "#ffffff";
    displayCtx.beginPath();
    displayCtx.arc(0, rotY, 6, 0, Math.PI * 2);
    displayCtx.fill();
    displayCtx.stroke();

    // 4 Corner resize handles
    const handleSize = 10;
    const corners = [
      [-w / 2, -h / 2],
      [w / 2, -h / 2],
      [w / 2, h / 2],
      [-w / 2, h / 2],
    ];
    for (const [hx, hy] of corners) {
      displayCtx.fillStyle = "#ffffff";
      displayCtx.fillRect(hx - handleSize / 2, hy - handleSize / 2, handleSize, handleSize);
      displayCtx.strokeRect(hx - handleSize / 2, hy - handleSize / 2, handleSize, handleSize);
    }

    displayCtx.restore();
  }

  function downsampleToTarget(srcCanvas, crop, targetCanvas, targetCtx) {
    const pw = targetCanvas.width;
    const ph = targetCanvas.height;
    targetCtx.clearRect(0, 0, pw, ph);
    targetCtx.imageSmoothingEnabled = true;
    targetCtx.imageSmoothingQuality = "high";

    if (pw * 2 <= crop.w) {
      const hw = Math.round(crop.w * 0.5);
      const hh = Math.round(crop.h * 0.5);
      if (halfLayer.width !== hw || halfLayer.height !== hh) {
        halfLayer.width = hw;
        halfLayer.height = hh;
        halfCtx.imageSmoothingEnabled = true;
        halfCtx.imageSmoothingQuality = "high";
      }
      halfCtx.clearRect(0, 0, hw, hh);
      halfCtx.drawImage(srcCanvas, crop.x, crop.y, crop.w, crop.h, 0, 0, hw, hh);
      targetCtx.drawImage(halfLayer, 0, 0, pw, ph);
    } else {
      targetCtx.drawImage(srcCanvas, crop.x, crop.y, crop.w, crop.h, 0, 0, pw, ph);
    }
  }

  function rebuildPreviewCaches(crop) {
    const pw = canvas.width;
    const ph = canvas.height;

    if (previewSceneCanvas.width !== pw || previewSceneCanvas.height !== ph) {
      previewSceneCanvas.width = pw;
      previewSceneCanvas.height = ph;
      previewLaptopCanvas.width = pw;
      previewLaptopCanvas.height = ph;
    }

    // Build 4K base scene (without overlays) once, then progressive-downsample to preview size
    ctx = baseLaptop4KCtx;
    drawBackground();
    if (state.shadow) {
      ctx.drawImage(shadowLayer, 0, 0);
    }
    ctx.drawImage(laptopLayer, 0, 0);
    downsampleToTarget(baseLaptop4K, crop, previewSceneCanvas, previewSceneCtx);

    // Also cache transparent shadow+laptop preview if any layer sits behind the laptop
    ctx = baseLaptop4KCtx;
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    if (state.shadow) {
      ctx.drawImage(shadowLayer, 0, 0);
    }
    ctx.drawImage(laptopLayer, 0, 0);
    downsampleToTarget(baseLaptop4K, crop, previewLaptopCanvas, previewLaptopCtx);

    previewCacheDirty = false;
  }

  function blitToPreviewCanvas(geom) {
    const crop = getCropRect(geom);
    syncPreviewCanvasSize(crop);
    const pw = canvas.width;
    const ph = canvas.height;

    if (previewCacheDirty) {
      rebuildPreviewCaches(crop);
    }

    displayCtx.clearRect(0, 0, pw, ph);
    const hasBackLayers = state.layers.some((l) => l.zIndex === "back");

    if (!hasBackLayers) {
      displayCtx.drawImage(previewSceneCanvas, 0, 0);
      if (state.layers.length > 0) {
        drawOverlayLayers(displayCtx, "front", crop, pw, ph);
      }
    } else {
      ctx = displayCtx;
      if (state.bgMode !== "transparent") {
        if (state.bgMode === "studio-gray") displayCtx.fillStyle = "#a5a5a5";
        else if (state.bgMode === "light") displayCtx.fillStyle = "#eceef2";
        else if (state.bgMode === "dark") displayCtx.fillStyle = "#1b1d22";
        else displayCtx.fillStyle = state.customBgColor;
        displayCtx.fillRect(0, 0, pw, ph);
      }
      drawOverlayLayers(displayCtx, "back", crop, pw, ph);
      displayCtx.drawImage(previewLaptopCanvas, 0, 0);
      drawOverlayLayers(displayCtx, "front", crop, pw, ph);
    }

    drawSelectionOverlayOnPreview(crop);
  }

  function rebuildComposite4K() {
    ctx = composite4KCtx;
    drawBackground();
    drawOverlayLayers(composite4KCtx, "back");
    if (state.shadow) {
      ctx.drawImage(shadowLayer, 0, 0);
    }
    ctx.drawImage(laptopLayer, 0, 0);
    drawOverlayLayers(composite4KCtx, "front");
  }

  function render(overlaysOnly = false) {
    const pal =
      state.finish === "custom"
        ? buildCustomPalette(state.customFinishColor)
        : FINISH_PALETTES[state.finish];
    const geom = getActiveGeometry();

    if (!overlaysOnly) {
      if (dirty.screenBuf) {
        prepareScreenBuffer(geom);
        dirty.screenBuf = false;
      }

      if (dirty.deckBuf) {
        renderDeckDetailBuffer(pal, geom.profile);
        dirty.deckBuf = false;
      }

      if (dirty.shadow) {
        ctx = shadowCtx;
        ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
        drawStudioShadow(geom);
        dirty.shadow = false;
        previewCacheDirty = true;
      }

      if (dirty.laptop) {
        ctx = laptopCtx;
        ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
        drawBaseChassis(pal, geom);
        drawLidAndScreen(pal, geom);
        dirty.laptop = false;
        previewCacheDirty = true;
      }

      if (dirty.composite) {
        previewCacheDirty = true;
        dirty.composite = false;
      }
    }

    blitToPreviewCanvas(geom);
  }

  let overlaysOnlyNext = false;
  function scheduleRender(flags, overlaysOnly = false) {
    if (!overlaysOnly) {
      overlaysOnlyNext = false;
      Object.assign(dirty, flags);
      dirty.composite = true;
    } else if (!dirty.composite && !dirty.laptop && !dirty.shadow && !dirty.screenBuf && !dirty.deckBuf) {
      overlaysOnlyNext = true;
    }
    if (rafId !== null) return;
    rafId = requestAnimationFrame(() => {
      rafId = null;
      const fast = overlaysOnlyNext;
      overlaysOnlyNext = false;
      render(fast);
    });
  }

  // ---------------- Event Handlers ----------------

  function handleImageFile(file, fallbackLabel) {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        state.image = img;
        fileNameEl.textContent = file.name || fallbackLabel || "Uploaded Image";
        scheduleRender({ screenBuf: true, laptop: true });
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  dropzone.addEventListener("click", () => imageInput.click());
  dropzone.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      imageInput.click();
    }
  });

  imageInput.addEventListener("change", (e) => {
    if (e.target.files[0]) handleImageFile(e.target.files[0]);
  });

  dropzone.addEventListener("dragover", (e) => {
    e.preventDefault();
    dropzone.classList.add("drag-over");
  });

  dropzone.addEventListener("dragleave", () => {
    dropzone.classList.remove("drag-over");
  });

  dropzone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropzone.classList.remove("drag-over");
    if (e.dataTransfer.files[0]) handleImageFile(e.dataTransfer.files[0]);
  });

  document.addEventListener("paste", (e) => {
    const clipboard = e.clipboardData;
    if (!clipboard) return;

    let imageFile = null;
    if (clipboard.items) {
      for (const item of clipboard.items) {
        if (item.type.startsWith("image/")) {
          imageFile = item.getAsFile();
          break;
        }
      }
    }
    if (!imageFile && clipboard.files && clipboard.files.length > 0) {
      imageFile = Array.from(clipboard.files).find((f) => f.type.startsWith("image/"));
    }

    if (imageFile) {
      e.preventDefault();
      dropzone.classList.add("drag-over");
      setTimeout(() => dropzone.classList.remove("drag-over"), 250);
      handleImageFile(imageFile, "Pasted Image");
    }
  });

  resetSampleBtn.addEventListener("click", () => {
    state.image = createSampleUIImage();
    fileNameEl.textContent = "Default: Sample UI Preview";
    imageInput.value = "";
    scheduleRender({ screenBuf: true, laptop: true });
  });

  styleGroup.addEventListener("click", (e) => {
    const btn = e.target.closest(".seg-btn");
    if (!btn) return;
    styleGroup.querySelectorAll(".seg-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.style = btn.dataset.style;
    scheduleRender({ shadow: true, laptop: true });
  });

  sizeGroup.addEventListener("click", (e) => {
    const btn = e.target.closest(".seg-btn");
    if (!btn) return;
    sizeGroup.querySelectorAll(".seg-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.size = btn.dataset.size;
    scheduleRender({ deckBuf: true, shadow: true, laptop: true });
  });

  fitModeGroup.addEventListener("click", (e) => {
    const btn = e.target.closest(".seg-btn");
    if (!btn) return;
    fitModeGroup.querySelectorAll(".seg-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.fitMode = btn.dataset.fit;
    screenBgGroup.style.display = state.fitMode === "contain" ? "flex" : "none";
    scheduleRender({ screenBuf: true, laptop: true });
  });

  screenBgColor.addEventListener("input", (e) => {
    state.screenBgColor = e.target.value;
    screenBgHex.textContent = e.target.value;
    scheduleRender({ screenBuf: true, laptop: true });
  });

  finishGroup.addEventListener("click", (e) => {
    const btn = e.target.closest(".seg-btn");
    if (!btn) return;
    finishGroup.querySelectorAll(".seg-btn").forEach((b) => b.classList.remove("active"));
    customFinishSwatch.classList.remove("active");
    btn.classList.add("active");
    state.finish = btn.dataset.finish;
    scheduleRender({ deckBuf: true, laptop: true });
  });

  customFinishColor.addEventListener("input", (e) => {
    finishGroup.querySelectorAll(".seg-btn").forEach((b) => b.classList.remove("active"));
    customFinishSwatch.classList.add("active");
    state.finish = "custom";
    state.customFinishColor = e.target.value;
    scheduleRender({ deckBuf: true, laptop: true });
  });

  bgPresetGroup.addEventListener("click", (e) => {
    const btn = e.target.closest(".bg-swatch[data-bg]");
    if (!btn) return;
    bgPresetGroup.querySelectorAll(".bg-swatch").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.bgMode = btn.dataset.bg;
    scheduleRender({});
  });

  customBgColor.addEventListener("input", (e) => {
    bgPresetGroup.querySelectorAll(".bg-swatch").forEach((b) => b.classList.remove("active"));
    customBgColor.parentElement.classList.add("active");
    state.bgMode = "custom";
    state.customBgColor = e.target.value;
    scheduleRender({});
  });

  paddingGroup.addEventListener("click", (e) => {
    const btn = e.target.closest(".seg-btn");
    if (!btn) return;
    paddingGroup.querySelectorAll(".seg-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.padMode = btn.dataset.pad;
    if (state.padMode === "tight") {
      state.padPx = 48;
      paddingSlider.value = "48";
      paddingValue.textContent = "48 px";
    } else if (state.padMode === "medium") {
      state.padPx = 152;
      paddingSlider.value = "152";
      paddingValue.textContent = "152 px";
    } else {
      state.padPx = 420;
      paddingSlider.value = "420";
      paddingValue.textContent = "Penuh";
    }
    scheduleRender({});
  });

  paddingSlider.addEventListener("input", (e) => {
    const val = Number(e.target.value);
    paddingGroup.querySelectorAll(".seg-btn").forEach((b) => b.classList.remove("active"));
    state.padMode = "custom";
    state.padPx = val;
    paddingValue.textContent = `${val} px`;
    scheduleRender({});
  });

  glareToggle.addEventListener("change", (e) => {
    state.glare = e.target.checked;
    scheduleRender({ laptop: true });
  });

  shadowToggle.addEventListener("change", (e) => {
    state.shadow = e.target.checked;
    scheduleRender({});
  });

  // ---------------- Overlay Layer UI & Direct Canvas Dragging ----------------

  function syncOverlayUI() {
    overlayLayerList.innerHTML = "";
    state.layers.forEach((layer) => {
      const item = document.createElement("div");
      item.className = `layer-item${layer.id === state.selectedLayerId ? " active" : ""}`;
      item.dataset.id = String(layer.id);

      const label = document.createElement("span");
      label.className = "layer-item-label";
      const prefix = layer.type === "text" ? "Teks: " : "Gambar: ";
      const name = layer.type === "text" ? layer.text.replace(/\n/g, " ") || "Teks" : layer.name;
      label.textContent = `${prefix}${name}`;

      const del = document.createElement("button");
      del.type = "button";
      del.className = "layer-item-del";
      del.title = "Hapus";
      del.textContent = "×";
      del.addEventListener("click", (ev) => {
        ev.stopPropagation();
        deleteLayerById(layer.id);
      });

      item.appendChild(label);
      item.appendChild(del);
      item.addEventListener("click", () => {
        state.selectedLayerId = layer.id;
        syncOverlayUI();
        scheduleRender({}, true);
      });
      overlayLayerList.appendChild(item);
    });

    const sel = getSelectedLayer();
    if (!sel) {
      overlayInspector.style.display = "none";
      return;
    }

    overlayInspector.style.display = "flex";
    olRotation.value = String(Math.round(sel.rotation));
    olRotationVal.textContent = `${Math.round(sel.rotation)}°`;
    olOpacity.value = String(Math.round(sel.opacity * 100));
    olOpacityVal.textContent = `${Math.round(sel.opacity * 100)}%`;
    olShadowToggle.checked = sel.shadow;
    olZGroup.querySelectorAll(".seg-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.z === sel.zIndex);
    });

    if (sel.type === "text") {
      textStyleControls.style.display = "flex";
      imageStyleControls.style.display = "none";
      olTextInput.value = sel.text;
      olFontFamily.value = sel.fontFamily;
      olBoldBtn.classList.toggle("active", sel.fontWeight === "700");
      olItalicBtn.classList.toggle("active", sel.fontStyle === "italic");
      olAlignGroup.querySelectorAll(".seg-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.align === sel.align);
      });
      olTextColor.value = sel.color;
      olBgToggle.checked = sel.bgEnabled;
      olBgColor.value = sel.bgColor;
      olFontSize.value = String(sel.fontSize);
      olFontSizeVal.textContent = String(sel.fontSize);
    } else {
      textStyleControls.style.display = "none";
      imageStyleControls.style.display = "flex";
      olImgScale.value = String(Math.round(sel.scale * 100));
      olImgScaleVal.textContent = `${Math.round(sel.scale * 100)}%`;
      olImgRadius.value = String(sel.borderRadius);
      olImgRadiusVal.textContent = String(sel.borderRadius);
    }
  }

  function deleteLayerById(id) {
    state.layers = state.layers.filter((l) => l.id !== id);
    if (state.selectedLayerId === id) {
      state.selectedLayerId = state.layers.length ? state.layers[state.layers.length - 1].id : null;
    }
    syncOverlayUI();
    scheduleRender({}, true);
  }

  function addTextLayer() {
    const geom = getActiveGeometry();
    const crop = getCropRect(geom);
    const id = nextLayerId++;
    state.layers.push({
      id,
      type: "text",
      text: "Judul Desain Anda",
      x: crop.x + crop.w * 0.5,
      y: crop.y + Math.min(crop.h * 0.14, 240),
      fontSize: 108,
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      fontWeight: "700",
      fontStyle: "normal",
      color: "#ffffff",
      bgEnabled: false,
      bgColor: "#2563eb",
      align: "center",
      rotation: 0,
      opacity: 1,
      shadow: true,
      zIndex: "front",
    });
    state.selectedLayerId = id;
    syncOverlayUI();
    scheduleRender({}, true);
  }

  function addImageOverlayFromFile(file, dropMasterPos = null) {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const geom = getActiveGeometry();
        const crop = getCropRect(geom);
        const maxInitW = 540;
        const ratio = img.width / Math.max(1, img.height);
        const baseW = Math.min(maxInitW, Math.max(180, img.width));
        const baseH = baseW / ratio;
        const id = nextLayerId++;
        state.layers.push({
          id,
          type: "image",
          img,
          name: file.name || "Sticker",
          x: dropMasterPos ? dropMasterPos.x : crop.x + crop.w * 0.24,
          y: dropMasterPos ? dropMasterPos.y : crop.y + crop.h * 0.38,
          baseW,
          baseH,
          scale: 1,
          borderRadius: 0,
          rotation: 0,
          opacity: 1,
          shadow: true,
          zIndex: "front",
        });
        state.selectedLayerId = id;
        syncOverlayUI();
        scheduleRender({}, true);
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  addTextBtn.addEventListener("click", addTextLayer);
  addOverlayImgBtn.addEventListener("click", () => overlayImageInput.click());
  overlayImageInput.addEventListener("change", (e) => {
    if (e.target.files[0]) {
      addImageOverlayFromFile(e.target.files[0]);
      overlayImageInput.value = "";
    }
  });

  olTextInput.addEventListener("input", (e) => {
    const sel = getSelectedLayer();
    if (!sel || sel.type !== "text") return;
    sel.text = e.target.value;
    const activeItem = overlayLayerList.querySelector(`.layer-item[data-id="${sel.id}"] .layer-item-label`);
    if (activeItem) activeItem.textContent = `Teks: ${sel.text.replace(/\n/g, " ") || "Teks"}`;
    scheduleRender({}, true);
  });

  olFontFamily.addEventListener("change", (e) => {
    const sel = getSelectedLayer();
    if (!sel || sel.type !== "text") return;
    sel.fontFamily = e.target.value;
    scheduleRender({}, true);
  });

  olBoldBtn.addEventListener("click", () => {
    const sel = getSelectedLayer();
    if (!sel || sel.type !== "text") return;
    sel.fontWeight = sel.fontWeight === "700" ? "400" : "700";
    olBoldBtn.classList.toggle("active", sel.fontWeight === "700");
    scheduleRender({}, true);
  });

  olItalicBtn.addEventListener("click", () => {
    const sel = getSelectedLayer();
    if (!sel || sel.type !== "text") return;
    sel.fontStyle = sel.fontStyle === "italic" ? "normal" : "italic";
    olItalicBtn.classList.toggle("active", sel.fontStyle === "italic");
    scheduleRender({}, true);
  });

  olAlignGroup.addEventListener("click", (e) => {
    const btn = e.target.closest(".seg-btn");
    const sel = getSelectedLayer();
    if (!btn || !sel || sel.type !== "text") return;
    sel.align = btn.dataset.align;
    olAlignGroup.querySelectorAll(".seg-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    scheduleRender({}, true);
  });

  olTextColor.addEventListener("input", (e) => {
    const sel = getSelectedLayer();
    if (!sel || sel.type !== "text") return;
    sel.color = e.target.value;
    scheduleRender({}, true);
  });

  olBgToggle.addEventListener("change", (e) => {
    const sel = getSelectedLayer();
    if (!sel || sel.type !== "text") return;
    sel.bgEnabled = e.target.checked;
    scheduleRender({}, true);
  });

  olBgColor.addEventListener("input", (e) => {
    const sel = getSelectedLayer();
    if (!sel || sel.type !== "text") return;
    sel.bgColor = e.target.value;
    if (!sel.bgEnabled) {
      sel.bgEnabled = true;
      olBgToggle.checked = true;
    }
    scheduleRender({}, true);
  });

  olFontSize.addEventListener("input", (e) => {
    const sel = getSelectedLayer();
    if (!sel || sel.type !== "text") return;
    sel.fontSize = Number(e.target.value);
    olFontSizeVal.textContent = e.target.value;
    scheduleRender({}, true);
  });

  olImgScale.addEventListener("input", (e) => {
    const sel = getSelectedLayer();
    if (!sel || sel.type !== "image") return;
    sel.scale = Number(e.target.value) / 100;
    olImgScaleVal.textContent = `${e.target.value}%`;
    scheduleRender({}, true);
  });

  olImgRadius.addEventListener("input", (e) => {
    const sel = getSelectedLayer();
    if (!sel || sel.type !== "image") return;
    sel.borderRadius = Number(e.target.value);
    olImgRadiusVal.textContent = e.target.value;
    scheduleRender({}, true);
  });

  olRotation.addEventListener("input", (e) => {
    const sel = getSelectedLayer();
    if (!sel) return;
    sel.rotation = Number(e.target.value);
    olRotationVal.textContent = `${e.target.value}°`;
    scheduleRender({}, true);
  });

  olOpacity.addEventListener("input", (e) => {
    const sel = getSelectedLayer();
    if (!sel) return;
    sel.opacity = Number(e.target.value) / 100;
    olOpacityVal.textContent = `${e.target.value}%`;
    scheduleRender({}, true);
  });

  olShadowToggle.addEventListener("change", (e) => {
    const sel = getSelectedLayer();
    if (!sel) return;
    sel.shadow = e.target.checked;
    scheduleRender({}, true);
  });

  olZGroup.addEventListener("click", (e) => {
    const btn = e.target.closest(".seg-btn");
    const sel = getSelectedLayer();
    if (!btn || !sel) return;
    sel.zIndex = btn.dataset.z;
    olZGroup.querySelectorAll(".seg-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    scheduleRender({}, true);
  });

  olDeleteBtn.addEventListener("click", () => {
    if (state.selectedLayerId !== null) {
      deleteLayerById(state.selectedLayerId);
    }
  });

  // Direct Canvas Pointer Interaction (Select, Drag, Resize Corners, Rotate Handle)
  function clientToMaster(clientX, clientY, crop) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: crop.x + ((clientX - rect.left) / rect.width) * crop.w,
      y: crop.y + ((clientY - rect.top) / rect.height) * crop.h,
      scaleX: crop.w / rect.width,
    };
  }

  function hitTestOverlays(mx, my, scaleX) {
    const sel = getSelectedLayer();
    if (sel) {
      const box = measureLayerBox(sel);
      const rad = (-sel.rotation * Math.PI) / 180;
      const dx = mx - sel.x;
      const dy = my - sel.y;
      const lx = dx * Math.cos(rad) - dy * Math.sin(rad);
      const ly = dx * Math.sin(rad) + dy * Math.cos(rad);
      const handleTol = 14 * scaleX;
      const rotOffset = 26 * scaleX;

      if (Math.hypot(lx, ly - (-box.h / 2 - rotOffset)) <= handleTol) {
        return { layer: sel, mode: "rotate" };
      }

      const corners = [
        [-box.w / 2, -box.h / 2],
        [box.w / 2, -box.h / 2],
        [box.w / 2, box.h / 2],
        [-box.w / 2, box.h / 2],
      ];
      for (const [cx, cy] of corners) {
        if (Math.abs(lx - cx) <= handleTol && Math.abs(ly - cy) <= handleTol) {
          return { layer: sel, mode: "resize" };
        }
      }
    }

    const ordered = [
      ...state.layers.filter((l) => l.zIndex === "front").reverse(),
      ...state.layers.filter((l) => l.zIndex === "back").reverse(),
    ];
    for (const layer of ordered) {
      const box = measureLayerBox(layer);
      const rad = (-layer.rotation * Math.PI) / 180;
      const dx = mx - layer.x;
      const dy = my - layer.y;
      const lx = dx * Math.cos(rad) - dy * Math.sin(rad);
      const ly = dx * Math.sin(rad) + dy * Math.cos(rad);
      if (Math.abs(lx) <= box.w / 2 && Math.abs(ly) <= box.h / 2) {
        return { layer, mode: "move" };
      }
    }
    return null;
  }

  let dragSession = null;

  canvas.addEventListener("pointerdown", (e) => {
    const geom = getActiveGeometry();
    const crop = getCropRect(geom);
    const ptMaster = clientToMaster(e.clientX, e.clientY, crop);
    const hit = hitTestOverlays(ptMaster.x, ptMaster.y, ptMaster.scaleX);

    if (!hit) {
      if (state.selectedLayerId !== null) {
        state.selectedLayerId = null;
        syncOverlayUI();
        scheduleRender({}, true);
      }
      return;
    }

    state.selectedLayerId = hit.layer.id;
    syncOverlayUI();
    scheduleRender({}, true);

    canvas.setPointerCapture(e.pointerId);
    dragSession = {
      pointerId: e.pointerId,
      layer: hit.layer,
      mode: hit.mode,
      crop,
      downMx: ptMaster.x,
      downMy: ptMaster.y,
      startX: hit.layer.x,
      startY: hit.layer.y,
      startScale: hit.layer.scale || 1,
      startFontSize: hit.layer.fontSize || 96,
      downDist: Math.max(12, Math.hypot(ptMaster.x - hit.layer.x, ptMaster.y - hit.layer.y)),
    };
  });

  canvas.addEventListener("pointermove", (e) => {
    if (!dragSession) {
      if (state.layers.length > 0) {
        const geom = getActiveGeometry();
        const crop = getCropRect(geom);
        const ptMaster = clientToMaster(e.clientX, e.clientY, crop);
        const hit = hitTestOverlays(ptMaster.x, ptMaster.y, ptMaster.scaleX);
        canvas.style.cursor = !hit
          ? "default"
          : hit.mode === "move"
          ? "grab"
          : hit.mode === "rotate"
          ? "crosshair"
          : "nwse-resize";
      }
      return;
    }

    const ptMaster = clientToMaster(e.clientX, e.clientY, dragSession.crop);
    const layer = dragSession.layer;

    if (dragSession.mode === "move") {
      canvas.style.cursor = "grabbing";
      layer.x = dragSession.startX + (ptMaster.x - dragSession.downMx);
      layer.y = dragSession.startY + (ptMaster.y - dragSession.downMy);
    } else if (dragSession.mode === "resize") {
      const curDist = Math.max(10, Math.hypot(ptMaster.x - layer.x, ptMaster.y - layer.y));
      const ratio = curDist / dragSession.downDist;
      if (layer.type === "image") {
        layer.scale = Math.max(0.15, Math.min(3.0, dragSession.startScale * ratio));
        olImgScale.value = String(Math.round(layer.scale * 100));
        olImgScaleVal.textContent = `${Math.round(layer.scale * 100)}%`;
      } else {
        layer.fontSize = Math.round(Math.max(28, Math.min(320, dragSession.startFontSize * ratio)));
        olFontSize.value = String(layer.fontSize);
        olFontSizeVal.textContent = String(layer.fontSize);
      }
    } else if (dragSession.mode === "rotate") {
      const deg = (Math.atan2(ptMaster.y - layer.y, ptMaster.x - layer.x) * 180) / Math.PI + 90;
      let norm = ((deg + 180) % 360 + 360) % 360 - 180;
      if (Math.abs(norm) < 3) norm = 0;
      layer.rotation = Math.round(norm);
      olRotation.value = String(layer.rotation);
      olRotationVal.textContent = `${layer.rotation}°`;
    }

    scheduleRender({}, true);
  });

  const endDrag = (e) => {
    if (!dragSession || (e && dragSession.pointerId !== e.pointerId)) return;
    if (canvas.hasPointerCapture && canvas.hasPointerCapture(dragSession.pointerId)) {
      canvas.releasePointerCapture(dragSession.pointerId);
    }
    dragSession = null;
    canvas.style.cursor = "default";
    scheduleRender({}, true);
  };

  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);

  canvas.addEventListener("dblclick", (e) => {
    const geom = getActiveGeometry();
    const crop = getCropRect(geom);
    const ptMaster = clientToMaster(e.clientX, e.clientY, crop);
    const hit = hitTestOverlays(ptMaster.x, ptMaster.y, ptMaster.scaleX);
    if (hit && hit.layer.type === "text") {
      state.selectedLayerId = hit.layer.id;
      syncOverlayUI();
      olTextInput.focus();
      olTextInput.select();
    }
  });

  // Allow dropping image files directly onto the preview canvas as overlay stickers/images
  canvas.addEventListener("dragover", (e) => {
    e.preventDefault();
  });

  canvas.addEventListener("drop", (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files && e.dataTransfer.files[0];
    if (!file || !file.type.startsWith("image/")) return;
    const geom = getActiveGeometry();
    const crop = getCropRect(geom);
    const ptMaster = clientToMaster(e.clientX, e.clientY, crop);
    addImageOverlayFromFile(file, ptMaster);
  });

  document.addEventListener("keydown", (e) => {
    if ((e.key === "Delete" || e.key === "Backspace") && state.selectedLayerId !== null) {
      const tag = document.activeElement ? document.activeElement.tagName : "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      e.preventDefault();
      deleteLayerById(state.selectedLayerId);
    }
  });

  downloadBtn.addEventListener("click", () => {
    render();
    rebuildComposite4K();
    const geom = getActiveGeometry();
    const crop = getCropRect(geom);
    const link = document.createElement("a");
    link.download = `macbook-ui-preview-${crop.w}x${crop.h}.png`;
    if (crop.x === 0 && crop.y === 0 && crop.w === CANVAS_W && crop.h === CANVAS_H) {
      link.href = composite4K.toDataURL("image/png");
    } else {
      exportCanvas.width = crop.w;
      exportCanvas.height = crop.h;
      exportCtx.clearRect(0, 0, crop.w, crop.h);
      exportCtx.drawImage(composite4K, crop.x, crop.y, crop.w, crop.h, 0, 0, crop.w, crop.h);
      link.href = exportCanvas.toDataURL("image/png");
    }
    link.click();
  });

  if (typeof ResizeObserver !== "undefined" && canvas.parentElement) {
    new ResizeObserver(() => scheduleRender({})).observe(canvas.parentElement);
  }
  window.addEventListener("resize", () => scheduleRender({}));

  // Website Light / Dark Mode
  function applyTheme(theme) {
    const isDark = theme === "dark";
    document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
    if (themeToggle) {
      themeToggle.textContent = isDark ? "Light Mode" : "Dark Mode";
    }
  }

  const savedTheme = (() => {
    try {
      return localStorage.getItem("mockup-ui-theme") || "light";
    } catch {
      return "light";
    }
  })();
  applyTheme(savedTheme);

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
      const next = current === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        localStorage.setItem("mockup-ui-theme", next);
      } catch {
        // ignore storage errors
      }
    });
  }

  // Initial render with Retina sample UI
  state.image = createSampleUIImage();
  render();
})();
