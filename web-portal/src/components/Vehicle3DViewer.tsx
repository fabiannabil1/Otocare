import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { Loader2 } from 'lucide-react';

interface Vehicle3DViewerProps {
  brand: string;
  model: string;
  isBike: boolean;
  rotationY?: number;
  isRotating?: boolean;
}

export const Vehicle3DViewer: React.FC<Vehicle3DViewerProps> = ({
  brand,
  model,
  isBike,
  rotationY = 0,
  isRotating = false,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Keep references to animate objects in requestAnimationFrame
  const sceneRef = useRef<THREE.Scene | null>(null);
  const modelRef = useRef<THREE.Group | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const targetRotationRef = useRef(0);
  const isRotatingRef = useRef(false);

  // Model loading source dynamically selected based on model property
  let modelPath: string | null = null;
  let useFallbackBike = false;

  const normalizedModel = (model || '').toLowerCase();
  if (normalizedModel.includes('vario') || normalizedModel === 'honda_vario_150_0') {
    modelPath = '/honda_vario_150_0/scene.gltf';
  } else if (normalizedModel.includes('ola') || normalizedModel === 'ola_electric_scooter_white_color') {
    modelPath = '/ola_electric_scooter_white_color/scene.gltf';
  } else if (normalizedModel === 'wireframe_bike') {
    useFallbackBike = true;
  } else if (normalizedModel === 'wireframe_car') {
    // Keep modelPath = null, will draw fallback car
  } else {
    // Fallback based on isBike
    if (isBike) {
      modelPath = '/honda_vario_150_0/scene.gltf';
    }
  }

  useEffect(() => {
    targetRotationRef.current = THREE.MathUtils.degToRad(rotationY);
  }, [rotationY]);

  useEffect(() => {
    isRotatingRef.current = isRotating;
  }, [isRotating]);

  useEffect(() => {
    if (!mountRef.current) return;

    setLoading(true);
    setError(null);

    const container = mountRef.current;
    const width = container.clientWidth || 300;
    const height = container.clientHeight || 280;

    // 1. Create Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // 2. Create Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0.9, 2.6);
    cameraRef.current = camera;

    // 3. Create WebGL Renderer with Antialiasing and Alpha Channel
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = ''; // Clear previous elements
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 4. Lighting Setup (Cinematic Dual-Tone Game Lobby Lighting)
    const ambientLight = new THREE.AmbientLight(0xffffff, 2.5); // Warm base ambient fill
    scene.add(ambientLight);

    // Hemisphere Light to provide natural skylight / ground reflections
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 2.0);
    hemiLight.position.set(0, 20, 0);
    scene.add(hemiLight);

    // Directional Light 1 (Overhead / Top-Front)
    const dirLight1 = new THREE.DirectionalLight(0xffffff, 2.5);
    dirLight1.position.set(0, 5, 2);
    dirLight1.castShadow = true;
    dirLight1.shadow.mapSize.width = 1024;
    dirLight1.shadow.mapSize.height = 1024;
    scene.add(dirLight1);

    // Directional Light 2 (Front-Right to lit vehicle face)
    const dirLight2 = new THREE.DirectionalLight(0xffffff, 2.0);
    dirLight2.position.set(4, 3, 5);
    scene.add(dirLight2);

    // Directional Light 3 (Front-Left to lit vehicle body)
    const dirLight3 = new THREE.DirectionalLight(0xffffff, 1.8);
    dirLight3.position.set(-4, 3, 5);
    scene.add(dirLight3);

    // Point Light Left (Neon Cyan side accent)
    const pointLightLeft = new THREE.PointLight(0x00f0ff, 5, 10);
    pointLightLeft.position.set(-3, 1, 1);
    scene.add(pointLightLeft);

    // Point Light Right (Neon Orange side accent)
    const pointLightRight = new THREE.PointLight(0xff6b2c, 7, 10);
    pointLightRight.position.set(3, 1, 1);
    scene.add(pointLightRight);

    // Under-model glow (Point Light directly below the pedestal center)
    const bottomGlow = new THREE.PointLight(0xff4d00, 3, 5);
    bottomGlow.position.set(0, 0.1, 0);
    scene.add(bottomGlow);

    // 5. Add Floor Pedestal (Grid lines)
    const gridHelper = new THREE.GridHelper(10, 20, 0xff4d00, 0x1f2d4d);
    gridHelper.position.y = 0.01;
    (gridHelper.material as THREE.Material).transparent = true;
    (gridHelper.material as THREE.Material).opacity = 0.25;
    scene.add(gridHelper);

    // 6. Loading Model / Wireframe Generation
    let activeModel: THREE.Group | null = null;
    let animationFrameId: number;

    if (modelPath) {
      // Load GLTF Model (Vario 150)
      const loader = new GLTFLoader();
      loader.load(
        modelPath,
        (gltf) => {
          activeModel = gltf.scene;

          // Adjust materials to support nice reflections and shadows
          activeModel.traverse((child) => {
            if ((child as THREE.Mesh).isMesh) {
              const mesh = child as THREE.Mesh;
              mesh.castShadow = true;
              mesh.receiveShadow = true;

              // Correct baked shadows transparency
              if (mesh.material) {
                const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
                materials.forEach((mat) => {
                  if (
                    mat.name.toLowerCase().includes('shadow') || 
                    mesh.name.toLowerCase().includes('shadow') || 
                    mat.name.toLowerCase().includes('plane') || 
                    mesh.name.toLowerCase().includes('plane')
                  ) {
                    mat.transparent = true;
                    mat.opacity = 0.5; // Soften the baked black shadow plane
                    mat.depthWrite = false; // Prevent clipping of the grid below
                  }
                });
              }
            }
          });

          // Center and Scale the loaded model
          const box = new THREE.Box3().setFromObject(activeModel);
          const center = box.getCenter(new THREE.Vector3());
          const size = box.getSize(new THREE.Vector3());

          // Center it horizontally
          activeModel.position.x = -center.x;
          activeModel.position.z = -center.z;

          // Scale to fit nicely (about 2.5 units wide/long max)
          const maxDim = Math.max(size.x, size.y, size.z);
          const scale = 2.5 / maxDim;
          activeModel.scale.setScalar(scale);

          // Position bottom at y = 0
          const scaledBox = new THREE.Box3().setFromObject(activeModel);
          const min = scaledBox.min;
          activeModel.position.y = -min.y;

          scene.add(activeModel);
          modelRef.current = activeModel;
          activeModel.rotation.y = targetRotationRef.current;
          setLoading(false);
        },
        undefined,
        (err) => {
          console.error('Error loading GLTF model:', err);
          setError('Gagal memuat model 3D. Menampilkan wireframe cadangan.');
          createFallbackWireframe();
        }
      );
    } else {
      // Create a beautiful procedural 3D Wireframe Car
      createFallbackWireframe();
    }

    function createFallbackWireframe() {
      // We will create a futuristic wireframe vehicle using Three.js Group
      const vehicleGroup = new THREE.Group();

      // Materials
      const wireframeMaterial = new THREE.LineBasicMaterial({
        color: 0xff6b2c,
        linewidth: 2,
        transparent: true,
        opacity: 0.8,
      });

      const blueWireframeMaterial = new THREE.LineBasicMaterial({
        color: 0x00f0ff,
        linewidth: 1,
        transparent: true,
        opacity: 0.6,
      });

      if (useFallbackBike) {
        // Motorcycle wireframe: 2 wheels (front and back)
        const wheelGeom = new THREE.CylinderGeometry(0.4, 0.4, 0.15, 12);
        wheelGeom.rotateX(Math.PI / 2);
        const wheelEdges = new THREE.EdgesGeometry(wheelGeom);

        // Front wheel
        const frontWheel = new THREE.LineSegments(wheelEdges, wireframeMaterial);
        frontWheel.position.set(-0.9, 0.4, 0);
        vehicleGroup.add(frontWheel);

        // Back wheel
        const backWheel = new THREE.LineSegments(wheelEdges, wireframeMaterial);
        backWheel.position.set(0.9, 0.4, 0);
        vehicleGroup.add(backWheel);

        // Main chassis frame box
        const frameGeometry = new THREE.BoxGeometry(1.2, 0.3, 0.4);
        const frameEdges = new THREE.EdgesGeometry(frameGeometry);
        const frameLine = new THREE.LineSegments(frameEdges, blueWireframeMaterial);
        frameLine.position.set(0, 0.6, 0);
        vehicleGroup.add(frameLine);

        // Handlebar diagonal line
        const barGeometry = new THREE.BoxGeometry(0.1, 0.8, 0.1);
        const barEdges = new THREE.EdgesGeometry(barGeometry);
        const barLine = new THREE.LineSegments(barEdges, wireframeMaterial);
        barLine.position.set(-0.5, 0.9, 0);
        barLine.rotation.z = -0.3;
        vehicleGroup.add(barLine);
      } else {
        // Car Body box vertices
        const bodyGeometry = new THREE.BoxGeometry(2.2, 0.5, 1.0);
        const bodyEdges = new THREE.EdgesGeometry(bodyGeometry);
        const bodyLine = new THREE.LineSegments(bodyEdges, wireframeMaterial);
        bodyLine.position.y = 0.45;
        vehicleGroup.add(bodyLine);

        // Car Cabin box vertices
        const cabinGeometry = new THREE.BoxGeometry(1.2, 0.4, 0.9);
        const cabinEdges = new THREE.EdgesGeometry(cabinGeometry);
        const cabinLine = new THREE.LineSegments(cabinEdges, blueWireframeMaterial);
        cabinLine.position.set(-0.2, 0.9, 0);
        vehicleGroup.add(cabinLine);

        // Wheels (four cylinders)
        const wheelGeom = new THREE.CylinderGeometry(0.3, 0.3, 0.25, 12);
        wheelGeom.rotateX(Math.PI / 2); // Rotate to stand like wheels
        const wheelEdges = new THREE.EdgesGeometry(wheelGeom);

        const positions = [
          [-0.7, 0.3, 0.55],   // Front Left
          [0.7, 0.3, 0.55],    // Back Left
          [-0.7, 0.3, -0.55],  // Front Right
          [0.7, 0.3, -0.55],   // Back Right
        ];

        positions.forEach(([x, y, z]) => {
          const wheelLine = new THREE.LineSegments(wheelEdges, wireframeMaterial);
          wheelLine.position.set(x, y, z);
          vehicleGroup.add(wheelLine);
        });
      }

      scene.add(vehicleGroup);
      modelRef.current = vehicleGroup;
      vehicleGroup.rotation.y = targetRotationRef.current;
      setLoading(false);
    }

    // 7. Animation Loop
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      if (modelRef.current) {
        const smoothing = isRotatingRef.current ? 0.35 : 0.16;
        modelRef.current.rotation.y = THREE.MathUtils.lerp(
          modelRef.current.rotation.y,
          targetRotationRef.current,
          smoothing
        );
      }

      renderer.render(scene, camera);
    };
    animate();

    // 8. Handle Resize
    const handleResize = () => {
      if (!mountRef.current || !rendererRef.current || !cameraRef.current) return;
      const w = mountRef.current.clientWidth;
      const h = mountRef.current.clientHeight;

      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);

      // Dispose resources
      renderer.dispose();
      scene.clear();
      container.innerHTML = '';
    };
  }, [modelPath, isBike]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      {/* Loading Overlay */}
      {loading && (
        <div style={{
          position: 'absolute',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '8px',
          color: '#ff6b2c',
          zIndex: 10
        }}>
          <Loader2 className="animate-spin" size={32} />
          <span style={{ fontSize: '0.8rem', fontFamily: 'monospace', fontWeight: 'bold' }}>LOADING 3D DATA...</span>
        </div>
      )}

      {/* 3D Canvas Mount Point */}
      <div
        ref={mountRef}
        style={{
          width: '100%',
          height: '100%',
          maxHeight: '350px',
          cursor: isRotating ? 'grabbing' : 'grab',
          touchAction: 'pan-y',
        }}
      />
    </div>
  );
};
