import {
  AmbientLight,
  BoxGeometry,
  BufferGeometry,
  Color,
  DirectionalLight,
  Euler,
  Group,
  InstancedMesh,
  LineBasicMaterial,
  LineLoop,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Points,
  Vector3,
  type Camera,
  type Material,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { Beacon, panel } from "./materials";

function orbits(low: boolean) {
  const group = new Group();
  const nodes: Vector3[] = [];
  const count = low ? 128 : 256;
  for (const [radius, tilt, angle, opacity] of [
    [3.06, 1.2, 0.34, 0.58],
    [2.86, 1.09, -0.63, 0.36],
    [2.65, 0.58, 1.13, 0.22],
  ]) {
    const path: Vector3[] = [];
    const rotation = new Euler(tilt, 0, angle, "ZXY");
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const point = new Vector3(radius * Math.cos(a), radius * Math.sin(a), 0).applyEuler(rotation);
      path.push(point);
      if (i === Math.round(count * 0.426) || i === Math.round(count * 0.924)) nodes.push(point);
    }
    group.add(
      new LineLoop(
        new BufferGeometry().setFromPoints(path),
        new LineBasicMaterial({
          color: 0x669cff,
          transparent: true,
          opacity,
          depthWrite: false,
        }),
      ),
    );
  }
  group.add(new Points(new BufferGeometry().setFromPoints(nodes), new Beacon()));
  return group;
}

function key(color: number, intensity: number, x: number, y: number, z: number) {
  const light = new DirectionalLight(color, intensity);
  light.position.set(x, y, z);
  return light;
}

export function buildCore(low: boolean) {
  const root = new Group();
  const cube = new Group();
  const paths = orbits(low);
  const rim = key(0x428aff, 8, 4, 1, -2);
  root.add(
    cube,
    paths,
    rim,
    new AmbientLight(0xbdd5ff, 0.72),
    key(0xffffff, 4, -3, 5, 3),
    key(0xa9caff, 3, -4, -1, 3),
    key(0x9dbfff, 3.6, 1.5, 3, -5),
  );

  const block = new RoundedBoxGeometry(0.88, 0.88, 0.88, low ? 1 : 3, 0.058);
  const blocks: Vector3[][] = [[], [], []];
  for (let x = -1; x <= 1; x++)
    for (let y = -1; y <= 1; y++)
      for (let z = -1; z <= 1; z++) {
        if (!(x || y || z)) continue;
        const emblem = z === 1 && !x && !y;
        blocks[emblem ? 2 : (x + y * 2 - z) % 3 === 0 ? 1 : 0].push(new Vector3(x, y, z));
      }
  const shell = blocks.map((positions, i) => new InstancedMesh(block, panel(i), positions.length));
  cube.add(...shell);
  const power = new Mesh(
    new RoundedBoxGeometry(1.06, 1.06, 1.06, 2, 0.09),
    new MeshBasicMaterial({ color: 0x66c5ff, toneMapped: false }),
  );
  const blue = new Color(0x67c6ff);
  const glint = new Color(0xa6e7ff);
  const links = new InstancedMesh(
    new BoxGeometry(),
    new MeshBasicMaterial({
      color: blue,
      toneMapped: false,
    }),
    54,
  );
  cube.add(power, links);
  const matrix = new Matrix4();
  // Small satellites sit outside the lattice, at different depths.
  const satellites = [
    [-2.18, 0.91, 0.24, 0.27],
    [1.9, 1.52, -1, 0.19],
    [1.88, -1.24, 1, 0.32],
    [-1.72, -1.78, 0.4, 0.15],
    [2.55, 0.3, -0.4, 0.12],
    [-2.34, -0.58, -0.8, 0.12],
  ];
  const chips = new InstancedMesh(
    block,
    new MeshStandardMaterial({
      color: 0x8594ad,
      roughness: 0.3,
      metalness: 0.58,
    }),
    satellites.length,
  );
  satellites.forEach(([x, y, z, scale], i) => {
    matrix.makeRotationFromEuler(new Euler(x, y, i));
    matrix.scale(new Vector3(scale, scale, scale)).setPosition(x, y, z);
    chips.setMatrixAt(i, matrix);
  });
  root.add(chips);

  let lastSpread = -1;
  function expand(spread: number) {
    if (lastSpread === spread) return;
    lastSpread = spread;
    const spacing = 1.007 + spread * 0.5;
    shell.forEach((mesh, i) => {
      blocks[i].forEach(({ x, y, z }, index) => {
        matrix.makeTranslation(x * spacing, y * spacing, z * spacing);
        mesh.setMatrixAt(index, matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    });
    // One connector between every adjacent pair, including the center.
    let link = 0;
    for (let axis = 0; axis < 3; axis++) {
      const size = [0.115, 0.115, 0.115];
      size[axis] = spacing;
      for (const side of [-0.5, 0.5])
        for (let a = -1; a <= 1; a++)
          for (let b = -1; b <= 1; b++) {
            const offset = [a, b];
            offset.splice(axis, 0, side);
            matrix
              .makeScale(size[0], size[1], size[2])
              .setPosition(offset[0] * spacing, offset[1] * spacing, offset[2] * spacing);
            links.setMatrixAt(link++, matrix);
          }
    }
    links.instanceMatrix.needsUpdate = true;
  }

  const pose = { scroll: 0, turn: 0, tilt: 0, spread: 0, pointerX: 0, pointerY: 0 };
  return {
    root,
    pose,
    slow: 0,
    presented: false,
    update(camera: Camera) {
      const { pointerX: x, pointerY: y, tilt, turn, spread, scroll } = pose;
      expand(spread);
      const arc = Math.sin(scroll * Math.PI);
      cube.position.set(-0.3 * scroll, -0.18 * arc, -0.65 * scroll);
      cube.scale.setScalar((0.91 - spread * 0.14) * (1 - scroll * 0.09));
      cube.rotation.set(
        0.54 + tilt + y * 0.25 - scroll * 0.34,
        -0.62 + turn + x * 0.32 + scroll * 1.12,
        -0.21 + arc * 0.12,
        "ZXY",
      );
      paths.rotation.set(y * 0.12, x * 0.1, spread * 0.25 + scroll * 0.56);
      chips.rotation.set(-y * 0.24, -x * 0.28, -spread * 0.12 - scroll * 0.32);
      rim.position.set(4 + x * 3 - 5 * scroll, 1 + y * 4 + 3 * arc, -2);
      rim.intensity = 8 + 4 * arc;
      links.material.color.lerpColors(blue, glint, arc);
      camera.position.set(0.3 * x - 1.3 * arc, 0.3 * y + scroll, 11 + 0.35 * spread + 0.95 * scroll);
      camera.lookAt(0.26 * scroll, 0.18 * arc, -0.35 * scroll);
    },
    dispose() {
      const geometries = new Set<BufferGeometry>();
      const materials = new Set<Material>();
      root.traverse((object) => {
        if (object instanceof InstancedMesh) object.dispose();
        if (object instanceof Mesh || object instanceof LineLoop || object instanceof Points) {
          geometries.add(object.geometry);
          materials.add(object.material);
        }
      });
      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach((material) => {
        if (material instanceof MeshStandardMaterial) {
          material.map?.dispose();
          material.emissiveMap?.dispose();
        }
        material.dispose();
      });
    },
  };
}
