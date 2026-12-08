import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Stars, Float, Sparkles, OrbitControls, useTexture } from '@react-three/drei';
import * as THREE from 'three';

function RotatingLogoSphere() {
  const meshRef = useRef<THREE.Mesh>(null);
  const texture = useTexture('/logo.png');

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.getElapsedTime() * 0.15;
      meshRef.current.rotation.x = Math.sin(state.clock.getElapsedTime() * 0.2) * 0.1;
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
      <mesh ref={meshRef} scale={2.5}>
        <sphereGeometry args={[1, 64, 64]} />
        <meshStandardMaterial 
          map={texture} 
          transparent 
          roughness={0.2}
          metalness={0.8}
          side={THREE.DoubleSide}
        />
      </mesh>
      
      {/* Outer tech wireframe shell */}
      <mesh scale={2.6}>
        <icosahedronGeometry args={[1, 3]} />
        <meshBasicMaterial color="#4285F4" wireframe transparent opacity={0.1} />
      </mesh>
    </Float>
  );
}

export default function HeroScene() {
  return (
    <div className="absolute inset-0 z-0 w-full h-full pointer-events-none">
      <Canvas camera={{ position: [0, 0, 8], fov: 45 }}>
        {/* Cinematic Lighting */}
        <ambientLight intensity={0.2} />
        
        {/* Cold blue light from top left */}
        <directionalLight position={[-10, 10, 5]} intensity={2} color="#4285F4" />
        
        {/* Orange fire glow from bottom right */}
        <pointLight position={[5, -5, 2]} intensity={5} color="#f97316" distance={20} />
        
        {/* Subtle cyan back light */}
        <spotLight position={[0, 0, -10]} intensity={2} color="#06b6d4" />

        <React.Suspense fallback={null}>
          <RotatingLogoSphere />
        </React.Suspense>
        
        <Sparkles count={200} scale={12} size={1.5} speed={0.4} opacity={0.3} color="#4285F4" />
        <Stars radius={100} depth={50} count={3000} factor={4} saturation={0} fade speed={1} />
        
        <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.5} />
      </Canvas>
    </div>
  );
}
