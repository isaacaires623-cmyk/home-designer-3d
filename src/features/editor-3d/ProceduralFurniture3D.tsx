"use client";

import { Component, Suspense, useMemo, type ReactNode } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import type { PlacedFurniture } from "@/core/geometry/types";
import { getCatalogItemById } from "@/core/catalog/furniture";

class GlbErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function GlbModelMesh({
  url,
  width,
  depth,
  height,
}: {
  url: string;
  width: number;
  depth: number;
  height: number;
}) {
  const gltf = useGLTF(url);
  const normalized = useMemo(() => {
    const clone = gltf.scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const sx = size.x > 0.001 ? width / size.x : 1;
    const sy = size.y > 0.001 ? height / size.y : 1;
    const sz = size.z > 0.001 ? depth / size.z : 1;
    const uniformScale = Math.min(sx, sy, sz);

    clone.scale.setScalar(uniformScale);
    clone.position.set(
      -center.x * uniformScale,
      -box.min.y * uniformScale,
      -center.z * uniformScale
    );
    clone.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
    return clone;
  }, [gltf.scene, width, depth, height]);

  return <primitive object={normalized} />;
}

interface ProceduralFurniture3DProps {
  item: PlacedFurniture;
  elevation: number;
  selected: boolean;
  colliding: boolean;
  interiorLightsOn: boolean;
  onSelect: (id: string) => void;
}

/**
 * Renderiza modelos tridimensionais realistas multi-peças em escala métrica (metros)
 * para todos os 26 itens do catálogo — além de malhas .GLB reais importadas pelo usuário.
 */
export function ProceduralFurniture3D({
  item,
  elevation,
  selected,
  colliding,
  interiorLightsOn,
  onSelect,
}: ProceduralFurniture3DProps) {
  const catalog = getCatalogItemById(item.catalogId);
  const mainColor = item.colorOverride ?? catalog?.defaultColor ?? "#B7BEC8";
  const accentColor = catalog?.accentColor ?? "#292F38";
  const { width: w, depth: d, height: h } = item;

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect(item.id);
  };

  return (
    <group
      position={[item.x, elevation + item.y, item.z]}
      rotation={[0, item.rotationY, 0]}
      onClick={handleClick}
    >
      {/* Aro indicador de seleção ou colisão no piso */}
      {(selected || colliding) && (
        <mesh position={[0, 0.018, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry
            args={[Math.max(w, d) * 0.54, Math.max(w, d) * 0.6, 36]}
          />
          <meshBasicMaterial
            color={colliding ? "#EF4444" : "#FF7518"}
            transparent
            opacity={0.88}
          />
        </mesh>
      )}

      {item.customGlbUrl && (
        <GlbErrorBoundary
          fallback={
            <mesh castShadow receiveShadow position={[0, h / 2, 0]}>
              <boxGeometry args={[w, h, d]} />
              <meshStandardMaterial color={mainColor} roughness={0.5} />
            </mesh>
          }
        >
          <Suspense
            fallback={
              <mesh position={[0, h / 2, 0]}>
                <boxGeometry args={[w * 0.8, h * 0.8, d * 0.8]} />
                <meshStandardMaterial color="#FF7518" wireframe />
              </mesh>
            }
          >
            <GlbModelMesh
              url={item.customGlbUrl}
              width={w}
              depth={d}
              height={h}
            />
          </Suspense>
        </GlbErrorBoundary>
      )}

      {item.catalogId === "sofa-3-lugares" && (
        <group>
          {/* Base estrutural */}
          <mesh castShadow receiveShadow position={[0, 0.16, 0.02]}>
            <boxGeometry args={[w, 0.16, d * 0.92]} />
            <meshStandardMaterial color={accentColor} roughness={0.65} />
          </mesh>
          {/* 3 Almofadas de assento separadas */}
          {[-1, 0, 1].map((slot) => (
            <mesh
              key={`seat-${slot}`}
              castShadow
              receiveShadow
              position={[slot * ((w - 0.42) / 3), 0.33, 0.06]}
            >
              <boxGeometry args={[(w - 0.46) / 3, 0.19, d * 0.78]} />
              <meshStandardMaterial color={mainColor} roughness={0.86} />
            </mesh>
          ))}
          {/* Encosto traseiro + 3 almofadas de encosto */}
          <mesh castShadow receiveShadow position={[0, 0.52, -d * 0.39]}>
            <boxGeometry args={[w, 0.56, 0.16]} />
            <meshStandardMaterial color={mainColor} roughness={0.88} />
          </mesh>
          {[-1, 0, 1].map((slot) => (
            <mesh
              key={`back-${slot}`}
              castShadow
              receiveShadow
              position={[slot * ((w - 0.44) / 3), 0.6, -d * 0.27]}
              rotation={[-0.14, 0, 0]}
            >
              <boxGeometry args={[(w - 0.5) / 3, 0.38, 0.16]} />
              <meshStandardMaterial color={mainColor} roughness={0.9} />
            </mesh>
          ))}
          {/* Almofadas decorativas laterais */}
          <mesh castShadow position={[-w / 2 + 0.32, 0.54, -d * 0.12]} rotation={[0.1, 0.3, 0.15]}>
            <boxGeometry args={[0.32, 0.3, 0.1]} />
            <meshStandardMaterial color="#D97E4A" roughness={0.85} />
          </mesh>
          <mesh castShadow position={[w / 2 - 0.32, 0.54, -d * 0.12]} rotation={[0.1, -0.3, -0.15]}>
            <boxGeometry args={[0.32, 0.3, 0.1]} />
            <meshStandardMaterial color="#3A404B" roughness={0.85} />
          </mesh>
          {/* Braços */}
          {[-w / 2 + 0.1, w / 2 - 0.1].map((bx) => (
            <mesh key={bx} castShadow receiveShadow position={[bx, 0.42, 0]}>
              <boxGeometry args={[0.2, 0.44, d]} />
              <meshStandardMaterial color={mainColor} roughness={0.86} />
            </mesh>
          ))}
          {/* Pés metálicos */}
          {[-w / 2 + 0.16, w / 2 - 0.16].map((lx) =>
            [-d / 2 + 0.14, d / 2 - 0.14].map((lz) => (
              <mesh key={`${lx}-${lz}`} position={[lx, 0.04, lz]} castShadow>
                <cylinderGeometry args={[0.022, 0.016, 0.08, 14]} />
                <meshStandardMaterial color={accentColor} metalness={0.7} roughness={0.28} />
              </mesh>
            ))
          )}
        </group>
      )}

      {item.catalogId === "poltrona-decorativa" && (
        <group>
          <mesh castShadow receiveShadow position={[0, 0.34, 0.04]}>
            <boxGeometry args={[w * 0.82, 0.18, d * 0.78]} />
            <meshStandardMaterial color={mainColor} roughness={0.86} />
          </mesh>
          <mesh castShadow receiveShadow position={[0, 0.58, -d * 0.3]} rotation={[-0.22, 0, 0]}>
            <boxGeometry args={[w * 0.8, 0.42, 0.16]} />
            <meshStandardMaterial color={mainColor} roughness={0.88} />
          </mesh>
          {/* Estrutura lateral em madeira nobre */}
          {[-w / 2 + 0.04, w / 2 - 0.04].map((ax) => (
            <group key={ax}>
              <mesh castShadow position={[ax, 0.54, 0]}>
                <boxGeometry args={[0.07, 0.06, d * 0.88]} />
                <meshStandardMaterial color={accentColor} roughness={0.5} />
              </mesh>
              <mesh castShadow position={[ax, 0.27, -d * 0.34]}>
                <boxGeometry args={[0.06, 0.54, 0.06]} />
                <meshStandardMaterial color={accentColor} roughness={0.5} />
              </mesh>
              <mesh castShadow position={[ax, 0.27, d * 0.34]}>
                <boxGeometry args={[0.06, 0.54, 0.06]} />
                <meshStandardMaterial color={accentColor} roughness={0.5} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {item.catalogId === "cadeira-avulsa" && (
        <group>
          {/* Assento estofado */}
          <mesh castShadow receiveShadow position={[0, 0.45, 0]}>
            <boxGeometry args={[w, 0.07, d * 0.88]} />
            <meshStandardMaterial color={mainColor} roughness={0.78} />
          </mesh>
          {/* Encosto ergonômico */}
          <mesh castShadow receiveShadow position={[0, 0.68, -d * 0.4]} rotation={[-0.1, 0, 0]}>
            <boxGeometry args={[w * 0.94, 0.36, 0.06]} />
            <meshStandardMaterial color={mainColor} roughness={0.8} />
          </mesh>
          {/* 4 pés em madeira cônicos */}
          {[-w / 2 + 0.05, w / 2 - 0.05].map((lx) =>
            [-d / 2 + 0.07, d / 2 - 0.07].map((lz) => (
              <mesh key={`${lx}-${lz}`} castShadow position={[lx, 0.22, lz]}>
                <cylinderGeometry args={[0.022, 0.015, 0.44, 12]} />
                <meshStandardMaterial color={accentColor} roughness={0.52} />
              </mesh>
            ))
          )}
        </group>
      )}

      {item.catalogId === "tapete-sala" && (
        <group>
          <mesh receiveShadow position={[0, 0.012, 0]}>
            <boxGeometry args={[w, 0.014, d]} />
            <meshStandardMaterial color={mainColor} roughness={0.96} />
          </mesh>
          <mesh receiveShadow position={[0, 0.02, 0]}>
            <boxGeometry args={[w * 0.88, 0.004, d * 0.86]} />
            <meshStandardMaterial color={accentColor} roughness={0.96} />
          </mesh>
        </group>
      )}

      {item.catalogId === "estante-livros" && (
        <group>
          {/* Montantes metálicos laterais */}
          {[-w / 2 + 0.02, w / 2 - 0.02].map((sx) =>
            [-d / 2 + 0.02, d / 2 - 0.02].map((sz) => (
              <mesh key={`${sx}-${sz}`} castShadow position={[sx, h / 2, sz]}>
                <boxGeometry args={[0.035, h, 0.035]} />
                <meshStandardMaterial color={mainColor} metalness={0.55} roughness={0.38} />
              </mesh>
            ))
          )}
          {/* 5 Prateleiras de madeira + livros decorativos */}
          {[0.2, 0.65, 1.1, 1.55, 2.0].map((sy, idx) => (
            <group key={sy}>
              <mesh castShadow receiveShadow position={[0, sy, 0]}>
                <boxGeometry args={[w - 0.04, 0.035, d - 0.02]} />
                <meshStandardMaterial color={accentColor} roughness={0.55} />
              </mesh>
              {idx < 4 && (
                <>
                  <mesh castShadow position={[-w * 0.26, sy + 0.14, 0]}>
                    <boxGeometry args={[0.22, 0.24, 0.2]} />
                    <meshStandardMaterial color={idx % 2 === 0 ? "#DDE1E6" : "#4A5568"} roughness={0.75} />
                  </mesh>
                  <mesh castShadow position={[w * 0.2, sy + 0.11, 0]}>
                    <cylinderGeometry args={[0.07, 0.09, 0.18, 14]} />
                    <meshStandardMaterial color={idx === 1 ? "#FF7518" : "#C5BEB2"} roughness={0.45} />
                  </mesh>
                </>
              )}
            </group>
          ))}
        </group>
      )}

      {item.catalogId === "rack-tv" && (
        <group>
          {/* Rack baixo com gavetas */}
          <mesh castShadow receiveShadow position={[0, 0.24, 0]}>
            <boxGeometry args={[w, 0.36, d]} />
            <meshStandardMaterial color={mainColor} roughness={0.48} />
          </mesh>
          {/* Pés finos */}
          {[-w / 2 + 0.1, w / 2 - 0.1].map((lx) => (
            <mesh key={lx} castShadow position={[lx, 0.04, 0]}>
              <boxGeometry args={[0.04, 0.08, d * 0.8]} />
              <meshStandardMaterial color="#16191F" metalness={0.6} roughness={0.3} />
            </mesh>
          ))}
          {/* Soundbar */}
          <mesh castShadow position={[0, 0.45, 0.06]}>
            <boxGeometry args={[w * 0.45, 0.055, 0.09]} />
            <meshStandardMaterial color="#181C22" roughness={0.35} />
          </mesh>
          {/* Pedestal + Tela Smart TV 65" */}
          <mesh castShadow position={[0, 0.54, -0.06]}>
            <boxGeometry args={[0.38, 0.16, 0.08]} />
            <meshStandardMaterial color={accentColor} metalness={0.6} roughness={0.3} />
          </mesh>
          <mesh castShadow position={[0, 0.98, -0.06]}>
            <boxGeometry args={[w * 0.74, 0.84, 0.04]} />
            <meshStandardMaterial color="#0E1116" metalness={0.55} roughness={0.12} />
          </mesh>
        </group>
      )}

      {item.catalogId === "mesa-centro" && (
        <group>
          <mesh castShadow receiveShadow position={[0, h - 0.04, 0]}>
            <boxGeometry args={[w, 0.075, d]} />
            <meshStandardMaterial color={mainColor} roughness={0.28} />
          </mesh>
          <mesh castShadow receiveShadow position={[0, (h - 0.075) / 2, 0]}>
            <boxGeometry args={[w * 0.62, h - 0.075, d * 0.52]} />
            <meshStandardMaterial color={accentColor} roughness={0.55} />
          </mesh>
          {/* Livros + objeto decorativo sobre o tampo */}
          <mesh castShadow position={[-0.22, h + 0.02, 0.04]}>
            <boxGeometry args={[0.32, 0.04, 0.24]} />
            <meshStandardMaterial color="#ECEFF3" roughness={0.7} />
          </mesh>
          <mesh castShadow position={[0.24, h + 0.05, -0.04]}>
            <cylinderGeometry args={[0.07, 0.05, 0.1, 16]} />
            <meshStandardMaterial color="#3A404B" roughness={0.3} metalness={0.2} />
          </mesh>
        </group>
      )}

      {item.catalogId === "ilha-cozinha" && (
        <group>
          <mesh castShadow receiveShadow position={[0, (h - 0.06) / 2, 0]}>
            <boxGeometry args={[w * 0.96, h - 0.06, d * 0.88]} />
            <meshStandardMaterial color={mainColor} roughness={0.58} />
          </mesh>
          {/* Tampo Quartzito com cascata */}
          <mesh castShadow receiveShadow position={[0, h - 0.03, 0]}>
            <boxGeometry args={[w, 0.06, d]} />
            <meshStandardMaterial color={accentColor} roughness={0.22} metalness={0.08} />
          </mesh>
          <mesh castShadow position={[-w / 2 + 0.025, h / 2, 0]}>
            <boxGeometry args={[0.05, h, d]} />
            <meshStandardMaterial color={accentColor} roughness={0.22} />
          </mesh>
          <mesh castShadow position={[w / 2 - 0.025, h / 2, 0]}>
            <boxGeometry args={[0.05, h, d]} />
            <meshStandardMaterial color={accentColor} roughness={0.22} />
          </mesh>
          {/* Cooktop + 4 queimadores */}
          <mesh position={[-w * 0.22, h + 0.008, 0]}>
            <boxGeometry args={[0.72, 0.015, 0.52]} />
            <meshStandardMaterial color="#12151B" roughness={0.1} metalness={0.35} />
          </mesh>
          {[-0.18, 0.18].map((bx) =>
            [-0.12, 0.12].map((bz) => (
              <mesh key={`${bx}-${bz}`} position={[-w * 0.22 + bx, h + 0.018, bz]}>
                <cylinderGeometry args={[0.07, 0.07, 0.01, 16]} />
                <meshStandardMaterial color="#3B424E" metalness={0.7} roughness={0.3} />
              </mesh>
            ))
          )}
          {/* Cuba inox + Torneira gourmet cromada */}
          <mesh position={[w * 0.22, h + 0.004, 0]}>
            <boxGeometry args={[0.55, 0.01, 0.42]} />
            <meshStandardMaterial color="#9CA4B0" roughness={0.18} metalness={0.85} />
          </mesh>
          <mesh castShadow position={[w * 0.22, h + 0.18, -0.24]}>
            <cylinderGeometry args={[0.015, 0.018, 0.36, 12]} />
            <meshStandardMaterial color="#DDE1E6" metalness={0.92} roughness={0.14} />
          </mesh>
          <mesh castShadow position={[w * 0.22, h + 0.34, -0.15]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 0.18, 12]} />
            <meshStandardMaterial color="#DDE1E6" metalness={0.92} roughness={0.14} />
          </mesh>
        </group>
      )}

      {item.catalogId === "pia-cozinha" && (
        <group>
          <mesh castShadow receiveShadow position={[0, 0.43, 0]}>
            <boxGeometry args={[w, 0.86, d * 0.94]} />
            <meshStandardMaterial color={mainColor} roughness={0.58} />
          </mesh>
          <mesh castShadow receiveShadow position={[0, 0.89, 0]}>
            <boxGeometry args={[w + 0.02, 0.06, d]} />
            <meshStandardMaterial color={accentColor} roughness={0.24} />
          </mesh>
          {/* Frontão de parede */}
          <mesh castShadow position={[0, 0.99, -d / 2 + 0.015]}>
            <boxGeometry args={[w + 0.02, 0.14, 0.03]} />
            <meshStandardMaterial color={accentColor} roughness={0.24} />
          </mesh>
          {/* Cuba inox + Torneira */}
          <mesh position={[0, 0.924, 0.02]}>
            <boxGeometry args={[0.58, 0.01, 0.4]} />
            <meshStandardMaterial color="#9CA4B0" metalness={0.86} roughness={0.18} />
          </mesh>
          <mesh castShadow position={[0, 1.1, -0.2]}>
            <cylinderGeometry args={[0.015, 0.018, 0.34, 12]} />
            <meshStandardMaterial color="#E2E6EC" metalness={0.92} roughness={0.14} />
          </mesh>
        </group>
      )}

      {item.catalogId === "fogao-forno" && (
        <group>
          <mesh castShadow receiveShadow position={[0, h / 2, 0]}>
            <boxGeometry args={[w, h, d]} />
            <meshStandardMaterial color={mainColor} metalness={0.62} roughness={0.28} />
          </mesh>
          {/* Visor de vidro escuro do forno */}
          <mesh position={[0, 0.44, d / 2 + 0.008]}>
            <boxGeometry args={[w * 0.78, 0.42, 0.016]} />
            <meshStandardMaterial color={accentColor} roughness={0.12} metalness={0.4} />
          </mesh>
          {/* Puxador do forno */}
          <mesh position={[0, 0.69, d / 2 + 0.03]}>
            <boxGeometry args={[w * 0.72, 0.025, 0.03]} />
            <meshStandardMaterial color="#DDE1E6" metalness={0.9} roughness={0.18} />
          </mesh>
          {/* Mesa inox + 4 bocas */}
          {[-0.2, 0.2].map((bx) =>
            [-0.14, 0.14].map((bz) => (
              <mesh key={`${bx}-${bz}`} position={[bx, h + 0.015, bz]}>
                <cylinderGeometry args={[0.075, 0.075, 0.02, 16]} />
                <meshStandardMaterial color="#181C22" metalness={0.5} roughness={0.35} />
              </mesh>
            ))
          )}
        </group>
      )}

      {item.catalogId === "geladeira-inox" && (
        <group>
          <mesh castShadow receiveShadow position={[0, h / 2, 0]}>
            <boxGeometry args={[w, h, d]} />
            <meshStandardMaterial color={mainColor} roughness={0.22} metalness={0.75} />
          </mesh>
          <mesh position={[0, h / 2, d / 2 + 0.006]}>
            <boxGeometry args={[0.014, h - 0.04, 0.01]} />
            <meshStandardMaterial color={accentColor} />
          </mesh>
          {/* Dispenser de água/gelo */}
          <mesh position={[-w * 0.24, h * 0.64, d / 2 + 0.008]}>
            <boxGeometry args={[0.2, 0.34, 0.014]} />
            <meshStandardMaterial color="#181C22" roughness={0.2} />
          </mesh>
          <mesh position={[-0.06, h * 0.54, d / 2 + 0.028]}>
            <boxGeometry args={[0.02, 0.62, 0.026]} />
            <meshStandardMaterial color="#E6E9EE" metalness={0.85} roughness={0.2} />
          </mesh>
          <mesh position={[0.06, h * 0.54, d / 2 + 0.028]}>
            <boxGeometry args={[0.02, 0.62, 0.026]} />
            <meshStandardMaterial color="#E6E9EE" metalness={0.85} roughness={0.2} />
          </mesh>
        </group>
      )}

      {item.catalogId === "mesa-jantar" && (
        <group>
          <mesh castShadow receiveShadow position={[0, h - 0.03, 0]}>
            <boxGeometry args={[w, 0.055, d]} />
            <meshStandardMaterial color={mainColor} roughness={0.48} />
          </mesh>
          {[-w / 2 + 0.14, w / 2 - 0.14].map((lx) =>
            [-d / 2 + 0.12, d / 2 - 0.12].map((lz) => (
              <mesh key={`${lx}-${lz}`} castShadow position={[lx, (h - 0.06) / 2, lz]}>
                <boxGeometry args={[0.055, h - 0.06, 0.055]} />
                <meshStandardMaterial color={accentColor} roughness={0.48} />
              </mesh>
            ))
          )}
          {/* Centro de mesa */}
          <mesh castShadow position={[0, h + 0.04, 0]}>
            <cylinderGeometry args={[0.14, 0.1, 0.08, 18]} />
            <meshStandardMaterial color="#DDE1E6" roughness={0.35} />
          </mesh>
          {/* 4 Cadeiras estofadas com pernas */}
          {[-0.48, 0.48].map((cx) =>
            [-1, 1].map((side) => (
              <group key={`${cx}-${side}`} position={[cx, 0, side * (d / 2 + 0.24)]}>
                <mesh castShadow position={[0, 0.44, 0]}>
                  <boxGeometry args={[0.44, 0.06, 0.42]} />
                  <meshStandardMaterial color={accentColor} roughness={0.75} />
                </mesh>
                <mesh castShadow position={[0, 0.67, side * 0.19]}>
                  <boxGeometry args={[0.42, 0.4, 0.05]} />
                  <meshStandardMaterial color={accentColor} roughness={0.78} />
                </mesh>
                {[-0.17, 0.17].map((px) =>
                  [-0.16, 0.16].map((pz) => (
                    <mesh key={`${px}-${pz}`} castShadow position={[px, 0.21, pz]}>
                      <cylinderGeometry args={[0.016, 0.012, 0.42, 8]} />
                      <meshStandardMaterial color="#181C22" metalness={0.5} roughness={0.4} />
                    </mesh>
                  ))
                )}
              </group>
            ))
          )}
        </group>
      )}

      {item.catalogId === "cama-casal" && (
        <group>
          <mesh castShadow receiveShadow position={[0, 0.17, 0.04]}>
            <boxGeometry args={[w, 0.26, d * 0.94]} />
            <meshStandardMaterial color={accentColor} roughness={0.82} />
          </mesh>
          <mesh castShadow receiveShadow position={[0, 0.41, 0.05]}>
            <boxGeometry args={[w * 0.96, 0.24, d * 0.9]} />
            <meshStandardMaterial color={mainColor} roughness={0.9} />
          </mesh>
          {/* Manta decorativa dobrada aos pés da cama */}
          <mesh castShadow receiveShadow position={[0, 0.43, d * 0.3]}>
            <boxGeometry args={[w * 0.98, 0.25, d * 0.28]} />
            <meshStandardMaterial color="#8E6C4F" roughness={0.92} />
          </mesh>
          {/* Cabeceira estofada com painéis verticais */}
          <mesh castShadow receiveShadow position={[0, h / 2, -d / 2 + 0.06]}>
            <boxGeometry args={[w + 0.14, h, 0.11]} />
            <meshStandardMaterial color={accentColor} roughness={0.82} />
          </mesh>
          {/* Travesseiros */}
          {[-w * 0.23, w * 0.23].map((px) => (
            <mesh key={px} castShadow position={[px, 0.59, -d / 2 + 0.34]} rotation={[0.14, 0, 0]}>
              <boxGeometry args={[w * 0.38, 0.15, 0.38]} />
              <meshStandardMaterial color="#F5F7FA" roughness={0.92} />
            </mesh>
          ))}
        </group>
      )}

      {item.catalogId === "criado-mudo" && (
        <group>
          <mesh castShadow receiveShadow position={[0, 0.32, 0]}>
            <boxGeometry args={[w, 0.42, d]} />
            <meshStandardMaterial color={mainColor} roughness={0.55} />
          </mesh>
          {/* Pés */}
          {[-w / 2 + 0.04, w / 2 - 0.04].map((lx) =>
            [-d / 2 + 0.04, d / 2 - 0.04].map((lz) => (
              <mesh key={`${lx}-${lz}`} castShadow position={[lx, 0.06, lz]}>
                <cylinderGeometry args={[0.016, 0.012, 0.12, 10]} />
                <meshStandardMaterial color="#20242B" metalness={0.5} />
              </mesh>
            ))
          )}
          {/* Abajur de mesa */}
          <mesh castShadow position={[0, 0.6, 0]}>
            <cylinderGeometry args={[0.04, 0.06, 0.14, 14]} />
            <meshStandardMaterial color="#20242B" metalness={0.5} roughness={0.35} />
          </mesh>
          <mesh castShadow position={[0, 0.74, 0]}>
            <cylinderGeometry args={[0.09, 0.13, 0.18, 16]} />
            <meshStandardMaterial
              color={interiorLightsOn ? accentColor : "#ECEFF3"}
              emissive={interiorLightsOn ? "#FF8C3D" : "#000000"}
              emissiveIntensity={interiorLightsOn ? 1.1 : 0}
              roughness={0.5}
            />
          </mesh>
        </group>
      )}

      {item.catalogId === "guarda-roupa" && (
        <group>
          <mesh castShadow receiveShadow position={[0, h / 2, 0]}>
            <boxGeometry args={[w, h, d]} />
            <meshStandardMaterial color={mainColor} roughness={0.56} />
          </mesh>
          {/* Frisos das portas e puxadores */}
          {[-w * 0.25, 0, w * 0.25].map((fx) => (
            <mesh key={fx} position={[fx, h / 2, d / 2 + 0.006]}>
              <boxGeometry args={[0.008, h - 0.06, 0.01]} />
              <meshStandardMaterial color="#181C22" />
            </mesh>
          ))}
          {[-w * 0.16, w * 0.16].map((px) => (
            <mesh key={px} position={[px, h * 0.5, d / 2 + 0.018]}>
              <boxGeometry args={[0.022, 1.05, 0.024]} />
              <meshStandardMaterial color={accentColor} metalness={0.55} roughness={0.3} />
            </mesh>
          ))}
        </group>
      )}

      {item.catalogId === "bancada-banheiro" && (
        <group>
          <mesh castShadow receiveShadow position={[0, 0.68, 0]}>
            <boxGeometry args={[w, 0.34, d]} />
            <meshStandardMaterial color={accentColor} roughness={0.55} />
          </mesh>
          <mesh castShadow receiveShadow position={[0, 0.87, 0]}>
            <boxGeometry args={[w + 0.02, 0.06, d + 0.02]} />
            <meshStandardMaterial color={mainColor} roughness={0.22} />
          </mesh>
          {/* Cuba + Torneira cromada */}
          <mesh castShadow position={[0, 0.94, 0.03]}>
            <cylinderGeometry args={[0.2, 0.17, 0.1, 20]} />
            <meshStandardMaterial color="#F5F7FA" roughness={0.14} />
          </mesh>
          <mesh castShadow position={[0, 1.02, -0.16]}>
            <cylinderGeometry args={[0.014, 0.016, 0.24, 12]} />
            <meshStandardMaterial color="#E6E9EE" metalness={0.92} roughness={0.12} />
          </mesh>
          {/* Espelho com moldura fina */}
          <mesh position={[0, 1.5, -d / 2 + 0.025]}>
            <boxGeometry args={[w * 0.88, 0.86, 0.025]} />
            <meshStandardMaterial color="#C8D6E5" metalness={0.95} roughness={0.05} />
          </mesh>
        </group>
      )}

      {item.catalogId === "box-chuveiro" && (
        <group>
          {/* Base piso do box */}
          <mesh receiveShadow position={[0, 0.02, 0]}>
            <boxGeometry args={[w, 0.04, d]} />
            <meshStandardMaterial color="#D8DCE2" roughness={0.35} />
          </mesh>
          {/* Vidro frontal + lateral temperado */}
          <mesh position={[0, h / 2, d / 2 - 0.02]}>
            <boxGeometry args={[w, h, 0.018]} />
            <meshPhysicalMaterial color={mainColor} roughness={0.06} metalness={0.1} transparent opacity={0.32} />
          </mesh>
          <mesh position={[w / 2 - 0.02, h / 2, 0]}>
            <boxGeometry args={[0.018, h, d]} />
            <meshPhysicalMaterial color={mainColor} roughness={0.06} metalness={0.1} transparent opacity={0.32} />
          </mesh>
          {/* Perfis grafite superiores */}
          <mesh position={[0, h, d / 2 - 0.02]}>
            <boxGeometry args={[w, 0.04, 0.04]} />
            <meshStandardMaterial color={accentColor} metalness={0.6} roughness={0.3} />
          </mesh>
          {/* Ducha cromada */}
          <mesh position={[0, h - 0.14, -d / 2 + 0.24]}>
            <cylinderGeometry args={[0.12, 0.12, 0.025, 20]} />
            <meshStandardMaterial color="#E6E9EE" metalness={0.92} roughness={0.14} />
          </mesh>
        </group>
      )}

      {item.catalogId === "vaso-sanitario" && (
        <group>
          <mesh castShadow receiveShadow position={[0, 0.54, -d * 0.3]}>
            <boxGeometry args={[w, 0.48, d * 0.32]} />
            <meshStandardMaterial color={mainColor} roughness={0.14} />
          </mesh>
          <mesh castShadow receiveShadow position={[0, 0.22, d * 0.1]}>
            <cylinderGeometry args={[w * 0.45, w * 0.34, 0.42, 20]} />
            <meshStandardMaterial color={mainColor} roughness={0.14} />
          </mesh>
        </group>
      )}

      {item.catalogId === "mesa-escritorio" && (
        <group>
          <mesh castShadow receiveShadow position={[0, h - 0.025, 0]}>
            <boxGeometry args={[w, 0.05, d]} />
            <meshStandardMaterial color={mainColor} roughness={0.5} />
          </mesh>
          <mesh castShadow position={[-w / 2 + 0.05, (h - 0.05) / 2, 0]}>
            <boxGeometry args={[0.05, h - 0.05, d - 0.06]} />
            <meshStandardMaterial color="#181B21" roughness={0.45} />
          </mesh>
          <mesh castShadow position={[w / 2 - 0.05, (h - 0.05) / 2, 0]}>
            <boxGeometry args={[0.05, h - 0.05, d - 0.06]} />
            <meshStandardMaterial color="#181B21" roughness={0.45} />
          </mesh>
          {/* Monitor Ultrawide */}
          <mesh castShadow position={[0, h + 0.28, -d * 0.25]}>
            <boxGeometry args={[0.78, 0.38, 0.035]} />
            <meshStandardMaterial color="#111419" roughness={0.16} metalness={0.45} />
          </mesh>
          {/* Cadeira ergonômica */}
          <mesh castShadow position={[0, 0.46, d * 0.55]}>
            <boxGeometry args={[0.48, 0.06, 0.46]} />
            <meshStandardMaterial color={accentColor} roughness={0.7} />
          </mesh>
          <mesh castShadow position={[0, 0.78, d * 0.78]}>
            <boxGeometry args={[0.46, 0.58, 0.06]} />
            <meshStandardMaterial color={accentColor} roughness={0.7} />
          </mesh>
        </group>
      )}

      {item.catalogId === "piscina-deck" && (
        <group>
          <mesh receiveShadow position={[0, 0.05, 0]}>
            <boxGeometry args={[w, 0.1, d]} />
            <meshStandardMaterial color={accentColor} roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.105, 0]}>
            <boxGeometry args={[w - 0.45, 0.02, d - 0.45]} />
            <meshPhysicalMaterial
              color={mainColor}
              roughness={0.05}
              metalness={0.18}
              reflectivity={0.95}
              transparent
              opacity={0.9}
            />
          </mesh>
        </group>
      )}

      {item.catalogId === "mesa-externa" && (
        <group>
          <mesh castShadow receiveShadow position={[0, 0.75, 0]}>
            <cylinderGeometry args={[0.68, 0.68, 0.05, 24]} />
            <meshStandardMaterial color={accentColor} roughness={0.55} />
          </mesh>
          {/* Haste + Ombrelone */}
          <mesh castShadow position={[0, 1.2, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 2.35, 12]} />
            <meshStandardMaterial color="#20242B" metalness={0.5} />
          </mesh>
          <mesh castShadow position={[0, 2.25, 0]}>
            <coneGeometry args={[1.25, 0.42, 8]} />
            <meshStandardMaterial color={mainColor} roughness={0.85} />
          </mesh>
        </group>
      )}

      {item.catalogId === "carro-garagem" && (
        <group>
          {/* Carroceria SUV */}
          <mesh castShadow receiveShadow position={[0, 0.6, 0]}>
            <boxGeometry args={[w, 0.62, d]} />
            <meshStandardMaterial color={mainColor} metalness={0.68} roughness={0.22} />
          </mesh>
          {/* Cabine superior */}
          <mesh castShadow position={[0, 1.18, -0.25]}>
            <boxGeometry args={[w * 0.86, 0.56, d * 0.54]} />
            <meshStandardMaterial color={accentColor} metalness={0.5} roughness={0.14} />
          </mesh>
          {/* 4 Rodas */}
          {[-w / 2 + 0.05, w / 2 - 0.05].map((wx) =>
            [-d * 0.32, d * 0.32].map((wz) => (
              <mesh key={`${wx}-${wz}`} castShadow position={[wx, 0.34, wz]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.34, 0.34, 0.24, 18]} />
                <meshStandardMaterial color="#181C22" roughness={0.78} />
              </mesh>
            ))
          )}
        </group>
      )}

      {item.catalogId === "luminaria-piso" && (
        <group>
          <mesh castShadow position={[0, 0.02, 0]}>
            <cylinderGeometry args={[0.18, 0.2, 0.04, 20]} />
            <meshStandardMaterial color={mainColor} metalness={0.6} roughness={0.3} />
          </mesh>
          <mesh castShadow position={[0, h * 0.48, 0]}>
            <cylinderGeometry args={[0.02, 0.02, h * 0.88, 12]} />
            <meshStandardMaterial color={mainColor} metalness={0.6} roughness={0.3} />
          </mesh>
          <mesh castShadow position={[0, h - 0.18, 0]}>
            <cylinderGeometry args={[0.15, 0.22, 0.28, 20]} />
            <meshStandardMaterial
              color={interiorLightsOn ? "#FFD3A3" : "#DDE1E6"}
              emissive={interiorLightsOn ? "#FF7518" : "#000000"}
              emissiveIntensity={interiorLightsOn ? 1.5 : 0}
              roughness={0.4}
            />
          </mesh>
          {interiorLightsOn && (
            <pointLight
              position={[0, h - 0.1, 0]}
              color="#FFB067"
              intensity={4.2}
              distance={7}
              decay={2}
            />
          )}
        </group>
      )}

      {item.catalogId === "armario-planejado" && (() => {
        const spec = item.cabinetSpec ?? {
          doors: 4,
          hasCountertop: true,
          countertopColor: "#DDE1E6",
          frontColor: mainColor,
        };
        const doorCount = Math.max(1, Math.min(8, spec.doors));
        const topThickness = spec.hasCountertop ? 0.05 : 0;
        const bodyH = Math.max(0.25, h - 0.08 - topThickness);
        const doorW = (w - 0.04) / doorCount;

        return (
          <group>
            <mesh castShadow receiveShadow position={[0, 0.04, -0.02]}>
              <boxGeometry args={[w - 0.04, 0.08, d - 0.06]} />
              <meshStandardMaterial color="#181C22" roughness={0.75} />
            </mesh>
            <mesh castShadow receiveShadow position={[0, 0.08 + bodyH / 2, 0]}>
              <boxGeometry args={[w, bodyH, d]} />
              <meshStandardMaterial color={spec.frontColor || mainColor} roughness={0.58} />
            </mesh>
            {Array.from({ length: doorCount }).map((_, idx) => {
              const xPos = -w / 2 + 0.02 + doorW * (idx + 0.5);
              return (
                <group key={idx}>
                  <mesh castShadow position={[xPos, 0.08 + bodyH / 2, d / 2 + 0.012]}>
                    <boxGeometry args={[doorW - 0.014, bodyH - 0.02, 0.02]} />
                    <meshStandardMaterial color={spec.frontColor || mainColor} roughness={0.5} />
                  </mesh>
                  <mesh position={[xPos + doorW * 0.32, 0.08 + bodyH * 0.65, d / 2 + 0.028]}>
                    <boxGeometry args={[0.016, Math.min(0.28, bodyH * 0.4), 0.02]} />
                    <meshStandardMaterial color="#DDE1E6" metalness={0.82} roughness={0.2} />
                  </mesh>
                </group>
              );
            })}
            {spec.hasCountertop && (
              <mesh castShadow receiveShadow position={[0, h - topThickness / 2, 0.01]}>
                <boxGeometry args={[w + 0.04, topThickness, d + 0.04]} />
                <meshStandardMaterial color={spec.countertopColor} roughness={0.22} metalness={0.08} />
              </mesh>
            )}
          </group>
        );
      })()}

      {item.catalogId === "churrasqueira-gourmet" && (
        <group>
          <mesh castShadow receiveShadow position={[0, 0.44, 0]}>
            <boxGeometry args={[w, 0.88, d]} />
            <meshStandardMaterial color={mainColor} roughness={0.6} />
          </mesh>
          <mesh castShadow receiveShadow position={[0, 0.91, 0]}>
            <boxGeometry args={[w + 0.04, 0.06, d + 0.04]} />
            <meshStandardMaterial color={accentColor} roughness={0.24} />
          </mesh>
          <mesh castShadow position={[-w * 0.18, 1.05, 0]}>
            <boxGeometry args={[0.82, 0.24, d * 0.78]} />
            <meshStandardMaterial color="#171A20" roughness={0.7} />
          </mesh>
          <mesh castShadow position={[-w * 0.18, 1.75, -0.04]}>
            <boxGeometry args={[0.92, 0.78, d * 0.72]} />
            <meshStandardMaterial color="#20242B" roughness={0.42} metalness={0.48} />
          </mesh>
        </group>
      )}

      {item.catalogId === "planta-vaso" && (
        <group>
          <mesh castShadow receiveShadow position={[0, 0.22, 0]}>
            <cylinderGeometry args={[0.22, 0.16, 0.44, 20]} />
            <meshStandardMaterial color={accentColor} roughness={0.82} />
          </mesh>
          <mesh castShadow position={[0, 0.65, 0]}>
            <cylinderGeometry args={[0.028, 0.045, 0.6, 12]} />
            <meshStandardMaterial color="#5C4430" roughness={0.9} />
          </mesh>
          <mesh castShadow position={[0, 1.05, 0]}>
            <dodecahedronGeometry args={[0.32, 1]} />
            <meshStandardMaterial color={mainColor} roughness={0.75} />
          </mesh>
          <mesh castShadow position={[0.14, 0.88, 0.09]}>
            <dodecahedronGeometry args={[0.22, 1]} />
            <meshStandardMaterial color="#4A7C55" roughness={0.75} />
          </mesh>
          <mesh castShadow position={[-0.14, 0.92, -0.08]}>
            <dodecahedronGeometry args={[0.2, 1]} />
            <meshStandardMaterial color="#345E3E" roughness={0.75} />
          </mesh>
        </group>
      )}
    </group>
  );
}
