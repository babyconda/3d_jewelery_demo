// components/3d/Scene3D.jsx
import React, { useState, useCallback } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera } from "@react-three/drei";
import { ErrorBoundary } from "./ErrorBoundary";
import { RingModel } from "./RingModel";

export default function Scene3D() {
  const [isInteracting, setIsInteracting] = useState(false);
  const handleStart = useCallback(() => setIsInteracting(true), []);
  const handleEnd = useCallback(() => setIsInteracting(false), []);

  return (
    <div className="w-full h-full">
      <ErrorBoundary>
        <Canvas
          dpr={1}
          shadows={false}
          gl={{ antialias: false, powerPreference: "low-power" }}
          style={{ width: "100%", height: "100%", background: "transparent" }}
          onCreated={({ gl }) => {
            const canvas = gl.domElement || gl.getContext().canvas;
            if (canvas) {
              canvas.addEventListener("webglcontextlost", (e) => {
                console.warn("webgl context lost (canvas listener)", e);
              });
              canvas.addEventListener("webglcontextrestored", (e) => {
                console.warn("webgl context restored", e);
              });
            }
            console.log("Canvas ready");
          }}
        >
          <PerspectiveCamera makeDefault position={[0, 1, 4]} fov={50} />
          <OrbitControls
            enablePan={false}
            enableZoom
            onStart={handleStart}
            onEnd={handleEnd}
          />
          <RingModel url="/models/ring1.glb" isInteracting={isInteracting} />
          {/* trilogy_custom_engagement_ring */}
          {/* the_ring_for_my_mother */}
          {/* ring-diamonds */}
        </Canvas>
      </ErrorBoundary>
    </div>
  );
}
