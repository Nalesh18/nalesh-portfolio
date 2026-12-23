import { CanvasTexture, MeshStandardMaterial, SRGBColorSpace, AdditiveBlending } from "three";
import { shaderMaterial } from "@react-three/drei/core/shaderMaterial.js";

// Small, shared face maps keep fasteners, etching and indicator strips out
// of the geometry budget. The light map adds spill around the inset strips.
function face(style: number, light: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = light ? "black" : "#687488";
  ctx.fillRect(0, 0, 256, 256);
  if (!light) {
    const finish = ctx.createLinearGradient(0, 0, 230, 256);
    finish.addColorStop(0, "#657080");
    finish.addColorStop(0.52, "#40495b");
    finish.addColorStop(1, "#212938");
    ctx.fillStyle = finish;
    ctx.fillRect(10, 10, 236, 236);
    for (let i = 0; i < 256; i++) {
      ctx.fillStyle = "rgba(255,255,255," + 0.025 * Math.sin(i * 103) + ")";
      ctx.fillRect(10, i, 236, 1);
    }
    for (const [inset, color] of [
      [13, "#11141c"],
      [16, "#ffffff47"],
    ] as const) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(inset, inset, 256 - 2 * inset, 256 - 2 * inset, 11);
      ctx.stroke();
    }
    for (const x of [30, 226])
      for (const y of [30, 226]) {
        ctx.fillStyle = "#0b0d16";
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#687188";
        ctx.fillRect(x - 2, y - 1, 4, 2);
      }
    ctx.fillStyle = "#161c28";
    if (style === 1) {
      for (let i = 0; i < 11; i++) ctx.fillRect(40 + 9 * i, 185, 5, 24);
    } else if (style === 0) {
      for (let i = 0; i < 6; i++) ctx.fillRect(49, 48 + 8 * i, 32, 3);
      ctx.fillStyle = "#acb6c4";
      for (let i = 0; i < 3; i++) ctx.fillRect(185 + 8 * i, 198, 4, 10);
    }
  }
  if (light) {
    ctx.shadowColor = "#156aff";
    ctx.shadowBlur = 22;
  }
  ctx.fillStyle = light ? "#66beff" : "#060a12";
  if (style === 2) {
    ctx.save();
    ctx.translate(64, 68);
    ctx.scale(4.5, 4.5);
    ctx.fill(new Path2D("M1 28 6 0H13L27 21 26 28H20L10.6 13 8 28ZM23 0H31L27.7 18.5 21.5 7Z"));
    ctx.restore();
  } else if (style === 1) {
    ctx.fillRect(44, 45, 101, 7);
    ctx.fillRect(154, 45, 14, 7);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 2;
  return texture;
}

export function panel(style: number) {
  const material = new MeshStandardMaterial({
    metalness: 0.66,
    roughness: 0.38,
    map: face(style, false),
    emissive: style === 0 ? 0 : 0x96dcff,
    emissiveIntensity: 3,
    emissiveMap: style ? face(style, true) : null,
  });
  material.onBeforeCompile = illuminateEdges;
  return material;
}

// Glowing points on the orbits. A single transparent pass, no bloom buffer.
export const Beacon = shaderMaterial(
  {},
  `
  void main() {
    vec4 p = modelViewMatrix * vec4(position, 1.);
    gl_Position = projectionMatrix * p;
    gl_PointSize = 430. / -p.z;
  }`,
  `
  void main() {
    float r = length(gl_PointCoord - .5);
    float center = 1. - smoothstep(.048, .095, r);
    vec3 color = mix(vec3(.08,.35,1.),vec3(.91,.97,1.),center);
    gl_FragColor = vec4(color, center + pow(max(0.,1. - 2.*r), 3.) * 1.1);
  }`,
  (material) => {
    if (!material) return;
    material.transparent = true;
    material.blending = AdditiveBlending;
    material.depthWrite = false;
  },
);

// Inward faces receive stronger blue bounce as the modules come together.
// This follows the bevel normals and instance positions without extra lights.
const illuminateEdges: MeshStandardMaterial["onBeforeCompile"] = (shader) => {
  shader.vertexShader =
    "varying float bounce;\n" +
    shader.vertexShader.replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
    vec3 location = instanceMatrix[3].xyz;
    float facing = dot(normal, location);
    bounce = (1. - smoothstep(-.25, .7, facing)) * (1. - .78 * smoothstep(1.03,1.5,max(abs(location.x),max(abs(location.y),abs(location.z)))));`,
    );
  shader.fragmentShader =
    "varying float bounce;\n" +
    shader.fragmentShader.replace(
      "#include <emissivemap_fragment>",
      `#include <emissivemap_fragment>
    totalEmissiveRadiance += vec3(.003,.10,.86) * bounce * bounce;`,
    );
};
