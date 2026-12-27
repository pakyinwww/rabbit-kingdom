import * as THREE from 'three';
import { createFabricMaterial, freezeStaticMatrices } from '../config/performance';

function createLamboPlateTexture(text: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#14171c';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#f6c400';
    ctx.lineWidth = 4;
    ctx.strokeRect(3, 3, canvas.width - 6, canvas.height - 6);

    ctx.fillStyle = '#f6c400';
    ctx.font = '900 34px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds a sleek, unmistakable Giallo Orion (metallic yellow) Lamborghini supercar
 * oriented facing +Z with tires resting flush on y = 0.
 */
export function buildParkedLamborghini(
  lampGlowMats?: THREE.MeshStandardMaterial[]
): THREE.Group {
  const car = new THREE.Group();

  // --- Materials ---
  const paintMat = createFabricMaterial({
    color: '#f6c400',
    roughness: 0.18,
    metalness: 0.28,
    clearcoat: 0.96,
    clearcoatRoughness: 0.08,
  });
  const carbonMat = new THREE.MeshStandardMaterial({
    color: '#181b20',
    roughness: 0.42,
    metalness: 0.25,
  });
  const matteBlackMat = new THREE.MeshStandardMaterial({
    color: '#131519',
    roughness: 0.78,
    metalness: 0.08,
  });
  const glassMat = createFabricMaterial({
    color: '#111824',
    roughness: 0.08,
    metalness: 0.2,
    clearcoat: 0.95,
    clearcoatRoughness: 0.06,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: '#252930',
    metalness: 0.85,
    roughness: 0.2,
  });
  const rotorMat = new THREE.MeshStandardMaterial({
    color: '#9aa4b0',
    metalness: 0.72,
    roughness: 0.32,
  });
  const caliperMat = new THREE.MeshStandardMaterial({
    color: '#e62229',
    roughness: 0.35,
    metalness: 0.15,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: '#dce4ec',
    metalness: 0.92,
    roughness: 0.14,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: '#f7d259',
    metalness: 0.78,
    roughness: 0.22,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: '#f4fbff',
    emissive: '#dff4ff',
    emissiveIntensity: 1.25,
    roughness: 0.12,
  });
  const taillightMat = new THREE.MeshStandardMaterial({
    color: '#ff2836',
    emissive: '#ff1826',
    emissiveIntensity: 1.15,
    roughness: 0.18,
  });
  const engineGlowMat = new THREE.MeshStandardMaterial({
    color: '#b8251e',
    emissive: '#78140e',
    emissiveIntensity: 0.45,
    roughness: 0.35,
    metalness: 0.4,
  });

  if (lampGlowMats) {
    lampGlowMats.push(headlightMat, taillightMat);
  }

  // --- 1. Iconic Wedge Main Body Profile (Extruded along X, facing +Z) ---
  // Shape coordinates: x -> world Z (front = +2.10, rear = -2.05), y -> world Y
  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(2.08, 0.24); // Low sharp front nose tip
  bodyShape.lineTo(1.88, 0.44); // Front bumper upper crease
  bodyShape.lineTo(0.86, 0.72); // Sloping hood to windshield base
  bodyShape.lineTo(-0.08, 0.80); // Beltline crest
  bodyShape.lineTo(-1.86, 0.86); // Rising aggressive rear haunch
  bodyShape.lineTo(-2.05, 0.76); // Rear deck lip
  bodyShape.lineTo(-2.00, 0.26); // Rear diffuser undercut
  bodyShape.lineTo(1.94, 0.18); // Flat aero underbody floor
  bodyShape.closePath();

  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 1.78,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.055,
    bevelSegments: 2,
  });
  // ExtrudeGeometry extrudes along +Z; rotateY(-Math.PI/2) maps shape X -> +Z, extrude Z -> -X
  bodyGeo.translate(0, 0, -0.89);
  bodyGeo.rotateY(-Math.PI / 2);

  const mainBody = new THREE.Mesh(bodyGeo, paintMat);
  mainBody.castShadow = true;
  mainBody.receiveShadow = true;
  car.add(mainBody);

  // --- 2. Low-Slung Fighter-Jet Glass Canopy & Roofline ---
  const cabinShape = new THREE.Shape();
  cabinShape.moveTo(0.92, 0.68); // Windshield base
  cabinShape.lineTo(0.08, 1.07); // Steeply raked windshield top
  cabinShape.lineTo(-0.62, 1.05); // Compact sleek roofline
  cabinShape.lineTo(-1.55, 0.82); // Fastback engine cover slope
  cabinShape.lineTo(-1.55, 0.66);
  cabinShape.lineTo(0.92, 0.64);
  cabinShape.closePath();

  const cabinGeo = new THREE.ExtrudeGeometry(cabinShape, {
    depth: 1.24,
    bevelEnabled: true,
    bevelThickness: 0.07,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  cabinGeo.translate(0, 0, -0.62);
  cabinGeo.rotateY(-Math.PI / 2);

  const cabinMesh = new THREE.Mesh(cabinGeo, glassMat);
  cabinMesh.castShadow = true;
  car.add(cabinMesh);

  // Painted roof panel & sleek A-pillar/roof buttresses framing the glass canopy
  const roofCap = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.055, 0.72), paintMat);
  roofCap.position.set(0, 1.08, -0.27);
  roofCap.rotation.x = 0.03;
  roofCap.castShadow = true;
  car.add(roofCap);

  // Sculpted fastback rear flying buttresses (framing the louvered engine bay)
  for (const side of [-1, 1]) {
    const buttress = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 1.08), paintMat);
    buttress.position.set(side * 0.60, 0.92, -1.16);
    buttress.rotation.x = -0.23;
    buttress.rotation.z = side * 0.16;
    buttress.castShadow = true;
    car.add(buttress);
  }

  // --- 3. Sculpted Wide Wheel-Arch Haunches & Side Air Intakes ---
  for (const side of [-1, 1]) {
    // Front muscular fender flare
    const frontFender = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.34, 1.12), paintMat);
    frontFender.position.set(side * 0.90, 0.48, 1.24);
    frontFender.rotation.x = 0.12;
    frontFender.castShadow = true;
    car.add(frontFender);

    // Wide rear supercar haunch
    const rearFender = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.44, 1.32), paintMat);
    rearFender.position.set(side * 0.91, 0.56, -1.18);
    rearFender.rotation.x = -0.04;
    rearFender.castShadow = true;
    car.add(rearFender);

    // Aggressive black carbon side sill / rocker skirt
    const sideSkirt = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, 2.24), carbonMat);
    sideSkirt.position.set(side * 0.93, 0.21, 0.02);
    car.add(sideSkirt);

    // Iconic angular Lamborghini side air intake behind the scissor door
    const sideIntake = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.34, 0.58), matteBlackMat);
    sideIntake.position.set(side * 0.91, 0.50, -0.44);
    sideIntake.rotation.y = side * 0.12;
    car.add(sideIntake);

    // Upper side shoulder vent
    const upperVent = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.12, 0.38), carbonMat);
    upperVent.position.set(side * 0.84, 0.78, -0.68);
    car.add(upperVent);

    // Sleek angular wing mirror on stalk
    const mirrorStalk = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.06), carbonMat);
    mirrorStalk.position.set(side * 0.88, 0.77, 0.44);
    const mirrorCap = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.085, 0.13), paintMat);
    mirrorCap.position.set(side * 0.98, 0.80, 0.42);
    mirrorCap.rotation.y = -side * 0.22;
    mirrorCap.castShadow = true;
    car.add(mirrorStalk, mirrorCap);
  }

  // --- 4. Aggressive Front Splitter, Hex Intakes & Y-Shaped LED Headlights ---
  const frontSplitter = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.06, 0.46), carbonMat);
  frontSplitter.position.set(0, 0.17, 1.98);
  frontSplitter.castShadow = true;
  car.add(frontSplitter);

  // Wide front lower hexagonal intake grille
  const frontGrille = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.20, 0.10), matteBlackMat);
  frontGrille.position.set(0, 0.29, 2.09);
  car.add(frontGrille);

  // Painted center nose aero fangs
  for (const side of [-1, 1]) {
    const fang = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.20, 0.14), paintMat);
    fang.position.set(side * 0.38, 0.29, 2.10);
    fang.rotation.z = side * 0.28;
    car.add(fang);
  }

  // Signature Lamborghini Y-shaped LED Headlights (slanted angular housings + crisp white Y DRL)
  for (const side of [-1, 1]) {
    const hlGroup = new THREE.Group();
    hlGroup.position.set(side * 0.68, 0.49, 1.88);
    hlGroup.rotation.y = side * 0.26;
    hlGroup.rotation.x = 0.26;

    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.11, 0.22), matteBlackMat);
    hlGroup.add(housing);

    // Main horizontal LED bar
    const mainBar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.026, 0.03), headlightMat);
    mainBar.position.set(-side * 0.04, 0.005, 0.105);
    hlGroup.add(mainBar);

    // Upper & lower Y-fork branches
    const upperFork = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.024, 0.03), headlightMat);
    upperFork.position.set(side * 0.12, 0.028, 0.105);
    upperFork.rotation.z = side * 0.38;
    const lowerFork = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.024, 0.03), headlightMat);
    lowerFork.position.set(side * 0.12, -0.022, 0.105);
    lowerFork.rotation.z = -side * 0.38;
    hlGroup.add(upperFork, lowerFork);

    car.add(hlGroup);
  }

  // Iconic Golden Bull Shield Crest on the nose
  const crestShield = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.04, 0.02, 5), matteBlackMat);
  crestShield.position.set(0, 0.49, 1.97);
  crestShield.rotation.x = 0.32;
  const crestBull = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.028, 0.024, 5), goldMat);
  crestBull.position.set(0, 0.495, 1.972);
  crestBull.rotation.x = 0.32;
  car.add(crestShield, crestBull);

  // --- 5. Slatted Mid-Engine Louvered Rear Deck & Engine Peek ---
  const engineBlock = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.10, 0.92), engineGlowMat);
  engineBlock.position.set(0, 0.78, -1.18);
  engineBlock.rotation.x = -0.14;
  car.add(engineBlock);

  for (let i = 0; i < 4; i++) {
    const louver = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.032, 0.16), carbonMat);
    louver.position.set(0, 0.94 - i * 0.036, -0.82 - i * 0.26);
    louver.rotation.x = -0.28;
    louver.castShadow = true;
    car.add(louver);
  }

  // --- 6. Carbon-Black GT Rear Aero Wing ---
  const wingBlade = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.055, 0.28), carbonMat);
  wingBlade.position.set(0, 1.12, -1.94);
  wingBlade.rotation.x = 0.12;
  wingBlade.castShadow = true;
  car.add(wingBlade);

  for (const side of [-1, 1]) {
    // Wing endplates
    const endplate = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.19, 0.34), paintMat);
    endplate.position.set(side * 0.94, 1.11, -1.94);
    endplate.castShadow = true;
    car.add(endplate);

    // Sculpted wing struts
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.28, 0.14), carbonMat);
    strut.position.set(side * 0.46, 0.96, -1.86);
    strut.rotation.x = -0.18;
    strut.castShadow = true;
    car.add(strut);
  }

  // --- 7. Signature Red Y-Shaped LED Taillights, Rear Diffuser & Quad Exhaust ---
  const rearFascia = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.34, 0.08), matteBlackMat);
  rearFascia.position.set(0, 0.60, -2.07);
  car.add(rearFascia);

  // Full-width subtle red LED accent + dual Y-shaped taillight clusters
  for (const side of [-1, 1]) {
    const tlBar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.035), taillightMat);
    tlBar.position.set(side * 0.62, 0.68, -2.11);
    car.add(tlBar);

    const tlUpper = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.035, 0.035), taillightMat);
    tlUpper.position.set(side * 0.42, 0.71, -2.11);
    tlUpper.rotation.z = -side * 0.42;
    const tlLower = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.035, 0.035), taillightMat);
    tlLower.position.set(side * 0.42, 0.65, -2.11);
    tlLower.rotation.z = side * 0.42;
    car.add(tlUpper, tlLower);
  }

  // Aggressive rear aero diffuser with 5 vertical strakes
  const diffuserBase = new THREE.Mesh(new THREE.BoxGeometry(1.80, 0.22, 0.22), carbonMat);
  diffuserBase.position.set(0, 0.28, -2.04);
  car.add(diffuserBase);

  for (const fx of [-0.68, -0.34, 0, 0.34, 0.68]) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.22, 0.26), carbonMat);
    fin.position.set(fx, 0.26, -2.08);
    car.add(fin);
  }

  // Quad titanium/chrome supercar exhaust pipes
  for (const ex of [-0.22, -0.08, 0.08, 0.22]) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.14, 12), chromeMat);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(ex, 0.36, -2.13);
    car.add(pipe);
  }

  // Custom rear license plate ("GIANT B")
  const plateTex = createLamboPlateTexture('GIANT B');
  const plateMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.12, 0.02),
    new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.4 })
  );
  plateMesh.position.set(0, 0.56, -2.12);
  car.add(plateMesh);

  // --- 8. Wide Low-Profile Supercar Wheels with Red Brake Calipers ---
  const wheelGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.28, 22);
  wheelGeo.rotateZ(Math.PI / 2);
  const rimOuterGeo = new THREE.CylinderGeometry(0.25, 0.25, 0.29, 18);
  rimOuterGeo.rotateZ(Math.PI / 2);
  const rotorGeo = new THREE.CylinderGeometry(0.19, 0.19, 0.06, 16);
  rotorGeo.rotateZ(Math.PI / 2);
  const spokeGeo = new THREE.BoxGeometry(0.03, 0.44, 0.045);

  const wheelPositions: Array<[number, number, number]> = [
    [-0.90, 0.35, 1.26],
    [0.90, 0.35, 1.26],
    [-0.92, 0.37, -1.24],
    [0.92, 0.37, -1.24],
  ];

  for (const [wx, wy, wz] of wheelPositions) {
    const side = wx < 0 ? -1 : 1;
    const wGroup = new THREE.Group();
    wGroup.position.set(wx, wy, wz);
    if (wz < 0) {
      wGroup.scale.set(1.12, 1.05, 1.05); // Wider rear supercar tires!
    }

    const tire = new THREE.Mesh(wheelGeo, matteBlackMat);
    tire.castShadow = true;
    const rim = new THREE.Mesh(rimOuterGeo, rimMat);
    const rotor = new THREE.Mesh(rotorGeo, rotorMat);
    rotor.position.x = side * 0.06;

    // Red performance brake caliper
    const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.10), caliperMat);
    caliper.position.set(side * 0.08, 0.04, wz > 0 ? -0.14 : 0.14);

    wGroup.add(tire, rim, rotor, caliper);

    // 5-spoke dark gloss alloy star
    for (let s = 0; s < 5; s++) {
      const spoke = new THREE.Mesh(spokeGeo, rimMat);
      spoke.position.x = side * 0.145;
      spoke.rotation.x = (s / 5) * Math.PI;
      wGroup.add(spoke);
    }

    // Golden center-lock hub nut
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 10), goldMat);
    hub.rotation.z = Math.PI / 2;
    hub.position.x = side * 0.15;
    wGroup.add(hub);

    car.add(wGroup);
  }

  freezeStaticMatrices(car);
  return car;
}
