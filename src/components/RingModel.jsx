import React, { useRef, useEffect, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Center } from "@react-three/drei";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";

const MAX_BYTES = 30 * 1024 * 1024;

function disposeMaterial(material) {
  if (!material) return;
  if (Array.isArray(material)) return material.forEach(disposeMaterial);

  const maps = [
    "map",
    "aoMap",
    "emissiveMap",
    "metalnessMap",
    "roughnessMap",
    "normalMap",
  ];
  maps.forEach((m) => {
    if (material[m]) {
      try {
        material[m].dispose();
      } catch (e) {
        console.error("Failed to dispose material map:", e);
      }
      material[m] = null;
    }
  });

  try {
    material.dispose();
  } catch (e) {
    console.error("Failed to dispose material:", e);
  }
}

function disposeMesh(mesh) {
  try {
    if (mesh.geometry && mesh.geometry.dispose) mesh.geometry.dispose();
    if (mesh.material) disposeMaterial(mesh.material);
  } catch (e) {
    console.error("Failed to dispose mesh:", e);
  }
}

function disposeScene(scene) {
  if (!scene) return;
  scene.traverse((child) => {
    if (child.isMesh) disposeMesh(child);
  });
}

export function RingModel({ url = "/models/ring1.glb", isInteracting }) {
  const groupRef = useRef();
  const [sceneObject, setSceneObject] = useState(null);
  const [error, setError] = useState(null);
  const [fileSize, setFileSize] = useState(null);
  const loadLockRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    let currentScene = null;

    async function headCheck() {
      try {
        const headResp = await fetch(url, { method: "HEAD" });
        if (!headResp.ok) {
          console.warn(
            "HEAD failed or not supported. status:",
            headResp.status
          );
          const rangeResp = await fetch(url, {
            method: "GET",
            headers: { Range: "bytes=0-2000" },
          });
          if (rangeResp.ok) {
            const len = rangeResp.headers.get("Content-Length");
            setFileSize(len ? Number(len) : null);
          }
        } else {
          const len = headResp.headers.get("Content-Length");
          setFileSize(len ? Number(len) : null);
        }
      } catch (e) {
        console.error("HEAD check failed:", e);
      }
    }

    (async () => {
      if (loadLockRef.current) {
        console.warn("Load already in progress, skipping duplicate request.");
        return;
      }
      loadLockRef.current = true;
      await headCheck();

      if (fileSize && fileSize > MAX_BYTES) {
        const human = `${(fileSize / (1024 * 1024)).toFixed(1)} MB`;
        setError(
          `Model is too large (${human}). Reduce textures/geometry and try again.`
        );
        loadLockRef.current = false;
        return;
      }

      try {
        console.log("Attempting to load GLB...");
        const loader = new GLTFLoader();
        const gltf = await loader.loadAsync(url);

        if (cancelled) {
          disposeScene(gltf.scene);
          loadLockRef.current = false;
          return;
        }

        try {
          const box = new THREE.Box3().setFromObject(gltf.scene);
          const size = new THREE.Vector3();
          box.getSize(size);
          const center = new THREE.Vector3();
          box.getCenter(center);
          console.log(
            "GLB bbox size:",
            size.toArray(),
            "center:",
            center.toArray()
          );
        } catch (e) {
          console.error("BBox compute failed:", e);
        }

        const textures = [];
        gltf.scene.traverse((child) => {
          if (child.isMesh && child.material) {
            const maps = [
              "map",
              "normalMap",
              "roughnessMap",
              "metalnessMap",
              "aoMap",
              "emissiveMap",
            ];
            maps.forEach((m) => {
              const mm = child.material[m];
              if (mm && mm.image)
                textures.push({
                  map: m,
                  w: mm.image.width,
                  h: mm.image.height,
                });
            });
          }
        });
        console.log("GLB textures:", textures);

        const clone = gltf.scene.clone(true);
        clone.traverse((child) => {
          if (child.isMesh) {
            if (child.material) disposeMaterial(child.material);
            child.material = new THREE.MeshStandardMaterial({
              color: new THREE.Color("#d4af37"),
              metalness: 1,
              roughness: 0.2,
            });
            child.castShadow = false;
            child.receiveShadow = false;
            child.material.needsUpdate = true;
          }
        });

        clone.scale.setScalar(0.03);

        if (currentScene) {
          try {
            disposeScene(currentScene);
          } catch (e) {
            console.error("Failed to dispose previous scene:", e);
          }
        }

        currentScene = clone;
        setSceneObject(clone);
        setError(null);
      } catch (err) {
        console.error("GLB load error:", err);
        setError(String(err));
        setSceneObject(null);
      } finally {
        loadLockRef.current = false;
      }
    })();

    return () => {
      cancelled = true;
      if (currentScene) {
        try {
          disposeScene(currentScene);
          currentScene = null;
        } catch (e) {
          console.error("Failed to dispose scene on unmount:", e);
        }
      }
    };
  }, [url]);

  useFrame((_, delta) => {
    if (groupRef.current && !isInteracting)
      groupRef.current.rotation.y += delta * 0.5;
  });

  if (error) {
    return (
      <group>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial />
        </mesh>
        {console.warn("RingModel error:", error)}
      </group>
    );
  }

  return (
    <>
      <ambientLight intensity={1.5} />
      <directionalLight
        position={[15, 15, 15]}
        intensity={1.5}
        castShadow={false}
      />
      <group ref={groupRef}>
        <Center>
          {sceneObject ? (
            <primitive object={sceneObject} />
          ) : (
            <mesh>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial />
            </mesh>
          )}
        </Center>
      </group>
    </>
  );
}
