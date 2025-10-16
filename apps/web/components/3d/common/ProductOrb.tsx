'use client';

import React, { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, Float } from '@react-three/drei';
import * as THREE from 'three';
import NavigationOverlay from '../../ui/NavigationOverlay';

interface ProductOrbProps {
  currentPage?: string;
}

// Interactive product orb component
function InteractiveOrb() {
  const meshRef = useRef<any>(null);
  const [hovered, setHovered] = useState(false);
  const [clicked, setClicked] = useState(false);

  useFrame((state) => {
    if (meshRef.current) {
      // Gentle rotation
      meshRef.current.rotation.y += 0.005;
      meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;

      // Pulsing effect when clicked
      if (clicked) {
        const pulseScale = 1 + Math.sin(state.clock.elapsedTime * 8) * 0.1;
        meshRef.current.scale.setScalar(pulseScale);
      } else if (hovered) {
        meshRef.current.scale.setScalar(1.1);
      } else {
        meshRef.current.scale.setScalar(1);
      }

      // Color transition based on state
      if (meshRef.current.material && meshRef.current.material.color) {
        if (clicked) {
          meshRef.current.material.color.setHSL(0.1, 0.8, 0.6); // Red for clicked
        } else if (hovered) {
          meshRef.current.material.color.setHSL(0.6, 0.8, 0.6); // Cyan for hover
        } else {
          meshRef.current.material.color.setHSL(0.5, 0.7, 0.5); // Blue for normal
        }
      }
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.3} floatIntensity={0.2}>
      <mesh
        ref={meshRef}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
        onClick={() => setClicked(!clicked)}
      >
        <sphereGeometry args={[2, 64, 64]} />
        <meshStandardMaterial
          transparent
          opacity={0.8}
          roughness={0.1}
          metalness={0.9}
        />
      </mesh>
    </Float>
  );
}

// Orbiting particles around the orb
function OrbitingParticles() {
  const groupRef = useRef<any>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.01;
    }
  });

  return (
    <group ref={groupRef}>
      {Array.from({ length: 8 }).map((_, i) => {
        const angle = (i / 8) * Math.PI * 2;
        const radius = 4;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;

        return (
          <mesh key={i} position={[x, 0, z]}>
            <sphereGeometry args={[0.1, 8, 8]} />
            <meshBasicMaterial
              color="#ffffff"
              transparent
              opacity={0.8}
            />
          </mesh>
        );
      })}
    </group>
  );
}

// Holographic information rings
function InfoRings() {
  const ring1Ref = useRef<any>(null);
  const ring2Ref = useRef<any>(null);

  useFrame((state) => {
    if (ring1Ref.current) {
      ring1Ref.current.rotation.x += 0.01;
      ring1Ref.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.5) * 0.2;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.x -= 0.008;
      ring2Ref.current.rotation.z = Math.cos(state.clock.elapsedTime * 0.3) * 0.15;
    }
  });

  return (
    <group>
      {/* Outer info ring */}
      <mesh ref={ring1Ref} position={[0, 0, 0]}>
        <torusGeometry args={[3.5, 0.05, 8, 64]} />
        <meshStandardMaterial
          color="#00ffff"
          transparent
          opacity={0.6}
          emissive="#00ffff"
          emissiveIntensity={0.4}
        />
      </mesh>

      {/* Inner info ring */}
      <mesh ref={ring2Ref} position={[0, 0, 0]}>
        <torusGeometry args={[2.8, 0.03, 8, 64]} />
        <meshStandardMaterial
          color="#ff00ff"
          transparent
          opacity={0.7}
          emissive="#ff00ff"
          emissiveIntensity={0.3}
        />
      </mesh>
    </group>
  );
}

// Main 3D Scene
function ProductScene() {
  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.4} />
      <pointLight position={[10, 10, 10]} intensity={0.8} color="#00ffff" />
      <pointLight position={[-10, -5, -10]} intensity={0.5} color="#ff00ff" />

      {/* Main product orb */}
      <InteractiveOrb />

      {/* Orbiting particles */}
      <OrbitingParticles />

      {/* Information rings */}
      <InfoRings />

      {/* Background grid */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3, 0]}>
        <planeGeometry args={[20, 20, 10, 10]} />
        <meshStandardMaterial
          color="#0a0a1a"
          transparent
          opacity={0.3}
          wireframe
        />
      </mesh>

      {/* Product information */}
      <Text
        position={[0, 4, 0]}
        fontSize={0.5}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
      >
        Product Showcase
      </Text>

      <Text
        position={[0, -4, 0]}
        fontSize={0.3}
        color="#00ffff"
        anchorX="center"
        anchorY="middle"
      >
        Click to interact • Hover for effects
      </Text>

      {/* Camera controls */}
      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={8}
        maxDistance={20}
      />
    </>
  );
}

// Main ProductOrb component
export default function ProductOrb({ currentPage = "3d" }: ProductOrbProps) {
  const [showNavigation, setShowNavigation] = useState(false);

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#0a0a1a', position: 'relative' }}>
      <Canvas
        camera={{
          position: [0, 0, 12],
          fov: 60
        }}
        style={{ background: 'radial-gradient(circle, #1a1a2e 0%, #0f0f23 100%)' }}
      >
        <ProductScene />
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
        <h3 style={{ margin: '0 0 10px 0', color: '#00ffff' }}>Product Orb</h3>
        <p style={{ margin: '0 0 10px 0', fontSize: '14px', lineHeight: '1.4' }}>
          Interactive 3D product showcase with holographic information rings and particle effects.
        </p>
        <p style={{ margin: '0', fontSize: '12px', opacity: 0.7 }}>
          Use mouse to orbit • Scroll to zoom • Click orb for pulse effect
        </p>
      </div>
    </div>
  );
}