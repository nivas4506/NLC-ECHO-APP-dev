'use client';

import React from 'react';

interface NavigationOverlayProps {
  isVisible?: boolean;
  onNavigate?: (path: string) => void;
  currentPage?: string;
  className?: string;
}

export default function NavigationOverlay({
  isVisible = true,
  onNavigate,
  className = ""
}: NavigationOverlayProps) {
  if (!isVisible) return null;

  const handleNavigation = (path: string) => {
    if (onNavigate) {
      onNavigate(path);
    }
  };

  return (
    <div className={`navigation-overlay ${className}`}>
      <div className="nav-container">
        <div className="nav-item" onClick={() => handleNavigation('/')}>
          <span className="nav-icon">🏠</span>
          <span className="nav-label">Home</span>
        </div>
        <div className="nav-item" onClick={() => handleNavigation('/music')}>
          <span className="nav-icon">🎵</span>
          <span className="nav-label">Music</span>
        </div>
        <div className="nav-item" onClick={() => handleNavigation('/3d')}>
          <span className="nav-icon">🌐</span>
          <span className="nav-label">3D</span>
        </div>
        <div className="nav-item" onClick={() => handleNavigation('/profile')}>
          <span className="nav-icon">👤</span>
          <span className="nav-label">Profile</span>
        </div>
      </div>

      <style jsx>{`
        .navigation-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.8);
          backdrop-filter: blur(10px);
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0;
          animation: fadeIn 0.3s ease-in-out forwards;
        }

        .nav-container {
          display: flex;
          flex-direction: column;
          gap: 2rem;
          padding: 2rem;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 20px;
          border: 1px solid rgba(255, 255, 255, 0.2);
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
        }

        .nav-item {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem 2rem;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 15px;
          cursor: pointer;
          transition: all 0.3s ease;
          border: 1px solid rgba(255, 255, 255, 0.1);
        }

        .nav-item:hover {
          background: rgba(255, 255, 255, 0.1);
          transform: translateX(10px);
          border-color: rgba(255, 255, 255, 0.3);
        }

        .nav-icon {
          font-size: 1.5rem;
          filter: drop-shadow(0 0 10px currentColor);
        }

        .nav-label {
          font-size: 1.2rem;
          font-weight: 500;
          color: white;
          text-shadow: 0 0 10px rgba(255, 255, 255, 0.5);
        }

        @keyframes fadeIn {
          to {
            opacity: 1;
          }
        }

        @media (max-width: 768px) {
          .nav-container {
            gap: 1rem;
            padding: 1rem;
          }

          .nav-item {
            padding: 0.8rem 1.5rem;
          }

          .nav-icon {
            font-size: 1.2rem;
          }

          .nav-label {
            font-size: 1rem;
          }
        }
      `}</style>
    </div>
  );
}