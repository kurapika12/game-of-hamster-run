import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { InstancedMesh, Object3D } from 'three';
import { useGameStore } from '../store';
import { EntityType, GameState } from '../types';

const NUM_ITEMS = 30;
const SPAWN_DISTANCE = -80;
const DESPAWN_Z = 10;

interface WorldItem {
  position: [number, number, number];
  type: EntityType;
  active: boolean;
  scale: number;
}

const World: React.FC = () => {
  const gameState = useGameStore((state) => state.gameState);
  const gameSpeed = useGameStore((state) => state.gameSpeed);
  const playerX = useGameStore((state) => state.playerX);
  const addScore = useGameStore((state) => state.addScore);
  const removeLife = useGameStore((state) => state.removeLife);
  const setGameSpeed = useGameStore((state) => state.setGameSpeed);
  const score = useGameStore((state) => state.score);

  // References for instanced meshes
  const boxMeshRef = useRef<InstancedMesh>(null);
  const carrotMeshRef = useRef<InstancedMesh>(null);
  const treeMeshRef = useRef<InstancedMesh>(null);
  
  // Dummy object for calculating matrices
  const dummy = useMemo(() => new Object3D(), []);

  // Game state held in refs for performance (avoiding re-renders on every frame)
  const itemsRef = useRef<WorldItem[]>([]);

  // Initialize pool
  if (itemsRef.current.length === 0) {
    for (let i = 0; i < NUM_ITEMS; i++) {
      itemsRef.current.push({
        position: [0, -100, 0], // Start hidden
        type: EntityType.DECORATION,
        active: false,
        scale: 1,
      });
    }
  }

  useFrame((state, delta) => {
    if (gameState !== GameState.PLAYING) return;

    // Speed progression
    if (score > 0 && score % 50 === 0) {
       // Gentle speed increase
       setGameSpeed(Math.min(30, gameSpeed + 0.01)); 
    }

    // Move items
    const moveDistance = gameSpeed * delta;
    const playerWorldX = playerX * 4.5; // Match mapping in Hamster.tsx

    itemsRef.current.forEach((item, index) => {
      if (item.active) {
        item.position[2] += moveDistance;

        // Collision Detection
        if (item.position[2] > -1 && item.position[2] < 1) {
          // Object is near player Z plane
          const dist = Math.abs(item.position[0] - playerWorldX);
          
          if (item.type === EntityType.OBSTACLE) {
            if (dist < 1.0) { // Hit Box
              item.active = false;
              item.position[1] = -100; // Hide
              removeLife();
            }
          } else if (item.type === EntityType.COLLECTIBLE) {
            if (dist < 1.0) { // Hit Carrot
              item.active = false;
              item.position[1] = -100;
              addScore(10);
            }
          }
        }

        // Despawn
        if (item.position[2] > DESPAWN_Z) {
          item.active = false;
          item.position[1] = -100;
        }
      }

      // --- Matrix Updates ---
      
      // 1. Prepare Active Matrix
      dummy.position.set(item.position[0], item.position[1], item.position[2]);
      dummy.scale.set(item.scale, item.scale, item.scale);
      dummy.rotation.set(0, 0, 0);
      
      // Spin animation for carrots
      if (item.type === EntityType.COLLECTIBLE && item.active) {
        dummy.rotation.y += state.clock.getElapsedTime();
      }
      
      dummy.updateMatrix();
      
      // Apply active matrix to the CORRECT mesh
      if (item.type === EntityType.OBSTACLE && boxMeshRef.current) {
        boxMeshRef.current.setMatrixAt(index, dummy.matrix);
      } else if (item.type === EntityType.COLLECTIBLE && carrotMeshRef.current) {
        carrotMeshRef.current.setMatrixAt(index, dummy.matrix);
      } else if (item.type === EntityType.DECORATION && treeMeshRef.current) {
        treeMeshRef.current.setMatrixAt(index, dummy.matrix);
      }

      // 2. Prepare Hidden Matrix for the other meshes at this index
      // If we don't do this, the other meshes (e.g. Box) will sit at (0,0,0) if initialized there
      dummy.position.set(0, -200, 0);
      dummy.scale.set(0, 0, 0);
      dummy.updateMatrix();

      // Apply hidden matrix to INCORRECT meshes
      if (item.type !== EntityType.OBSTACLE && boxMeshRef.current) {
        boxMeshRef.current.setMatrixAt(index, dummy.matrix);
      }
      if (item.type !== EntityType.COLLECTIBLE && carrotMeshRef.current) {
        carrotMeshRef.current.setMatrixAt(index, dummy.matrix);
      }
      if (item.type !== EntityType.DECORATION && treeMeshRef.current) {
        treeMeshRef.current.setMatrixAt(index, dummy.matrix);
      }
    });

    // Spawn Logic
    const inactiveItem = itemsRef.current.find(i => !i.active);
    
    // Spawn chance
    if (inactiveItem && Math.random() < 0.05) {
      const lanes = [-3, 0, 3];
      const lane = lanes[Math.floor(Math.random() * lanes.length)];
      
      const typeRoll = Math.random();
      let type = EntityType.DECORATION;
      let x = lane;
      let y = 0.5; // Box height center
      let scale = 1;

      if (Math.abs(lane) > 4) {
         type = EntityType.DECORATION;
      } else {
         if (typeRoll < 0.4) {
             type = EntityType.OBSTACLE;
             y = 0.5;
         } else if (typeRoll < 0.7) {
             type = EntityType.COLLECTIBLE;
             y = 0.5;
         } else {
             type = EntityType.DECORATION;
             x = (Math.random() > 0.5 ? 1 : -1) * (6 + Math.random() * 5); // Far left or right
             scale = 1 + Math.random();
         }
      }

      // Prevent overlapping spawns
      const tooClose = itemsRef.current.some(i => i.active && Math.abs(i.position[2] - SPAWN_DISTANCE) < 15 && Math.abs(i.position[0] - x) < 1);

      if (!tooClose) {
        inactiveItem.active = true;
        inactiveItem.type = type;
        inactiveItem.position = [x, y, SPAWN_DISTANCE];
        inactiveItem.scale = scale;
      }
    }

    // Force updates
    if (boxMeshRef.current) boxMeshRef.current.instanceMatrix.needsUpdate = true;
    if (carrotMeshRef.current) carrotMeshRef.current.instanceMatrix.needsUpdate = true;
    if (treeMeshRef.current) treeMeshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <>
      {/* Obstacles: Boxes */}
      <instancedMesh ref={boxMeshRef} args={[undefined, undefined, NUM_ITEMS]}>
        <boxGeometry args={[1.5, 1.5, 1.5]} />
        <meshStandardMaterial color="#8B4513" />
      </instancedMesh>

      {/* Collectibles: Carrots */}
      <instancedMesh ref={carrotMeshRef} args={[undefined, undefined, NUM_ITEMS]}>
        <coneGeometry args={[0.4, 1.5, 8]} />
        <meshStandardMaterial color="orange" />
      </instancedMesh>

      {/* Scenery: Trees */}
      <instancedMesh ref={treeMeshRef} args={[undefined, undefined, NUM_ITEMS]}>
        <sphereGeometry args={[2, 8, 8]} />
        <meshStandardMaterial color="#228B22" />
      </instancedMesh>
      
      {/* Road Plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -50]}>
        <planeGeometry args={[10, 200]} />
        <meshStandardMaterial color="#555" />
      </mesh>
      
      {/* Grass Plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, -50]}>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#7CFC00" />
      </mesh>
    </>
  );
};

export default World;