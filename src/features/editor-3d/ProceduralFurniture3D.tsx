"use client";

import type { ThreeEvent } from "@react-three/fiber";
import type { PlacedFurniture } from "@/core/geometry/types";
import { getCatalogItemById } from "@/core/catalog/furniture";

interface ProceduralFurniture3DProps {
  item: PlacedFurniture;
  elevation: number;
  selected: boolean;
  colliding: boolean;
  interiorLightsOn: boolean;
  onSelect: (id: string) => void;
}

/**
 * Renderiza modelos tridimensionais reais multi-peças em escala métrica (metros)
 * para cada item do catálogo — nunca utiliza sprites ou imagens 2D.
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
        <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry
            args={[
              Math.max(w, d) * 0.54,
              Math.max(w, d) * 0.6,
              32,
            ]}
          />
          <meshBasicMaterial
            color={colliding ? "#EF4444" : "#FF7518"}
            transparent
            opacity={0.85}
          />
        </mesh>
      )}

      {item.catalogId === "sofa-3-lugares" && (
        <group>
          {/* Base + Assento */}
          <mesh castShadow receiveShadow position={[0, 0.24, 0.04]}>
            <boxGeometry args={[w, 0.34, d * 0.88]} />
            <meshStandardMaterial color={mainColor} roughness={0.82} />
          </mesh>
          {/* Encosto */}
          <mesh castShadow receiveShadow position={[0, 0.56, -d * 0.36]}>
            <boxGeometry args={[w, 0.54, d * 0.24]} />
            <meshStandardMaterial color={mainColor} roughness={0.84} />
          </mesh>
          {/* Braços */}
          <mesh castShadow receiveShadow position={[-w / 2 + 0.11, 0.44, 0]}>
            <boxGeometry args={[0.22, 0.44, d]} />
            <meshStandardMaterial color={mainColor} roughness={0.84} />
          </mesh>
          <mesh castShadow receiveShadow position={[w / 2 - 0.11, 0.44, 0]}>
            <boxGeometry args={[0.22, 0.44, d]} />
            <meshStandardMaterial color={mainColor} roughness={0.84} />
          </mesh>
          {/* Pés metálicos */}
          {[-w / 2 + 0.16, w / 2 - 0.16].map((lx) =>
            [-d / 2 + 0.14, d / 2 - 0.14].map((lz) => (
              <mesh key={`${lx}-${lz}`} position={[lx, 0.04, lz]} castShadow>
                <cylinderGeometry args={[0.025, 0.02, 0.08, 12]} />
                <meshStandardMaterial color={accentColor} metalness={0.6} roughness={0.35} />
              </mesh>
            ))
          )}
        </group>
      )}

      {item.catalogId === "rack-tv" && (
        <group>
          {/* Rack baixo */}
          <mesh castShadow receiveShadow position={[0, 0.24, 0]}>
            <boxGeometry args={[w, 0.42, d]} />
            <meshStandardMaterial color={mainColor} roughness={0.55} />
          </mesh>
          {/* Base da TV */}
          <mesh castShadow position={[0, 0.52, -0.04]}>
            <boxGeometry args={[0.42, 0.12, 0.12]} />
            <meshStandardMaterial color={accentColor} metalness={0.6} roughness={0.3} />
          </mesh>
          {/* Tela Smart TV 65" */}
          <mesh castShadow position={[0, 0.96, -0.05]}>
            <boxGeometry args={[w * 0.72, 0.82, 0.05]} />
            <meshStandardMaterial color="#111419" metalness={0.45} roughness={0.18} />
          </mesh>
        </group>
      )}

      {item.catalogId === "mesa-centro" && (
        <group>
          <mesh castShadow receiveShadow position={[0, h - 0.04, 0]}>
            <boxGeometry args={[w, 0.08, d]} />
            <meshStandardMaterial color={mainColor} roughness={0.32} />
          </mesh>
          <mesh castShadow receiveShadow position={[0, (h - 0.08) / 2, 0]}>
            <boxGeometry args={[w * 0.65, h - 0.08, d * 0.55]} />
            <meshStandardMaterial color={accentColor} roughness={0.6} />
          </mesh>
        </group>
      )}

      {item.catalogId === "ilha-cozinha" && (
        <group>
          {/* Marcenaria base */}
          <mesh castShadow receiveShadow position={[0, (h - 0.06) / 2, 0]}>
            <boxGeometry args={[w * 0.96, h - 0.06, d * 0.9]} />
            <meshStandardMaterial color={mainColor} roughness={0.65} />
          </mesh>
          {/* Tampo Quartzito */}
          <mesh castShadow receiveShadow position={[0, h - 0.03, 0]}>
            <boxGeometry args={[w, 0.06, d]} />
            <meshStandardMaterial color={accentColor} roughness={0.28} metalness={0.08} />
          </mesh>
          {/* Cooktop vitrocerâmico */}
          <mesh position={[-w * 0.22, h + 0.008, 0]}>
            <boxGeometry args={[0.72, 0.015, 0.52]} />
            <meshStandardMaterial color="#14181E" roughness={0.12} metalness={0.3} />
          </mesh>
          {/* Cuba inox */}
          <mesh position={[w * 0.22, h + 0.004, 0]}>
            <boxGeometry args={[0.55, 0.01, 0.42]} />
            <meshStandardMaterial color="#8E96A1" roughness={0.22} metalness={0.8} />
          </mesh>
        </group>
      )}

      {item.catalogId === "geladeira-inox" && (
        <group>
          <mesh castShadow receiveShadow position={[0, h / 2, 0]}>
            <boxGeometry args={[w, h, d]} />
            <meshStandardMaterial color={mainColor} roughness={0.28} metalness={0.68} />
          </mesh>
          {/* Divisória das portas + Puxadores */}
          <mesh position={[0, h / 2, d / 2 + 0.005]}>
            <boxGeometry args={[0.015, h - 0.06, 0.01]} />
            <meshStandardMaterial color={accentColor} />
          </mesh>
          <mesh position={[-0.06, h * 0.56, d / 2 + 0.025]}>
            <boxGeometry args={[0.02, 0.55, 0.025]} />
            <meshStandardMaterial color={accentColor} metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[0.06, h * 0.56, d / 2 + 0.025]}>
            <boxGeometry args={[0.02, 0.55, 0.025]} />
            <meshStandardMaterial color={accentColor} metalness={0.7} roughness={0.3} />
          </mesh>
        </group>
      )}

      {item.catalogId === "mesa-jantar" && (
        <group>
          {/* Tampo madeira */}
          <mesh castShadow receiveShadow position={[0, h - 0.03, 0]}>
            <boxGeometry args={[w, 0.06, d]} />
            <meshStandardMaterial color={mainColor} roughness={0.55} />
          </mesh>
          {/* Pés */}
          {[-w / 2 + 0.14, w / 2 - 0.14].map((lx) =>
            [-d / 2 + 0.12, d / 2 - 0.12].map((lz) => (
              <mesh key={`${lx}-${lz}`} castShadow position={[lx, (h - 0.06) / 2, lz]}>
                <boxGeometry args={[0.06, h - 0.06, 0.06]} />
                <meshStandardMaterial color={accentColor} roughness={0.5} />
              </mesh>
            ))
          )}
          {/* 4 Cadeiras estruturadas */}
          {[-0.48, 0.48].map((cx) => (
            <group key={cx}>
              <mesh castShadow position={[cx, 0.44, -d / 2 - 0.22]}>
                <boxGeometry args={[0.42, 0.05, 0.42]} />
                <meshStandardMaterial color={accentColor} roughness={0.7} />
              </mesh>
              <mesh castShadow position={[cx, 0.66, -d / 2 - 0.41]}>
                <boxGeometry args={[0.42, 0.42, 0.05]} />
                <meshStandardMaterial color={accentColor} roughness={0.7} />
              </mesh>
              <mesh castShadow position={[cx, 0.44, d / 2 + 0.22]}>
                <boxGeometry args={[0.42, 0.05, 0.42]} />
                <meshStandardMaterial color={accentColor} roughness={0.7} />
              </mesh>
              <mesh castShadow position={[cx, 0.66, d / 2 + 0.41]}>
                <boxGeometry args={[0.42, 0.42, 0.05]} />
                <meshStandardMaterial color={accentColor} roughness={0.7} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {item.catalogId === "cama-casal" && (
        <group>
          {/* Base box */}
          <mesh castShadow receiveShadow position={[0, 0.18, 0.04]}>
            <boxGeometry args={[w, 0.28, d * 0.94]} />
            <meshStandardMaterial color={accentColor} roughness={0.8} />
          </mesh>
          {/* Colchão + Edredom */}
          <mesh castShadow receiveShadow position={[0, 0.42, 0.05]}>
            <boxGeometry args={[w * 0.96, 0.24, d * 0.9]} />
            <meshStandardMaterial color={mainColor} roughness={0.9} />
          </mesh>
          {/* Cabeceira */}
          <mesh castShadow receiveShadow position={[0, h / 2, -d / 2 + 0.06]}>
            <boxGeometry args={[w + 0.1, h, 0.12]} />
            <meshStandardMaterial color={accentColor} roughness={0.78} />
          </mesh>
          {/* Travesseiros */}
          <mesh castShadow position={[-w * 0.23, 0.6, -d / 2 + 0.34]}>
            <boxGeometry args={[w * 0.38, 0.14, 0.38]} />
            <meshStandardMaterial color="#F2F4F7" roughness={0.92} />
          </mesh>
          <mesh castShadow position={[w * 0.23, 0.6, -d / 2 + 0.34]}>
            <boxGeometry args={[w * 0.38, 0.14, 0.38]} />
            <meshStandardMaterial color="#F2F4F7" roughness={0.92} />
          </mesh>
        </group>
      )}

      {item.catalogId === "guarda-roupa" && (
        <group>
          <mesh castShadow receiveShadow position={[0, h / 2, 0]}>
            <boxGeometry args={[w, h, d]} />
            <meshStandardMaterial color={mainColor} roughness={0.62} />
          </mesh>
          {/* Puxadores verticais */}
          {[-w * 0.18, w * 0.18].map((px) => (
            <mesh key={px} position={[px, h * 0.5, d / 2 + 0.015]}>
              <boxGeometry args={[0.025, 0.95, 0.025]} />
              <meshStandardMaterial color={accentColor} metalness={0.5} roughness={0.35} />
            </mesh>
          ))}
        </group>
      )}

      {item.catalogId === "bancada-banheiro" && (
        <group>
          <mesh castShadow receiveShadow position={[0, 0.68, 0]}>
            <boxGeometry args={[w, 0.34, d]} />
            <meshStandardMaterial color={accentColor} roughness={0.6} />
          </mesh>
          <mesh castShadow receiveShadow position={[0, 0.87, 0]}>
            <boxGeometry args={[w + 0.02, 0.06, d + 0.02]} />
            <meshStandardMaterial color={mainColor} roughness={0.25} />
          </mesh>
          {/* Espelho */}
          <mesh position={[0, 1.48, -d / 2 + 0.03]}>
            <boxGeometry args={[w * 0.88, 0.85, 0.03]} />
            <meshStandardMaterial color="#C8D6E5" metalness={0.92} roughness={0.08} />
          </mesh>
        </group>
      )}

      {item.catalogId === "vaso-sanitario" && (
        <group>
          {/* Caixa acoplada */}
          <mesh castShadow receiveShadow position={[0, 0.54, -d * 0.3]}>
            <boxGeometry args={[w, 0.48, d * 0.32]} />
            <meshStandardMaterial color={mainColor} roughness={0.18} />
          </mesh>
          {/* Bacia */}
          <mesh castShadow receiveShadow position={[0, 0.22, d * 0.1]}>
            <cylinderGeometry args={[w * 0.45, w * 0.34, 0.42, 18]} />
            <meshStandardMaterial color={mainColor} roughness={0.18} />
          </mesh>
        </group>
      )}

      {item.catalogId === "mesa-escritorio" && (
        <group>
          <mesh castShadow receiveShadow position={[0, h - 0.025, 0]}>
            <boxGeometry args={[w, 0.05, d]} />
            <meshStandardMaterial color={mainColor} roughness={0.55} />
          </mesh>
          <mesh castShadow position={[-w / 2 + 0.05, (h - 0.05) / 2, 0]}>
            <boxGeometry args={[0.05, h - 0.05, d - 0.06]} />
            <meshStandardMaterial color="#181B21" roughness={0.5} />
          </mesh>
          <mesh castShadow position={[w / 2 - 0.05, (h - 0.05) / 2, 0]}>
            <boxGeometry args={[0.05, h - 0.05, d - 0.06]} />
            <meshStandardMaterial color="#181B21" roughness={0.5} />
          </mesh>
          {/* Monitor */}
          <mesh castShadow position={[0, h + 0.28, -d * 0.25]}>
            <boxGeometry args={[0.68, 0.38, 0.04]} />
            <meshStandardMaterial color="#111419" roughness={0.2} metalness={0.35} />
          </mesh>
          {/* Cadeira */}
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
          {/* Borda de pedra */}
          <mesh receiveShadow position={[0, 0.05, 0]}>
            <boxGeometry args={[w, 0.1, d]} />
            <meshStandardMaterial color={accentColor} roughness={0.62} />
          </mesh>
          {/* Lâmina d'água */}
          <mesh position={[0, 0.105, 0]}>
            <boxGeometry args={[w - 0.45, 0.02, d - 0.45]} />
            <meshStandardMaterial
              color={mainColor}
              roughness={0.08}
              metalness={0.25}
              transparent
              opacity={0.9}
            />
          </mesh>
        </group>
      )}

      {item.catalogId === "luminaria-piso" && (
        <group>
          <mesh castShadow position={[0, 0.02, 0]}>
            <cylinderGeometry args={[0.18, 0.2, 0.04, 20]} />
            <meshStandardMaterial color={mainColor} metalness={0.6} roughness={0.35} />
          </mesh>
          <mesh castShadow position={[0, h * 0.48, 0]}>
            <cylinderGeometry args={[0.02, 0.02, h * 0.88, 12]} />
            <meshStandardMaterial color={mainColor} metalness={0.6} roughness={0.35} />
          </mesh>
          <mesh castShadow position={[0, h - 0.18, 0]}>
            <cylinderGeometry args={[0.15, 0.22, 0.28, 20]} />
            <meshStandardMaterial
              color={interiorLightsOn ? "#FFD3A3" : "#DDE1E6"}
              emissive={interiorLightsOn ? "#FF7518" : "#000000"}
              emissiveIntensity={interiorLightsOn ? 1.4 : 0}
              roughness={0.4}
            />
          </mesh>
          {interiorLightsOn && (
            <pointLight
              position={[0, h - 0.1, 0]}
              color="#FFB067"
              intensity={3.5}
              distance={6.5}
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
            {/* Rodapé recuado (toe-kick) */}
            <mesh castShadow receiveShadow position={[0, 0.04, -0.02]}>
              <boxGeometry args={[w - 0.04, 0.08, d - 0.06]} />
              <meshStandardMaterial color="#181C22" roughness={0.75} />
            </mesh>
            {/* Caixa estrutural do móvel */}
            <mesh castShadow receiveShadow position={[0, 0.08 + bodyH / 2, 0]}>
              <boxGeometry args={[w, bodyH, d]} />
              <meshStandardMaterial color={spec.frontColor || mainColor} roughness={0.62} />
            </mesh>
            {/* Portas modulares + puxadores */}
            {Array.from({ length: doorCount }).map((_, idx) => {
              const xPos = -w / 2 + 0.02 + doorW * (idx + 0.5);
              return (
                <group key={idx}>
                  <mesh castShadow position={[xPos, 0.08 + bodyH / 2, d / 2 + 0.012]}>
                    <boxGeometry args={[doorW - 0.014, bodyH - 0.02, 0.02]} />
                    <meshStandardMaterial color={spec.frontColor || mainColor} roughness={0.55} />
                  </mesh>
                  <mesh position={[xPos + doorW * 0.32, 0.08 + bodyH * 0.65, d / 2 + 0.028]}>
                    <boxGeometry args={[0.016, Math.min(0.28, bodyH * 0.4), 0.02]} />
                    <meshStandardMaterial color="#DDE1E6" metalness={0.75} roughness={0.25} />
                  </mesh>
                </group>
              );
            })}
            {/* Tampo opcional */}
            {spec.hasCountertop && (
              <mesh castShadow receiveShadow position={[0, h - topThickness / 2, 0.01]}>
                <boxGeometry args={[w + 0.04, topThickness, d + 0.04]} />
                <meshStandardMaterial color={spec.countertopColor} roughness={0.26} metalness={0.08} />
              </mesh>
            )}
          </group>
        );
      })()}

      {item.catalogId === "churrasqueira-gourmet" && (
        <group>
          {/* Base bancada */}
          <mesh castShadow receiveShadow position={[0, 0.44, 0]}>
            <boxGeometry args={[w, 0.88, d]} />
            <meshStandardMaterial color={mainColor} roughness={0.65} />
          </mesh>
          {/* Tampo pedra */}
          <mesh castShadow receiveShadow position={[0, 0.91, 0]}>
            <boxGeometry args={[w + 0.04, 0.06, d + 0.04]} />
            <meshStandardMaterial color={accentColor} roughness={0.3} />
          </mesh>
          {/* Nicho + Grelha inox */}
          <mesh castShadow position={[-w * 0.18, 1.05, 0]}>
            <boxGeometry args={[0.82, 0.24, d * 0.78]} />
            <meshStandardMaterial color="#171A20" roughness={0.7} />
          </mesh>
          {/* Coifa arquitetônica */}
          <mesh castShadow position={[-w * 0.18, 1.75, -0.04]}>
            <boxGeometry args={[0.92, 0.78, d * 0.72]} />
            <meshStandardMaterial color="#20242B" roughness={0.5} metalness={0.4} />
          </mesh>
        </group>
      )}

      {item.catalogId === "planta-vaso" && (
        <group>
          {/* Vaso cimentício */}
          <mesh castShadow receiveShadow position={[0, 0.22, 0]}>
            <cylinderGeometry args={[0.22, 0.16, 0.44, 18]} />
            <meshStandardMaterial color={accentColor} roughness={0.85} />
          </mesh>
          {/* Tronco */}
          <mesh castShadow position={[0, 0.65, 0]}>
            <cylinderGeometry args={[0.03, 0.045, 0.6, 10]} />
            <meshStandardMaterial color="#5C4430" roughness={0.9} />
          </mesh>
          {/* Folhagem volumétrica */}
          <mesh castShadow position={[0, 1.02, 0]}>
            <dodecahedronGeometry args={[0.32, 1]} />
            <meshStandardMaterial color={mainColor} roughness={0.78} />
          </mesh>
          <mesh castShadow position={[0.12, 0.86, 0.08]}>
            <dodecahedronGeometry args={[0.22, 1]} />
            <meshStandardMaterial color="#4A7C55" roughness={0.78} />
          </mesh>
        </group>
      )}
    </group>
  );
}
