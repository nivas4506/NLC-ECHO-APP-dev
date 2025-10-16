'use client';

import { useRef, useEffect, useState } from 'react';

// Frame rate limiter hook
export function useFrameRateLimiter(targetFPS: number = 60) {
  const lastFrameTime = useRef(0);
  const frameInterval = useRef(1000 / targetFPS);

  const shouldRender = (currentTime: number) => {
    if (currentTime - lastFrameTime.current >= frameInterval.current) {
      lastFrameTime.current = currentTime;
      return true;
    }
    return false;
  };

  return { shouldRender };
}

// Adaptive frame rate controller based on performance
export function useAdaptiveFrameRate() {
  const [targetFPS, setTargetFPS] = useState(60);
  const frameTimes = useRef<number[]>([]);
  const lastAdjustment = useRef(0);

  useEffect(() => {
    const measurePerformance = () => {
      const now = performance.now();

      // Track frame times for the last 60 frames
      frameTimes.current.push(now);

      if (frameTimes.current.length > 60) {
        frameTimes.current.shift();
      }

      // Adjust FPS every 2 seconds
      if (now - lastAdjustment.current > 2000 && frameTimes.current.length >= 30) {
        const recentFrames = frameTimes.current.slice(-30);
        const avgFrameTime = recentFrames.reduce((acc, time, index) => {
          if (index === 0) return 0;
          return acc + (time - recentFrames[index - 1]);
        }, 0) / (recentFrames.length - 1);

        const currentFPS = 1000 / avgFrameTime;

        // Adjust target FPS based on performance
        if (currentFPS < 25 && targetFPS > 30) {
          setTargetFPS(30);
        } else if (currentFPS > 55 && targetFPS < 60) {
          setTargetFPS(60);
        }

        lastAdjustment.current = now;
      }
    };

    const interval = setInterval(measurePerformance, 100);
    return () => clearInterval(interval);
  }, [targetFPS]);

  return { targetFPS, frameRateLimiter: useFrameRateLimiter(targetFPS) };
}

// Throttle function for expensive operations
export function useThrottle<T extends (...args: any[]) => any>(
  callback: T,
  delay: number
): T {
  const lastCall = useRef(0);

  return ((...args: Parameters<T>) => {
    const now = Date.now();
    if (now - lastCall.current >= delay) {
      lastCall.current = now;
      return callback(...args);
    }
  }) as T;
}

// Debounce function for rapid events
export function useDebounce<T extends (...args: any[]) => any>(
  callback: T,
  delay: number
): T {
  const timeoutRef = useRef<NodeJS.Timeout>();

  return ((...args: Parameters<T>) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      callback(...args);
    }, delay);
  }) as T;
}