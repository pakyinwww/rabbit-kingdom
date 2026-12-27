import * as THREE from 'three';
import { freezeStaticMatrices, IS_MOBILE } from '../config/performance';
import type { CircleCollider } from './CottageVillage';
import {
  BIG_LAKE_CENTER,
  LAKE_DOCK,
  getBigLakeEdgeRadiusScale,
  getRawTerrainHeight,
  getRingRoadBridgeDeckY,
  getRingRoadDistance,
  POND_CENTER,
  POND_RADIUS,
  RING_ROAD,
  RIVER_BRIDGE,
  RIVER_SAMPLES,
  sampleRingRoadPoint,
  WATER_SURFACE_Y,
} from './terrain';

export interface RiverAndLakeController {
  update: (dt: number, elapsed: number) => void;
}

interface FlowStreak {
  phase: number;
  speed: number;
  lateralOffset: number;
}

interface LakeDuck {
  group: THREE.Group;
  centerX: number;
  centerZ: number;
  radiusX: number;
  radiusZ: number;
  speed: number;
  phase: number;
}

/**
 * Builds the winding storybook river flowing from the Village Pond under an arched Ring Road stone bridge
 * (between 巨B's Cabin and 木咀兔's Greenhouse) and widening into a sparkling Big Lake near the Hot Air Balloon Field.
 */
export function buildRiverAndLake(
  parent: THREE.Object3D,
  colliders: CircleCollider[],
  lampGlowMats: THREE.MeshStandardMaterial[],
  lampHaloMats: THREE.SpriteMaterial[],
  lampGlowTexture: THREE.Texture
): RiverAndLakeController {
  const group = new THREE.Group();
  parent.add(group);

  // Lightweight shimmering turquoise-sky water material (no `transmission` extra render pass!)
  const waterMat = new THREE.MeshStandardMaterial({
    color: '#6ec9d6',
    roughness: 0.16,
    metalness: 0.08,
    transparent: true,
    opacity: 0.84,
  });

  // 1. River water ribbon + Big Lake water surface
  const waterGroup = new THREE.Group();
  waterGroup.position.y = WATER_SURFACE_Y;
  group.add(waterGroup);

  waterGroup.add(buildRiverWaterMesh(waterMat));
  waterGroup.add(buildBigLakeWaterMesh(waterMat));

  // 2. Animated gentle downstream current streaks along the river (single InstancedMesh draw call)
  const { inst: streakInst, streaks: flowStreaks } = buildFlowStreaks(waterGroup);
  const streakDummy = new THREE.Object3D();

  // 3. Arched Stone & Timber Ring Road Bridge where the river crosses the road
  const bridgeGroup = buildRingRoadBridge(group, colliders, lampGlowMats, lampHaloMats, lampGlowTexture);
  freezeStaticMatrices(bridgeGroup);

  // 4. Riverbank & Lakeshore stones, cattail reeds, lake lily pads, lakeside dock & swimming ducks
  const shoreGroup = buildRiverAndLakeShoreDetails(group, colliders);
  freezeStaticMatrices(shoreGroup);
  const lakeLilyPads = buildLakeLilyPads(group);
  const lakeDucks = buildLakeDucks(group);

  const sampleRiverAt = (t: number) => {
    const clamped = THREE.MathUtils.clamp(t, 0, 1);
    const scaled = clamped * (RIVER_SAMPLES.length - 1);
    const idx = Math.min(RIVER_SAMPLES.length - 2, Math.floor(scaled));
    const frac = scaled - idx;
    const a = RIVER_SAMPLES[idx];
    const b = RIVER_SAMPLES[idx + 1];
    return {
      x: THREE.MathUtils.lerp(a.x, b.x, frac),
      z: THREE.MathUtils.lerp(a.z, b.z, frac),
      tx: THREE.MathUtils.lerp(a.tx, b.tx, frac),
      tz: THREE.MathUtils.lerp(a.tz, b.tz, frac),
      nx: THREE.MathUtils.lerp(a.nx, b.nx, frac),
      nz: THREE.MathUtils.lerp(a.nz, b.nz, frac),
      halfWidth: THREE.MathUtils.lerp(a.halfWidth, b.halfWidth, frac),
    };
  };

  return {
    update(_dt: number, elapsed: number): void {
      const bob = Math.sin(elapsed * 1.8) * 0.018;
      waterGroup.position.y = WATER_SURFACE_Y + bob;

      // Animate soft white water flow streaks gliding from pond -> bridge -> big lake (1 InstancedMesh)
      for (let i = 0; i < flowStreaks.length; i++) {
        const s = flowStreaks[i];
        const u = (s.phase + elapsed * s.speed) % 1;
        const pt = sampleRiverAt(u);
        const lat = s.lateralOffset * pt.halfWidth * 0.5;
        const fade = Math.sin(u * Math.PI);
        streakDummy.position.set(pt.x + pt.nx * lat, 0.025, pt.z + pt.nz * lat);
        streakDummy.rotation.set(0, Math.atan2(pt.tx, pt.tz), 0);
        streakDummy.scale.set(0.6 + fade * 0.5, 1, 0.35 + fade * 0.85);
        streakDummy.updateMatrix();
        streakInst.setMatrixAt(i, streakDummy.matrix);
      }
      streakInst.instanceMatrix.needsUpdate = true;

      // Gently bob lake lily pads
      for (let i = 0; i < lakeLilyPads.length; i++) {
        const pad = lakeLilyPads[i];
        pad.position.y = WATER_SURFACE_Y + 0.02 + Math.sin(elapsed * 1.6 + i * 1.3) * 0.018;
        pad.rotation.y += 0.0012 * (i % 2 === 0 ? 1 : -1);
      }

      // Swim lake duckies in cozy oval loops across the Big Lake
      for (const duck of lakeDucks) {
        const ang = elapsed * duck.speed + duck.phase;
        const dx = duck.centerX + Math.cos(ang) * duck.radiusX;
        const dz = duck.centerZ + Math.sin(ang) * duck.radiusZ;
        const vx = -Math.sin(ang) * duck.radiusX * duck.speed;
        const vz = Math.cos(ang) * duck.radiusZ * duck.speed;
        duck.group.position.set(dx, WATER_SURFACE_Y + 0.01 + Math.sin(elapsed * 3.1 + duck.phase) * 0.018, dz);
        duck.group.rotation.y = Math.atan2(vx, vz);
        duck.group.rotation.z = Math.sin(elapsed * 2.7 + duck.phase) * 0.05;
      }
    },
  };
}

function buildRiverWaterMesh(waterMat: THREE.Material): THREE.Mesh {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const insidePond: boolean[] = [];
  const pondEdgeR = POND_RADIUS * 1.06;

  const clampOutsidePond = (x: number, z: number): [number, number, boolean] => {
    const dx = x - POND_CENTER.x;
    const dz = z - POND_CENTER.z;
    const d = Math.hypot(dx, dz);
    if (d < pondEdgeR && d > 1e-4) {
      const scale = pondEdgeR / d;
      return [POND_CENTER.x + dx * scale, POND_CENTER.z + dz * scale, true];
    }
    return [x, z, d < pondEdgeR];
  };

  for (let i = 0; i < RIVER_SAMPLES.length; i++) {
    const s = RIVER_SAMPLES[i];
    // Tuck water slightly into the sloped riverbanks so there are never visual gaps
    const hw = s.halfWidth * 1.2;
    const [lx, lz, lIn] = clampOutsidePond(s.x - s.nx * hw, s.z - s.nz * hw);
    const [rx, rz, rIn] = clampOutsidePond(s.x + s.nx * hw, s.z + s.nz * hw);

    positions.push(lx, 0, lz, rx, 0, rz);
    normals.push(0, 1, 0, 0, 1, 0);
    uvs.push(0, s.t * 14, 1, s.t * 14);
    insidePond.push(lIn, rIn);

    if (i < RIVER_SAMPLES.length - 1) {
      const base = i * 2;
      // Skip degenerate quads that lie completely inside the pond disc so there is no overlap/z-fighting
      // (deferred check using next row's flags below)
      indices.push(base, base + 1, base + 3, base, base + 3, base + 2);
    }
  }

  const filteredIndices: number[] = [];
  for (let i = 0; i < indices.length; i += 6) {
    const a = indices[i];
    const b = indices[i + 1];
    const c = indices[i + 2];
    const d = indices[i + 5];
    if (insidePond[a] && insidePond[b] && insidePond[c] && insidePond[d]) continue;
    filteredIndices.push(a, b, c, indices[i + 3], indices[i + 4], d);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(filteredIndices);

  const mesh = new THREE.Mesh(geo, waterMat);
  mesh.receiveShadow = true;
  return mesh;
}

function buildBigLakeWaterMesh(waterMat: THREE.Material): THREE.Mesh {
  const radialSegs = IS_MOBILE ? 44 : 64;
  const positions: number[] = [BIG_LAKE_CENTER.x, 0, BIG_LAKE_CENTER.z];
  const normals: number[] = [0, 1, 0];
  const uvs: number[] = [0.5, 0.5];
  const indices: number[] = [];

  for (let i = 0; i <= radialSegs; i++) {
    const ang = (i / radialSegs) * Math.PI * 2;
    // Slight margin (1.08) so lake water tucks cleanly into the sloped sandy shoreline
    const scale = getBigLakeEdgeRadiusScale(ang) * 1.08;
    const x = BIG_LAKE_CENTER.x + Math.cos(ang) * BIG_LAKE_CENTER.radiusX * scale;
    const z = BIG_LAKE_CENTER.z + Math.sin(ang) * BIG_LAKE_CENTER.radiusZ * scale;
    positions.push(x, 0, z);
    normals.push(0, 1, 0);
    uvs.push(0.5 + Math.cos(ang) * 0.5, 0.5 + Math.sin(ang) * 0.5);
  }

  for (let i = 1; i <= radialSegs; i++) {
    // Counter-clockwise from +Y (since +Z is down on screen when +X is right)
    indices.push(0, i + 1, i);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);

  const mesh = new THREE.Mesh(geo, waterMat);
  mesh.receiveShadow = true;
  return mesh;
}

function buildFlowStreaks(parent: THREE.Object3D): {
  inst: THREE.InstancedMesh;
  streaks: FlowStreak[];
} {
  const streaks: FlowStreak[] = [];
  const count = IS_MOBILE ? 8 : 14;
  const streakGeo = new THREE.PlaneGeometry(0.13, 1.55);
  streakGeo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    color: '#eefcff',
    transparent: true,
    opacity: 0.26,
    depthWrite: false,
  });
  const inst = new THREE.InstancedMesh(streakGeo, mat, count);
  inst.frustumCulled = false;
  parent.add(inst);

  for (let i = 0; i < count; i++) {
    streaks.push({
      phase: i / count,
      speed: 0.048 + (i % 3) * 0.008,
      lateralOffset: (((i * 7) % 5) - 2) * 0.28,
    });
  }
  return { inst, streaks };
}

/**
 * Builds the charming arched stone & timber bridge where the Ring Road crosses over the river.
 */
function buildRingRoadBridge(
  parent: THREE.Object3D,
  colliders: CircleCollider[],
  lampGlowMats: THREE.MeshStandardMaterial[],
  lampHaloMats: THREE.SpriteMaterial[],
  lampGlowTexture: THREE.Texture
): THREE.Group {
  const bridgeGroup = new THREE.Group();
  parent.add(bridgeGroup);

  const halfW = RING_ROAD.width * 0.5;
  const segments = 64;
  const tStart = RIVER_BRIDGE.centerTheta - RIVER_BRIDGE.halfAngle;
  const tEnd = RIVER_BRIDGE.centerTheta + RIVER_BRIDGE.halfAngle;

  const deckMat = new THREE.MeshStandardMaterial({
    color: '#8e8a84',
    roughness: 0.9,
    metalness: 0.02,
  });
  const stoneMat = new THREE.MeshStandardMaterial({
    color: '#dcd2c2',
    roughness: 0.88,
  });
  const stoneTrimMat = new THREE.MeshStandardMaterial({
    color: '#c7b9a4',
    roughness: 0.9,
  });
  const timberMat = new THREE.MeshStandardMaterial({
    color: '#8f6443',
    roughness: 0.84,
  });
  const lineMat = new THREE.MeshStandardMaterial({
    color: '#fff8ea',
    roughness: 0.72,
  });
  const bridgeLampGlowMat = new THREE.MeshStandardMaterial({
    color: '#fff6d6',
    emissive: '#ffd97d',
    emissiveIntensity: 0.75,
    roughness: 0.25,
  });
  lampGlowMats.push(bridgeLampGlowMat);

  const bridgeHaloMat = new THREE.SpriteMaterial({
    map: lampGlowTexture,
    color: '#ffd27d',
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  bridgeHaloMat.visible = false;
  lampHaloMats.push(bridgeHaloMat);

  // A shallow crown with steeper haunches keeps the channel clear.
  const getArchUndersideY = (u: number, deckY: number) =>
    Math.max(-1.05, deckY - 0.28 - 1.25 * (u / 0.56) ** 4);
  const archMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });

  // Helper to build a curved top ribbon following the bridge arch
  const buildBridgeTopRibbon = (
    innerOffset: number,
    outerOffset: number,
    yExtra: number,
    mat: THREE.Material,
    from = 0,
    to = segments
  ): THREE.Mesh => {
    const positions: number[] = [];
    const indices: number[] = [];
    for (let i = from; i <= to; i++) {
      const f = i / segments;
      const u = f * 2 - 1;
      const theta = THREE.MathUtils.lerp(tStart, tEnd, f);
      const y = getRingRoadBridgeDeckY(u) + yExtra;
      const pIn = sampleRingRoadPoint(theta, innerOffset);
      const pOut = sampleRingRoadPoint(theta, outerOffset);
      positions.push(pIn.x, y, pIn.z, pOut.x, y, pOut.z);
      if (i < to) {
        const base = (i - from) * 2;
        indices.push(base, base + 3, base + 1, base, base + 2, base + 3);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = !IS_MOBILE;
    mesh.receiveShadow = true;
    return mesh;
  };

  // 1. Main arched road deck + crisp edge lines
  bridgeGroup.add(buildBridgeTopRibbon(-halfW, halfW, 0, deckMat));
  bridgeGroup.add(buildBridgeTopRibbon(-halfW + 0.18, -halfW + 0.3, 0.012, lineMat));
  bridgeGroup.add(buildBridgeTopRibbon(halfW - 0.3, halfW - 0.18, 0.012, lineMat));

  // 2. Arched underside vault (visible when looking from the riverbanks!)
  {
    const positions: number[] = [];
    const indices: number[] = [];
    for (let i = 0; i <= segments; i++) {
      const f = i / segments;
      const u = f * 2 - 1;
      const theta = THREE.MathUtils.lerp(tStart, tEnd, f);
      const deckY = getRingRoadBridgeDeckY(u);
      const underY = getArchUndersideY(u, deckY);
      const pIn = sampleRingRoadPoint(theta, -halfW - 0.34);
      const pOut = sampleRingRoadPoint(theta, halfW + 0.34);
      positions.push(pIn.x, underY, pIn.z, pOut.x, underY, pOut.z);
      if (i < segments) {
        const base = i * 2;
        // Downward-facing arch vault
        indices.push(base, base + 1, base + 3, base, base + 3, base + 2);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const vault = new THREE.Mesh(geo, stoneTrimMat);
    vault.receiveShadow = true;
    bridgeGroup.add(vault);
  }

  // 3. Stone arch spandrel side walls + low masonry curbs + timber handrails on both inner & outer sides
  for (const side of [-1, 1] as const) {
    const innerEdge = side < 0 ? -halfW - 0.34 : halfW - 0.02;
    const outerEdge = side < 0 ? -halfW + 0.02 : halfW + 0.34;
    const midOffset = side * (halfW + 0.16);

    // Side stone arch masonry facade (from underside arch up to low parapet curb)
    const wallPositions: number[] = [];
    const wallIndices: number[] = [];
    for (let i = 0; i <= segments; i++) {
      const f = i / segments;
      const u = f * 2 - 1;
      const theta = THREE.MathUtils.lerp(tStart, tEnd, f);
      const deckY = getRingRoadBridgeDeckY(u);
      const underY = getArchUndersideY(u, deckY);
      const topY = deckY + 0.3;
      const pSide = sampleRingRoadPoint(theta, side < 0 ? innerEdge : outerEdge);
      wallPositions.push(pSide.x, underY, pSide.z, pSide.x, topY, pSide.z);
      if (i < segments) {
        const base = i * 2;
        if (side > 0) {
          wallIndices.push(base, base + 1, base + 3, base, base + 3, base + 2);
        } else {
          wallIndices.push(base, base + 3, base + 1, base, base + 2, base + 3);
        }
      }
    }
    const wallGeo = new THREE.BufferGeometry();
    wallGeo.setAttribute('position', new THREE.Float32BufferAttribute(wallPositions, 3));
    wallGeo.setIndex(wallIndices);
    wallGeo.computeVertexNormals();
    const wallMesh = new THREE.Mesh(wallGeo, stoneMat);
    wallMesh.castShadow = !IS_MOBILE;
    wallMesh.receiveShadow = true;
    bridgeGroup.add(wallMesh);

    // Pale wedge stones and a taller honey-coloured keystone, batched per face.
    const stones: number[] = [];
    const colors: number[] = [];
    const faces: number[] = [];
    for (let block = -9; block <= 9; block++) {
      const color = new THREE.Color(block === 0 ? '#e7ad64' : block % 2 ? '#fff0d4' : '#efdabc');
      for (let j = 0; j <= 2; j++) {
        const u = (block * 2 + (j - 1) * 0.94) / (segments / 2);
        const theta = RIVER_BRIDGE.centerTheta + u * RIVER_BRIDGE.halfAngle;
        const p = sampleRingRoadPoint(theta, side * (halfW + 0.352));
        const y = getArchUndersideY(u, getRingRoadBridgeDeckY(u));
        const height = block === 0 ? 0.43 : 0.22 + 0.003 * block * block;
        const k = stones.length / 3;
        stones.push(p.x, y, p.z, p.x, y + height, p.z);
        colors.push(color.r, color.g, color.b, color.r, color.g, color.b);
        if (j < 2) {
          if (side > 0) faces.push(k, k + 1, k + 3, k, k + 3, k + 2);
          else faces.push(k, k + 3, k + 1, k, k + 2, k + 3);
        }
      }
    }
    const archGeo = new THREE.BufferGeometry();
    archGeo.setAttribute('position', new THREE.Float32BufferAttribute(stones, 3));
    archGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    archGeo.setIndex(faces);
    archGeo.computeVertexNormals();
    bridgeGroup.add(new THREE.Mesh(archGeo, archMat));

    // Inner-facing parapet curb (facing the roadway)
    const curbWallPos: number[] = [];
    const curbWallIdx: number[] = [];
    for (let i = 0; i <= segments; i++) {
      const f = i / segments;
      const u = f * 2 - 1;
      const theta = THREE.MathUtils.lerp(tStart, tEnd, f);
      const deckY = getRingRoadBridgeDeckY(u);
      const pFace = sampleRingRoadPoint(theta, side < 0 ? outerEdge : innerEdge);
      curbWallPos.push(pFace.x, deckY - 0.02, pFace.z, pFace.x, deckY + 0.3, pFace.z);
      if (i < segments) {
        const base = i * 2;
        if (side < 0) {
          curbWallIdx.push(base, base + 1, base + 3, base, base + 3, base + 2);
        } else {
          curbWallIdx.push(base, base + 3, base + 1, base, base + 2, base + 3);
        }
      }
    }
    const curbGeo = new THREE.BufferGeometry();
    curbGeo.setAttribute('position', new THREE.Float32BufferAttribute(curbWallPos, 3));
    curbGeo.setIndex(curbWallIdx);
    curbGeo.computeVertexNormals();
    const curbMesh = new THREE.Mesh(curbGeo, stoneMat);
    curbMesh.receiveShadow = true;
    bridgeGroup.add(curbMesh);

    // Top stone cap of the low parapet curb
    bridgeGroup.add(buildBridgeTopRibbon(innerEdge, outerEdge, 0.3, stoneTrimMat));

    // Smooth curved timber top handrail following the bridge arch
    const railPts: THREE.Vector3[] = [];
    for (let i = 0; i <= segments; i++) {
      const f = i / segments;
      const u = f * 2 - 1;
      const theta = THREE.MathUtils.lerp(tStart, tEnd, f);
      const p = sampleRingRoadPoint(theta, midOffset);
      railPts.push(new THREE.Vector3(p.x, getRingRoadBridgeDeckY(u) + 0.84, p.z));
    }
    const railCurve = new THREE.CatmullRomCurve3(railPts);
    const topRail = new THREE.Mesh(new THREE.TubeGeometry(railCurve, 28, 0.075, 8, false), timberMat);
    topRail.castShadow = !IS_MOBILE;
    bridgeGroup.add(topRail);

    // Mid-rail bar
    const midRailPts = railPts.map((v) => new THREE.Vector3(v.x, v.y - 0.28, v.z));
    const midRail = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(midRailPts), 24, 0.042, 6, false),
      timberMat
    );
    bridgeGroup.add(midRail);

    // Vertical wooden balusters & railing colliders along the span
    const postCount = 15;
    for (let i = 0; i < postCount; i++) {
      const f = i / (postCount - 1);
      const u = f * 2 - 1;
      const theta = THREE.MathUtils.lerp(tStart, tEnd, f);
      const p = sampleRingRoadPoint(theta, midOffset);
      const deckY = getRingRoadBridgeDeckY(u);

      const isEndPillar = i === 0 || i === postCount - 1;
      if (isEndPillar) {
        // Charming stone end pillar + warm bridge lantern!
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.12, 0.46), stoneMat);
        pillar.position.set(p.x, deckY + 0.56, p.z);
        pillar.rotation.y = Math.atan2(p.nx, p.nz);
        pillar.castShadow = !IS_MOBILE;
        pillar.receiveShadow = true;
        bridgeGroup.add(pillar);

        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.12, 0.56), stoneTrimMat);
        cap.position.set(p.x, deckY + 1.15, p.z);
        cap.rotation.y = pillar.rotation.y;
        bridgeGroup.add(cap);

        const lanternPost = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.36, 8), timberMat);
        lanternPost.position.set(p.x, deckY + 1.38, p.z);
        bridgeGroup.add(lanternPost);

        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), bridgeLampGlowMat);
        bulb.position.set(p.x, deckY + 1.62, p.z);
        bridgeGroup.add(bulb);

        const hat = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.15, 8), timberMat);
        hat.position.set(p.x, deckY + 1.79, p.z);
        bridgeGroup.add(hat);

        const halo = new THREE.Sprite(bridgeHaloMat);
        halo.position.set(p.x, deckY + 1.62, p.z);
        halo.scale.set(2.4, 2.4, 1);
        bridgeGroup.add(halo);
      } else {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.58, 7), timberMat);
        post.position.set(p.x, deckY + 0.56, p.z);
        post.castShadow = !IS_MOBILE;
        bridgeGroup.add(post);
      }

      // Add gentle side-railing collider so players/cars stay on the bridge deck
      colliders.push({
        x: p.x,
        z: p.z,
        radius: 0.42,
        height: 1.4,
      });
    }
  }

  // 4. Center dashed road lines following the arched bridge deck
  // Use the same subdivisions as the deck so markings hug both slopes.
  for (let center = 8; center < segments; center += 8) {
    bridgeGroup.add(buildBridgeTopRibbon(-0.08, 0.08, 0.014, lineMat, center - 2, center + 2));
  }

  return bridgeGroup;
}

/**
 * Adds cozy river stones, cattail reeds, and a wooden lakeside viewing dock on the east bank.
 */
function buildRiverAndLakeShoreDetails(
  parent: THREE.Object3D,
  colliders: CircleCollider[]
): THREE.Group {
  const shoreGroup = new THREE.Group();
  parent.add(shoreGroup);
  const stoneMatA = new THREE.MeshStandardMaterial({ color: '#c4bcb0', roughness: 0.9 });
  const stoneMatB = new THREE.MeshStandardMaterial({ color: '#a8a196', roughness: 0.92 });
  const reedMat = new THREE.MeshStandardMaterial({ color: '#6ca664', roughness: 0.88 });
  const cattailMat = new THREE.MeshStandardMaterial({ color: '#7d5236', roughness: 0.9 });

  interface StoneSpot {
    x: number;
    y: number;
    z: number;
    scaleX: number;
    scaleY: number;
    scaleZ: number;
    rotY: number;
    variant: 0 | 1;
    addReeds: boolean;
  }

  const stones: StoneSpot[] = [];

  // Riverbank stones & reeds (skipping pond overlap, bridge footprint, and lake delta)
  for (let i = 4; i < RIVER_SAMPLES.length - 6; i += 3) {
    const s = RIVER_SAMPLES[i];
    for (const side of [-1, 1] as const) {
      const bankDist = s.halfWidth * (1.06 + ((i + (side > 0 ? 1 : 0)) % 3) * 0.06);
      const sx = s.x + s.nx * side * bankDist;
      const sz = s.z + s.nz * side * bankDist;

      // Skip near village pond or directly under the Ring Road bridge
      if (Math.hypot(sx - POND_CENTER.x, sz - POND_CENTER.z) < POND_RADIUS + 0.9) continue;
      if (getRingRoadDistance(sx, sz) < RING_ROAD.width * 0.5 + 1.45) continue;

      const sy = getRawTerrainHeight(sx, sz);
      const r = 0.22 + ((i * 3 + (side > 0 ? 1 : 2)) % 3) * 0.07;
      stones.push({
        x: sx,
        y: sy + 0.06,
        z: sz,
        scaleX: r * 1.3,
        scaleY: r * 0.65,
        scaleZ: r,
        rotY: i * 0.7 + side,
        variant: (i + (side > 0 ? 1 : 0)) % 2 === 0 ? 0 : 1,
        addReeds: (i + (side > 0 ? 2 : 0)) % 9 === 0,
      });
    }
  }

  // Big Lake shoreline stones & reeds
  const lakeShoreCount = 34;
  for (let i = 0; i < lakeShoreCount; i++) {
    const ang = (i / lakeShoreCount) * Math.PI * 2 + (i % 3) * 0.04;
    // Leave SW river inlet open (ang ~ 2.25..2.95) and south dock open (ang ~ 1.48..1.92)
    if (ang > 2.25 && ang < 2.95) continue;
    if (ang > 1.48 && ang < 1.92) continue;

    const scale = getBigLakeEdgeRadiusScale(ang) * (1.02 + (i % 3) * 0.025);
    const sx = BIG_LAKE_CENTER.x + Math.cos(ang) * BIG_LAKE_CENTER.radiusX * scale;
    const sz = BIG_LAKE_CENTER.z + Math.sin(ang) * BIG_LAKE_CENTER.radiusZ * scale;
    const sy = getRawTerrainHeight(sx, sz);
    const r = 0.28 + (i % 4) * 0.09;

    stones.push({
      x: sx,
      y: sy + 0.07,
      z: sz,
      scaleX: r * 1.35,
      scaleY: r * 0.62,
      scaleZ: r * 1.05,
      rotY: ang + i * 0.25,
      variant: i % 2 === 0 ? 0 : 1,
      addReeds: i % 4 === 0,
    });
  }

  // Build instanced stones (2 draw calls total)
  const stoneGeo = new THREE.DodecahedronGeometry(1, 0);
  const groupA = stones.filter((st) => st.variant === 0);
  const groupB = stones.filter((st) => st.variant === 1);
  const dummy = new THREE.Object3D();

  for (const [list, mat] of [
    [groupA, stoneMatA],
    [groupB, stoneMatB],
  ] as const) {
    if (list.length === 0) continue;
    const inst = new THREE.InstancedMesh(stoneGeo, mat, list.length);
    inst.castShadow = !IS_MOBILE;
    inst.receiveShadow = true;
    for (let i = 0; i < list.length; i++) {
      const st = list[i];
      dummy.position.set(st.x, st.y, st.z);
      dummy.rotation.set(i * 0.2, st.rotY, i * 0.15);
      dummy.scale.set(st.scaleX, st.scaleY, st.scaleZ);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
    shoreGroup.add(inst);
  }

  // Build instanced cattail reeds (2 draw calls total)
  const reedClusters = stones.filter((st) => st.addReeds);
  if (reedClusters.length > 0) {
    const stemGeo = new THREE.CylinderGeometry(0.022, 0.028, 1.05, 5);
    const tipGeo = new THREE.CapsuleGeometry(0.042, 0.16, 5, 7);
    const totalReeds = reedClusters.length * 3;
    const stemInst = new THREE.InstancedMesh(stemGeo, reedMat, totalReeds);
    const tipInst = new THREE.InstancedMesh(tipGeo, cattailMat, totalReeds);

    let idx = 0;
    for (const c of reedClusters) {
      for (let k = -1; k <= 1; k++) {
        dummy.position.set(c.x + k * 0.14, c.y + 0.48, c.z + k * 0.09);
        dummy.rotation.set(0, 0, k * 0.09);
        dummy.scale.set(1, 0.92 + Math.abs(k) * 0.12, 1);
        dummy.updateMatrix();
        stemInst.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(c.x + k * 0.16, c.y + 0.92 + k * 0.08, c.z + k * 0.09);
        dummy.rotation.set(0, 0, k * 0.09);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        tipInst.setMatrixAt(idx, dummy.matrix);
        idx++;
      }
    }
    stemInst.instanceMatrix.needsUpdate = true;
    tipInst.instanceMatrix.needsUpdate = true;
    shoreGroup.add(stemInst, tipInst);
  }

  const dockGroup = new THREE.Group();
  dockGroup.position.set(LAKE_DOCK.x, LAKE_DOCK.y - 0.105, LAKE_DOCK.bankZ);
  // Extend North (-Z) from the south bank into the Big Lake
  dockGroup.rotation.y = Math.PI;
  const length = Math.abs(LAKE_DOCK.tipZ - LAKE_DOCK.bankZ);

  const plankMat = new THREE.MeshStandardMaterial({ color: '#c49668', roughness: 0.86 });
  const postMat = new THREE.MeshStandardMaterial({ color: '#946b45', roughness: 0.9 });

  for (let p = 0; p < 15; p++) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.09, 0.34), plankMat);
    plank.position.set(0, 0.06, (p + 0.5) * length / 15);
    plank.castShadow = !IS_MOBILE;
    plank.receiveShadow = true;
    dockGroup.add(plank);
  }

  for (const lx of [-0.92, 0.92]) {
    for (const lz of [0.2, 2, 3.8, length - 0.2]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 1.15, 8), postMat);
      post.position.set(lx, -0.15, lz);
      post.castShadow = !IS_MOBILE;
      dockGroup.add(post);
    }
  }
  shoreGroup.add(dockGroup);

  // Colliders for the two outer tip bollards so they feel solid without blocking walking onto the dock
  dockGroup.updateMatrixWorld(true);
  for (const lx of [-0.92, 0.92]) {
    const worldPt = new THREE.Vector3(lx, 0, length - 0.2).applyMatrix4(dockGroup.matrixWorld);
    colliders.push({ x: worldPt.x, z: worldPt.z, radius: 0.22, height: 0.8 });
  }

  return shoreGroup;
}

function buildLakeLilyPads(parent: THREE.Object3D): THREE.Group[] {
  const pads: THREE.Group[] = [];
  const padMat = new THREE.MeshStandardMaterial({ color: '#63b367', roughness: 0.78 });
  const lotusMat = new THREE.MeshStandardMaterial({ color: '#f7a6bd', roughness: 0.72 });
  const centerMat = new THREE.MeshStandardMaterial({ color: '#ffe169', roughness: 0.7 });

  const spots: Array<[number, number, number, boolean]> = [
    [-7.5, -4.8, 0.56, true],
    [-5.8, -5.9, 0.44, false],
    [8.2, -3.5, 0.54, true],
    [9.4, -1.8, 0.42, false],
    [6.5, 5.2, 0.58, true],
    [4.8, 6.1, 0.44, true],
    [-8.8, 3.6, 0.52, true],
    [-6.6, 4.9, 0.4, false],
  ];

  for (const [lx, lz, r, hasFlower] of spots) {
    const padGroup = new THREE.Group();
    padGroup.position.set(BIG_LAKE_CENTER.x + lx, WATER_SURFACE_Y + 0.02, BIG_LAKE_CENTER.z + lz);

    const leaf = new THREE.Mesh(
      new THREE.CylinderGeometry(r, r, 0.03, 18, 1, false, 0, Math.PI * 1.82),
      padMat
    );
    leaf.receiveShadow = true;
    padGroup.add(leaf);

    if (hasFlower) {
      for (let p = 0; p < 6; p++) {
        const a = (p / 6) * Math.PI * 2;
        const petal = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 8), lotusMat);
        petal.position.set(Math.cos(a) * 0.12, 0.07, Math.sin(a) * 0.12);
        petal.scale.set(1.1, 0.7, 0.6);
        petal.rotation.y = -a;
        padGroup.add(petal);
      }
      const center = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), centerMat);
      center.position.y = 0.09;
      padGroup.add(center);
    }

    parent.add(padGroup);
    pads.push(padGroup);
  }

  return pads;
}

function buildLakeDucks(parent: THREE.Object3D): LakeDuck[] {
  const duckMat = new THREE.MeshStandardMaterial({ color: '#ffd859', roughness: 0.65 });
  const beakMat = new THREE.MeshStandardMaterial({ color: '#f28233', roughness: 0.6 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: '#1b1614', roughness: 0.2 });

  const specs = [
    { cx: -2.2, cz: -0.6, rx: 4.2, rz: 2.8, speed: 0.24, phase: 0.3, scale: 1.08 },
    { cx: 3.4, cz: 1.2, rx: 3.8, rz: 2.6, speed: -0.21, phase: 2.1, scale: 0.94 },
    { cx: -1.4, cz: 2.8, rx: 3.2, rz: 2.2, speed: 0.28, phase: 4.4, scale: 0.84 },
  ];

  const ducks: LakeDuck[] = [];
  for (const spec of specs) {
    const d = new THREE.Group();
    d.scale.setScalar(spec.scale);

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), duckMat);
    body.scale.set(0.95, 0.78, 1.25);
    body.position.y = 0.1;
    body.castShadow = !IS_MOBILE;

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 10), duckMat);
    head.position.set(0, 0.27, 0.16);

    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.14, 8), beakMat);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 0.25, 0.3);

    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.16, 8), duckMat);
    tail.rotation.x = -Math.PI * 0.35;
    tail.position.set(0, 0.18, -0.24);

    for (const ex of [-0.06, 0.06]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), eyeMat);
      eye.position.set(ex, 0.31, 0.27);
      d.add(eye);
    }

    d.add(body, head, beak, tail);
    parent.add(d);

    ducks.push({
      group: d,
      centerX: BIG_LAKE_CENTER.x + spec.cx,
      centerZ: BIG_LAKE_CENTER.z + spec.cz,
      radiusX: spec.rx,
      radiusZ: spec.rz,
      speed: spec.speed,
      phase: spec.phase,
    });
  }

  return ducks;
}
