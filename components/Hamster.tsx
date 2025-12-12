import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Mesh, Group } from 'three';
import { useGameStore } from '../store';
import { GameState } from '../types';

export const HAMSTER_Y = 0.5;

const Hamster: React.FC = () => {
  const groupRef = useRef<Group>(null);
  const bodyRef = useRef<Mesh>(null);
  
  const playerX = useGameStore((state) => state.playerX);
  const gameState = useGameStore((state) => state.gameState);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;

    // Smooth lateral movement
    // Map input range [-1, 1] to world width [-3, 3]
    const targetX = playerX * 4.5; 
    groupRef.current.position.x += (targetX - groupRef.current.position.x) * 0.15;

    // Bobbing animation
    if (gameState === GameState.PLAYING) {
      const t = clock.getElapsedTime();
      groupRef.current.position.y = HAMSTER_Y + Math.sin(t * 15) * 0.1;
      
      // Rotate slightly when turning
      groupRef.current.rotation.z = (groupRef.current.position.x - targetX) * 0.2;
    }
  });

  return (
    <group ref={groupRef} position={[0, HAMSTER_Y, 0]}>
      {/* Body */}
      <mesh ref={bodyRef} castShadow receiveShadow position={[0, 0, 0]}>
        <capsuleGeometry args={[0.4, 0.8, 4, 8]} />
        <meshStandardMaterial color="#D2B48C" />
      </mesh>

      {/* Belly */}
      <mesh position={[0, 0, 0.35]}>
        <capsuleGeometry args={[0.3, 0.6, 4, 8]} />
        <meshStandardMaterial color="#FFE4C4" />
      </mesh>

      {/* Eyes */}
      <mesh position={[-0.15, 0.3, 0.35]}>
        <sphereGeometry args={[0.05, 16, 16]} />
        <meshStandardMaterial color="black" />
      </mesh>
      <mesh position={[0.15, 0.3, 0.35]}>
        <sphereGeometry args={[0.05, 16, 16]} />
        <meshStandardMaterial color="black" />
      </mesh>

      {/* Nose */}
      <mesh position={[0, 0.2, 0.45]}>
        <sphereGeometry args={[0.06, 16, 16]} />
        <meshStandardMaterial color="pink" />
      </mesh>

      {/* Ears */}
      <mesh position={[-0.3, 0.5, 0]}>
        <sphereGeometry args={[0.12, 16, 16]} />
        <meshStandardMaterial color="#8B4513" />
      </mesh>
      <mesh position={[0.3, 0.5, 0]}>
        <sphereGeometry args={[0.12, 16, 16]} />
        <meshStandardMaterial color="#8B4513" />
      </mesh>
      
      {/* Arms */}
      <mesh position={[-0.4, 0, 0]} rotation={[0, 0, -0.5]}>
        <capsuleGeometry args={[0.1, 0.4, 4, 8]} />
        <meshStandardMaterial color="#D2B48C" />
      </mesh>
      <mesh position={[0.4, 0, 0]} rotation={[0, 0, 0.5]}>
        <capsuleGeometry args={[0.1, 0.4, 4, 8]} />
        <meshStandardMaterial color="#D2B48C" />
      </mesh>
    </group>
  );
};

export default Hamster;