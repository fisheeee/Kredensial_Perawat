"use client";
import { useEffect, useRef } from "react";
import SignaturePad from "react-signature-canvas";

const SignatureCanvas = ({ width, height, onEnd }) => {
  const sigPadRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    if (sigPadRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");

      ctx.lineWidth = 2;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.strokeStyle = "#000000";

      canvas.style.touchAction = "none";
      canvas.style.msTouchAction = "none";
    }
  }, []);

  return (
    <div className="relative" style={{ width, height }}>
      <SignaturePad
        ref={sigPadRef}
        canvasProps={{
          width,
          height,
          className:
            "border border-gray-300 rounded-md bg-white w-full absolute top-0 left-0",
          ref: canvasRef,
        }}
        onEnd={onEnd}
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          border: "1px dashed rgba(0,0,0,0.1)",
          borderRadius: "0.375rem",
        }}
      />
    </div>
  );
};

export default SignatureCanvas;
