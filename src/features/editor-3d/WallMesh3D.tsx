"use client";

import { useMemo } from "react";
import * as THREE from "three";
import type { ThreeEvent } from "@react-three/fiber";
import type { Wall, WallNode, WallOpening } from "@/core/geometry/types";
import { getWallEndpoints, wallAngle, wallLength } from "@/core/geometry/engine";
import { getMaterialById } from "@/core/materials/catalog";
import { getProceduralMaterialTexture } from "./textures";

interface WallMesh3DProps {
  wall: Wall;
  nodes: WallNode[];
  openings: WallOpening[];
  elevation: number;
  cutawayMode?: boolean;
  selectedWall: boolean;
  selectedOpeningId: string | null;
  onSelectWall: (id: string) => void;
  onSelectOpening: (id: string) => void;
}

/**
 * Parede arquitetônica extrudada em 3D com:
 * - Textura PBR procedural mapeada em escala real
 * - Recortes geométricos reais de portas e janelas
 * - Rodapés (baseboards) nas duas faces interrompidos nos vãos de porta
 * - Esquadrias detalhadas (almofadas de porta, maçaneta inox, divisória de janela e peitoril em pedra)
 */
export function WallMesh3D({
  wall,
  nodes,
  openings,
  elevation,
  cutawayMode = false,
  selectedWall,
  selectedOpeningId,
  onSelectWall,
  onSelectOpening,
}: WallMesh3DProps) {
  const pts = getWallEndpoints(wall, nodes);
  const length = wallLength(wall, nodes);
  const angle = wallAngle(wall, nodes);
  const material = getMaterialById(wall.materialId);
  const texture = useMemo(
    () => getProceduralMaterialTexture(wall.materialId),
    [wall.materialId]
  );

  const effectiveHeight = cutawayMode ? Math.min(wall.height, 1.05) : wall.height;

  const wallGeometry = useMemo(() => {
    if (length < 0.05) return null;

    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(length, 0);
    shape.lineTo(length, effectiveHeight);
    shape.lineTo(0, effectiveHeight);
    shape.closePath();

    for (const op of openings) {
      const left = Math.max(0.04, op.offset - op.width / 2);
      const right = Math.min(length - 0.04, op.offset + op.width / 2);
      const bottom = Math.max(0.002, op.sillHeight);
      const top = Math.min(effectiveHeight - 0.04, op.sillHeight + op.height);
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
    geom.translate(0, 0, -wall.thickness / 2);
    geom.computeVertexNormals();
    return geom;
  }, [length, effectiveHeight, wall.thickness, openings]);

  // Segmentos de rodapé interrompidos apenas nos vãos de porta
  const baseboardSegments = useMemo(() => {
    const doorSpans = openings
      .filter((o) => o.type === "door")
      .map((o) => ({
        start: Math.max(0, o.offset - o.width / 2 - 0.02),
        end: Math.min(length, o.offset + o.width / 2 + 0.02),
      }))
      .sort((a, b) => a.start - b.start);

    const segments: { start: number; end: number }[] = [];
    let cursor = 0;
    for (const span of doorSpans) {
      if (span.start - cursor > 0.08) {
        segments.push({ start: cursor, end: span.start });
      }
      cursor = Math.max(cursor, span.end);
    }
    if (length - cursor > 0.08) {
      segments.push({ start: cursor, end: length });
    }
    return segments;
  }, [length, openings]);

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
      {/* Corpo da parede com textura PBR */}
      <mesh
        geometry={wallGeometry}
        castShadow
        receiveShadow
        onClick={handleWallClick}
      >
        <meshStandardMaterial
          map={selectedWall ? null : texture}
          color={selectedWall ? "#FF9248" : "#FFFFFF"}
          roughness={material.roughness}
          metalness={material.metalness}
        />
      </mesh>

      {/* Rodapés arquitetônicos (10 cm) nas duas faces */}
      {baseboardSegments.map((seg, i) => {
        const segLen = seg.end - seg.start;
        const centerX = seg.start + segLen / 2;
        return (
          <group key={i}>
            <mesh
              position={[centerX, 0.05, wall.thickness / 2 + 0.008]}
              receiveShadow
            >
              <boxGeometry args={[segLen, 0.1, 0.016]} />
              <meshStandardMaterial color="#ECEFF4" roughness={0.45} />
            </mesh>
            <mesh
              position={[centerX, 0.05, -wall.thickness / 2 - 0.008]}
              receiveShadow
            >
              <boxGeometry args={[segLen, 0.1, 0.016]} />
              <meshStandardMaterial color="#ECEFF4" roughness={0.45} />
            </mesh>
          </group>
        );
      })}

      {/* Esquadrias 3D detalhadas de portas e janelas (ocultas acima do corte no modo Cutaway) */}
      {!cutawayMode &&
        openings.map((op) => {
          const isOpSelected = selectedOpeningId === op.id;
          const frameColor = isOpSelected ? "#FF7518" : "#222730";
          const frameDepth = wall.thickness + 0.032;
          const frameBar = 0.055;
          const innerW = Math.max(0.2, op.width - frameBar * 2);
          const innerH = Math.max(0.2, op.height - frameBar * 2);

          return (
            <group
              key={op.id}
              position={[op.offset, op.sillHeight, 0]}
              onClick={(e) => {
                e.stopPropagation();
                onSelectOpening(op.id);
              }}
            >
              {/* Batente / Marco Esquerdo */}
              <mesh
                position={[-op.width / 2 + frameBar / 2, op.height / 2, 0]}
                castShadow
              >
                <boxGeometry args={[frameBar, op.height, frameDepth]} />
                <meshStandardMaterial
                  color={frameColor}
                  roughness={0.38}
                  metalness={0.42}
                />
              </mesh>
              {/* Batente / Marco Direito */}
              <mesh
                position={[op.width / 2 - frameBar / 2, op.height / 2, 0]}
                castShadow
              >
                <boxGeometry args={[frameBar, op.height, frameDepth]} />
                <meshStandardMaterial
                  color={frameColor}
                  roughness={0.38}
                  metalness={0.42}
                />
              </mesh>
              {/* Travessa Superior */}
              <mesh
                position={[0, op.height - frameBar / 2, 0]}
                castShadow
              >
                <boxGeometry args={[op.width + 0.02, frameBar, frameDepth]} />
                <meshStandardMaterial
                  color={frameColor}
                  roughness={0.38}
                  metalness={0.42}
                />
              </mesh>

              {op.type === "door" ? (
                <group>
                  {/* Soleira em pedra */}
                  <mesh position={[0, 0.008, 0]} receiveShadow>
                    <boxGeometry args={[op.width, 0.016, frameDepth + 0.02]} />
                    <meshStandardMaterial color="#C8C2B8" roughness={0.35} />
                  </mesh>

                  {op.openingStyle === "archway" ? (
                    /* Vão / Passagem livre sem folha */
                    <mesh position={[0, op.height - frameBar - 0.03, 0]}>
                      <boxGeometry args={[innerW, 0.04, frameDepth]} />
                      <meshStandardMaterial color={frameColor} roughness={0.45} />
                    </mesh>
                  ) : op.openingStyle === "sliding_glass" ? (
                    /* Porta de correr em vidro temperado (2 folhas com trilho alumínio) */
                    <group position={[0, 0.02, 0]}>
                      <mesh position={[-innerW * 0.24, (op.height - frameBar) / 2, 0.018]}>
                        <boxGeometry args={[innerW * 0.52, op.height - frameBar - 0.02, 0.018]} />
                        <meshPhysicalMaterial
                          color="#B6D9EE"
                          roughness={0.05}
                          metalness={0.12}
                          reflectivity={0.95}
                          transparent
                          opacity={0.36}
                        />
                      </mesh>
                      <mesh position={[innerW * 0.2, (op.height - frameBar) / 2, -0.018]}>
                        <boxGeometry args={[innerW * 0.52, op.height - frameBar - 0.02, 0.018]} />
                        <meshPhysicalMaterial
                          color="#B6D9EE"
                          roughness={0.05}
                          metalness={0.12}
                          reflectivity={0.95}
                          transparent
                          opacity={0.36}
                        />
                      </mesh>
                      {/* Perfil central */}
                      <mesh position={[0, (op.height - frameBar) / 2, 0]} castShadow>
                        <boxGeometry args={[0.04, op.height - frameBar, 0.06]} />
                        <meshStandardMaterial color={frameColor} metalness={0.5} roughness={0.3} />
                      </mesh>
                    </group>
                  ) : op.openingStyle === "double_door" ? (
                    /* Porta dupla em madeira nobre */
                    <group position={[0, 0.015, 0]}>
                      <group position={[-op.width / 2 + frameBar, 0, 0]} rotation={[0, -0.26, 0]}>
                        <mesh position={[innerW / 4, (op.height - frameBar) / 2, 0]} castShadow>
                          <boxGeometry args={[innerW / 2 - 0.008, op.height - frameBar - 0.015, 0.044]} />
                          <meshStandardMaterial color={isOpSelected ? "#FF8C3D" : "#7B573A"} roughness={0.52} />
                        </mesh>
                        <mesh position={[innerW / 2 - 0.08, 1.0, 0.042]}>
                          <boxGeometry args={[0.03, 0.24, 0.035]} />
                          <meshStandardMaterial color="#E2E6EC" metalness={0.9} roughness={0.16} />
                        </mesh>
                      </group>
                      <group position={[op.width / 2 - frameBar, 0, 0]} rotation={[0, 0.26, 0]}>
                        <mesh position={[-innerW / 4, (op.height - frameBar) / 2, 0]} castShadow>
                          <boxGeometry args={[innerW / 2 - 0.008, op.height - frameBar - 0.015, 0.044]} />
                          <meshStandardMaterial color={isOpSelected ? "#FF8C3D" : "#7B573A"} roughness={0.52} />
                        </mesh>
                        <mesh position={[-innerW / 2 + 0.08, 1.0, 0.042]}>
                          <boxGeometry args={[0.03, 0.24, 0.035]} />
                          <meshStandardMaterial color="#E2E6EC" metalness={0.9} roughness={0.16} />
                        </mesh>
                      </group>
                    </group>
                  ) : (
                    /* Folha de porta padrão em madeira nobre com frisos e maçaneta inox */
                    <group
                      position={[-op.width / 2 + frameBar, 0.015, 0]}
                      rotation={[0, -0.38, 0]}
                    >
                      <mesh
                        position={[innerW / 2, (op.height - frameBar) / 2, 0]}
                        castShadow
                        receiveShadow
                      >
                        <boxGeometry
                          args={[innerW, op.height - frameBar - 0.015, 0.044]}
                        />
                        <meshStandardMaterial
                          color={isOpSelected ? "#FF8C3D" : "#7B573A"}
                          roughness={0.52}
                        />
                      </mesh>
                      {[0.55, 1.05, 1.55].map((fy) => (
                        <mesh key={fy} position={[innerW / 2, fy, 0.024]}>
                          <boxGeometry args={[innerW - 0.08, 0.012, 0.004]} />
                          <meshStandardMaterial color="#593D27" roughness={0.6} />
                        </mesh>
                      ))}
                      <mesh position={[innerW - 0.11, 1.0, 0.048]}>
                        <boxGeometry args={[0.13, 0.022, 0.036]} />
                        <meshStandardMaterial color="#E2E6EC" metalness={0.9} roughness={0.16} />
                      </mesh>
                      <mesh position={[innerW - 0.11, 1.0, -0.048]}>
                        <boxGeometry args={[0.13, 0.022, 0.036]} />
                        <meshStandardMaterial color="#E2E6EC" metalness={0.9} roughness={0.16} />
                      </mesh>
                    </group>
                  )}
                </group>
              ) : (
                <group>
                  {/* Peitoril em pedra natural saliente (omitido em pele de vidro piso-teto) */}
                  {op.openingStyle !== "floor_to_ceiling" && (
                    <mesh position={[0, 0.02, 0]} castShadow receiveShadow>
                      <boxGeometry
                        args={[op.width + 0.08, 0.045, frameDepth + 0.06]}
                      />
                      <meshStandardMaterial
                        color="#D4CEC4"
                        roughness={0.32}
                        metalness={0.05}
                      />
                    </mesh>
                  )}
                  {/* Montante central (ou duplo em pele de vidro larga) */}
                  <mesh position={[0, op.height / 2, 0]} castShadow>
                    <boxGeometry args={[0.035, innerH, 0.04]} />
                    <meshStandardMaterial
                      color={frameColor}
                      roughness={0.35}
                      metalness={0.5}
                    />
                  </mesh>
                  {op.openingStyle === "floor_to_ceiling" && op.width >= 1.8 && (
                    <>
                      <mesh position={[-op.width / 4, op.height / 2, 0]} castShadow>
                        <boxGeometry args={[0.028, innerH, 0.04]} />
                        <meshStandardMaterial color={frameColor} roughness={0.35} metalness={0.5} />
                      </mesh>
                      <mesh position={[op.width / 4, op.height / 2, 0]} castShadow>
                        <boxGeometry args={[0.028, innerH, 0.04]} />
                        <meshStandardMaterial color={frameColor} roughness={0.35} metalness={0.5} />
                      </mesh>
                    </>
                  )}
                  {/* Vidro físico reflexivo */}
                  <mesh position={[0, op.height / 2, 0]}>
                    <boxGeometry args={[innerW, innerH, 0.016]} />
                    <meshPhysicalMaterial
                      color="#B6D9EE"
                      roughness={0.05}
                      metalness={0.12}
                      reflectivity={0.95}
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
