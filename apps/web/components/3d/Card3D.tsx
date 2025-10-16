'use client';

import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

interface Card3DProps {
  position?: [number, number, number];
  title: string;
  content: string;
  icon?: string;
  color?: string;
  onClick?: () => void;
}

// Individual 3D Card Component
export function Card3D({
  position = [0, 0, 0],
  title,
  content,
  icon,
  color = '#00ffff',
  onClick
}: Card3DProps) {
  const meshRef = useRef<any>(null);
  const [hovered, setHovered] = useState(false);
  const [clicked, setClicked] = useState(false);

  useFrame((state) => {
    if (meshRef.current) {
      // Subtle floating animation
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 2 + position[0]) * 0.05;

      // Rotation based on hover state
      if (hovered) {
        meshRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 3) * 0.1;
        meshRef.current.rotation.x = Math.cos(state.clock.elapsedTime * 2) * 0.05;
      } else {
        meshRef.current.rotation.y *= 0.9; // Gradually return to original rotation
        meshRef.current.rotation.x *= 0.9;
      }
    }
  });

  const handleClick = () => {
    setClicked(!clicked);
    if (onClick) onClick();
  };

  const scale = clicked ? 1.1 : hovered ? 1.05 : 1;

  return (
    <group position={position}>
      <RoundedBox
        ref={meshRef}
        args={[3, 2, 0.2]} // width, height, depth
        radius={0.1}
        scale={scale}
        onClick={handleClick}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <meshStandardMaterial
          color={color}
          transparent
          opacity={0.1}
          roughness={0.2}
          metalness={0.8}
          emissive={color}
          emissiveIntensity={hovered ? 0.2 : 0.1}
        />
      </RoundedBox>

      {/* Card border glow */}
      <RoundedBox args={[3.2, 2.2, 0.1]} radius={0.1}>
        <meshBasicMaterial
          color={color}
          transparent
          opacity={hovered ? 0.3 : 0.1}
        />
      </RoundedBox>

      {/* Card content */}
      {icon && (
        <Text
          position={[0, 0.6, 0.15]}
          fontSize={0.3}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
        >
          {icon}
        </Text>
      )}

      <Text
        position={[0, 0.2, 0.15]}
        fontSize={0.15}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
        font="/fonts/inter-bold.woff"
      >
        {title}
      </Text>

      <Text
        position={[0, -0.3, 0.15]}
        fontSize={0.08}
        color="rgba(255, 255, 255, 0.8)"
        anchorX="center"
        anchorY="middle"
        maxWidth={2.5}
      >
        {content}
      </Text>

      {/* Interactive particles */}
      {hovered && (
        <group>
          {Array.from({ length: 8 }, (_, i) => {
            const angle = (i / 8) * Math.PI * 2;
            const radius = 1.8;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;

            return (
              <mesh key={i} position={[x, y, 0.2]}>
                <sphereGeometry args={[0.02, 8, 8]} />
                <meshBasicMaterial
                  color={color}
                  transparent
                  opacity={0.8}
                />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
}

// Card Grid Component for multiple cards
interface CardGrid3DProps {
  cards: Array<{
    title: string;
    content: string;
    icon?: string;
    color?: string;
    onClick?: () => void;
  }>;
  variant?: 'grid' | 'circle' | 'wave';
}

export function CardGrid3D({ cards, variant = 'grid' }: CardGrid3DProps) {
  return (
    <group>
      {cards.map((card, index) => {
        let position: [number, number, number] = [0, 0, 0];

        switch (variant) {
          case 'grid':
            const cols = Math.ceil(Math.sqrt(cards.length));
            const row = Math.floor(index / cols);
            const col = index % cols;
            position = [
              (col - (cols - 1) / 2) * 4,
              ((cols - 1) / 2 - row) * 3,
              0
            ];
            break;

          case 'circle':
            const angle = (index / cards.length) * Math.PI * 2;
            const radius = 5;
            position = [
              Math.cos(angle) * radius,
              Math.sin(angle) * radius,
              0
            ];
            break;

          case 'wave':
            const x = (index - (cards.length - 1) / 2) * 3;
            const y = Math.sin(index * 0.5) * 2;
            position = [x, y, 0];
            break;
        }

        return (
          <Card3D
            key={index}
            position={position}
            title={card.title}
            content={card.content}
            icon={card.icon}
            color={card.color}
            onClick={card.onClick}
          />
        );
      })}
    </group>
  );
}

// Profile-specific 3D Card
export function ProfileCard3D({ userProfile, stats }: any) {
  const cards = [
    {
      title: 'Tracks',
      content: `${stats.totalTracks} songs`,
      icon: '🎵',
      color: '#ff6b6b'
    },
    {
      title: 'Playlists',
      content: `${stats.playlistsCreated} created`,
      icon: '📋',
      color: '#4ecdc4'
    },
    {
      title: 'Listening Time',
      content: `${stats.hoursListened}h total`,
      icon: '⏰',
      color: '#45b7d1'
    },
    {
      title: 'Achievements',
      content: `${stats.achievements} unlocked`,
      icon: '🏆',
      color: '#ffd93d'
    }
  ];

  return (
    <group position={[0, 2, 0]}>
      <CardGrid3D cards={cards} variant="wave" />
    </group>
  );
}