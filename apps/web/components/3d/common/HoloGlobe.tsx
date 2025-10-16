'use client';

import React, { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, Float, Stars } from '@react-three/drei';
import * as THREE from 'three';
import NavigationOverlay from '../../ui/NavigationOverlay';

interface HoloGlobeProps {
  currentPage?: string;
}

// Rotating globe component
function RotatingGlobe() {
  const meshRef = useRef<any>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.005;
      meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.1) * 0.1;
    }
  });

  return (
    <Float speed={1} rotationIntensity={0.2} floatIntensity={0.1}>
      <mesh
        ref={meshRef}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
        scale={hovered ? 1.1 : 1}
      >
        <sphereGeometry args={[2, 64, 64]} />
        <meshStandardMaterial
          color={hovered ? "#00ffff" : "#4ecdc4"}
          transparent
          opacity={0.8}
          roughness={0.1}
          metalness={0.8}
          emissive={hovered ? "#00ffff" : "#4ecdc4"}
          emissiveIntensity={0.2}
        />
      </mesh>
    </Float>
  );
}

// Holographic rings around the globe
function HolographicRings() {
  const ring1Ref = useRef<any>(null);
  const ring2Ref = useRef<any>(null);
  const ring3Ref = useRef<any>(null);

  useFrame((state) => {
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += 0.01;
      ring1Ref.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z -= 0.015;
      ring2Ref.current.rotation.y = Math.cos(state.clock.elapsedTime * 0.3) * 0.1;
    }
    if (ring3Ref.current) {
      ring3Ref.current.rotation.x += 0.008;
      ring3Ref.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.2) * 0.15;
    }
  });

  return (
    <group>
      {/* Outer ring */}
      <mesh ref={ring1Ref} rotation={[0, 0, 0]}>
        <torusGeometry args={[3, 0.05, 16, 100]} />
        <meshStandardMaterial
          color="#00ffff"
          transparent
          opacity={0.6}
          emissive="#00ffff"
          emissiveIntensity={0.3}
        />
      </mesh>

      {/* Middle ring */}
      <mesh ref={ring2Ref} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.5, 0.03, 16, 100]} />
        <meshStandardMaterial
          color="#4ecdc4"
          transparent
          opacity={0.7}
          emissive="#4ecdc4"
          emissiveIntensity={0.2}
        />
      </mesh>

      {/* Inner ring */}
      <mesh ref={ring3Ref} rotation={[0, Math.PI / 4, 0]}>
        <torusGeometry args={[2, 0.02, 16, 100]} />
        <meshStandardMaterial
          color="#45b7d1"
          transparent
          opacity={0.8}
          emissive="#45b7d1"
          emissiveIntensity={0.4}
        />
      </mesh>
    </group>
  );
}

// Main 3D Scene
function HoloGlobeScene() {
  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.3} />
      <pointLight position={[10, 10, 10]} intensity={0.8} color="#00ffff" />
      <pointLight position={[-10, -10, -10]} intensity={0.5} color="#4ecdc4" />

      {/* Background stars */}
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade />

      {/* Main globe */}
      <RotatingGlobe />

      {/* Holographic rings */}
      <HolographicRings />

      {/* Floating particles */}
      <mesh position={[0, 0, -5]}>
        <sphereGeometry args={[0.1, 8, 8]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.8} />
      </mesh>

      {/* Camera controls */}
      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={5}
        maxDistance={20}
        autoRotate
        autoRotateSpeed={0.5}
      />
    </>
  );
}

// Main HoloGlobe component
export default function HoloGlobe({ currentPage = "3d" }: HoloGlobeProps) {
  const [showNavigation, setShowNavigation] = useState(false);

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#0a0a0f', position: 'relative' }}>
      <Canvas
        camera={{
          position: [0, 0, 8],
          fov: 60
        }}
        style={{ background: 'radial-gradient(circle, #1a1a2e 0%, #0f0f23 100%)' }}
      >
        <HoloGlobeScene />
      </Canvas>

      {/* Navigation overlay */}
      <NavigationOverlay
        isVisible={showNavigation}
        currentPage={currentPage}
        onNavigate={(path) => {
          console.log('Navigate to:', path);
          setShowNavigation(false);
        }}
      />

      {/* UI Controls */}
      <div style={{
        position: 'absolute',
        top: '20px',
        left: '20px',
        zIndex: 100,
        display: 'flex',
        gap: '10px'
      }}>
        <button
          onClick={() => setShowNavigation(!showNavigation)}
          style={{
            padding: '10px 20px',
            background: 'rgba(0, 255, 255, 0.2)',
            border: '1px solid #00ffff',
            borderRadius: '25px',
            color: '#00ffff',
            cursor: 'pointer',
            fontSize: '14px',
            backdropFilter: 'blur(10px)'
          }}
        >
          {showNavigation ? '✕' : '☰'} Navigation
        </button>
      </div>

      {/* Info panel */}
      <div style={{
        position: 'absolute',
        bottom: '20px',
        right: '20px',
        padding: '20px',
        background: 'rgba(0, 0, 0, 0.7)',
        borderRadius: '15px',
        border: '1px solid rgba(0, 255, 255, 0.3)',
        color: '#ffffff',
        maxWidth: '300px',
        backdropFilter: 'blur(10px)'
      }}>
        <h3 style={{ margin: '0 0 10px 0', color: '#00ffff' }}>Holographic Globe</h3>
        <p style={{ margin: '0 0 10px 0', fontSize: '14px', lineHeight: '1.4' }}>
          Interactive 3D globe with holographic rings and dynamic lighting effects.
        </p>
        <p style={{ margin: '0', fontSize: '12px', opacity: 0.7 }}>
          Use mouse to orbit • Scroll to zoom • Hover over globe for effects
        </p>
      </div>
    </div>
  );
}