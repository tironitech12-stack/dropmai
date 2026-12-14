"use client";

/* Real-time ring: drag to turn, scroll tilts it. Procedural geometry, so no model files to download. */
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const METALS: Record<string, string> = { ouro: "#d8b26a", prata: "#dfe2e6", rose: "#d69a86" };
const STONES: Record<string, string> = { esmeralda: "#0c7a55", diamante: "#eef6ff", safira: "#1f3fa8", rubi: "#9c1230" };

export default function Ring3D({ metal, stone }: { metal: string; stone: string }) {
  const mount = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = mount.current;
    if (!host) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      host.textContent = "A visualização 3D não está disponível neste aparelho.";
      return;
    }
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.02).texture;
    scene.environment = env;
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    camera.position.set(0, 0.6, 9);
    camera.lookAt(0, 0.35, 0);
    const key = new THREE.DirectionalLight("#ffffff", 2.2);
    key.position.set(4, 6, 3);
    scene.add(key);

    const gold = new THREE.MeshStandardMaterial({ color: METALS[metal] ?? METALS.ouro, metalness: 1, roughness: 0.16 });
    const gem = new THREE.MeshPhysicalMaterial({
      color: STONES[stone] ?? STONES.esmeralda, metalness: 0.25, roughness: 0.02, clearcoat: 1,
      iridescence: stone === "diamante" ? 0.6 : 0.15, envMapIntensity: 2.4, flatShading: true,
    });
    const ring = new THREE.Group();
    const band = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.16, 48, 160), gold);
    ring.add(band);
    // Emerald cut: a low eight-sided crown over a pointed pavilion.
    const head = new THREE.Group();
    head.position.y = 1.82;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.56, 0.24, 8, 1), gem);
    crown.position.y = 0.12;
    const pavilion = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.42, 8, 1), gem);
    pavilion.rotation.x = Math.PI;
    pavilion.position.y = -0.21;
    head.add(crown, pavilion);
    for (let i = 0; i < 4; i++) {
      const a = Math.PI / 4 + (i * Math.PI) / 2;
      const prong = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.5, 4, 12), gold);
      prong.position.set(Math.cos(a) * 0.5, -0.05, Math.sin(a) * 0.5);
      prong.rotation.set(Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3);
      head.add(prong);
    }
    head.scale.set(1.15, 1, 0.9);
    ring.add(head);
    ring.position.y = -0.3;
    scene.add(ring);

    const size = () => {
      const w = host.clientWidth || 300;
      const h = host.clientHeight || 300;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.z = w / h < 0.9 ? 12 : 9;
      camera.updateProjectionMatrix();
    };
    size();
    const observer = new ResizeObserver(size);
    observer.observe(host);

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let spin = 0.6;
    let velocity = 0;
    let dragging: number | null = null;
    const down = (e: PointerEvent) => { dragging = e.clientX; renderer.domElement.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => {
      if (dragging === null) return;
      velocity = (e.clientX - dragging) * 0.008;
      spin += velocity;
      dragging = e.clientX;
      if (still) renderer.render(scene, ((ring.rotation.y = spin), camera));
    };
    const up = () => { dragging = null; };
    renderer.domElement.addEventListener("pointerdown", down);
    renderer.domElement.addEventListener("pointermove", move);
    renderer.domElement.addEventListener("pointerup", up);
    renderer.domElement.addEventListener("pointercancel", up);

    let frame = 0;
    let visible = false;
    const draw = () => {
      frame = 0;
      if (!visible) return;
      if (dragging === null) { spin += 0.004 + velocity; velocity *= 0.94; }
      const progress = Number(getComputedStyle(host).getPropertyValue("--p")) || 0.5;
      ring.rotation.set(0.1 + (progress - 0.5) * 0.9, spin, (progress - 0.5) * -0.25);
      renderer.render(scene, camera);
      frame = requestAnimationFrame(draw);
    };
    // Only spend frames while the ring is on screen.
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (still) { ring.rotation.y = spin; renderer.render(scene, camera); return; }
      if (visible && !frame) frame = requestAnimationFrame(draw);
    });
    seen.observe(host);

    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      observer.disconnect();
      scene.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); });
      gold.dispose(); gem.dispose(); env.dispose(); pmrem.dispose(); renderer.dispose();
      renderer.domElement.remove();
    };
  }, [metal, stone]);

  return <div ref={mount} className="ql-ring-canvas" role="img" aria-label="Anel em 3D. Arraste para girar." />;
}
