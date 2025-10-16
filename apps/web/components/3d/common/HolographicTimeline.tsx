'use client';

import React, { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, Float } from '@react-three/drei';
import * as THREE from 'three';
import NavigationOverlay from '../../ui/NavigationOverlay';

interface HolographicTimelineProps {
  currentPage?: string;
}

// Timeline node component
function TimelineNode({
  position,
  label,
  active = false
}: {
  position: [number, number, number];
  label: string;
  active?: boolean;
}) {
  const meshRef = useRef<any>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.01;
      if (active) {
        meshRef.current.scale.setScalar(1 + Math.sin(state.clock.elapsedTime * 3) * 0.1);
      }
    }
  });

  return (
    <group position={position}>
      <Float speed={active ? 2 : 1} rotationIntensity={0.2} floatIntensity={0.1}>
        <mesh
          ref={meshRef}
          onPointerOver={() => setHovered(true)}
          onPointerOut={() => setHovered(false)}
        >
          <sphereGeometry args={[active ? 0.3 : 0.2, 16, 16]} />
          <meshStandardMaterial
            color={active ? "#ff6b6b" : hovered ? "#4ecdc4" : "#00ffff"}
            transparent
            opacity={0.8}
            emissive={active ? "#ff6b6b" : "#00ffff"}
            emissiveIntensity={active ? 0.5 : 0.2}
          />
        </mesh>
      </Float>

      {/* Connection line to next node */}
      <mesh position={[1, 0, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 2, 8]} />
        <meshStandardMaterial
          color="#4ecdc4"
          transparent
          opacity={0.6}
          emissive="#4ecdc4"
          emissiveIntensity={0.3}
        />
      </mesh>

      {/* Label */}
      <Text
        position={[0, -0.8, 0]}
        fontSize={0.2}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
      >
        {label}
      </Text>
    </group>
  );
}

// Pulsing energy wave
function EnergyWave() {
  const meshRef = useRef<any>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.02;
      meshRef.current.scale.setScalar(1 + Math.sin(state.clock.elapsedTime * 2) * 0.1);
    }
  });

  return (
    <mesh ref={meshRef} rotation={[0, 0, Math.PI / 2]}>
      <torusGeometry args={[5, 0.1, 8, 64, Math.PI * 2]} />
      <meshStandardMaterial
        color="#ff6b6b"
        transparent
        opacity={0.4}
        emissive="#ff6b6b"
        emissiveIntensity={0.3}
      />
    </mesh>
  );
}

// Main 3D Scene
function TimelineScene() {
  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.4} />
      <pointLight position={[10, 5, 10]} intensity={0.8} color="#00ffff" />
      <pointLight position={[-10, -5, -10]} intensity={0.5} color="#ff6b6b" />

      {/* Timeline nodes */}
      <TimelineNode position={[-4, 0, 0]} label="Start" />
      <TimelineNode position={[-2, 0, 0]} label="Load" />
      <TimelineNode position={[0, 0, 0]} label="Process" active />
      <TimelineNode position={[2, 0, 0]} label="Render" />
      <TimelineNode position={[4, 0, 0]} label="Complete" />

      {/* Energy wave */}
      <EnergyWave />

      {/* Background grid */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1, 0]}>
        <planeGeometry args={[20, 20, 20, 20]} />
        <meshStandardMaterial
          color="#1a1a2e"
          transparent
          opacity={0.3}
          wireframe
        />
      </mesh>

      {/* Camera controls */}
      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={8}
        maxDistance={25}
      />
    </>
  );
}

// Main HolographicTimeline component
export default function HolographicTimeline({ currentPage = "3d" }: HolographicTimelineProps) {
  const [showNavigation, setShowNavigation] = useState(false);

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#0a0a0f', position: 'relative' }}>
      <Canvas
        camera={{
          position: [0, 2, 12],
          fov: 60
        }}
        style={{ background: 'radial-gradient(circle, #16213e 0%, #0f0f23 100%)' }}
      >
        <TimelineScene />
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
        <h3 style={{ margin: '0 0 10px 0', color: '#00ffff' }}>Holographic Timeline</h3>
        <p style={{ margin: '0 0 10px 0', fontSize: '14px', lineHeight: '1.4' }}>
          Interactive timeline visualization with pulsing nodes and energy waves.
        </p>
        <p style={{ margin: '0', fontSize: '12px', opacity: 0.7 }}>
          Use mouse to orbit • Scroll to zoom • Hover nodes for effects
        </p>
      </div>
    </div>
  );
}