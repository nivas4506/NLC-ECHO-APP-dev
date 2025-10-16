'use client';

import React, { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, Float } from '@react-three/drei';
import * as THREE from 'three';
import NavigationOverlay from '../../ui/NavigationOverlay';

interface PortalPathProps {
  currentPage?: string;
}

// Portal ring component
function PortalRing({
  position,
  rotation,
  scale = 1
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  scale?: number;
}) {
  const meshRef = useRef<any>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.z += 0.02;
      meshRef.current.scale.setScalar(scale + Math.sin(state.clock.elapsedTime * 2) * 0.1);
    }
  });

  return (
    <mesh ref={meshRef} position={position} rotation={rotation}>
      <torusGeometry args={[3, 0.2, 16, 100]} />
      <meshStandardMaterial
        color="#ff00ff"
        transparent
        opacity={0.8}
        emissive="#ff00ff"
        emissiveIntensity={0.5}
      />
    </mesh>
  );
}

// Energy tunnel segment
function TunnelSegment({
  position,
  rotation
}: {
  position: [number, number, number];
  rotation: [number, number, number];
}) {
  const meshRef = useRef<any>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.01;
    }
  });

  return (
    <mesh ref={meshRef} position={position} rotation={rotation}>
      <cylinderGeometry args={[2.5, 2.5, 1, 32]} />
      <meshStandardMaterial
        color="#00ffff"
        transparent
        opacity={0.6}
        emissive="#00ffff"
        emissiveIntensity={0.3}
        wireframe
      />
    </mesh>
  );
}

// Portal gate
function PortalGate({ position }: { position: [number, number, number] }) {
  const frameRef = useRef<any>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (frameRef.current) {
      frameRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
    }
  });

  return (
    <group position={position}>
      <Float speed={1} rotationIntensity={0.2} floatIntensity={0.1}>
        <mesh
          ref={frameRef}
          onPointerOver={() => setHovered(true)}
          onPointerOut={() => setHovered(false)}
        >
          <torusGeometry args={[4, 0.5, 16, 100]} />
          <meshStandardMaterial
            color={hovered ? "#ff6b6b" : "#ff00ff"}
            transparent
            opacity={0.9}
            emissive={hovered ? "#ff6b6b" : "#ff00ff"}
            emissiveIntensity={0.6}
          />
        </mesh>
      </Float>

      {/* Portal interior */}
      <mesh position={[0, 0, 0]}>
        <circleGeometry args={[3.5, 32]} />
        <meshStandardMaterial
          color="#000011"
          transparent
          opacity={0.8}
          emissive="#00ffff"
          emissiveIntensity={0.2}
        />
      </mesh>
    </group>
  );
}

// Main 3D Scene
function PortalScene() {
  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.3} />
      <pointLight position={[10, 5, 10]} intensity={0.8} color="#ff00ff" />
      <pointLight position={[-10, -5, -10]} intensity={0.5} color="#00ffff" />

      {/* Portal gates */}
      <PortalGate position={[0, 0, -10]} />
      <PortalGate position={[0, 0, 10]} />

      {/* Portal rings along the path */}
      <PortalRing position={[0, 3, -5]} rotation={[0, 0, 0]} scale={0.8} />
      <PortalRing position={[0, -3, 0]} rotation={[Math.PI / 2, 0, 0]} scale={0.9} />
      <PortalRing position={[0, 2, 5]} rotation={[0, Math.PI / 4, 0]} scale={0.7} />

      {/* Energy tunnel segments */}
      <TunnelSegment position={[0, 0, -7]} rotation={[0, 0, 0]} />
      <TunnelSegment position={[0, 0, -3]} rotation={[0, 0, 0]} />
      <TunnelSegment position={[0, 0, 1]} rotation={[0, 0, 0]} />
      <TunnelSegment position={[0, 0, 5]} rotation={[0, 0, 0]} />
      <TunnelSegment position={[0, 0, 9]} rotation={[0, 0, 0]} />

      {/* Energy particles */}
      {Array.from({ length: 20 }).map((_, i) => (
        <mesh
          key={i}
          position={[
            (Math.random() - 0.5) * 10,
            (Math.random() - 0.5) * 10,
            (Math.random() - 0.5) * 20
          ]}
        >
          <sphereGeometry args={[0.05, 8, 8]} />
          <meshBasicMaterial
            color="#ffffff"
            transparent
            opacity={0.8}
          />
        </mesh>
      ))}

      {/* Path indicators */}
      <Text
        position={[0, 4, -8]}
        fontSize={0.3}
        color="#ff00ff"
        anchorX="center"
        anchorY="middle"
      >
        ENTER
      </Text>

      <Text
        position={[0, 4, 12]}
        fontSize={0.3}
        color="#00ffff"
        anchorX="center"
        anchorY="middle"
      >
        EXIT
      </Text>

      {/* Camera controls */}
      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={5}
        maxDistance={30}
      />
    </>
  );
}

// Main PortalPath component
export default function PortalPath({ currentPage = "3d" }: PortalPathProps) {
  const [showNavigation, setShowNavigation] = useState(false);

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#0a0a1a', position: 'relative' }}>
      <Canvas
        camera={{
          position: [0, 2, 0],
          fov: 60
        }}
        style={{ background: 'radial-gradient(circle, #1a1a2e 0%, #0f0f23 100%)' }}
      >
        <PortalScene />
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
        <h3 style={{ margin: '0 0 10px 0', color: '#ff00ff' }}>Portal Path</h3>
        <p style={{ margin: '0 0 10px 0', fontSize: '14px', lineHeight: '1.4' }}>
          Journey through an interdimensional portal tunnel with dynamic energy effects.
        </p>
        <p style={{ margin: '0', fontSize: '12px', opacity: 0.7 }}>
          Use mouse to orbit • Scroll to zoom • Navigate through portals
        </p>
      </div>
    </div>
  );
}