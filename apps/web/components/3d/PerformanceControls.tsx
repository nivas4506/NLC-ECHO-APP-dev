'use client';

import React, { useState, useEffect } from 'react';

interface PerformanceSettings {
  particleCount: number;
  geometryDetail: number;
  enableAnimations: boolean;
  enableParticles: boolean;
  maxFPS: number;
}

interface PerformanceControlsProps {
  onSettingsChange?: (settings: PerformanceSettings) => void;
  defaultSettings?: Partial<PerformanceSettings>;
}

// Performance presets for different quality levels
const PERFORMANCE_PRESETS = {
  low: {
    particleCount: 200,
    geometryDetail: 16,
    enableAnimations: false,
    enableParticles: false,
    maxFPS: 30
  },
  medium: {
    particleCount: 500,
    geometryDetail: 24,
    enableAnimations: true,
    enableParticles: true,
    maxFPS: 60
  },
  high: {
    particleCount: 1000,
    geometryDetail: 32,
    enableAnimations: true,
    enableParticles: true,
    maxFPS: 60
  },
  ultra: {
    particleCount: 2000,
    geometryDetail: 64,
    enableAnimations: true,
    enableParticles: true,
    maxFPS: 60
  }
};

export default function PerformanceControls({
  onSettingsChange,
  defaultSettings = {}
}: PerformanceControlsProps) {
  const [settings, setSettings] = useState<PerformanceSettings>({
    ...PERFORMANCE_PRESETS.medium,
    ...defaultSettings
  });
  const [showControls, setShowControls] = useState(false);
  const [fps, setFps] = useState(60);
  const [isOverloaded, setIsOverloaded] = useState(false);

  // Monitor FPS and adjust settings automatically
  useEffect(() => {
    let frameCount = 0;
    let lastTime = performance.now();

    const monitorFPS = () => {
      frameCount++;
      const now = performance.now();

      if (now - lastTime >= 1000) {
        const currentFPS = Math.round((frameCount * 1000) / (now - lastTime));
        setFps(currentFPS);

        // Auto-adjust if performance is poor
        if (currentFPS < 25 && !isOverloaded) {
          setIsOverloaded(true);
          handleAutoOptimize();
        } else if (currentFPS > 50 && isOverloaded) {
          setIsOverloaded(false);
        }

        frameCount = 0;
        lastTime = now;
      }

      requestAnimationFrame(monitorFPS);
    };

    const animationId = requestAnimationFrame(monitorFPS);
    return () => cancelAnimationFrame(animationId);
  }, [isOverloaded]);

  const handleAutoOptimize = () => {
    const optimizedSettings = {
      ...settings,
      particleCount: Math.max(100, settings.particleCount * 0.5),
      geometryDetail: Math.max(16, settings.geometryDetail * 0.7),
      enableParticles: settings.particleCount > 300 ? false : settings.enableParticles
    };

    setSettings(optimizedSettings);
    onSettingsChange?.(optimizedSettings);
  };

  const updateSetting = <K extends keyof PerformanceSettings>(
    key: K,
    value: PerformanceSettings[K]
  ) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    onSettingsChange?.(newSettings);
  };

  const applyPreset = (presetKey: keyof typeof PERFORMANCE_PRESETS) => {
    const preset = PERFORMANCE_PRESETS[presetKey];
    setSettings(preset);
    onSettingsChange?.(preset);
  };

  return (
    <>
      {/* Performance Toggle Button */}
      <button
        onClick={() => setShowControls(!showControls)}
        style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          zIndex: 1000,
          padding: '10px 15px',
          background: isOverloaded
            ? 'rgba(255, 107, 107, 0.8)'
            : 'rgba(0, 255, 255, 0.8)',
          border: '1px solid rgba(255, 255, 255, 0.3)',
          borderRadius: '25px',
          color: '#ffffff',
          cursor: 'pointer',
          fontSize: '12px',
          backdropFilter: 'blur(10px)',
          transition: 'all 0.3s ease'
        }}
      >
        ⚡ {fps} FPS {isOverloaded && '🔴'}
      </button>

      {/* Performance Controls Panel */}
      {showControls && (
        <div style={{
          position: 'fixed',
          top: '60px',
          right: '20px',
          width: '300px',
          background: 'rgba(0, 0, 0, 0.9)',
          border: '1px solid rgba(0, 255, 255, 0.3)',
          borderRadius: '15px',
          padding: '20px',
          color: '#ffffff',
          zIndex: 999,
          backdropFilter: 'blur(20px)'
        }}>
          <h3 style={{ margin: '0 0 15px 0', color: '#00ffff' }}>
            🎛️ 3D Performance Controls
          </h3>

          {/* Current FPS Display */}
          <div style={{ marginBottom: '15px', fontSize: '12px', opacity: 0.8 }}>
            Current FPS: <span style={{ color: fps < 30 ? '#ff6b6b' : '#4ade80' }}>{fps}</span>
          </div>

          {/* Quality Presets */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '12px' }}>
              Quality Preset:
            </label>
            <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
              {Object.keys(PERFORMANCE_PRESETS).map((preset) => (
                <button
                  key={preset}
                  onClick={() => applyPreset(preset as keyof typeof PERFORMANCE_PRESETS)}
                  style={{
                    padding: '5px 10px',
                    background: settings.particleCount === PERFORMANCE_PRESETS[preset as keyof typeof PERFORMANCE_PRESETS].particleCount
                      ? 'rgba(0, 255, 255, 0.3)'
                      : 'rgba(255, 255, 255, 0.1)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    borderRadius: '15px',
                    color: '#ffffff',
                    cursor: 'pointer',
                    fontSize: '11px'
                  }}
                >
                  {preset.charAt(0).toUpperCase() + preset.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Individual Controls */}
          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '12px' }}>
              Particle Count: {settings.particleCount}
            </label>
            <input
              type="range"
              min="100"
              max="2000"
              step="100"
              value={settings.particleCount}
              onChange={(e) => updateSetting('particleCount', parseInt(e.target.value))}
              style={{ width: '100%' }}
            />
          </div>

          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '12px' }}>
              Geometry Detail: {settings.geometryDetail}
            </label>
            <input
              type="range"
              min="16"
              max="64"
              step="8"
              value={settings.geometryDetail}
              onChange={(e) => updateSetting('geometryDetail', parseInt(e.target.value))}
              style={{ width: '100%' }}
            />
          </div>

          {/* Toggle Controls */}
          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px' }}>
              <input
                type="checkbox"
                checked={settings.enableAnimations}
                onChange={(e) => updateSetting('enableAnimations', e.target.checked)}
              />
              Enable Animations
            </label>
          </div>

          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px' }}>
              <input
                type="checkbox"
                checked={settings.enableParticles}
                onChange={(e) => updateSetting('enableParticles', e.target.checked)}
              />
              Enable Particles
            </label>
          </div>

          {/* Auto-optimize Button */}
          {isOverloaded && (
            <button
              onClick={handleAutoOptimize}
              style={{
                width: '100%',
                padding: '10px',
                background: 'rgba(255, 107, 107, 0.3)',
                border: '1px solid #ff6b6b',
                borderRadius: '8px',
                color: '#ff6b6b',
                cursor: 'pointer',
                fontSize: '12px',
                marginTop: '10px'
              }}
            >
              🔧 Auto-Optimize Performance
            </button>
          )}

          {/* Close Button */}
          <button
            onClick={() => setShowControls(false)}
            style={{
              position: 'absolute',
              top: '10px',
              right: '10px',
              background: 'none',
              border: 'none',
              color: '#ffffff',
              cursor: 'pointer',
              fontSize: '16px'
            }}
          >
            ✕
          </button>
        </div>
      )}
    </>
  );
}

// Hook for accessing performance settings in 3D components
export function usePerformanceSettings() {
  const [settings, setSettings] = useState<PerformanceSettings>(PERFORMANCE_PRESETS.medium);

  const updateSettings = (newSettings: PerformanceSettings) => {
    setSettings(newSettings);
  };

  return { settings, updateSettings };
}