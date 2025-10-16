'use client';

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface ParticleSystemProps {
  count?: number;
  radius?: number;
  speed?: number;
  color?: string;
  size?: number;
  performanceMultiplier?: number;
}

export default function ParticleSystem({
  count = 500, // Reduced default
  radius = 10,
  speed = 0.01,
  color = '#00ffff',
  size = 0.02,
  performanceMultiplier = 1
}: ParticleSystemProps) {
  // Apply performance multiplier to reduce particle count on lower-end devices
  const optimizedCount = Math.floor(count * performanceMultiplier);
  const meshRef = useRef<any>(null);

  // Generate particle positions
  const particles = useMemo(() => {
    const positions = new Float32Array(optimizedCount * 3);
    const colors = new Float32Array(optimizedCount * 3);

    for (let i = 0; i < optimizedCount; i++) {
      const i3 = i * 3;

      // Random spherical distribution
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = Math.random() * radius;

      positions[i3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i3 + 2] = r * Math.cos(phi);

      // Color variation
      const colorObj = new THREE.Color(color);
      colors[i3] = colorObj.r + (Math.random() - 0.5) * 0.1;
      colors[i3 + 1] = colorObj.g + (Math.random() - 0.5) * 0.1;
      colors[i3 + 2] = colorObj.b + (Math.random() - 0.5) * 0.1;
    }

    return { positions, colors };
  }, [optimizedCount, radius, color]);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += speed;
      meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.1) * 0.1;
    }
  });

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={optimizedCount}
          array={particles.positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={optimizedCount}
          array={particles.colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={size}
        vertexColors
        transparent
        opacity={0.8}
        sizeAttenuation={true}
      />
    </points>
  );
}