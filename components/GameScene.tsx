import React from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, OrbitControls, PerspectiveCamera } from '@react-three/drei';
import Hamster from './Hamster';
import World from './World';

const GameScene: React.FC = () => {
  return (
    <div className="w-full h-screen">
      <Canvas shadows>
        <PerspectiveCamera makeDefault position={[0, 4, 8]} fov={60} rotation={[-0.2, 0, 0]} />
        
        {/* Environment */}
        <color attach="background" args={['#87CEEB']} />
        <fog attach="fog" args={['#87CEEB', 20, 90]} />
        
        <ambientLight intensity={0.6} />
        <directionalLight 
          position={[10, 20, 10]} 
          intensity={1} 
          castShadow 
          shadow-mapSize={[1024, 1024]} 
        />

        {/* Game Entities */}
        <Hamster />
        <World />

      </Canvas>
    </div>
  );
};

export default GameScene;