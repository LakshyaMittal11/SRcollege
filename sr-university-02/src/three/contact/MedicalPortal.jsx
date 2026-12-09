import {
  useRef,
  useMemo,
  useEffect,
} from "react";

import { useFrame } from "@react-three/fiber";

import * as THREE from "three";

import { gsap } from "../../animations/gsap.js";

import {
  createPortalMaterial,
} from "./PortalMaterial.js";

const PORTAL_COLORS = [
  "#aab5ff",
  "#8dd9ff",
  "#d6baff",
  "#fcf9f3",
];

export default function MedicalPortal({
  visible,
  reducedMotion,
}) {
  const group = useRef(null);

  const ringOne = useRef(null);
  const ringTwo = useRef(null);
  const ringThree = useRef(null);

  const elapsed = useRef(0);

  const material = useMemo(
    () => createPortalMaterial(),
    []
  );

  const color = useMemo(
    () => new THREE.Color(),
    []
  );

  // ==========================================
  // GSAP SHADER ANIMATIONS
  // ==========================================

  useEffect(() => {
    let pulseTween = null;
    let colorTween = null;

    function handleSelection(event) {
      const index = Number(event.detail?.index) || 0;

      const uniforms = material.uniforms;

      color.set(
        PORTAL_COLORS[index % PORTAL_COLORS.length]
      );

      pulseTween?.kill();
      colorTween?.kill();

      if (reducedMotion) {
        uniforms.uColorB.value.copy(color);
        return;
      }

      pulseTween = gsap.fromTo(
        uniforms.uEnergy,
        {
          value: 1.5,
        },
        {
          value: 0,
          duration: 2,
          ease: "power3.out",
        }
      );

      colorTween = gsap.to(
        uniforms.uColorB.value,
        {
          r: color.r,
          g: color.g,
          b: color.b,

          duration: 1.2,
          ease: "portalEnergy",
        }
      );
    }

    window.addEventListener(
      "contact:selection",
      handleSelection
    );

    return () => {
      window.removeEventListener(
        "contact:selection",
        handleSelection
      );

      pulseTween?.kill();
      colorTween?.kill();
    };
  }, [material, color, reducedMotion]);

  // ==========================================
  // SCROLL CONTROLLED SHADER OPENING
  // ==========================================

  useEffect(() => {
    function handleProgress(event) {
      material.uniforms.uReveal.value =
        reducedMotion
          ? 1
          : 0.55 + event.detail.progress * 0.45;
    }

    window.addEventListener(
      "contact:progress",
      handleProgress
    );

    return () => {
      window.removeEventListener(
        "contact:progress",
        handleProgress
      );
    };
  }, [material, reducedMotion]);

  // ==========================================
  // FRAME ANIMATION
  // ==========================================

  useFrame((_, delta) => {
    if (!visible || reducedMotion) return;

    const dt = Math.min(delta, 0.05);

    elapsed.current += dt;

    material.uniforms.uTime.value =
      elapsed.current;

    if (group.current) {
      group.current.position.y =
        Math.sin(elapsed.current * 0.8) * 0.07;
    }

    if (ringOne.current) {
      ringOne.current.rotation.z += dt * 0.2;
    }

    if (ringTwo.current) {
      ringTwo.current.rotation.y += dt * 0.3;
    }

    if (ringThree.current) {
      ringThree.current.rotation.x += dt * 0.15;
    }
  });

  useEffect(() => {
    return () => material.dispose();
  }, [material]);

  return (
    <group ref={group}>

      {/* Liquid medical core */}

      <mesh material={material}>
        <sphereGeometry args={[1, 64, 48]} />
      </mesh>

      {/* Medical cross */}

      <group position={[0, 0, 1.08]}>

        <mesh>
          <boxGeometry args={[0.22, 0.7, 0.06]} />

          <meshBasicMaterial color="#fcf9f3" />
        </mesh>

        <mesh>
          <boxGeometry args={[0.7, 0.22, 0.06]} />

          <meshBasicMaterial color="#fcf9f3" />
        </mesh>

      </group>

      {/* Energy orbit 01 */}

      <mesh
        ref={ringOne}
        rotation={[0.7, 0.2, 0]}
      >
        <torusGeometry args={[1.4, 0.009, 8, 100]} />

        <meshBasicMaterial
          color="#aab5ff"
          transparent
          opacity={0.65}
        />
      </mesh>

      {/* Energy orbit 02 */}

      <mesh
        ref={ringTwo}
        rotation={[1.2, 0.7, 0]}
      >
        <torusGeometry args={[1.65, 0.008, 8, 100]} />

        <meshBasicMaterial
          color="#737fe0"
          transparent
          opacity={0.5}
        />
      </mesh>

      {/* Energy orbit 03 */}

      <mesh
        ref={ringThree}
        rotation={[0.3, 1.1, 0]}
      >
        <torusGeometry args={[1.9, 0.006, 8, 100]} />

        <meshBasicMaterial
          color="#d6d9f4"
          transparent
          opacity={0.35}
        />
      </mesh>

    </group>
  );
}