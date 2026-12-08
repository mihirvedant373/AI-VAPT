import React, { useRef, useMemo, useEffect, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

const PARTICLE_COUNT = 1500;
const CONNECTION_DISTANCE = 2.5;
const MOUSE_INFLUENCE_RADIUS = 5;
const EXPLOSION_FORCE = 8;

function ParticleNetwork() {
  const pointsRef = useRef<THREE.Points>(null);
  const linesRef = useRef<THREE.LineSegments>(null);
  const { mouse, viewport, camera } = useThree();
  
  // Custom arrays for positions and physics
  const [positions, velocities, basePositions, colors] = useMemo(() => {
    const pos = new Float32Array(PARTICLE_COUNT * 3);
    const vel = new Float32Array(PARTICLE_COUNT * 3);
    const base = new Float32Array(PARTICLE_COUNT * 3);
    const cols = new Float32Array(PARTICLE_COUNT * 3);
    
    // Antiscanner colors: Neon blue, Cyan, Purple, Orange
    const colorPalette = [
      new THREE.Color('#4285F4'),
      new THREE.Color('#06b6d4'),
      new THREE.Color('#a855f7'),
      new THREE.Color('#f97316')
    ];

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      // Spread across the screen
      pos[i * 3] = (Math.random() - 0.5) * 40; // x
      pos[i * 3 + 1] = (Math.random() - 0.5) * 30; // y
      pos[i * 3 + 2] = (Math.random() - 0.5) * 10; // z (depth)
      
      base[i * 3] = pos[i * 3];
      base[i * 3 + 1] = pos[i * 3 + 1];
      base[i * 3 + 2] = pos[i * 3 + 2];
      
      // Random subtle movement
      vel[i * 3] = (Math.random() - 0.5) * 0.02;
      vel[i * 3 + 1] = (Math.random() - 0.5) * 0.02;
      vel[i * 3 + 2] = (Math.random() - 0.5) * 0.01;
      
      const c = colorPalette[Math.floor(Math.random() * colorPalette.length)];
      cols[i * 3] = c.r;
      cols[i * 3 + 1] = c.g;
      cols[i * 3 + 2] = c.b;
    }
    return [pos, vel, base, cols];
  }, []);

  const [explosion, setExplosion] = useState({ active: false, x: 0, y: 0, time: 0 });

  useEffect(() => {
    const handleMouseClick = () => {
      // Map normalized mouse to 3D space loosely
      const vector = new THREE.Vector3(mouse.x, mouse.y, 0.5);
      vector.unproject(camera);
      const dir = vector.sub(camera.position).normalize();
      const distance = -camera.position.z / dir.z;
      const pos = camera.position.clone().add(dir.multiplyScalar(distance));
      
      setExplosion({ active: true, x: pos.x, y: pos.y, time: 1.0 });
    };
    window.addEventListener('click', handleMouseClick);
    return () => window.removeEventListener('click', handleMouseClick);
  }, [mouse, camera]);

  useFrame((state) => {
    if (!pointsRef.current || !linesRef.current) return;

    // Convert mouse to 3D world coordinates
    const vector = new THREE.Vector3(mouse.x, mouse.y, 0.5);
    vector.unproject(camera);
    const dir = vector.sub(camera.position).normalize();
    const distance = -camera.position.z / dir.z;
    const mouse3D = camera.position.clone().add(dir.multiplyScalar(distance));

    // Update explosion timer
    if (explosion.active) {
      explosion.time -= 0.02;
      if (explosion.time <= 0) setExplosion({ ...explosion, active: false });
    }

    const currentPositions = pointsRef.current.geometry.attributes.position.array as Float32Array;
    
    // Arrays for lines
    const linePositions = [];
    const lineColors = [];

    let vertexIndex = 0;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      
      // Basic drift
      currentPositions[i3] += velocities[i3];
      currentPositions[i3 + 1] += velocities[i3 + 1];
      currentPositions[i3 + 2] += velocities[i3 + 2];

      // Mouse Gravity / Repulsion
      const dx = currentPositions[i3] - mouse3D.x;
      const dy = currentPositions[i3 + 1] - mouse3D.y;
      const dz = currentPositions[i3 + 2] - mouse3D.z;
      const distToMouse = Math.sqrt(dx * dx + dy * dy + dz * dz);

      if (distToMouse < MOUSE_INFLUENCE_RADIUS) {
        const force = (MOUSE_INFLUENCE_RADIUS - distToMouse) / MOUSE_INFLUENCE_RADIUS;
        // Gravity attraction
        currentPositions[i3] -= dx * force * 0.02;
        currentPositions[i3 + 1] -= dy * force * 0.02;
      } else {
        // Return to base position slowly
        currentPositions[i3] += (basePositions[i3] - currentPositions[i3]) * 0.01;
        currentPositions[i3 + 1] += (basePositions[i3 + 1] - currentPositions[i3 + 1]) * 0.01;
        currentPositions[i3 + 2] += (basePositions[i3 + 2] - currentPositions[i3 + 2]) * 0.01;
      }

      // Explosion physics
      if (explosion.active) {
        const edx = currentPositions[i3] - explosion.x;
        const edy = currentPositions[i3 + 1] - explosion.y;
        const edist = Math.sqrt(edx * edx + edy * edy);
        
        if (edist < EXPLOSION_FORCE * explosion.time) {
          const eForce = (EXPLOSION_FORCE - edist) * explosion.time * 0.2;
          currentPositions[i3] += edx * eForce;
          currentPositions[i3 + 1] += edy * eForce;
        }
      }
      
      // Calculate connections ONLY for particles near the mouse to save performance
      if (distToMouse < MOUSE_INFLUENCE_RADIUS * 1.5) {
        for (let j = i + 1; j < PARTICLE_COUNT; j++) {
          const j3 = j * 3;
          
          const pdx = currentPositions[i3] - currentPositions[j3];
          const pdy = currentPositions[i3 + 1] - currentPositions[j3 + 1];
          const pdz = currentPositions[i3 + 2] - currentPositions[j3 + 2];
          const pdist = Math.sqrt(pdx * pdx + pdy * pdy + pdz * pdz);
          
          if (pdist < CONNECTION_DISTANCE) {
            // Add line segments
            linePositions.push(
              currentPositions[i3], currentPositions[i3 + 1], currentPositions[i3 + 2],
              currentPositions[j3], currentPositions[j3 + 1], currentPositions[j3 + 2]
            );
            
            // Fade lines out based on distance
            const alpha = 1.0 - (pdist / CONNECTION_DISTANCE);
            
            // Mix colors
            lineColors.push(
              colors[i3] * alpha, colors[i3 + 1] * alpha, colors[i3 + 2] * alpha,
              colors[j3] * alpha, colors[j3 + 1] * alpha, colors[j3 + 2] * alpha
            );
          }
        }
      }
    }

    pointsRef.current.geometry.attributes.position.needsUpdate = true;
    
    // Update lines dynamically
    linesRef.current.geometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
    linesRef.current.geometry.setAttribute('color', new THREE.Float32BufferAttribute(lineColors, 3));
  });

  return (
    <>
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={positions.length / 3}
            array={positions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={colors.length / 3}
            array={colors}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial 
          size={0.15} 
          vertexColors 
          transparent 
          opacity={0.8}
          sizeAttenuation={true}
          blending={THREE.AdditiveBlending}
        />
      </points>

      <lineSegments ref={linesRef}>
        <bufferGeometry />
        <lineBasicMaterial 
          vertexColors 
          transparent 
          opacity={0.4} 
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>
    </>
  );
}

export default function GlobalParticleNetwork() {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none">
      {/* Background gradients for cinematic feel */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#050505] via-[#0a0a1a] to-[#050505]"></div>
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#4285F4]/5 via-transparent to-transparent"></div>
      
      <Canvas camera={{ position: [0, 0, 15], fov: 60 }}>
        <ParticleNetwork />
      </Canvas>
    </div>
  );
}
