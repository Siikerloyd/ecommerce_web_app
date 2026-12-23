import { Component, Suspense, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import {
  Bounds,
  ContactShadows,
  Environment,
  OrbitControls,
  useProgress,
  useGLTF,
} from "@react-three/drei";

function Shoe({ modelUrl, colors }) {
  const { scene } = useGLTF(modelUrl);

  useEffect(() => {
    scene.traverse((object) => {
      if (!object.isMesh) return;

      object.material = object.material.clone();

      const selectedColor = colors[object.material.name];

      if (selectedColor) {
        object.material.color.set(selectedColor);
        object.material.needsUpdate = true;
      }
    });

    return () => {
      scene.traverse((object) => {
        if (object.isMesh) object.material.dispose();
      });
    };
  }, [scene, colors]);

  return (
    <primitive
      object={scene}
      rotation={[0, Math.PI, 0]}
    />
  );
}

class ModelErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

export default function SneakerCanvas({ modelUrl, colors }) {
  const { active, errors } = useProgress();
  const [modelError, setModelError] = useState(false);
  const hasLoadError = modelError || errors.some((url) => url === modelUrl);

  return (
    <>
      <Canvas
        className="customizer-three-canvas"
        style={{ width: "100%", height: "100%" }}
        dpr={[1, 2]}
        camera={{ position: [3, 2, 4], fov: 35 }}
      >
        <color attach="background" args={["#e9e4dc"]} />
        <Suspense fallback={null}>
          <Environment preset="studio" />
          <Bounds fit clip observe margin={1.4}>
            <ModelErrorBoundary onError={() => setModelError(true)}>
              <Shoe modelUrl={modelUrl} colors={colors} />
            </ModelErrorBoundary>
          </Bounds>
          <ContactShadows
            position={[0, -1, 0]}
            opacity={0.45}
            blur={2}
            far={2}
          />
          <OrbitControls
            makeDefault
            enableDamping
            minDistance={2.5}
            maxDistance={8}
            minPolarAngle={0.2}
            maxPolarAngle={Math.PI / 2}
          />
        </Suspense>
      </Canvas>
      {(active || hasLoadError) && (
        <div
          className="customizer-model-status"
          role={hasLoadError ? "alert" : "status"}
        >
          {hasLoadError
            ? "The 3D shoe could not be loaded. Check that the model file is available."
            : "Loading 3D shoe..."}
        </div>
      )}
    </>
  );
}