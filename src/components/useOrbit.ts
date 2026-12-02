import type { ModelRef } from "@webspatial/react-sdk";
import { type RefObject, useEffect } from "react";

const ROTATION_DEGREES_PER_S = 30;

export default function useOrbit(
  modelRef: RefObject<ModelRef | null>,
  animateEntity: boolean,
) {
  useEffect(() => {
    const model = modelRef.current;
    if (!animateEntity || !model) return;

    let frame: number;
    let startTime: DOMHighResTimeStamp | undefined;
    let baseTransform: DOMMatrixReadOnly | undefined;

    const animate = (timestamp: DOMHighResTimeStamp) => {
      startTime ??= timestamp;
      baseTransform ??= model.entityTransform;
      const angle = (ROTATION_DEGREES_PER_S * (timestamp - startTime)) / 1000;
      const newTransform = DOMMatrix.fromMatrix(baseTransform);
      model.entityTransform = newTransform.rotateSelf(0, angle % 360, 0);
      frame = requestAnimationFrame(animate);
    };

    frame = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frame);
      if (baseTransform) model.entityTransform = baseTransform;
    };
  }, [animateEntity, modelRef]);
}
