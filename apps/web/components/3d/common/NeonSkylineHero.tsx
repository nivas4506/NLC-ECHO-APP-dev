'use client';

import React, { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, Float, Stars } from '@react-three/drei';
import * as THREE from 'three';
import NavigationOverlay from '../../ui/NavigationOverlay';
import ParticleSystem from '../particles/ParticleSystem';

interface NeonSkylineHeroProps {
  currentPage?: string;
}

// Building component
function Building({
  position,
  height,
  width,
  color = "#00ffff"
}: {
  position: [number, number, number];
  height: number;
  width: number;
  color?: string;
}) {
  const meshRef = useRef<any>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 2 + position[0]) * 0.1;
    }
  });

  return (
    <group position={position}>
      <Float speed={1} rotationIntensity={0.1} floatIntensity={0.2}>
        <mesh
          ref={meshRef}
          onPointerOver={() => setHovered(true)}
          onPointerOut={() => setHovered(false)}
        >
          <boxGeometry args={[width, height, width]} />
          <meshStandardMaterial
            color={hovered ? "#ff6b6b" : color}
            transparent
            opacity={0.8}
            emissive={color}
            emissiveIntensity={hovered ? 0.5 : 0.3}
          />
        </mesh>
      </Float>

      {/* Building windows */}
      {Array.from({ length: Math.floor(height * 2) }).map((_, i) => (
        <mesh
          key={i}
          position={[
            position[0] + (Math.random() - 0.5) * width * 0.8,
            position[1] + (i - Math.floor(height)) * 0.5,
            position[2] + (Math.random() - 0.5) * width * 0.8
          ]}
        >
          <boxGeometry args={[0.1, 0.1, 0.05]} />
          <meshStandardMaterial
            color="#ffff00"
            transparent
            opacity={0.8}
            emissive="#ffff00"
            emissiveIntensity={0.6}
          />
        </mesh>
      ))}
    </group>
  );
}

// Neon sign component
function NeonSign({ position, text }: { position: [number, number, number]; text: string }) {
  const textRef = useRef<any>(null);

  useFrame((state) => {
    if (textRef.current) {
      textRef.current.rotation.y = Math.sin(state.clock.elapsedTime) * 0.1;
    }
  });

  return (
    <group position={position}>
      <Text
        ref={textRef}
        fontSize={0.5}
        color="#ff00ff"
        anchorX="center"
        anchorY="middle"
      >
        {text}
      </Text>

      {/* Neon glow effect */}
      <mesh position={[0, 0, -0.1]}>
        <planeGeometry args={[3, 1]} />
        <meshBasicMaterial
          color="#ff00ff"
          transparent
          opacity={0.2}
        />
      </mesh>
    </group>
  );
}

// Main 3D Scene
function SkylineScene() {
  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.2} />
      <pointLight position={[10, 10, 10]} intensity={0.8} color="#00ffff" />
      <pointLight position={[-10, 5, -10]} intensity={0.5} color="#ff00ff" />

      {/* Background */}
      <Stars radius={100} depth={50} count={3000} factor={4} saturation={0} fade />

      {/* Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2, 0]}>
        <planeGeometry args={[50, 50]} />
        <meshStandardMaterial
          color="#1a1a2e"
          transparent
          opacity={0.8}
        />
      </mesh>

      {/* Buildings */}
      <Building position={[-8, 0, -5]} height={4} width={2} color="#00ffff" />
      <Building position={[-4, 0, -3]} height={6} width={1.5} color="#4ecdc4" />
      <Building position={[-1, 0, -4]} height={3} width={2.5} color="#ff6b6b" />
      <Building position={[3, 0, -2]} height={5} width={2} color="#45b7d1" />
      <Building position={[7, 0, -6]} height={4.5} width={1.8} color="#f9ca24" />

      {/* Central tower */}
      <Building position={[0, 0, 0]} height={8} width={3} color="#ff00ff" />

      {/* Neon signs */}
      <NeonSign position={[0, 6, 1]} text="CYBER CITY" />
      <NeonSign position={[-6, 3, 2]} text="NEON" />
      <NeonSign position={[6, 4, 1]} text="FUTURE" />

      {/* Particle system */}
      <ParticleSystem count={500} radius={15} color="#00ffff" size={0.03} />

      {/* Camera controls */}
      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={10}
        maxDistance={50}
        maxPolarAngle={Math.PI / 2}
      />
    </>
  );
}

// Main NeonSkylineHero component
export default function NeonSkylineHero({ currentPage = "3d" }: NeonSkylineHeroProps) {
  const [showNavigation, setShowNavigation] = useState(false);

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#0a0a1a', position: 'relative' }}>
      <Canvas
        camera={{
          position: [0, 5, 15],
          fov: 60
        }}
        style={{ background: 'radial-gradient(circle, #1a1a2e 0%, #0f0f23 100%)' }}
      >
        <SkylineScene />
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
            background: 'rgba(255, 0, 255, 0.2)',
            border: '1px solid #ff00ff',
            borderRadius: '25px',
            color: '#ff00ff',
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
        border: '1px solid rgba(255, 0, 255, 0.3)',
        color: '#ffffff',
        maxWidth: '300px',
        backdropFilter: 'blur(10px)'
      }}>
        <h3 style={{ margin: '0 0 10px 0', color: '#ff00ff' }}>Neon Skyline</h3>
        <p style={{ margin: '0 0 10px 0', fontSize: '14px', lineHeight: '1.4' }}>
          Futuristic cityscape with animated neon buildings and particle effects.
        </p>
        <p style={{ margin: '0', fontSize: '12px', opacity: 0.7 }}>
          Use mouse to orbit • Scroll to zoom • Hover buildings for effects
        </p>
      </div>
    </div>
  );
}