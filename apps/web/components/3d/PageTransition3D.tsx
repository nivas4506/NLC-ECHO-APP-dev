'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sphere, Box } from '@react-three/drei';
import * as THREE from 'three';

interface PageTransition3DProps {
  children: React.ReactNode;
  transitionKey?: string;
}

// Transition effect component
function TransitionEffect({ isTransitioning, direction = 'in' }: any) {
  return (
    <>
      {/* Expanding sphere transition */}
      <Sphere args={[0.1, 32, 32]} position={[0, 0, 0]}>
        <meshBasicMaterial
          color="#00ffff"
          transparent
          opacity={isTransitioning ? 0.8 : 0}
        />
      </Sphere>

      {/* Particle burst effect */}
      {isTransitioning && (
        <group>
          {Array.from({ length: 20 }, (_, i) => {
            const angle = (i / 20) * Math.PI * 2;
            const radius = 2;
            return (
              <Sphere
                key={i}
                args={[0.05, 8, 8]}
                position={[
                  Math.cos(angle) * radius,
                  Math.sin(angle) * radius,
                  0
                ]}
              >
                <meshBasicMaterial
                  color="#4ecdc4"
                  transparent
                  opacity={0.6}
                />
              </Sphere>
            );
          })}
        </group>
      )}

      {/* Rotating cubes transition */}
      <group rotation={[0, 0, isTransitioning ? Math.PI * 2 : 0]}>
        {Array.from({ length: 8 }, (_, i) => (
          <Box
            key={i}
            args={[0.5, 0.5, 0.5]}
            position={[
              Math.cos((i / 8) * Math.PI * 2) * 3,
              Math.sin((i / 8) * Math.PI * 2) * 3,
              0
            ]}
          >
            <meshStandardMaterial
              color={`hsl(${(i / 8) * 360}, 70%, 60%)`}
              transparent
              opacity={isTransitioning ? 0.7 : 0}
              emissive={`hsl(${(i / 8) * 360}, 70%, 60%)`}
              emissiveIntensity={0.2}
            />
          </Box>
        ))}
      </group>
    </>
  );
}

// Portal effect for page transitions
function PortalTransition({ isActive, onComplete }: any) {
  const portalRef = useRef<any>(null);

  useFrame((state) => {
    if (portalRef.current && isActive) {
      portalRef.current.rotation.z += 0.05;

      // Complete transition after animation
      setTimeout(() => {
        onComplete();
      }, 2000);
    }
  });

  return (
    <group ref={portalRef}>
      {/* Portal rings */}
      {Array.from({ length: 3 }, (_, i) => (
        <mesh key={i} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2 + i * 0.5, 0.1, 16, 100]} />
          <meshStandardMaterial
            color="#00ffff"
            emissive="#00ffff"
            emissiveIntensity={0.5}
            transparent
            opacity={0.6}
          />
        </mesh>
      ))}

      {/* Portal interior */}
      <Sphere args={[1.8, 32, 32]}>
        <meshBasicMaterial
          color="#000000"
          transparent
          opacity={0.8}
        />
      </Sphere>
    </group>
  );
}

// Main page transition wrapper
export default function PageTransition3D({
  children,
  transitionKey
}: PageTransition3DProps) {
  const router = useRouter();
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [transitionDirection, setTransitionDirection] = useState<'in' | 'out'>('in');
  const [displayChildren, setDisplayChildren] = useState(children);

  useEffect(() => {
    const handleRouteChangeStart = () => {
      setTransitionDirection('out');
      setIsTransitioning(true);
    };

    const handleRouteChangeComplete = () => {
      setTransitionDirection('in');
      setTimeout(() => {
        setIsTransitioning(false);
      }, 1000);
    };

    router.events.on('routeChangeStart', handleRouteChangeStart);
    router.events.on('routeChangeComplete', handleRouteChangeComplete);

    return () => {
      router.events.off('routeChangeStart', handleRouteChangeStart);
      router.events.off('routeChangeComplete', handleRouteChangeComplete);
    };
  }, [router]);

  useEffect(() => {
    if (children !== displayChildren) {
      setDisplayChildren(children);
    }
  }, [children, displayChildren]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {/* Main content */}
      <div style={{
        opacity: isTransitioning && transitionDirection === 'out' ? 0 : 1,
        transform: `scale(${isTransitioning && transitionDirection === 'out' ? 0.95 : 1})`,
        transition: 'opacity 0.5s ease-in-out, transform 0.5s ease-in-out'
      }}>
        {displayChildren}
      </div>

      {/* 3D Transition overlay */}
      {isTransitioning && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          zIndex: 9999,
          pointerEvents: 'none'
        }}>
          <Canvas
            camera={{ position: [0, 0, 5], fov: 75 }}
            style={{ background: 'transparent' }}
          >
            <ambientLight intensity={0.5} />
            <pointLight position={[10, 10, 10]} intensity={0.8} color="#00ffff" />

            <TransitionEffect
              isTransitioning={isTransitioning}
              direction={transitionDirection}
            />
          </Canvas>
        </div>
      )}
    </div>
  );
}

// Hook for manual transition control
export function usePageTransition() {
  const [isTransitioning, setIsTransitioning] = useState(false);

  const startTransition = () => {
    setIsTransitioning(true);
    setTimeout(() => setIsTransitioning(false), 2000);
  };

  return { isTransitioning, startTransition };
}