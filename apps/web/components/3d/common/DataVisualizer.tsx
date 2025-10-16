'use client';

import React, { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, Float, MeshDistortMaterial } from '@react-three/drei';
import * as THREE from 'three';

// Types for our music data
interface MusicData {
  frequency: number[];
  amplitude: number[];
  timestamp: number;
}

interface DataVisualizerProps {
  musicData?: MusicData;
  width?: number;
  height?: number;
}

// Animated cube component that responds to music data
function AnimatedCube({ position, musicData }: { position: [number, number, number], musicData?: MusicData }) {
  const meshRef = useRef<any>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (meshRef.current) {
      // Rotate the cube
      meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime) * 0.3;
      meshRef.current.rotation.y += 0.01;

      // Scale based on music amplitude if available
      if (musicData && musicData.amplitude.length > 0) {
        const avgAmplitude = musicData.amplitude.reduce((a, b) => a + b, 0) / musicData.amplitude.length;
        const scale = 1 + (avgAmplitude * 0.5);
        meshRef.current.scale.setScalar(scale);
      }

      // Color animation based on frequency data
      if (musicData && musicData.frequency.length > 0) {
        const avgFrequency = musicData.frequency.reduce((a, b) => a + b, 0) / musicData.frequency.length;
        const hue = (avgFrequency * 360) % 360;
        if (meshRef.current.material && meshRef.current.material.color) {
          meshRef.current.material.color.setHSL(hue / 360, 0.7, 0.5);
        }
      }
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
      <mesh
        ref={meshRef}
        position={position}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
        scale={hovered ? 1.1 : 1}
      >
        <boxGeometry args={[2, 2, 2]} />
        <MeshDistortMaterial
          color={hovered ? "#ff6b6b" : "#4ecdc4"}
          attach="material"
          distort={0.3}
          speed={2}
          roughness={0.1}
        />
      </mesh>
    </Float>
  );
}

// Animated sphere component
function AnimatedSphere({ position, musicData }: { position: [number, number, number], musicData?: MusicData }) {
  const meshRef = useRef<any>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.5) * 0.2;
      meshRef.current.rotation.y += 0.005;

      if (musicData && musicData.amplitude.length > 0) {
        const avgAmplitude = musicData.amplitude.reduce((a, b) => a + b, 0) / musicData.amplitude.length;
        const scale = 1 + (avgAmplitude * 0.3);
        meshRef.current.scale.setScalar(scale);
      }
    }
  });

  return (
    <Float speed={1.5} rotationIntensity={0.3} floatIntensity={0.2}>
      <mesh
        ref={meshRef}
        position={position}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <sphereGeometry args={[1.5, 32, 32]} />
        <MeshDistortMaterial
          color={hovered ? "#45b7d1" : "#f9ca24"}
          attach="material"
          distort={0.4}
          speed={1.5}
          roughness={0.2}
        />
      </mesh>
    </Float>
  );
}

// Main 3D Scene component
function Scene3D({ musicData }: { musicData?: MusicData }) {
  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      <pointLight position={[-10, -10, -10]} intensity={0.5} color="#4ecdc4" />

      {/* 3D Objects */}
      <AnimatedCube position={[-3, 0, 0]} musicData={musicData} />
      <AnimatedSphere position={[3, 0, 0]} musicData={musicData} />

      {/* Ground plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3, 0]}>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#2c3e50" opacity={0.3} transparent />
      </mesh>

      {/* Floating text */}
      <Text
        position={[0, 3, -2]}
        fontSize={0.8}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
      >
        Music Visualizer
      </Text>

      {/* Camera controls */}
      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={5}
        maxDistance={20}
      />
    </>
  );
}

// Main DataVisualizer component
export default function DataVisualizer({
  musicData,
  width = 800,
  height = 600
}: DataVisualizerProps) {
  return (
    <div style={{ width, height, background: '#1a1a2e' }}>
      <Canvas
        camera={{
          position: [0, 0, 10],
          fov: 60
        }}
        style={{ background: 'radial-gradient(circle, #16213e 0%, #0f0f23 100%)' }}
      >
        <Scene3D musicData={musicData} />
      </Canvas>
    </div>
  );
}

// Export types for external use
export type { MusicData, DataVisualizerProps };