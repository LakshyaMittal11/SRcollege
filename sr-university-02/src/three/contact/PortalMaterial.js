import * as THREE from "three";

// ==========================================
// VERTEX SHADER
// ==========================================

export const vertexShader = `
  uniform float uTime;
  uniform float uEnergy;
  uniform float uReveal;

  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying vec3 vPosition;
  varying float vWave;

  void main() {

    vec3 p = position;

    float wave =
      sin(p.x * 5.0 + uTime * 1.3) *
      cos(p.y * 5.0 - uTime * 0.8) *
      sin(p.z * 4.0 + uTime);

    float ripple =
      sin(length(p.xy) * 18.0 - uTime * 4.0);

    float displacement =
      wave * 0.075 +
      ripple * uEnergy * 0.045;

    p += normal * displacement;

    p *= mix(0.15, 1.0, uReveal);

    vec4 mvPosition =
      modelViewMatrix * vec4(p, 1.0);

    vNormal = normalize(normalMatrix * normal);

    vViewPosition = -mvPosition.xyz;

    vPosition = p;

    vWave = wave;

    gl_Position =
      projectionMatrix * mvPosition;

  }
`;

// ==========================================
// FRAGMENT SHADER
// ==========================================

export const fragmentShader = `
  uniform float uTime;
  uniform float uEnergy;
  uniform vec3 uColorA;
  uniform vec3 uColorB;

  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying vec3 vPosition;
  varying float vWave;

  void main() {

    vec3 normal = normalize(vNormal);

    vec3 viewDirection =
      normalize(vViewPosition);

    float fresnel = pow(
      1.0 - max(dot(normal, viewDirection), 0.0),
      2.5
    );

    float pattern =
      sin(vPosition.y * 9.0 +
      vPosition.x * 5.0 +
      uTime * 0.9);

    float blend =
      smoothstep(-0.8, 0.8, pattern);

    vec3 color =
      mix(uColorA, uColorB, blend);

    float light =
      max(dot(
        normal,
        normalize(vec3(0.6, 0.8, 1.0))
      ), 0.0);

    color *= 0.55 + light * 0.85;

    color += fresnel * vec3(0.4, 0.5, 1.0);

    color += abs(vWave) * uEnergy * 0.35;

    gl_FragColor = vec4(color, 1.0);

    #include <tonemapping_fragment>
    #include <colorspace_fragment>

  }
`;

// ==========================================
// CREATE SHADER MATERIAL
// ==========================================

export function createPortalMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: {
        value: 0,
      },

      uEnergy: {
        value: 0,
      },

      uReveal: {
        value: 1,
      },

      uColorA: {
        value: new THREE.Color("#2834a0"),
      },

      uColorB: {
        value: new THREE.Color("#aab5ff"),
      },
    },

    vertexShader,
    fragmentShader,

    side: THREE.FrontSide,
  });
}