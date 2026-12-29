import * as THREE from 'three';

export interface HairStrandOptions {
  flattenZ?: number;
  tubularSegments?: number;
  radialSegments?: number;
  peakT?: number;
  taperPower?: number;
}

/**
 * Builds a smooth, ribbon-flattened tapered hair lock along a 3D Catmull-Rom curve
 * shared across humanoid dolls (`FounderWangDoll`, `FounderLeungDoll`).
 */
export function createHairStrandGeometry(
  points: Array<[number, number, number]>,
  rootRadius: number,
  midRadius: number,
  tipRadius: number,
  flattenZ = 0.52,
  tubularSegments = 12,
  radialSegments = 8,
  peakT = 0.35,
  taperPower = 1.15
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
  const frames = curve.computeFrenetFrames(tubularSegments, false);
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const P = new THREE.Vector3();
  const N = new THREE.Vector3();
  const B = new THREE.Vector3();
  const vertex = new THREE.Vector3();

  for (let i = 0; i <= tubularSegments; i++) {
    const t = i / tubularSegments;
    curve.getPointAt(t, P);
    const radius =
      t < peakT
        ? THREE.MathUtils.lerp(rootRadius, midRadius, t / peakT)
        : THREE.MathUtils.lerp(
            midRadius,
            tipRadius,
            Math.pow((t - peakT) / (1 - peakT), taperPower)
          );

    N.copy(frames.normals[i]);
    B.copy(frames.binormals[i]);

    for (let j = 0; j <= radialSegments; j++) {
      const v = (j / radialSegments) * Math.PI * 2;
      const sinV = Math.sin(v);
      const cosV = -Math.cos(v);

      const rx = radius * cosV;
      const ry = radius * flattenZ * sinV;

      const nx = cosV * N.x + sinV * B.x;
      const ny = cosV * N.y + sinV * B.y;
      const nz = cosV * N.z + sinV * B.z;

      vertex.set(
        P.x + rx * N.x + ry * B.x,
        P.y + rx * N.y + ry * B.y,
        P.z + rx * N.z + ry * B.z
      );

      positions.push(vertex.x, vertex.y, vertex.z);
      const nLen = Math.hypot(nx, ny, nz) || 1;
      normals.push(nx / nLen, ny / nLen, nz / nLen);
      uvs.push(j / radialSegments, t);
    }
  }

  const stride = radialSegments + 1;
  for (let i = 0; i < tubularSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      indices.push(a, b, d, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
