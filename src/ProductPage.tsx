import { products } from "./data/products";
import { mountPage } from "./mountPage";
import type { ModelRef } from "@webspatial/react-sdk";
import { useEffect, useRef, useState } from "react";
import Model3D from "./components/Model3D";
import useOrbit from "./components/useOrbit";

const productId = new URLSearchParams(window.location.search).get("id");
const orbitModes = ["stagemode", "css", "entityTransform"] as const;

type OrbitMode = (typeof orbitModes)[number];

type ModelGeometryRef = ModelRef & {
  readonly boundingBoxExtents: DOMPointReadOnly;
  readonly boundingBoxCenter: DOMPointReadOnly;
};

type ModelMetrics = {
  boundingBoxExtents: DOMPointReadOnly;
  boundingBoxCenter: DOMPointReadOnly;
  scale: DOMPointReadOnly;
};

export default function ProductPage() {
  const product = products.find((candidate) => candidate.id === productId);
  const modelRef = useRef<ModelGeometryRef>(null);
  const [orbitMode, setOrbitMode] = useState<OrbitMode>(orbitModes[0]);
  const [modelMetrics, setModelMetrics] = useState<ModelMetrics>();

  useOrbit(modelRef, orbitMode === "entityTransform");
  useEffect(() => {
    let mounted = true;
    const model = modelRef.current;
    model?.ready?.then(() => {
      if (!mounted) return;

      const { boundingBoxExtents, boundingBoxCenter, entityTransform } = model;
      // @TODO: Remove optional entityTransform once it's implemented
      const scale = new DOMPointReadOnly(
        Math.hypot(
          entityTransform?.m11,
          entityTransform?.m12,
          entityTransform?.m13,
        ),
        Math.hypot(
          entityTransform?.m21,
          entityTransform?.m22,
          entityTransform?.m23,
        ),
        Math.hypot(
          entityTransform?.m31,
          entityTransform?.m32,
          entityTransform?.m33,
        ),
      );
      setModelMetrics({ boundingBoxExtents, boundingBoxCenter, scale });
    });

    return () => {
      mounted = false;
    };
  }, [modelRef]);

  if (!product) {
    console.warn(`Product ${productId} not found`);
    return (location.href = "/");
  }
  return (
    <main>
      <title>{product.name}</title>
      <h1>{product.name}</h1>
      <Model3D
        className={orbitMode === "css" ? "model orbitCSS" : "model"}
        stagemode={orbitMode === "stagemode" ? "orbit" : "none"}
        src={product.model}
        poster={product.image}
        alt={product.name}
        ref={modelRef}
      />
      <article>
        <h2>Description</h2>
        <dl>
          <dt>
            <label htmlFor="orbit-mode">Orbit mode</label>
          </dt>
          <dd>
            <select
              id="orbit-mode"
              value={orbitMode}
              onChange={(e) => setOrbitMode(e.currentTarget.value as OrbitMode)}
            >
              {orbitModes.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </dd>
          <dt>Description</dt>
          <dd>{product.description}</dd>
          <dt>Price</dt>
          <dd>${product.price.toFixed(2)}</dd>
          <dt>Container size (px)</dt>
          <dd>
            ({modelRef?.current?.offsetWidth}, {modelRef?.current?.offsetHeight}
            )
          </dd>
          <dt>Extents (m SI)</dt>
          <dd>{formatVector(modelMetrics?.boundingBoxExtents)}</dd>
          <dt>Center</dt>
          <dd>{formatVector(modelMetrics?.boundingBoxCenter)}</dd>
          <dt>Scale</dt>
          <dd>{formatVector(modelMetrics?.scale)}</dd>
        </dl>
        <a href="/">Back to Store</a>
      </article>
    </main>
  );
}

function formatVector({ x, y, z }: DOMPointReadOnly = new DOMPointReadOnly()) {
  return `(x: ${x.toFixed(4)}, y: ${y.toFixed(4)}, z: ${z.toFixed(4)})`;
}

mountPage(<ProductPage />);
