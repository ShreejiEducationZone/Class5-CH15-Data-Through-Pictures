import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { detectSoftwareGl, createContactShadowTexture } from '../mascot/Mascot3D';

export interface ShopBundle3DProps {
  /** 0 = 5 loose items spread out, 1 = bundled into 1 golden scaled token */
  bundled: boolean;
  itemKind: 'toys' | 'boards' | 'sports';
  width?: number;
  height?: number;
}

const KIND_COLOR: Record<ShopBundle3DProps['itemKind'], number> = {
  toys: 0x2563eb,
  boards: 0x059669,
  sports: 0xe11d48,
};

/**
 * Interactive Three.js 3D shelf showing 5 real items merging smoothly
 * into 1 scaled pictograph block (Scale: 1 icon = 5 items).
 */
export const ShopBundle3D: React.FC<ShopBundle3DProps> = ({
  bundled,
  itemKind,
  width = 460,
  height = 290,
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({ bundled, itemKind });
  stateRef.current = { bundled, itemKind };

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const isSoft = detectSoftwareGl();

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
    camera.position.set(0, 2.3, 6.4);
    camera.lookAt(0, 0.35, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoft,
      alpha: true,
      powerPreference: isSoft ? 'low-power' : 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoft ? 1 : 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const hemi = new THREE.HemisphereLight(0xffffff, 0xe2e8f0, 0.9);
    scene.add(hemi);
    const dir = new THREE.DirectionalLight(0xffffff, 1.3);
    dir.position.set(4, 7, 5);
    scene.add(dir);

    const root = new THREE.Group();
    scene.add(root);

    // Subtle wooden counter plank
    const plank = new THREE.Mesh(
      new THREE.BoxGeometry(5.2, 0.2, 2.1),
      new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.65, metalness: 0.05 })
    );
    plank.position.set(0, -0.35, 0);
    root.add(plank);

    const shadowTex = createContactShadowTexture();
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(5.4, 2.2),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.28, depthWrite: false })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(0, -0.46, 0);
    root.add(shadow);

    const itemMat = new THREE.MeshStandardMaterial({
      color: KIND_COLOR[stateRef.current.itemKind],
      roughness: 0.28,
      metalness: 0.12,
    });
    const crateMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.35,
      metalness: 0.18,
    });

    // 5 individual 3D unit cubes
    const units: THREE.Mesh[] = [];
    const spreadPositions = [-2.0, -1.0, 0, 1.0, 2.0];
    for (let i = 0; i < 5; i++) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.68, 0.68), itemMat);
      m.position.set(spreadPositions[i], 0.12, 0);
      root.add(m);
      units.push(m);
    }

    // Golden "×5" master bundle cube
    const bundleBox = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.25, 1.25), crateMat);
    bundleBox.position.set(0, 0.42, 0);
    bundleBox.scale.setScalar(0.001);
    root.add(bundleBox);

    let pointerYaw = 0;
    const onMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerYaw = THREE.MathUtils.clamp(nx * 0.28, -0.32, 0.32);
    };
    renderer.domElement.addEventListener('pointermove', onMove, { passive: true });

    let progress = stateRef.current.bundled ? 1 : 0;
    let clock = 0;
    let raf = 0;

    const tick = () => {
      raf = requestAnimationFrame(tick);
      clock += 0.016;
      const targetColor = KIND_COLOR[stateRef.current.itemKind];
      itemMat.color.lerp(new THREE.Color(targetColor), 0.12);

      const targetP = stateRef.current.bundled ? 1 : 0;
      progress += (targetP - progress) * 0.085;

      units.forEach((u, idx) => {
        const sx = spreadPositions[idx];
        u.position.x = THREE.MathUtils.lerp(sx, 0, progress);
        u.position.y =
          THREE.MathUtils.lerp(0.14 + Math.sin(clock * 2.2 + idx) * 0.04, 0.42, progress);
        const s = Math.max(0.001, 1 - progress * 0.92);
        u.scale.setScalar(s);
        u.rotation.y = clock * 0.35 + idx * 0.3;
      });

      const bScale = Math.max(0.001, progress);
      bundleBox.scale.setScalar(bScale);
      bundleBox.position.y = 0.44 + Math.sin(clock * 2) * 0.04 * progress;
      bundleBox.rotation.y = clock * 0.45;

      root.rotation.y += (pointerYaw - root.rotation.y) * 0.08;
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      renderer.domElement.removeEventListener('pointermove', onMove);
      envTex.dispose();
      pmrem.dispose();
      shadowTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
    };
  }, [width, height]);

  return (
    <div
      ref={hostRef}
      style={{ width, height }}
      className="select-none cursor-grab active:cursor-grabbing"
      aria-label="Interactive 3D view showing 5 items bundling into 1 scaled icon"
    />
  );
};

export interface RoutineBar3DItem {
  id: string;
  label: string;
  ramanHrs: number;
  sheelaHrs: number;
  color: string;
}

export interface RoutineBarGraph3DProps {
  items: RoutineBar3DItem[];
  mode: 'raman' | 'sheela' | 'compare';
  activeId: string | null;
  width?: number;
  height?: number;
}

/**
 * Interactive Three.js 3D Bar Graph visualizing Raman's 1-hr stacked blocks
 * morphing smoothly into Sheela's continuous vertical bars (Book pp. 182–183).
 */
export const RoutineBarGraph3D: React.FC<RoutineBarGraph3DProps> = ({
  items,
  mode,
  activeId,
  width = 560,
  height = 350,
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const propRef = useRef({ items, mode, activeId });
  propRef.current = { items, mode, activeId };

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const isSoft = detectSoftwareGl();

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 60);
    camera.position.set(0.4, 4.6, 10.6);
    camera.lookAt(0, 1.85, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoft,
      alpha: true,
      powerPreference: isSoft ? 'low-power' : 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoft ? 1 : 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    scene.add(new THREE.HemisphereLight(0xffffff, 0xe2e8f0, 0.9));
    const key = new THREE.DirectionalLight(0xffffff, 1.25);
    key.position.set(5, 9, 6);
    scene.add(key);

    const root = new THREE.Group();
    scene.add(root);

    // Base platform & horizontal tick lines (1 to 10 hours)
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 0.14, 2.8),
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.8 })
    );
    floor.position.set(0, -0.07, 0);
    root.add(floor);

    const gridMat = new THREE.LineBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.35 });
    const unitScale = 0.44;
    for (let h = 1; h <= 10; h++) {
      const y = h * unitScale;
      const geo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-3.4, y, -0.9),
        new THREE.Vector3(3.4, y, -0.9),
      ]);
      root.add(new THREE.Line(geo, gridMat));
    }

    const xOffsets = [-2.5, -1.25, 0, 1.25, 2.5];
    const ramanMeshes: { mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial }[] = [];
    const sheelaMeshes: { mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial }[] = [];

    propRef.current.items.forEach((it, idx) => {
      const rMat = new THREE.MeshStandardMaterial({
        color: 0x3b82f6,
        roughness: 0.3,
        metalness: 0.1,
      });
      const rBar = new THREE.Mesh(new THREE.BoxGeometry(0.48, 1, 0.62), rMat);
      rBar.position.set(xOffsets[idx] - 0.28, 0.5, 0);
      root.add(rBar);
      ramanMeshes.push({ mesh: rBar, mat: rMat });

      const sMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(it.color),
        roughness: 0.26,
        metalness: 0.12,
      });
      const sBar = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1, 0.68), sMat);
      sBar.position.set(xOffsets[idx] + 0.28, 0.5, 0);
      root.add(sBar);
      sheelaMeshes.push({ mesh: sBar, mat: sMat });
    });

    let targetYaw = -0.14;
    const onMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      targetYaw = THREE.MathUtils.clamp(nx * 0.32, -0.38, 0.38);
    };
    renderer.domElement.addEventListener('pointermove', onMove, { passive: true });

    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const { items: curItems, mode: curMode, activeId: curActive } = propRef.current;

      curItems.forEach((it, idx) => {
        const isHighlighted = curActive === null || curActive === it.id;
        const rTargetH = curMode === 'sheela' ? 0.01 : it.ramanHrs * unitScale;
        const sTargetH = curMode === 'raman' ? 0.01 : it.sheelaHrs * unitScale;
        const rTargetX = curMode === 'compare' ? xOffsets[idx] - 0.28 : xOffsets[idx];
        const sTargetX = curMode === 'compare' ? xOffsets[idx] + 0.28 : xOffsets[idx];

        const rObj = ramanMeshes[idx];
        rObj.mesh.scale.y += (rTargetH - rObj.mesh.scale.y) * 0.11;
        rObj.mesh.position.y = rObj.mesh.scale.y * 0.5;
        rObj.mesh.position.x += (rTargetX - rObj.mesh.position.x) * 0.11;
        rObj.mesh.visible = rObj.mesh.scale.y > 0.02;
        rObj.mat.opacity = isHighlighted ? 1 : 0.32;
        rObj.mat.transparent = !isHighlighted;

        const sObj = sheelaMeshes[idx];
        sObj.mesh.scale.y += (sTargetH - sObj.mesh.scale.y) * 0.11;
        sObj.mesh.position.y = sObj.mesh.scale.y * 0.5;
        sObj.mesh.position.x += (sTargetX - sObj.mesh.position.x) * 0.11;
        sObj.mesh.visible = sObj.mesh.scale.y > 0.02;
        sObj.mat.opacity = isHighlighted ? 1 : 0.32;
        sObj.mat.transparent = !isHighlighted;
      });

      root.rotation.y += (targetYaw - root.rotation.y) * 0.08;
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      renderer.domElement.removeEventListener('pointermove', onMove);
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
    };
  }, [width, height]);

  return (
    <div
      ref={hostRef}
      style={{ width, height }}
      className="select-none cursor-grab active:cursor-grabbing"
      aria-label="Interactive 3D Bar Graph comparing Raman and Sheela routines"
    />
  );
};
