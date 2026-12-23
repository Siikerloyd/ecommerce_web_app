import { useMemo, useState } from "react";
import SneakerCanvas from "../components/SneakerCanvas";
import { AIR_FORCE_1, AIR_FORCE_1_FABRICS } from "../data/air-force-1";
import "./customizer.css";

const DEFAULT_COLORS = Object.fromEntries(
  AIR_FORCE_1.parts.map((part) => [part.material, part.color])
);

export default function Customizer() {
  const [selectedPartId, setSelectedPartId] = useState("upper");
  const [colors, setColors] = useState(DEFAULT_COLORS);
  const [fabricSelections, setFabricSelections] = useState({});

  const selectedPart = useMemo(
    () =>
      AIR_FORCE_1.parts.find((part) => part.id === selectedPartId) ??
      AIR_FORCE_1.parts[0],
    [selectedPartId]
  );

  const selectedColor = colors[selectedPart.material];
  const selectedFabricId = fabricSelections[selectedPart.material];
  const textures = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(fabricSelections)
          .map(([material, fabricId]) => [
            material,
            AIR_FORCE_1_FABRICS.find((fabric) => fabric.id === fabricId)
              ?.textureUrl,
          ])
          .filter(([, textureUrl]) => textureUrl)
      ),
    [fabricSelections]
  );

  function changeColor(event) {
    const color = event.target.value.toUpperCase();
    setFabricSelections((current) => {
      if (!current[selectedPart.material]) return current;

      const next = { ...current };
      delete next[selectedPart.material];
      return next;
    });

    setColors((current) => ({
      ...current,
      [selectedPart.material]: color,
    }));
  }

  function resetCustomizer() {
    setColors(DEFAULT_COLORS);
    setFabricSelections({});
  }

  function chooseFabric(fabricId) {
    setFabricSelections((current) => {
      if (current[selectedPart.material] === fabricId) return current;

      return {
        ...current,
        [selectedPart.material]: fabricId,
      };
    });
  }

  function removeFabric() {
    setFabricSelections((current) => {
      if (!current[selectedPart.material]) return current;

      const next = { ...current };
      delete next[selectedPart.material];
      return next;
    });
  }

  function addCustomizedShoe() {
    const customDesign = {
      productId: AIR_FORCE_1.id,
      name: AIR_FORCE_1.name,
      parts: colors,
      fabrics: fabricSelections,
    };

    console.log("Customized product:", customDesign);

    // Pass customDesign to your cart store or API here.
  }

  return (
    <main className="customizer-page">
      <section className="customizer-canvas">
        <SneakerCanvas
          modelUrl={AIR_FORCE_1.modelUrl}
          colors={colors}
          textures={textures}
        />
      </section>

      <aside className="customizer-panel">
        <header className="customizer-header">
          <div>
            <span className="customizer-eyebrow">loco_tns Custom Lab</span>
            <h1>{AIR_FORCE_1.name}</h1>
          </div>

          <button type="button" onClick={resetCustomizer}>
            Reset
          </button>
        </header>

        <div className="customizer-section">
          <h2>Parts</h2>

          <div className="part-list">
            {AIR_FORCE_1.parts.map((part) => (
              <button
                key={part.id}
                type="button"
                className={part.id === selectedPartId ? "active" : ""}
                onClick={() => setSelectedPartId(part.id)}
              >
                <span
                  className="part-swatch"
                  style={{ backgroundColor: colors[part.material] }}
                />
                {part.label}
              </button>
            ))}
          </div>
        </div>

        <div className="customizer-section">
          <h2>Color</h2>

          <label className="color-control">
            <input
              type="color"
              value={selectedColor}
              onChange={changeColor}
              aria-label={`Change ${selectedPart.label} color`}
            />

            <span>{selectedColor}</span>
          </label>
        </div>

        {selectedPart.supportsFabric && (
          <div className="customizer-section">
            <h2>Fabric</h2>
            <div
              className="fabric-options"
              role="group"
              aria-label={`${selectedPart.label} fabrics`}
            >
              {AIR_FORCE_1_FABRICS.map((fabric) => (
                <button
                  key={fabric.id}
                  type="button"
                  className={`fabric-option${selectedFabricId === fabric.id ? " active" : ""}`}
                  aria-label={`Select ${fabric.name}`}
                  aria-pressed={selectedFabricId === fabric.id}
                  onClick={() => chooseFabric(fabric.id)}
                >
                  <img src={fabric.previewUrl} alt="" loading="lazy" />
                  <span>{fabric.name}</span>
                </button>
              ))}
            </div>
            {selectedFabricId && (
              <button
                type="button"
                className="remove-fabric"
                onClick={removeFabric}
              >
                Use color
              </button>
            )}
          </div>
        )}

        <button
          type="button"
          className="add-customized-product"
          onClick={addCustomizedShoe}
        >
          Add customized shoe
        </button>

        <p className="model-credit">
          3D model by{" "}
          <a
            href="https://sketchfab.com/kirilldrac78"
            target="_blank"
            rel="noreferrer"
          >
            kirilldrac78
          </a>
          , licensed under CC BY 4.0.
        </p>
      </aside>
    </main>
  );
}