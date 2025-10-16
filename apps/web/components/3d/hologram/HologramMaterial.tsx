'use client';

import React, { useRef, useState, useMemo } from 'react';
import { Canvas, useFrame, extend } from '@react-three/fiber';
import { OrbitControls, shaderMaterial, Text } from '@react-three/drei';
import * as THREE from 'three';
import NavigationOverlay from '../../ui/NavigationOverlay';

// Custom hologram shader material
const HologramShaderMaterial = shaderMaterial(
  {
    time: 0,
    color: new THREE.Color(0x00ffff),
    intensity: 1.0,
  },
  // Vertex shader
  `
    varying vec3 vPosition;
    varying vec3 vNormal;
    varying vec2 vUv;

    void main() {
      vPosition = position;
      vNormal = normal;
      vUv = uv;

      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  // Fragment shader
  `
    uniform float time;
    uniform vec3 color;
    uniform float intensity;

    varying vec3 vPosition;
    varying vec3 vNormal;
    varying vec2 vUv;

    void main() {
      // Create holographic scan lines effect
      float scanLine = sin(vPosition.y * 10.0 + time * 2.0) * 0.5 + 0.5;
      scanLine = step(0.6, scanLine);

      // Create fresnel effect for rim lighting
      vec3 viewDirection = normalize(cameraPosition - vPosition);
      float fresnel = 1.0 - abs(dot(viewDirection, vNormal));
      fresnel = pow(fresnel, 2.0);

      // Combine effects
      float hologramEffect = fresnel + scanLine * 0.3;
      vec3 finalColor = color * hologramEffect * intensity;

      // Add some noise for texture
      float noise = fract(sin(dot(vUv, vec2(12.9898, 78.233))) * 43758.5453);
      finalColor += noise * 0.1;

      gl_FragColor = vec4(finalColor, hologramEffect * 0.8);
    }
  `
);

extend({ HologramShaderMaterial });

// TypeScript declaration for the custom material
declare global {
  namespace JSX {
    interface IntrinsicElements {
      hologramShaderMaterial: any;
    }
  }
}

interface HologramMaterialProps {
  currentPage?: string;
  onPageChange?: (page: string) => void;
}

// Page transition types
type PageTransition = 'idle' | 'transitioning' | 'entering' | 'exiting';

interface PageInfo {
  name: string;
  color: string;
  position: [number, number, number];
}

// Holographic cube using custom shader
function HolographicCube({
  pageColor = "#00ffff",
  transitionState = 'idle'
}: {
  pageColor?: string;
  transitionState?: PageTransition;
}) {
  const materialRef = useRef<any>(null);
  const meshRef = useRef<any>(null);

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.time = state.clock.elapsedTime;
      materialRef.current.intensity = 1.0 + Math.sin(state.clock.elapsedTime * 2.0) * 0.3;
    }

    if (meshRef.current) {
      meshRef.current.rotation.y += 0.01;
      meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.5) * 0.2;

      // Scale animation during transitions
      if (transitionState === 'transitioning') {
        const pulseScale = 1 + Math.sin(state.clock.elapsedTime * 8) * 0.2;
        meshRef.current.scale.setScalar(pulseScale);
      }
    }
  });

  return (
    <mesh ref={meshRef}>
      <boxGeometry args={[2, 2, 2]} />
      <hologramShaderMaterial
        ref={materialRef}
        color={pageColor}
        transparent
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

// Holographic plane
function HolographicPlane({
  pageColor = "#ff00ff",
  transitionState = 'idle'
}: {
  pageColor?: string;
  transitionState?: PageTransition;
}) {
  const materialRef = useRef<any>(null);
  const meshRef = useRef<any>(null);

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.time = state.clock.elapsedTime * 1.5;
      materialRef.current.intensity = 0.8 + Math.sin(state.clock.elapsedTime * 3.0) * 0.2;
    }

    if (meshRef.current) {
      meshRef.current.rotation.z += 0.005;

      // Transition effects
      if (transitionState === 'transitioning') {
        meshRef.current.position.y = -3 + Math.sin(state.clock.elapsedTime * 4) * 0.5;
      }
    }
  });

  return (
    <mesh ref={meshRef} position={[0, -3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[10, 10]} />
      <hologramShaderMaterial
        ref={materialRef}
        color={pageColor}
        transparent
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

// Holographic data streams
function DataStreams({
  pageColor = "#00ffff",
  transitionState = 'idle'
}: {
  pageColor?: string;
  transitionState?: PageTransition;
}) {
  const streams = useMemo(() => {
    return Array.from({ length: 5 }).map((_, i) => ({
      id: i,
      x: (Math.random() - 0.5) * 8,
      z: (Math.random() - 0.5) * 8,
      speed: 0.02 + Math.random() * 0.03,
      height: 3 + Math.random() * 4,
    }));
  }, []);

  return (
    <group>
      {streams.map((stream) => (
        <DataStream
          key={stream.id}
          position={[stream.x, stream.height / 2, stream.z]}
          height={stream.height}
          pageColor={pageColor}
          transitionState={transitionState}
        />
      ))}
    </group>
  );
}

function DataStream({
  position,
  height,
  pageColor = "#00ffff",
  transitionState = 'idle'
}: {
  position: [number, number, number];
  height: number;
  pageColor?: string;
  transitionState?: PageTransition;
}) {
  const meshRef = useRef<any>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 2 + position[0]) * 0.5;
      meshRef.current.rotation.y += 0.02;

      // Transition effects
      if (transitionState === 'transitioning') {
        meshRef.current.material.emissiveIntensity = 0.4 + Math.sin(state.clock.elapsedTime * 6) * 0.3;
      }
    }
  });

  return (
    <mesh ref={meshRef} position={position}>
      <cylinderGeometry args={[0.05, 0.05, height, 8]} />
      <meshStandardMaterial
        color={pageColor}
        transparent
        opacity={0.7}
        emissive={pageColor}
        emissiveIntensity={0.4}
      />
    </mesh>
  );
}

// Enhanced 3D Scene with page awareness
function HologramScene({
  currentPage,
  transitionState,
  transitionProgress,
  targetPage
}: {
  currentPage: string;
  transitionState: PageTransition;
  transitionProgress: number;
  targetPage: string;
}) {
  const currentPageConfig = PAGE_CONFIG[currentPage] || PAGE_CONFIG['3d'];

  return (
    <>
      {/* Dynamic lighting based on current page */}
      <ambientLight intensity={0.2 + (transitionState === 'transitioning' ? transitionProgress * 0.3 : 0)} />
      <pointLight
        position={[10, 10, 10]}
        intensity={0.6}
        color={transitionState === 'transitioning' ? "#ffffff" : currentPageConfig.color}
      />
      <pointLight position={[-10, -5, -10]} intensity={0.4} color="#ff00ff" />

      {/* Holographic objects with page-based colors */}
      <HolographicCube pageColor={currentPageConfig.color} transitionState={transitionState} />
      <HolographicPlane pageColor={currentPageConfig.color} transitionState={transitionState} />
      <DataStreams pageColor={currentPageConfig.color} transitionState={transitionState} />

      {/* Page transition display */}
      <PageTransitionDisplay
        transitionState={transitionState}
        currentPage={currentPage}
        targetPage={targetPage}
        progress={transitionProgress}
      />

      {/* Dynamic background particles */}
      {Array.from({ length: 30 + (transitionState === 'transitioning' ? Math.floor(transitionProgress * 20) : 0) }).map((_, i) => (
        <mesh
          key={i}
          position={[
            (Math.random() - 0.5) * 20,
            (Math.random() - 0.5) * 20,
            (Math.random() - 0.5) * 20
          ]}
        >
          <sphereGeometry args={[0.02, 4, 4]} />
          <meshBasicMaterial
            color={transitionState === 'transitioning' ? "#ffffff" : currentPageConfig.color}
            transparent
            opacity={0.6 * (transitionState === 'transitioning' ? transitionProgress : 1)}
          />
        </mesh>
      ))}

      {/* Camera controls with dynamic settings */}
      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={8}
        maxDistance={25}
        autoRotate={transitionState === 'idle'}
        autoRotateSpeed={transitionState === 'transitioning' ? transitionProgress * 2 : 0.5}
      />
    </>
  );
}

// Page transition display component
function PageTransitionDisplay({
  transitionState,
  currentPage,
  targetPage,
  progress = 0
}: {
  transitionState: PageTransition;
  currentPage: string;
  targetPage?: string;
  progress?: number;
}) {
  const textRef = useRef<any>(null);

  useFrame((state) => {
    if (textRef.current) {
      textRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 2) * 0.1;
      textRef.current.position.y = 2 + Math.sin(state.clock.elapsedTime * 3) * 0.2;
    }
  });

  if (transitionState === 'idle') return null;

  const displayText = transitionState === 'transitioning'
    ? `Navigating to ${targetPage}...`
    : transitionState === 'entering'
    ? `Entering ${currentPage}`
    : `Leaving ${currentPage}`;

  const opacity = transitionState === 'transitioning'
    ? 0.5 + (progress * 0.5)
    : transitionState === 'entering'
    ? progress
    : 1 - progress;

  return (
    <group>
      <Text
        ref={textRef}
        position={[0, 2, 0]}
        fontSize={0.4}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
      >
        {displayText}
      </Text>

      {/* Progress ring */}
      <mesh rotation={[0, 0, -Math.PI / 2]}>
        <ringGeometry args={[1.5, 1.6, 32]} />
        <meshBasicMaterial
          color="#00ffff"
          transparent
          opacity={opacity * 0.8}
        />
      </mesh>

      {/* Progress arc */}
      <mesh rotation={[0, 0, -Math.PI / 2]}>
        <ringGeometry args={[1.5, 1.6, 32, 1, 0, progress * Math.PI * 2]} />
        <meshBasicMaterial
          color="#ff00ff"
          transparent
          opacity={opacity}
        />
      </mesh>
    </group>
  );
}

// Page configuration
const PAGE_CONFIG: Record<string, PageInfo> = {
  home: { name: 'Home', color: '#ff6b6b', position: [0, 0, 0] },
  music: { name: 'Music', color: '#4ecdc4', position: [0, 0, 0] },
  '3d': { name: '3D Experience', color: '#00ffff', position: [0, 0, 0] },
  profile: { name: 'Profile', color: '#ff00ff', position: [0, 0, 0] },
  settings: { name: 'Settings', color: '#f9ca24', position: [0, 0, 0] },
};

// Main HologramMaterial component
export default function HologramMaterial({ currentPage = "3d", onPageChange }: HologramMaterialProps) {
  const [showNavigation, setShowNavigation] = useState(false);
  const [transitionState, setTransitionState] = useState<PageTransition>('idle');
  const [targetPage, setTargetPage] = useState<string>('');
  const [transitionProgress, setTransitionProgress] = useState(0);
  const [internalCurrentPage, setInternalCurrentPage] = useState(currentPage);

  // Handle page transitions
  const handlePageTransition = async (newPage: string) => {
    if (newPage === internalCurrentPage || transitionState !== 'idle') return;

    setTargetPage(newPage);
    setTransitionState('exiting');
    setTransitionProgress(0);

    // Animate out current page
    const exitInterval = setInterval(() => {
      setTransitionProgress(prev => {
        if (prev >= 1) {
          clearInterval(exitInterval);
          setTransitionState('transitioning');
          setTransitionProgress(0);

          // Switch to new page
          setInternalCurrentPage(newPage);
          if (onPageChange) onPageChange(newPage);

          // Animate in new page
          const enterInterval = setInterval(() => {
            setTransitionProgress(prev => {
              if (prev >= 1) {
                clearInterval(enterInterval);
                setTransitionState('idle');
                setTransitionProgress(0);
                return 1;
              }
              return prev + 0.02;
            });
          }, 16);

          return 0.5;
        }
        return prev + 0.02;
      });
    }, 16);
  };

  // Enhanced navigation handler
  const handleNavigation = (path: string) => {
    const pageMap: Record<string, string> = {
      '/': 'home',
      '/music': 'music',
      '/3d': '3d',
      '/profile': 'profile',
      '/settings': 'settings',
    };

    const targetPage = pageMap[path] || '3d';
    handlePageTransition(targetPage);
    setShowNavigation(false);
  };

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#000011', position: 'relative' }}>
      <Canvas
        camera={{
          position: [0, 2, 10],
          fov: 60
        }}
        style={{ background: 'radial-gradient(circle, #001122 0%, #000011 100%)' }}
      >
        <HologramScene
          currentPage={internalCurrentPage}
          transitionState={transitionState}
          transitionProgress={transitionProgress}
          targetPage={targetPage}
        />
      </Canvas>

      {/* Enhanced Navigation overlay */}
      <NavigationOverlay
        isVisible={showNavigation}
        currentPage={internalCurrentPage}
        onNavigate={handleNavigation}
      />

      {/* Quick page transition buttons */}
      <div style={{
        position: 'absolute',
        top: '80px',
        left: '20px',
        zIndex: 100,
        display: 'flex',
        flexDirection: 'column',
        gap: '8px'
      }}>
        {Object.entries(PAGE_CONFIG).map(([key, config]) => (
          <button
            key={key}
            onClick={() => handlePageTransition(key)}
            disabled={transitionState !== 'idle'}
            style={{
              padding: '8px 16px',
              background: internalCurrentPage === key
                ? `rgba(${parseInt(config.color.slice(1, 3), 16)}, ${parseInt(config.color.slice(3, 5), 16)}, ${parseInt(config.color.slice(5, 7), 16)}, 0.3)`
                : 'rgba(255, 255, 255, 0.1)',
              border: `1px solid ${config.color}`,
              borderRadius: '20px',
              color: internalCurrentPage === key ? config.color : '#ffffff',
              cursor: transitionState !== 'idle' ? 'not-allowed' : 'pointer',
              fontSize: '12px',
              backdropFilter: 'blur(10px)',
              opacity: transitionState !== 'idle' ? 0.5 : 1,
              transition: 'all 0.3s ease',
            }}
          >
            {config.name}
          </button>
        ))}
      </div>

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
        <h3 style={{ margin: '0 0 10px 0', color: '#00ffff' }}>Hologram Material</h3>
        <p style={{ margin: '0 0 10px 0', fontSize: '14px', lineHeight: '1.4' }}>
          Custom shader material with holographic effects, scan lines, and fresnel rim lighting.
        </p>
        <p style={{ margin: '0', fontSize: '12px', opacity: 0.7 }}>
          Use mouse to orbit • Scroll to zoom • Watch the dynamic shader effects
        </p>
      </div>
    </div>
  );
}