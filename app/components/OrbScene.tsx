"use client";

import { Float, Stars } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useRef } from "react";

function SignalOrb() {
  const material = useRef<THREE.ShaderMaterial>(null);

  useFrame((state) => {
    if (!material.current) return;
    material.current.uniforms.uTime.value = state.clock.elapsedTime;
    material.current.uniforms.uPointer.value.set(
      state.pointer.x * 0.15,
      state.pointer.y * 0.15,
    );
  });

  return (
    <Float speed={1.2} rotationIntensity={0.18} floatIntensity={0.55}>
      <mesh rotation={[0.15, -0.3, 0]} scale={1.34}>
        <icosahedronGeometry args={[1, 36]} />
        <shaderMaterial
          ref={material}
          transparent
          uniforms={{
            uTime: { value: 0 },
            uPointer: { value: new THREE.Vector2() },
            uInk: { value: new THREE.Color("#101010") },
            uLime: { value: new THREE.Color("#d1ff45") },
          }}
          vertexShader={`
            uniform float uTime;
            uniform vec2 uPointer;
            varying vec2 vUv;
            varying float vWave;

            void main() {
              vUv = uv;
              vec3 transformed = position;
              float wave = sin(position.y * 4.5 + uTime * 1.4) * 0.055;
              wave += sin(position.x * 5.5 - uTime * 0.8) * 0.035;
              transformed += normal * wave;
              transformed.x += uPointer.x * (1.0 - uv.y) * 0.12;
              transformed.y += uPointer.y * uv.x * 0.12;
              vWave = wave;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(transformed, 1.0);
            }
          `}
          fragmentShader={`
            uniform float uTime;
            uniform vec3 uInk;
            uniform vec3 uLime;
            varying vec2 vUv;
            varying float vWave;

            void main() {
              float scan = sin((vUv.y + uTime * 0.035) * 36.0) * 0.045;
              float glow = smoothstep(0.08, 0.82, vUv.x + vUv.y * 0.38);
              vec3 color = mix(uInk, uLime, glow * 0.75 + scan + vWave * 1.5);
              float edge = smoothstep(0.02, 0.14, vUv.x) * smoothstep(0.02, 0.14, 1.0 - vUv.x);
              gl_FragColor = vec4(color, 0.94 * edge + 0.08);
            }
          `}
        />
      </mesh>
    </Float>
  );
}

export default function OrbScene() {
  return (
    <Canvas
      className="orbCanvas"
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 4.6], fov: 34 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      aria-label="Abstract interactive 3D orb"
    >
      <ambientLight intensity={0.5} />
      <Stars radius={5} depth={2.5} count={180} factor={1.4} saturation={0} fade speed={0.25} />
      <SignalOrb />
    </Canvas>
  );
}
