"use client";

import { useEffect, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, OrbitControls } from "@react-three/drei";
import type * as THREE from "three";

interface BottleMeshProps {
  modelType: "dropper" | "tube" | "jar" | "mist" | "lipbalm";
  accentHex: string;
  autoRotate: boolean;
}

function BottleMesh({ modelType, accentHex, autoRotate }: BottleMeshProps) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (autoRotate && groupRef.current) {
      groupRef.current.rotation.y += delta * 0.45;
    }
  });

  if (modelType === "jar") {
    return (
      <group ref={groupRef} position={[0, -0.15, 0]}>
        <mesh position={[0, 0, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.92, 0.88, 1.05, 48]} />
          <meshPhysicalMaterial
            color="#f8f8f6"
            roughness={0.22}
            metalness={0.05}
            clearcoat={0.6}
          />
        </mesh>
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.935, 0.935, 0.56, 48, 1, true]} />
          <meshStandardMaterial color={accentHex} roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.65, 0]} castShadow>
          <cylinderGeometry args={[0.95, 0.95, 0.28, 48]} />
          <meshStandardMaterial color="#18181b" roughness={0.3} metalness={0.2} />
        </mesh>
      </group>
    );
  }

  if (modelType === "tube") {
    return (
      <group ref={groupRef} position={[0, -0.1, 0]}>
        <mesh position={[0, 0.15, 0]} castShadow>
          <cylinderGeometry args={[0.58, 0.44, 1.75, 40]} />
          <meshPhysicalMaterial color="#f5f5f4" roughness={0.3} clearcoat={0.35} />
        </mesh>
        <mesh position={[0, 0.18, 0]}>
          <cylinderGeometry args={[0.54, 0.47, 0.9, 40, 1, true]} />
          <meshStandardMaterial color={accentHex} roughness={0.5} />
        </mesh>
        <mesh position={[0, -0.88, 0]} castShadow>
          <cylinderGeometry args={[0.32, 0.34, 0.35, 32]} />
          <meshStandardMaterial color="#18181b" roughness={0.35} />
        </mesh>
      </group>
    );
  }

  // Dropper / mist / lipbalm sleek bottle
  return (
    <group ref={groupRef} position={[0, -0.2, 0]}>
      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.58, 0.58, 1.45, 48]} />
        <meshPhysicalMaterial
          color={accentHex}
          roughness={0.18}
          transmission={0.45}
          thickness={0.6}
          ior={1.45}
          transparent
          opacity={0.92}
        />
      </mesh>
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.59, 0.59, 0.85, 48, 1, true]} />
        <meshStandardMaterial color="#ffffff" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.84, 0]} castShadow>
        <cylinderGeometry args={[0.3, 0.32, 0.28, 36]} />
        <meshStandardMaterial color="#18181b" roughness={0.28} metalness={0.3} />
      </mesh>
      <mesh position={[0, 1.12, 0]} castShadow>
        <capsuleGeometry args={[0.16, 0.24, 16, 32]} />
        <meshStandardMaterial color="#121212" roughness={0.55} />
      </mesh>
    </group>
  );
}

export default function ProductBottle3DCanvas({
  modelType = "dropper",
  accentHex = "#E7A95A",
  autoRotate = true,
  paused = false,
}: {
  modelType?: "dropper" | "tube" | "jar" | "mist" | "lipbalm";
  accentHex?: string;
  autoRotate?: boolean;
  paused?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    return () => {
      if (el) el.innerHTML = "";
    };
  }, []);

  return (
    <div ref={containerRef} className="h-full w-full">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.35, 3.6], fov: 38 }}
        frameloop={paused ? "demand" : "always"}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <ambientLight intensity={0.85} />
        <directionalLight position={[4, 6, 4]} intensity={1.1} castShadow />
        <directionalLight position={[-4, 2, -2]} intensity={0.45} />
        <BottleMesh
          modelType={modelType}
          accentHex={accentHex}
          autoRotate={autoRotate && !paused}
        />
        <ContactShadows
          position={[0, -1.05, 0]}
          opacity={0.22}
          scale={5}
          blur={2.4}
        />
        <Environment preset="studio" />
        <OrbitControls
          enablePan={false}
          enableZoom={false}
          minPolarAngle={Math.PI / 3.2}
          maxPolarAngle={Math.PI / 1.8}
        />
      </Canvas>
    </div>
  );
}
