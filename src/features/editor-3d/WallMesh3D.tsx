"use client";

import { useMemo } from "react";
import * as THREE from "three";
import type { ThreeEvent } from "@react-three/fiber";
import type { Wall, WallNode, WallOpening } from "@/core/geometry/types";
import { getWallEndpoints, wallAngle, wallLength } from "@/core/geometry/engine";
import { getMaterialById } from "@/core/materials/catalog";

interface WallMesh3DProps {
  wall: Wall;
  nodes: WallNode[];
  openings: WallOpening[];
  elevation: number;
  selectedWall: boolean;
  selectedOpeningId: string | null;
  onSelectWall: (id: string) => void;
  onSelectOpening: (id: string) => void;
}

/**
 * Constrói uma parede arquitetônica extrudada em 3D com recortes geométricos
 * reais (THREE.Shape + THREE.Path holes) para portas e janelas vinculadas.
 */
export function WallMesh3D({
  wall,
  nodes,
  openings,
  elevation,
  selectedWall,
  selectedOpeningId,
  onSelectWall,
  onSelectOpening,
}: WallMesh3DProps) {
  const pts = getWallEndpoints(wall, nodes);
  const length = wallLength(wall, nodes);
  const angle = wallAngle(wall, nodes);
  const material = getMaterialById(wall.materialId);

  const wallGeometry = useMemo(() => {
    if (length < 0.05) return null;

    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(length, 0);
    shape.lineTo(length, wall.height);
    shape.lineTo(0, wall.height);
    shape.closePath();

    // Furos reais de portas e janelas na parede
    for (const op of openings) {
      const left = Math.max(0.04, op.offset - op.width / 2);
      const right = Math.min(length - 0.04, op.offset + op.width / 2);
      const bottom = Math.max(0.002, op.sillHeight);
      const top = Math.min(wall.height - 0.04, op.sillHeight + op.height);
      if (right - left < 0.2 || top - bottom < 0.2) continue;

      const hole = new THREE.Path();
      hole.moveTo(left, bottom);
      hole.lineTo(right, bottom);
      hole.lineTo(right, top);
      hole.lineTo(left, top);
      hole.closePath();
      shape.holes.push(hole);
    }

    const geom = new THREE.ExtrudeGeometry(shape, {
      depth: wall.thickness,
      bevelEnabled: false,
    });
    // Centraliza a espessura em Z = 0
    geom.translate(0, 0, -wall.thickness / 2);
    geom.computeVertexNormals();
    return geom;
  }, [length, wall.height, wall.thickness, openings]);

  if (!pts || !wallGeometry) return null;

  const handleWallClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelectWall(wall.id);
  };

  return (
    <group
      position={[pts.start.x, elevation, pts.start.z]}
      rotation={[0, -angle, 0]}
    >
      {/* Corpo da parede com recortes reais */}
      <mesh
        geometry={wallGeometry}
        castShadow
        receiveShadow
        onClick={handleWallClick}
      >
        <meshStandardMaterial
          color={selectedWall ? "#FF9248" : material.color}
          roughness={material.roughness}
          metalness={material.metalness}
        />
      </mesh>

      {/* Esquadrias 3D reais de portas e janelas */}
      {openings.map((op) => {
        const isOpSelected = selectedOpeningId === op.id;
        const frameColor = isOpSelected ? "#FF7518" : "#242932";
        const frameDepth = wall.thickness + 0.025;
        const frameBar = 0.05;

        return (
          <group
            key={op.id}
            position={[op.offset, op.sillHeight, 0]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectOpening(op.id);
            }}
          >
            {/* Moldura esquerda */}
            <mesh position={[-op.width / 2 + frameBar / 2, op.height / 2, 0]} castShadow>
              <boxGeometry args={[frameBar, op.height, frameDepth]} />
              <meshStandardMaterial color={frameColor} roughness={0.45} metalness={0.35} />
            </mesh>
            {/* Moldura direita */}
            <mesh position={[op.width / 2 - frameBar / 2, op.height / 2, 0]} castShadow>
              <boxGeometry args={[frameBar, op.height, frameDepth]} />
              <meshStandardMaterial color={frameColor} roughness={0.45} metalness={0.35} />
            </mesh>
            {/* Travessa superior */}
            <mesh position={[0, op.height - frameBar / 2, 0]} castShadow>
              <boxGeometry args={[op.width, frameBar, frameDepth]} />
              <meshStandardMaterial color={frameColor} roughness={0.45} metalness={0.35} />
            </mesh>

            {op.type === "door" ? (
              <group>
                {/* Folha de porta semi-aberta elegante */}
                <group
                  position={[-op.width / 2 + frameBar, 0, 0]}
                  rotation={[0, -0.35, 0]}
                >
                  <mesh
                    position={[(op.width - frameBar * 2) / 2, (op.height - frameBar) / 2, 0]}
                    castShadow
                    receiveShadow
                  >
                    <boxGeometry args={[op.width - frameBar * 2, op.height - frameBar, 0.045]} />
                    <meshStandardMaterial
                      color={isOpSelected ? "#FF8C3D" : "#7F5D40"}
                      roughness={0.58}
                    />
                  </mesh>
                  {/* Maçaneta */}
                  <mesh position={[op.width - frameBar * 2 - 0.1, 1.0, 0.04]}>
                    <boxGeometry args={[0.12, 0.025, 0.04]} />
                    <meshStandardMaterial color="#DDE1E6" metalness={0.85} roughness={0.2} />
                  </mesh>
                </group>
              </group>
            ) : (
              <group>
                {/* Peitoril inferior da janela */}
                <mesh position={[0, frameBar / 2, 0]} castShadow>
                  <boxGeometry args={[op.width + 0.04, frameBar, frameDepth + 0.04]} />
                  <meshStandardMaterial color={frameColor} roughness={0.4} metalness={0.35} />
                </mesh>
                {/* Folha de vidro arquitetônico translúcido */}
                <mesh position={[0, op.height / 2, 0]}>
                  <boxGeometry args={[op.width - frameBar * 2, op.height - frameBar * 2, 0.02]} />
                  <meshPhysicalMaterial
                    color="#A9D3EA"
                    roughness={0.08}
                    metalness={0.1}
                    transparent
                    opacity={0.34}
                  />
                </mesh>
              </group>
            )}
          </group>
        );
      })}
    </group>
  );
}
