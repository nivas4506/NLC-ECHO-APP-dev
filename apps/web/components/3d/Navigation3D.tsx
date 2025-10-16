'use client';

import React, { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Text, Sphere, Box } from '@react-three/drei';
import * as THREE from 'three';

interface Navigation3DProps {
  items: Array<{ href: string; label: string; icon: string }>;
  currentPath: string;
}

// 3D Navigation Orb Component
function NavigationOrb({ item, isActive, position, onClick }: any) {
  const meshRef = useRef<any>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.01;
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 2 + position[0]) * 0.1;
    }
  });

  const scale = hovered ? 1.2 : isActive ? 1.1 : 1;
  const color = isActive ? "#00ffff" : hovered ? "#4ecdc4" : "#45b7d1";

  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={0.2}>
      <group position={position}>
        <Sphere
          ref={meshRef}
          args={[0.3, 32, 32]}
          scale={scale}
          onClick={onClick}
          onPointerOver={() => setHovered(true)}
          onPointerOut={() => setHovered(false)}
        >
          <meshStandardMaterial
            color={color}
            transparent
            opacity={0.8}
            roughness={0.1}
            metalness={0.8}
            emissive={color}
            emissiveIntensity={0.3}
          />
        </Sphere>

        {/* Icon representation */}
        <Text
          position={[0, 0, 0.4]}
          fontSize={0.1}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
        >
          {item.icon}
        </Text>

        {/* Glow effect */}
        <Sphere args={[0.5, 16, 16]}>
          <meshBasicMaterial
            color={color}
            transparent
            opacity={0.1}
          />
        </Sphere>
      </group>
    </Float>
  );
}

// 3D Background Environment
function Background3D() {
  const particlesRef = useRef<any>(null);

  useFrame((state) => {
    if (particlesRef.current) {
      particlesRef.current.rotation.y += 0.001;
    }
  });

  return (
    <>
      {/* Ambient particles */}
      <group ref={particlesRef}>
        {Array.from({ length: 50 }, (_, i) => (
          <Sphere
            key={i}
            args={[0.01, 8, 8]}
            position={[
              (Math.random() - 0.5) * 20,
              (Math.random() - 0.5) * 20,
              (Math.random() - 0.5) * 20
            ]}
          >
            <meshBasicMaterial
              color="#00ffff"
              transparent
              opacity={0.3}
            />
          </Sphere>
        ))}
      </group>

      {/* Lighting */}
      <ambientLight intensity={0.2} />
      <pointLight position={[10, 10, 10]} intensity={0.5} color="#00ffff" />
      <pointLight position={[-10, -10, -10]} intensity={0.3} color="#4ecdc4" />
    </>
  );
}

// Main 3D Navigation Component
export default function Navigation3D({ items, currentPath }: Navigation3DProps) {
  const [selectedItem, setSelectedItem] = useState(currentPath);

  const handleItemClick = (item: any) => {
    setSelectedItem(item.href);
    // Navigation logic would go here
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '100px',
      zIndex: 999,
      pointerEvents: 'none'
    }}>
      <Canvas
        camera={{
          position: [0, 0, 5],
          fov: 75
        }}
        style={{
          background: 'transparent'
        }}
      >
        <Background3D />

        {/* Navigation orbs arranged in 3D space */}
        {items.map((item, index) => {
          const angle = (index / items.length) * Math.PI * 2;
          const radius = 3;
          const x = Math.cos(angle) * radius;
          const z = Math.sin(angle) * radius;
          const y = 0;

          return (
            <NavigationOrb
              key={item.href}
              item={item}
              isActive={selectedItem === item.href}
              position={[x, y, z]}
              onClick={() => handleItemClick(item)}
            />
          );
        })}
      </Canvas>

      {/* 2D overlay for labels */}
      <div style={{
        position: 'absolute',
        bottom: '10px',
        left: '50%',
        transform: 'translateX(-50%)',
        display: 'flex',
        gap: '20px',
        pointerEvents: 'all'
      }}>
        {items.map((item) => (
          <button
            key={item.href}
            onClick={() => handleItemClick(item)}
            style={{
              padding: '8px 16px',
              background: selectedItem === item.href
                ? 'rgba(0, 255, 255, 0.2)'
                : 'rgba(255, 255, 255, 0.1)',
              border: `1px solid ${selectedItem === item.href ? '#00ffff' : 'rgba(255, 255, 255, 0.3)'}`,
              borderRadius: '20px',
              color: selectedItem === item.href ? '#00ffff' : '#ffffff',
              cursor: 'pointer',
              fontSize: '14px',
              backdropFilter: 'blur(10px)',
              transition: 'all 0.3s ease'
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}