'use client';

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Stars, Float } from '@react-three/drei';
import * as THREE from 'three';
import ParticleSystem from './particles/ParticleSystem';

interface Background3DProps {
  variant?: 'default' | 'music' | 'learning' | 'profile';
  performanceSettings?: {
    particleCount?: number;
    geometryDetail?: number;
    enableAnimations?: boolean;
    enableParticles?: boolean;
  };
}

// Animated geometric shapes for background
function FloatingGeometry({ position, geometry, color, speed = 0.01 }: any) {
  const meshRef = useRef<any>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x += speed;
      meshRef.current.rotation.y += speed * 0.7;
      meshRef.current.position.y += Math.sin(state.clock.elapsedTime * 2 + position[0]) * 0.01;
    }
  });

  return (
    <Float speed={1} rotationIntensity={0.2} floatIntensity={0.1}>
      <mesh ref={meshRef} position={position}>
        {geometry.type === 'box' && <boxGeometry args={geometry.args} />}
        {geometry.type === 'octahedron' && <octahedronGeometry args={geometry.args} />}
        {geometry.type === 'tetrahedron' && <tetrahedronGeometry args={geometry.args} />}
        <meshStandardMaterial
          color={color}
          transparent
          opacity={0.1}
          emissive={color}
          emissiveIntensity={0.1}
        />
      </mesh>
    </Float>
  );
}

// Music wave visualization
function MusicWaves() {
  const waveRef = useRef<any>(null);

  useFrame((state) => {
    if (waveRef.current && waveRef.current.material) {
      waveRef.current.material.uniforms.time.value = state.clock.elapsedTime;
    }
  });

  // Custom shader for animated waves
  const waveMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 },
        color: { value: new THREE.Color('#00ffff') }
      },
      vertexShader: `
        uniform float time;
        varying vec3 vPosition;

        void main() {
          vPosition = position;
          vec3 pos = position;

          // Create wave effect
          pos.z += sin(pos.x * 0.5 + time * 2.0) * 0.5;
          pos.y += cos(pos.x * 0.3 + time * 1.5) * 0.3;

          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 color;
        varying vec3 vPosition;

        void main() {
          float opacity = 0.6 - length(vPosition) * 0.1;
          gl_FragColor = vec4(color, opacity);
        }
      `,
      transparent: true,
      side: THREE.DoubleSide
    });
  }, []);

  return (
    <mesh ref={waveRef} rotation={[Math.PI / 2, 0, 0]}>
      <planeGeometry args={[20, 20, 50, 50]} />
      <primitive object={waveMaterial} />
    </mesh>
  );
}

// Main 3D Background Component
export default function Background3D({
  variant = 'default',
  performanceSettings = {}
}: Background3DProps) {
  // Apply performance settings with defaults
  const {
    particleCount = 500, // Reduced from 1000
    geometryDetail = 24,  // Reduced from 32
    enableAnimations = true,
    enableParticles = true
  } = performanceSettings;
  const groupRef = useRef<any>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.001;
    }
  });

  // Different configurations based on variant - performance optimized
  const geometryConfig = {
    default: enableAnimations ? [
      { position: [5, 2, -3], geometry: { type: 'box', args: [1, 1, 1] }, color: '#00ffff', speed: 0.01 },
      { position: [-4, -1, -2], geometry: { type: 'octahedron', args: [0.8] }, color: '#4ecdc4', speed: 0.015 }
    ] : [],
    music: enableAnimations ? [
      { position: [6, 1, -2], geometry: { type: 'octahedron', args: [1.5] }, color: '#ff6b6b', speed: 0.02 }
    ] : [],
    learning: enableAnimations ? [
      { position: [4, 3, -3], geometry: { type: 'tetrahedron', args: [1] }, color: '#ffd93d', speed: 0.01 }
    ] : [],
    profile: enableAnimations ? [
      { position: [3, 2, -2], geometry: { type: 'box', args: [1.2, 1.2, 1.2] }, color: '#ff8b94', speed: 0.008 }
    ] : []
  };

  return (
    <group ref={groupRef}>
      {/* Background stars */}
      <Stars
        radius={100}
        depth={50}
        count={variant === 'music' ? 8000 : 5000}
        factor={4}
        saturation={0}
        fade
      />

      {/* Ambient particles - performance optimized */}
      {enableParticles && (
        <ParticleSystem
          count={variant === 'music' ? particleCount * 1.5 : particleCount}
          radius={15}
          speed={0.005}
          color={variant === 'music' ? '#ff6b6b' : '#00ffff'}
          size={0.015}
        />
      )}

      {/* Music-specific wave visualization */}
      {variant === 'music' && <MusicWaves />}

      {/* Floating geometric shapes */}
      {geometryConfig[variant].map((config, index) => (
        <FloatingGeometry key={index} {...config} />
      ))}

      {/* Lighting based on variant */}
      <ambientLight intensity={0.3} />
      <pointLight
        position={[10, 10, 10]}
        intensity={0.6}
        color={variant === 'music' ? '#ff6b6b' : '#00ffff'}
      />
      <pointLight
        position={[-10, -10, -10]}
        intensity={0.4}
        color={variant === 'learning' ? '#ffd93d' : '#4ecdc4'}
      />

      {/* Additional atmospheric lighting */}
      <spotLight
        position={[0, 20, 0]}
        angle={0.3}
        penumbra={1}
        intensity={0.5}
        color="#ffffff"
        castShadow
      />
    </group>
  );
}