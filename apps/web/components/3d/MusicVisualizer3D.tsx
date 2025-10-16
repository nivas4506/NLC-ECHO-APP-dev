'use client';

import React, { useRef, useMemo, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sphere, Box, Cylinder } from '@react-three/drei';
import * as THREE from 'three';

interface MusicVisualizer3DProps {
  isPlaying?: boolean;
  audioData?: Uint8Array;
  variant?: 'bars' | 'waves' | 'particles' | 'orbs';
}

// Audio-reactive bars
function AudioBars({ audioData, isPlaying }: any) {
  const groupRef = useRef<any>(null);
  const bars = useMemo(() => Array.from({ length: 64 }, (_, i) => ({
    position: [(i - 32) * 0.3, 0, 0] as [number, number, number],
    scale: [0.1, 1, 0.1] as [number, number, number]
  })), []);

  useFrame((state) => {
    if (groupRef.current && audioData && isPlaying) {
      bars.forEach((bar, index) => {
        const mesh = groupRef.current.children[index];
        if (mesh) {
          const audioValue = audioData[index] || 0;
          const targetScale = Math.max(0.1, audioValue / 128);

          mesh.scale.y = THREE.MathUtils.lerp(mesh.scale.y, targetScale * 3, 0.1);
          mesh.position.y = mesh.scale.y / 2;

          // Color based on amplitude
          const intensity = audioValue / 255;
          mesh.material.emissive.setHSL(0.1 + intensity * 0.3, 1, 0.5);
        }
      });
    }
  });

  return (
    <group ref={groupRef}>
      {bars.map((bar, index) => (
        <Box key={index} position={bar.position} scale={bar.scale}>
          <meshStandardMaterial
            color="#00ffff"
            emissive="#00ffff"
            emissiveIntensity={0.2}
            transparent
            opacity={0.8}
          />
        </Box>
      ))}
    </group>
  );
}

// Pulsing orbs that react to bass frequencies
function PulsingOrbs({ audioData, isPlaying }: any) {
  const orbsRef = useRef<any>(null);

  const orbs = useMemo(() =>
    Array.from({ length: 8 }, (_, i) => {
      const angle = (i / 8) * Math.PI * 2;
      const radius = 3 + i * 0.5;
      return {
        position: [
          Math.cos(angle) * radius,
          Math.sin(angle) * radius,
          0
        ] as [number, number, number],
        baseRadius: 0.3 + i * 0.1
      };
    }), []
  );

  useFrame((state) => {
    if (orbsRef.current && audioData && isPlaying) {
      orbs.forEach((orb, index) => {
        const mesh = orbsRef.current.children[index];
        if (mesh) {
          // Use low frequency data for bass response
          const bassValue = audioData[index * 4] || 0;
          const scale = 1 + (bassValue / 255) * 2;

          mesh.scale.setScalar(scale);

          // Pulsing effect
          const pulse = Math.sin(state.clock.elapsedTime * 4 + index) * 0.2 + 1;
          mesh.scale.multiplyScalar(pulse);

          // Color animation
          const hue = (state.clock.elapsedTime * 0.5 + index * 0.1) % 1;
          mesh.material.emissive.setHSL(hue, 0.8, 0.5);
        }
      });
    }
  });

  return (
    <group ref={orbsRef}>
      {orbs.map((orb, index) => (
        <Sphere key={index} position={orb.position} args={[orb.baseRadius, 32, 32]}>
          <meshStandardMaterial
            color="#ff6b6b"
            emissive="#ff6b6b"
            emissiveIntensity={0.3}
            transparent
            opacity={0.6}
          />
        </Sphere>
      ))}
    </group>
  );
}

// Waveform rings
function WaveRings({ audioData, isPlaying }: any) {
  const ringsRef = useRef<any>(null);

  useFrame((state) => {
    if (ringsRef.current && audioData && isPlaying) {
      Array.from({ length: 5 }, (_, ringIndex) => {
        const ring = ringsRef.current.children[ringIndex];
        if (ring) {
          ring.rotation.z += 0.01 + ringIndex * 0.005;

          // Scale based on audio data
          const audioIndex = Math.floor((ringIndex / 5) * audioData.length);
          const audioValue = audioData[audioIndex] || 0;
          const scale = 1 + (audioValue / 255) * 0.5;

          ring.scale.setScalar(scale);
        }
      });
    }
  });

  return (
    <group ref={ringsRef}>
      {Array.from({ length: 5 }, (_, i) => (
        <mesh key={i} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2 + i * 0.8, 0.1, 16, 100]} />
          <meshStandardMaterial
            color={`hsl(${i * 40}, 70%, 60%)`}
            emissive={`hsl(${i * 40}, 70%, 60%)`}
            emissiveIntensity={0.2}
            transparent
            opacity={0.4}
          />
        </mesh>
      ))}
    </group>
  );
}

// Particle system that reacts to audio
function AudioParticles({ audioData, isPlaying }: any) {
  const particlesRef = useRef<any>(null);
  const particleCount = 200;

  const particles = useMemo(() => {
    return Array.from({ length: particleCount }, (_, i) => ({
      position: [
        (Math.random() - 0.5) * 20,
        (Math.random() - 0.5) * 20,
        (Math.random() - 0.5) * 20
      ] as [number, number, number],
      speed: Math.random() * 0.02 + 0.01,
      baseY: (Math.random() - 0.5) * 15
    }));
  }, []);

  useFrame((state) => {
    if (particlesRef.current && audioData && isPlaying) {
      particles.forEach((particle: any, index: number) => {
        const mesh = particlesRef.current.children[index];
        if (mesh) {
          // Audio-reactive movement
          const audioValue = audioData[index % audioData.length] || 0;
          const audioInfluence = (audioValue / 255) * 2;

          mesh.position.y = particle.baseY + Math.sin(state.clock.elapsedTime * particle.speed + index) * (1 + audioInfluence);

          // Color based on audio intensity
          const intensity = audioValue / 255;
          mesh.material.color.setHSL(0.6 + intensity * 0.3, 0.8, 0.6);
        }
      });
    }
  });

  return (
    <group ref={particlesRef}>
      {particles.map((particle, index) => (
        <Sphere key={index} position={particle.position} args={[0.05, 8, 8]}>
          <meshStandardMaterial
            color="#4ecdc4"
            emissive="#4ecdc4"
            emissiveIntensity={0.5}
            transparent
            opacity={0.8}
          />
        </Sphere>
      ))}
    </group>
  );
}

// Main Music Visualizer Component
export default function MusicVisualizer3D({
  isPlaying = false,
  audioData,
  variant = 'bars'
}: MusicVisualizer3DProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  const renderVisualizer = () => {
    switch (variant) {
      case 'bars':
        return <AudioBars audioData={audioData} isPlaying={isPlaying} />;
      case 'orbs':
        return <PulsingOrbs audioData={audioData} isPlaying={isPlaying} />;
      case 'waves':
        return <WaveRings audioData={audioData} isPlaying={isPlaying} />;
      case 'particles':
        return <AudioParticles audioData={audioData} isPlaying={isPlaying} />;
      default:
        return <AudioBars audioData={audioData} isPlaying={isPlaying} />;
    }
  };

  return (
    <group>
      {/* Ambient lighting for music visualization */}
      <ambientLight intensity={0.3} />
      <pointLight position={[10, 10, 10]} intensity={0.8} color="#ff6b6b" />
      <pointLight position={[-10, -10, -10]} intensity={0.5} color="#4ecdc4" />

      {/* Main visualizer */}
      {renderVisualizer()}

      {/* Background enhancement for music mode */}
      {isPlaying && (
        <group>
          {/* Pulsing background */}
          <Sphere args={[50, 32, 32]}>
            <meshBasicMaterial
              color="#1a1a2e"
              transparent
              opacity={0.8}
            />
          </Sphere>

          {/* Rotating rings */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[25, 0.1, 16, 100]} />
            <meshStandardMaterial
              color="#00ffff"
              emissive="#00ffff"
              emissiveIntensity={0.1}
              transparent
              opacity={0.3}
            />
          </mesh>
        </group>
      )}
    </group>
  );
}