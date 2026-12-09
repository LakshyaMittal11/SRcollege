import {
  useMemo,
  useRef,
  useEffect,
} from "react";

import { useFrame } from "@react-three/fiber";

import * as THREE from "three";

// ==========================================
// GPU PARTICLE SHADER
// ==========================================

const particleVertex = `
  uniform float uTime;

  varying float vGlow;

  void main() {

    vec3 p = position;

    p.x += sin(uTime * 0.35 + p.y) * 0.22;

    p.y += cos(uTime * 0.4 + p.z) * 0.25;

    p.z += sin(uTime * 0.25 + p.x) * 0.18;

    vec4 mvPosition =
      modelViewMatrix * vec4(p, 1.0);

    gl_Position =
      projectionMatrix * mvPosition;

    gl_PointSize =
      clamp(
        15.0 / max(1.0, -mvPosition.z),
        1.0,
        5.0
      );

    vGlow =
      0.5 + 0.5 * sin(uTime + p.x * 2.0);

  }
`;

const particleFragment = `
  varying float vGlow;

  void main() {

    float d =
      length(gl_PointCoord - vec2(0.5));

    float alpha =
      1.0 - smoothstep(0.1, 0.5, d);

    gl_FragColor = vec4(
      0.55,
      0.65,
      1.0,
      alpha * vGlow * 0.65
    );

  }
`;

// ==========================================
// DNA DOUBLE HELIX
// ==========================================

function DNA({
  position,
  visible,
  reducedMotion,
  rotation = [0, 0, 0],
}) {
  const group = useRef(null);

  const data = useMemo(() => {
    const strandA = [];
    const strandB = [];
    const connections = [];

    const steps = 65;

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;

      const angle = t * Math.PI * 6;

      const y = t * 5 - 2.5;

      const a = new THREE.Vector3(
        Math.cos(angle) * 0.38,
        y,
        Math.sin(angle) * 0.38
      );

      const b = new THREE.Vector3(
        Math.cos(angle + Math.PI) * 0.38,
        y,
        Math.sin(angle + Math.PI) * 0.38
      );

      strandA.push(a);
      strandB.push(b);

      if (i % 3 === 0) {
        connections.push(
          a.x, a.y, a.z,
          b.x, b.y, b.z
        );
      }
    }

    return {
      curveA: new THREE.CatmullRomCurve3(strandA),

      curveB: new THREE.CatmullRomCurve3(strandB),

      connections: new Float32Array(connections),
    };
  }, []);

  useFrame((_, delta) => {
    if (
      !visible ||
      reducedMotion ||
      !group.current
    ) return;

    group.current.rotation.y +=
      Math.min(delta, 0.05) * 0.3;
  });

  return (
    <group position={position} rotation={rotation}>

      <group ref={group}>

        <mesh>
          <tubeGeometry
            args={[data.curveA, 80, 0.025, 6, false]}
          />

          <meshBasicMaterial
            color="#aab5ff"
            transparent
            opacity={0.45}
          />
        </mesh>

        <mesh>
          <tubeGeometry
            args={[data.curveB, 80, 0.025, 6, false]}
          />

          <meshBasicMaterial
            color="#737fe0"
            transparent
            opacity={0.45}
          />
        </mesh>

        <lineSegments>

          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[data.connections, 3]}
            />
          </bufferGeometry>

          <lineBasicMaterial
            color="#d6d9f4"
            transparent
            opacity={0.3}
          />

        </lineSegments>

      </group>

    </group>
  );
}

// ==========================================
// MOLECULAR PARTICLES
// ==========================================

export default function MolecularNetwork({
  visible,
  reducedMotion,
  mobile,
}) {
  const elapsed = useRef(0);

  const count = mobile ? 180 : 650;

  const positions = useMemo(() => {
    const array = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      array[i * 3] =
        Math.sin(i * 12.9898) * 5.5;

      array[i * 3 + 1] =
        Math.cos(i * 78.233) * 4;

      array[i * 3 + 2] =
        Math.sin(i * 39.425) * 3 - 2;
    }

    return array;
  }, [count]);

  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: {
          value: 0,
        },
      },

      vertexShader: particleVertex,

      fragmentShader: particleFragment,

      transparent: true,

      depthWrite: false,

      blending: THREE.AdditiveBlending,
    });
  }, []);

  useFrame((_, delta) => {
    if (!visible || reducedMotion) return;

    elapsed.current += Math.min(delta, 0.05);

    material.uniforms.uTime.value =
      elapsed.current;
  });

  useEffect(() => {
    return () => material.dispose();
  }, [material]);

  return (
    <group>

      <points material={material}>

        <bufferGeometry>

          <bufferAttribute
            attach="attributes-position"
            args={[positions, 3]}
          />

        </bufferGeometry>

      </points>

      <DNA
        position={[-3.1, 0, -1.5]}
        rotation={[0, 0, -0.25]}
        visible={visible}
        reducedMotion={reducedMotion}
      />

      {!mobile && (
        <DNA
          position={[3.2, 0.3, -2]}
          rotation={[0, 0, 0.3]}
          visible={visible}
          reducedMotion={reducedMotion}
        />
      )}

    </group>
  );
}