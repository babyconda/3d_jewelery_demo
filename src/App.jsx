// App.jsx
import React, { Suspense, useState, useEffect } from "react";
import { RotateCcw, Move, ZoomIn } from "lucide-react";
import Scene3D from "./components/Scene3D";

export default function App() {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="bg-gray-800 min-h-screen gradient-radial overflow-hidden relative">
      <div className="absolute inset-0 gradient-spotlight pointer-events-none" />

      <header className="absolute top-0 left-0 right-0 z-10 p-6 md:p-10">
        <div
          className={`transition-all duration-1000 ${
            isLoaded ? "animate-fade-in" : "opacity-0"
          }`}
        >
          <h1 className="text-[#FFD700] font-display text-4xl md:text-5xl lg:text-6xl font-light tracking-wide text-gold">
            Kushagra
          </h1>
          <p className="text-muted-foreground text-sm md:text-base font-light tracking-[0.3em] uppercase mt-2">
            Fine Jewelry Collection
          </p>
        </div>
      </header>

      {/* Full-screen canvas container (important so Canvas gets real height) */}
      <main className="w-full h-screen">
        <Suspense
          fallback={
            <div className="h-full w-full flex items-center justify-center">
              Loading 3D...
            </div>
          }
        >
          <Scene3D />
        </Suspense>
      </main>

      {/* Bottom info panel */}
      <div
        className={`absolute bottom-0 left-0 right-0 z-10 p-6 md:p-10 transition-all duration-1000 delay-300 ${
          isLoaded ? "animate-slide-up" : "opacity-0 translate-y-10"
        }`}
      >
        <div className="max-w-4xl mx-auto text-center">
          <div className="flex flex-wrap items-center justify-center gap-6 md:gap-10 mb-8">
            <div className="flex items-center gap-2 text-muted-foreground">
              <RotateCcw className="text-[#FFD700] w-4 h-4" />
              <span className="text-xs tracking-widest uppercase">
                Drag to rotate
              </span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <ZoomIn className="text-[#FFD700] w-4 h-4" />
              <span className="text-xs tracking-widest uppercase">
                Scroll to zoom
              </span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Move className="text-[#FFD700] w-4 h-4" />
              <span className="text-xs tracking-widest uppercase">
                Auto-rotating
              </span>
            </div>
          </div>

          <h2 className="font-display text-2xl md:text-3xl text-foreground font-light mb-2">
            Golden Elegance Ring
          </h2>
          <p className="text-muted-foreground font-light text-sm md:text-base max-w-md mx-auto">
            Crafted with precision, this timeless piece embodies the essence of
            luxury and sophistication.
          </p>
        </div>
      </div>
    </div>
  );
}
