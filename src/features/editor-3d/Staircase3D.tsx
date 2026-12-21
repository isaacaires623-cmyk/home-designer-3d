"use client";

import { useMemo } from "react";
import type { Staircase } from "@/core/geometry/types";
import { getMaterialById } from "@/core/materials/catalog";

interface Staircase3DProps {
  stair: Staircase;
  elevation: number;
  isSelected: boolean;
  onSelect: () => void;
}

export function Staircase3D({
  stair,
  elevation,
  isSelected,
  onSelect,
}: Staircase3DProps) {
  const mat = getMaterialById(stair.materialId ?? "madeira-carvalho");
  const treadColor = isSelected ? "#FF7518" : mat.color;

  const stepsData = useMemo(() => {
    const count = Math.max(4, Math.min(28, stair.steps));
    const stepH = stair.height / count;
    const list: {
      x: number;
      y: number;
      z: number;
      w: number;
      d: number;
      rotY: number;
    }[] = [];

    if (stair.type === "straight") {
      const stepD = stair.length / count;
      for (let i = 0; i < count; i++) {
        list.push({
          x: 0,
          y: stepH * (i + 0.5),
          z: -stair.length / 2 + stepD * (i + 0.5),
          w: stair.width,
          d: stepD + 0.02,
          rotY: 0,
        });
      }
    } else if (stair.type === "l_shape") {
      const firstHalf = Math.floor(count / 2);
      const secondHalf = count - firstHalf;
      const run1 = Math.max(1.0, stair.length - stair.width);
      const stepD1 = run1 / Math.max(1, firstHalf);
      const stepD2 = run1 / Math.max(1, secondHalf);

      for (let i = 0; i < firstHalf; i++) {
        list.push({
          x: -stair.width / 2,
          y: stepH * (i + 0.5),
          z: -stair.length / 2 + stepD1 * (i + 0.5),
          w: stair.width,
          d: stepD1 + 0.02,
          rotY: 0,
        });
      }
      // Patamar no canto
      list.push({
        x: -stair.width / 2,
        y: stepH * (firstHalf + 0.5),
        z: -stair.length / 2 + run1 + stair.width / 2,
        w: stair.width,
        d: stair.width,
        rotY: 0,
      });
      for (let j = 1; j < secondHalf; j++) {
        list.push({
          x: stepD2 * (j + 0.5),
          y: stepH * (firstHalf + j + 0.5),
          z: -stair.length / 2 + run1 + stair.width / 2,
          w: stair.width,
          d: stepD2 + 0.02,
          rotY: Math.PI / 2,
        });
      }
    } else {
      // u_shape (dois lances paralelos com patamar central)
      const firstHalf = Math.floor(count / 2);
      const secondHalf = count - firstHalf;
      const runLen = Math.max(1.0, stair.length - stair.width);
      const stepD1 = runLen / Math.max(1, firstHalf);
      const stepD2 = runLen / Math.max(1, secondHalf);

      for (let i = 0; i < firstHalf; i++) {
        list.push({
          x: -stair.width * 0.55,
          y: stepH * (i + 0.5),
          z: -stair.length / 2 + stepD1 * (i + 0.5),
          w: stair.width * 0.95,
          d: stepD1 + 0.02,
          rotY: 0,
        });
      }
      // Patamar em U
      list.push({
        x: 0,
        y: stepH * (firstHalf + 0.5),
        z: -stair.length / 2 + runLen + stair.width / 2,
        w: stair.width * 2.1,
        d: stair.width,
        rotY: 0,
      });
      for (let j = 1; j < secondHalf; j++) {
        list.push({
          x: stair.width * 0.55,
          y: stepH * (firstHalf + j + 0.5),
          z: -stair.length / 2 + runLen - stepD2 * (j - 0.5),
          w: stair.width * 0.95,
          d: stepD2 + 0.02,
          rotY: 0,
        });
      }
    }

    return list;
  }, [stair]);

  return (
    <group
      position={[stair.x, elevation, stair.z]}
      rotation={[0, stair.rotationY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      {stepsData.map((s, idx) => (
        <group
          key={idx}
          position={[s.x, s.y, s.z]}
          rotation={[0, s.rotY, 0]}
        >
          {/* Degrau */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[s.w, 0.06, s.d]} />
            <meshStandardMaterial
              color={treadColor}
              roughness={0.55}
              metalness={0.05}
            />
          </mesh>
          {/* Espelho / Estrutura inferior */}
          <mesh position={[0, -0.05, 0]} castShadow receiveShadow>
            <boxGeometry args={[s.w * 0.88, 0.06, s.d * 0.86]} />
            <meshStandardMaterial color="#20242B" roughness={0.6} />
          </mesh>
        </group>
      ))}

      {/* Guarda-corpo em vidro + corrimão inox na lateral direita do lance principal */}
      {stair.type === "straight" && (
        <group position={[stair.width / 2 - 0.02, stair.height / 2 + 0.45, 0]}>
          <mesh rotation={[-Math.atan2(stair.height, stair.length), 0, 0]}>
            <boxGeometry
              args={[
                0.02,
                0.9,
                Math.hypot(stair.length, stair.height),
              ]}
            />
            <meshPhysicalMaterial
              color="#CFE5EF"
              transparent
              opacity={0.32}
              roughness={0.08}
            />
          </mesh>
          <mesh
            position={[0, 0.46, 0]}
            rotation={[-Math.atan2(stair.height, stair.length), 0, 0]}
            castShadow
          >
            <boxGeometry
              args={[0.045, 0.045, Math.hypot(stair.length, stair.height)]}
            />
            <meshStandardMaterial
              color="#DDE1E6"
              metalness={0.75}
              roughness={0.25}
            />
          </mesh>
        </group>
      )}
    </group>
  );
}
