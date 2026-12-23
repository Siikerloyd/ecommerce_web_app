// src/features/customizer/data/air-force-1.js
const FABRIC_UPLOAD_PATH = "/uploads/fabric_uploads";

export const AIR_FORCE_1_FABRICS = [
  {
    id: "blue-patchwork",
    name: "Blue Patchwork",
    textureUrl: `${FABRIC_UPLOAD_PATH}/Gemini_Generated_Image_be6d3ed2f7747207.jpeg`,
    previewUrl: `${FABRIC_UPLOAD_PATH}/Gemini_Generated_Image_be6d3ed2f7747207-thumb.jpg`,
  },
  {
    id: "colorful-geometric",
    name: "Colorful Geometric",
    textureUrl: `${FABRIC_UPLOAD_PATH}/Gemini_Generated_Image_c630c58b897ec015.jpeg`,
    previewUrl: `${FABRIC_UPLOAD_PATH}/Gemini_Generated_Image_c630c58b897ec015-thumb.jpg`,
  },
  {
    id: "red-patchwork",
    name: "Red Patchwork",
    textureUrl: `${FABRIC_UPLOAD_PATH}/Gemini_Generated_Image_f8e510de51e41cf1.jpeg`,
    previewUrl: `${FABRIC_UPLOAD_PATH}/Gemini_Generated_Image_f8e510de51e41cf1-thumb.jpg`,
  },
];

export const AIR_FORCE_1 = {
  id: "air-force-1",
  name: "Nike Air Force 1 '07",
  modelUrl: "/models/air-force-1-fabric-uv.glb",
  parts: [
    { id: "upper", label: "Upper", material: "Fine_leather_black", color: "#E7E7E7", supportsFabric: true },
    { id: "laces", label: "Laces", material: "Hex_fabric_Cloth", color: "#D7D7D7" },
    { id: "lining", label: "Collar lining", material: "Fabric", color: "#E3E3E3", supportsFabric: true },
    { id: "logos", label: "Logos", material: "Fabric_Pattern_06", color: "#E7E7E7" },
    { id: "stitching", label: "Stitching", material: "Material.004", color: "#BCBCBC" },
    { id: "deubre", label: "Lace deubré", material: "Metal", color: "#C9CCD1" },
    { id: "midsole", label: "Midsole", material: "Material.001", color: "#E7E7E7" },
    { id: "outsole", label: "Outsole", material: "Material.002", color: "#E7E7E7" },
    { id: "rim", label: "Outsole rim", material: "Material.010", color: "#D6D6D6" },
    { id: "tread", label: "Tread", material: "Material.006", color: "#FFFFFF" },
  ],
};