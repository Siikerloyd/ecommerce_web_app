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
import { SRGBColorSpace, TextureLoader } from "three";

function Shoe({ modelUrl, colors, textures }) {
  const { scene } = useGLTF(modelUrl);

  useEffect(() => {
    const originalMaterials = [];

    scene.traverse((object) => {
      if (!object.isMesh) return;

      const originalMaterial = object.material;
      const clonedMaterial = Array.isArray(originalMaterial)
        ? originalMaterial.map((material) => material.clone())
        : originalMaterial.clone();

      object.material = clonedMaterial;
      originalMaterials.push({ object, originalMaterial, clonedMaterial });
    });

    return () => {
      originalMaterials.forEach(({ object, originalMaterial, clonedMaterial }) => {
        object.material = originalMaterial;
        const materials = Array.isArray(clonedMaterial)
          ? clonedMaterial
          : [clonedMaterial];
        materials.forEach((material) => material.dispose());
      });
    };
  }, [scene]);

  useEffect(() => {
    scene.traverse((object) => {
      if (!object.isMesh) return;

      const materials = Array.isArray(object.material)
        ? object.material
        : [object.material];

      materials.forEach((material) => {
        const color = textures[material.name]
          ? "#ffffff"
          : colors[material.name] ?? "#ffffff";
        material.color.set(color);
      });
    });
  }, [scene, colors, textures]);

  useEffect(() => {
    const loader = new TextureLoader();
    const materialsByUrl = new Map();
    const loadedTextures = [];
    let cancelled = false;

    scene.traverse((object) => {
      if (!object.isMesh) return;

      const materials = Array.isArray(object.material)
        ? object.material
        : [object.material];

      materials.forEach((material) => {
        const textureUrl = textures[material.name];
        const baseMapKey = "customizerBaseMap";
        if (!(baseMapKey in material.userData)) {
          material.userData[baseMapKey] = material.map;
        }

        material.map = textureUrl ? null : material.userData[baseMapKey];
        material.needsUpdate = true;

        if (!textureUrl) return;
        if (!materialsByUrl.has(textureUrl)) materialsByUrl.set(textureUrl, []);
        materialsByUrl.get(textureUrl).push(material);
      });
    });

    materialsByUrl.forEach((materials, textureUrl) => {
      loader.load(textureUrl, (texture) => {
        if (cancelled) {
          texture.dispose();
          return;
        }

        texture.colorSpace = SRGBColorSpace;
        texture.channel = 1;
        loadedTextures.push(texture);
        materials.forEach((material) => {
          material.map = texture;
          material.needsUpdate = true;
        });
      });
    });

    return () => {
      cancelled = true;
      loadedTextures.forEach((texture) => texture.dispose());
    };
  }, [scene, textures]);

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

export default function SneakerCanvas({ modelUrl, colors, textures }) {
  const { active, errors } = useProgress();
  const [modelError, setModelError] = useState(false);
  const hasLoadError = modelError || errors.some((url) => url === modelUrl);

  return (
    <>
      <Canvas
        className="customizer-three-canvas"
        style={{ width: "100%", height: "100%" }}
        frameloop="demand"
        dpr={[1, 1.5]}
        camera={{ position: [3, 2, 4], fov: 35 }}
      >
        <color attach="background" args={["#191613"]} />
        <Suspense fallback={null}>
          <Environment preset="studio" />
          <Bounds fit clip observe margin={1.4}>
            <ModelErrorBoundary onError={() => setModelError(true)}>
              <Shoe modelUrl={modelUrl} colors={colors} textures={textures} />
            </ModelErrorBoundary>
          </Bounds>
          <ContactShadows
            position={[0, -1, 0]}
            opacity={0.45}
            blur={2}
            far={2}
            resolution={256}
            frames={1}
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