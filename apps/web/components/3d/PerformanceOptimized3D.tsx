'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';

interface PerformanceOptimized3DProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  mobileDisabled?: boolean;
}

// Hook to detect device capabilities
function useDeviceCapabilities() {
  const [capabilities, setCapabilities] = useState({
    isMobile: false,
    supportsWebGL: true,
    hasPerformanceIssues: false
  });

  useEffect(() => {
    const checkCapabilities = () => {
      const isMobile = window.innerWidth <= 768;
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      const supportsWebGL = !!gl;

      // Check performance indicators
      const hasPerformanceIssues = isMobile || !supportsWebGL || navigator.hardwareConcurrency <= 2;

      setCapabilities({
        isMobile,
        supportsWebGL,
        hasPerformanceIssues
      });
    };

    checkCapabilities();
    window.addEventListener('resize', checkCapabilities);

    return () => window.removeEventListener('resize', checkCapabilities);
  }, []);

  return capabilities;
}

// Performance monitoring component
function PerformanceMonitor({ children, onPerformanceIssue }: any) {
  const [frameCount, setFrameCount] = useState(0);
  const [lastTime, setLastTime] = useState(performance.now());
  const [fps, setFps] = useState(60);

  useEffect(() => {
    let animationId: number;

    const measureFPS = () => {
      setFrameCount(prev => prev + 1);

      const now = performance.now();
      if (now - lastTime >= 1000) {
        const currentFPS = Math.round((frameCount * 1000) / (now - lastTime));
        setFps(currentFPS);
        setFrameCount(0);
        setLastTime(now);

        // If FPS drops below 30, we have performance issues
        if (currentFPS < 30) {
          onPerformanceIssue(true);
        } else {
          onPerformanceIssue(false);
        }
      }

      animationId = requestAnimationFrame(measureFPS);
    };

    animationId = requestAnimationFrame(measureFPS);

    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, [lastTime, frameCount, onPerformanceIssue]);

  return (
    <>
      {children}
      {/* FPS Display (only in development) */}
      {process.env.NODE_ENV === 'development' && (
        <div style={{
          position: 'fixed',
          top: '10px',
          right: '10px',
          background: 'rgba(0, 0, 0, 0.7)',
          color: 'white',
          padding: '5px 10px',
          borderRadius: '5px',
          fontSize: '12px',
          zIndex: 1000
        }}>
          FPS: {fps}
        </div>
      )}
    </>
  );
}

// Main performance-optimized 3D wrapper
export default function PerformanceOptimized3D({
  children,
  fallback,
  mobileDisabled = true
}: PerformanceOptimized3DProps) {
  const { isMobile, supportsWebGL, hasPerformanceIssues } = useDeviceCapabilities();
  const [performanceIssue, setPerformanceIssue] = useState(false);

  // Disable 3D on mobile or when WebGL is not supported
  if ((mobileDisabled && isMobile) || !supportsWebGL) {
    return <>{fallback || null}</>;
  }

  // Show fallback if performance issues detected
  if (hasPerformanceIssues || performanceIssue) {
    return <>{fallback || null}</>;
  }

  return (
    <PerformanceMonitor onPerformanceIssue={setPerformanceIssue}>
      {children}
    </PerformanceMonitor>
  );
}

// Higher-order component for easy wrapping
export function withPerformanceOptimization<P extends object>(
  Component: React.ComponentType<P>,
  fallback?: React.ReactNode,
  mobileDisabled: boolean = true
) {
  return function OptimizedComponent(props: P) {
    return (
      <PerformanceOptimized3D fallback={fallback} mobileDisabled={mobileDisabled}>
        <Component {...props} />
      </PerformanceOptimized3D>
    );
  };
}

// Utility hook for 3D performance settings
export function use3DPerformanceSettings() {
  const { isMobile, hasPerformanceIssues } = useDeviceCapabilities();

  return {
    // Reduce quality settings for better performance
    particleCount: hasPerformanceIssues ? 500 : 1000,
    geometryDetail: hasPerformanceIssues ? 16 : 32,
    shadowMapSize: hasPerformanceIssues ? 1024 : 2048,
    enablePostProcessing: !isMobile && !hasPerformanceIssues,
    animationSpeed: hasPerformanceIssues ? 0.5 : 1
  };
}