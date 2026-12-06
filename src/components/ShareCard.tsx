import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";

import { drawShareCard, SHARE_HEIGHT, SHARE_WIDTH, type ShareCardData } from "@/lib/share-image";

/** 1080x1350 card drawn on a canvas; the same canvas is the preview and the exported PNG. */
export const ShareCard = forwardRef<HTMLCanvasElement | null, { data: ShareCardData; onReady: () => void }>(
  function ShareCard({ data, onReady }, ref) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    useImperativeHandle<HTMLCanvasElement | null, HTMLCanvasElement | null>(ref, () => canvasRef.current);

    useEffect(() => {
      let cancelled = false;
      const canvas = canvasRef.current;
      if (!canvas) return;
      void drawShareCard(canvas, data).then(() => {
        if (!cancelled) onReady();
      });
      return () => {
        cancelled = true;
      };
    }, [data, onReady]);

    return (
      <canvas
        ref={canvasRef}
        width={SHARE_WIDTH}
        height={SHARE_HEIGHT}
        role="img"
        aria-label={`Картичка с цитат от ${data.name}: ${data.quote}`}
        className="h-auto w-full rounded-3xl shadow-soft"
      />
    );
  },
);
