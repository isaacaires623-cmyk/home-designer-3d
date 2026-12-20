"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  OrbitControls,
  ContactShadows,
  Environment,
  Lightformer,
} from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import {
  Eye,
  Orbit,
  ArrowDownToLine,
  Sun,
  Moon,
  Lightbulb,
  Layers,
  Scissors,
  RotateCw,
  Copy,
  Trash2,
} from "lucide-react";
import { useProjectStore } from "@/store/useProjectStore";
import { checkFurnitureCollision, detectRooms } from "@/core/geometry/engine";
import { getMaterialById } from "@/core/materials/catalog";
import type { CameraMode, Floor, Pillar, RoofConfig } from "@/core/geometry/types";
import { WallMesh3D } from "./WallMesh3D";
import { ProceduralFurniture3D } from "./ProceduralFurniture3D";
import { registerCanvas3D, registerExportGroup } from "./sceneBridge";
import { getProceduralMaterialTexture } from "./textures";

function RoomSlabs3D({
  floor,
  showCeiling,
  selectedRoomId,
  onSelectRoom,
}: {
  floor: Floor;
  showCeiling: boolean;
  selectedRoomId: string | null;
  onSelectRoom: (id: string) => void;
}) {
  const rooms = useMemo(
    () => detectRooms(floor.walls, floor.nodes),
    [floor.walls, floor.nodes]
  );

  const geometries = useMemo(() => {
    return rooms.map((room) => {
      const shape = new THREE.Shape();
      room.polygon.forEach((p, idx) => {
        if (idx === 0) shape.moveTo(p.x, -p.z);
        else shape.lineTo(p.x, -p.z);
      });
      shape.closePath();
      const geom = new THREE.ShapeGeometry(shape);
      geom.rotateX(-Math.PI / 2);
      return { id: room.id, geom };
    });
  }, [rooms]);

  return (
    <group>
      {geometries.map(({ id, geom }) => {
        const matId =
          floor.roomOverrides?.[id]?.floorMaterialId ?? floor.floorMaterialId;
        const floorMat = getMaterialById(matId);
        const texture = getProceduralMaterialTexture(matId);
        const isSelected = selectedRoomId === id;

        return (
          <group key={id}>
            <mesh
              geometry={geom}
              position={[0, floor.elevation + 0.01, 0]}
              receiveShadow
              onClick={(e) => {
                e.stopPropagation();
                onSelectRoom(id);
              }}
            >
              <meshStandardMaterial
                map={texture}
                color={isSelected ? "#FFE0C7" : "#FFFFFF"}
                roughness={floorMat.roughness}
                metalness={floorMat.metalness}
                side={THREE.DoubleSide}
              />
            </mesh>

            {showCeiling && (
              <mesh
                geometry={geom}
                position={[0, floor.elevation + floor.ceilingHeight, 0]}
                castShadow
                receiveShadow
              >
                <meshStandardMaterial
                  color="#ECEFF3"
                  roughness={0.88}
                  side={THREE.DoubleSide}
                />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
}

function CameraController({ cameraMode }: { cameraMode: CameraMode }) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera } = useThree();
  const keysRef = useRef<Record<string, boolean>>({});

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      keysRef.current[e.code] = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, []);

  useEffect(() => {
    const ctrl = controlsRef.current;
    if (!ctrl) return;
    if (cameraMode === "top") {
      camera.position.set(0.01, 17, 0.01);
      ctrl.target.set(0, 0, 0);
      ctrl.maxPolarAngle = Math.PI / 2.05;
    } else if (cameraMode === "walk") {
      camera.position.set(-2.5, 1.65, 2.8);
      ctrl.target.set(0, 1.55, -1.5);
      ctrl.maxPolarAngle = Math.PI / 1.8;
    } else {
      camera.position.set(10.5, 9.2, 11.2);
      ctrl.target.set(0, 1.0, 0);
      ctrl.maxPolarAngle = Math.PI / 2.04;
    }
    ctrl.update();
  }, [cameraMode, camera]);

  useFrame((state, delta) => {
    if (cameraMode !== "walk" || !controlsRef.current) return;
    const activeCam = state.camera;
    const speed = 4.2 * delta;
    const forward = new THREE.Vector3();
    activeCam.getWorldDirection(forward);
    forward.y = 0;
    forward.normalize();

    const right = new THREE.Vector3()
      .crossVectors(forward, new THREE.Vector3(0, 1, 0))
      .normalize();
    const move = new THREE.Vector3();

    if (keysRef.current["KeyW"] || keysRef.current["ArrowUp"]) move.add(forward);
    if (keysRef.current["KeyS"] || keysRef.current["ArrowDown"]) move.sub(forward);
    if (keysRef.current["KeyD"] || keysRef.current["ArrowRight"]) move.add(right);
    if (keysRef.current["KeyA"] || keysRef.current["ArrowLeft"]) move.sub(right);

    if (move.lengthSq() > 0) {
      move.normalize().multiplyScalar(speed);
      activeCam.position.add(move);
      activeCam.position.setY(1.65);
      controlsRef.current.target.add(move);
      controlsRef.current.update();
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      minDistance={cameraMode === "walk" ? 0.5 : 2.5}
      maxDistance={38}
      maxPolarAngle={Math.PI / 2.04}
    />
  );
}

function PillarMesh3D({
  pillar,
  elevation,
  cutawayMode,
  selected,
  onSelect,
}: {
  pillar: Pillar;
  elevation: number;
  cutawayMode: boolean;
  selected: boolean;
  onSelect: (id: string) => void;
}) {
  const mat = getMaterialById(pillar.materialId);
  const texture = useMemo(
    () => getProceduralMaterialTexture(pillar.materialId),
    [pillar.materialId]
  );
  const h = cutawayMode ? Math.min(pillar.height, 1.05) : pillar.height;

  return (
    <mesh
      position={[pillar.x, elevation + h / 2, pillar.z]}
      castShadow
      receiveShadow
      onClick={(e) => {
        e.stopPropagation();
        onSelect(pillar.id);
      }}
    >
      {pillar.shape === "round" ? (
        <cylinderGeometry args={[pillar.width / 2, pillar.width / 2, h, 24]} />
      ) : (
        <boxGeometry args={[pillar.width, h, pillar.depth]} />
      )}
      <meshStandardMaterial
        map={selected ? null : texture}
        color={selected ? "#FF7518" : "#FFFFFF"}
        roughness={mat.roughness}
        metalness={mat.metalness}
      />
    </mesh>
  );
}

function Roof3D({ floors, roof }: { floors: Floor[]; roof?: RoofConfig }) {
  const bounds = useMemo(() => {
    if (!roof?.enabled) return null;
    const topFloor = floors[floors.length - 1];
    if (!topFloor || topFloor.nodes.length < 3) return null;

    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    for (const n of topFloor.nodes) {
      if (n.x < minX) minX = n.x;
      if (n.x > maxX) maxX = n.x;
      if (n.z < minZ) minZ = n.z;
      if (n.z > maxZ) maxZ = n.z;
    }
    const overhang = roof.overhang ?? 0.45;
    const width = maxX - minX + overhang * 2;
    const depth = maxZ - minZ + overhang * 2;
    const cx = (minX + maxX) / 2;
    const cz = (minZ + maxZ) / 2;
    const y = topFloor.elevation + topFloor.ceilingHeight;
    return { width, depth, cx, cz, y };
  }, [floors, roof]);

  const gableGeo = useMemo(() => {
    if (!bounds || !roof || roof.style !== "duas_aguas") return null;
    const shape = new THREE.Shape();
    const hw = bounds.width / 2;
    shape.moveTo(-hw, 0);
    shape.lineTo(0, roof.pitchHeight);
    shape.lineTo(hw, 0);
    shape.closePath();
    const geom = new THREE.ExtrudeGeometry(shape, {
      depth: bounds.depth,
      bevelEnabled: false,
    });
    geom.translate(0, 0, -bounds.depth / 2);
    geom.computeVertexNormals();
    return geom;
  }, [bounds, roof]);

  if (!roof?.enabled || !bounds) return null;

  if (roof.style === "platibanda") {
    const wallH = 0.65;
    const thick = 0.22;
    return (
      <group position={[bounds.cx, bounds.y, bounds.cz]}>
        <mesh castShadow receiveShadow position={[0, 0.08, 0]}>
          <boxGeometry args={[bounds.width, 0.16, bounds.depth]} />
          <meshStandardMaterial color={roof.color} roughness={0.85} />
        </mesh>
        <mesh castShadow position={[0, wallH / 2, -bounds.depth / 2 + thick / 2]}>
          <boxGeometry args={[bounds.width, wallH, thick]} />
          <meshStandardMaterial color="#3A404B" roughness={0.82} />
        </mesh>
        <mesh castShadow position={[0, wallH / 2, bounds.depth / 2 - thick / 2]}>
          <boxGeometry args={[bounds.width, wallH, thick]} />
          <meshStandardMaterial color="#3A404B" roughness={0.82} />
        </mesh>
        <mesh castShadow position={[-bounds.width / 2 + thick / 2, wallH / 2, 0]}>
          <boxGeometry args={[thick, wallH, bounds.depth]} />
          <meshStandardMaterial color="#3A404B" roughness={0.82} />
        </mesh>
        <mesh castShadow position={[bounds.width / 2 - thick / 2, wallH / 2, 0]}>
          <boxGeometry args={[thick, wallH, bounds.depth]} />
          <meshStandardMaterial color="#3A404B" roughness={0.82} />
        </mesh>
      </group>
    );
  }

  if (roof.style === "duas_aguas" && gableGeo) {
    return (
      <mesh
        geometry={gableGeo}
        position={[bounds.cx, bounds.y, bounds.cz]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={roof.color} roughness={0.78} />
      </mesh>
    );
  }

  const radius = Math.SQRT1_2;
  return (
    <mesh
      position={[bounds.cx, bounds.y + roof.pitchHeight / 2, bounds.cz]}
      rotation={[0, Math.PI / 4, 0]}
      scale={[bounds.width, 1, bounds.depth]}
      castShadow
      receiveShadow
    >
      <coneGeometry args={[radius, roof.pitchHeight, 4]} />
      <meshStandardMaterial color={roof.color} roughness={0.78} />
    </mesh>
  );
}

function ExportableBuildingGroup({
  floors,
  roof,
  showCeiling,
  cutawayWalls,
  interiorLightsOn,
  selected,
  onSelect,
}: {
  floors: Floor[];
  roof?: RoofConfig;
  showCeiling: boolean;
  cutawayWalls: boolean;
  interiorLightsOn: boolean;
  selected: ReturnType<typeof useProjectStore.getState>["selected"];
  onSelect: ReturnType<typeof useProjectStore.getState>["setSelected"];
}) {
  const groupRef = useRef<THREE.Group | null>(null);

  useEffect(() => {
    registerExportGroup(groupRef.current);
    return () => registerExportGroup(null);
  }, []);

  return (
    <group ref={groupRef} name="HomeDesigner3D_Building">
      {floors.map((floor) => (
        <group key={floor.id} name={`Floor_${floor.name}`}>
          <RoomSlabs3D
            floor={floor}
            showCeiling={showCeiling && !cutawayWalls}
            selectedRoomId={selected?.kind === "room" ? selected.id : null}
            onSelectRoom={(id) => onSelect({ kind: "room", id })}
          />

          {floor.walls.map((wall) => (
            <WallMesh3D
              key={wall.id}
              wall={wall}
              nodes={floor.nodes}
              openings={floor.openings.filter((o) => o.wallId === wall.id)}
              elevation={floor.elevation}
              cutawayMode={cutawayWalls}
              selectedWall={selected?.kind === "wall" && selected.id === wall.id}
              selectedOpeningId={
                selected?.kind === "opening" ? selected.id : null
              }
              onSelectWall={(id) => onSelect({ kind: "wall", id })}
              onSelectOpening={(id) => onSelect({ kind: "opening", id })}
            />
          ))}

          {(floor.pillars ?? []).map((pillar) => (
            <PillarMesh3D
              key={pillar.id}
              pillar={pillar}
              elevation={floor.elevation}
              cutawayMode={cutawayWalls}
              selected={selected?.kind === "pillar" && selected.id === pillar.id}
              onSelect={(id) => onSelect({ kind: "pillar", id })}
            />
          ))}

          {floor.furniture.map((item) => (
            <ProceduralFurniture3D
              key={item.id}
              item={item}
              elevation={floor.elevation}
              selected={selected?.kind === "furniture" && selected.id === item.id}
              colliding={checkFurnitureCollision(
                item,
                floor.walls,
                floor.nodes,
                floor.furniture
              )}
              interiorLightsOn={interiorLightsOn}
              onSelect={(id) => onSelect({ kind: "furniture", id })}
            />
          ))}
        </group>
      ))}

      {!cutawayWalls && <Roof3D floors={floors} roof={roof} />}
    </group>
  );
}

function ArchitecturalSceneContent() {
  const project = useProjectStore((s) => s.project);
  const selected = useProjectStore((s) => s.selected);
  const cameraMode = useProjectStore((s) => s.cameraMode);
  const cutawayWalls = useProjectStore((s) => s.cutawayWalls);
  const setSelected = useProjectStore((s) => s.setSelected);

  const grassTex = useMemo(() => getProceduralMaterialTexture("__grass__"), []);
  const stoneWalkTex = useMemo(
    () => getProceduralMaterialTexture("marmore-travertino"),
    []
  );

  const isNight = project.sunHour >= 19 || project.sunHour < 6.5;
  const isGolden =
    (project.sunHour >= 16.5 && project.sunHour < 19) ||
    (project.sunHour >= 6.5 && project.sunHour <= 8);

  const sunNormalized = Math.max(0, Math.min(1, (project.sunHour - 6) / 13));
  const sunAngle = sunNormalized * Math.PI;
  const sunPos: [number, number, number] = [
    Math.cos(sunAngle) * 18,
    Math.max(3.0, Math.sin(sunAngle) * 18),
    10,
  ];

  const skyColor = isNight ? "#121721" : isGolden ? "#29303E" : "#344156";
  const sunColor = isNight ? "#7A96C8" : isGolden ? "#FFA862" : "#FFF8EE";
  const sunIntensity = isNight ? 0.5 : isGolden ? 2.0 : 2.5;
  const ambientIntensity = isNight ? 0.35 : 0.6;

  return (
    <>
      <color attach="background" args={[skyColor]} />
      <fog attach="fog" args={[skyColor, 28, 66]} />

      {/* Ambiente PBR procedural (100% offline — reflexos reais em vidros, aço e porcelanato) */}
      <Environment resolution={256}>
        <Lightformer
          form="rect"
          intensity={isNight ? 0.6 : 1.8}
          color={isGolden ? "#FFD4A8" : "#F0F5FF"}
          position={[0, 12, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[24, 24, 1]}
        />
        <Lightformer
          form="ring"
          intensity={isNight ? 0.5 : 1.2}
          color={isGolden ? "#FF9A4C" : "#DDE8F8"}
          position={[12, 6, 12]}
          scale={8}
        />
      </Environment>

      <ambientLight
        intensity={ambientIntensity}
        color={isNight ? "#8DA4C8" : "#E6ECF4"}
      />
      <hemisphereLight
        args={[
          isNight ? "#3A4E70" : "#EDF3FA",
          "#283229",
          isNight ? 0.38 : 0.62,
        ]}
      />

      <directionalLight
        position={sunPos}
        intensity={sunIntensity}
        color={sunColor}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-15}
        shadow-camera-right={15}
        shadow-camera-top={15}
        shadow-camera-bottom={-15}
        shadow-bias={-0.0003}
      />

      {project.interiorLightsOn && (
        <>
          <pointLight
            position={[-2, 2.55, 0]}
            color="#FFC88A"
            intensity={isNight ? 9.5 : 3.4}
            distance={12}
            decay={2}
          />
          <pointLight
            position={[3, 2.55, -1]}
            color="#FFD29D"
            intensity={isNight ? 8.0 : 2.8}
            distance={10}
            decay={2}
          />
        </>
      )}

      {/* Terreno externo escuro + Gramado realista do lote */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.04, 0]}
        receiveShadow
        onClick={() => setSelected(null)}
      >
        <planeGeometry args={[project.lotWidth + 24, project.lotDepth + 24]} />
        <meshStandardMaterial color="#1C2128" roughness={0.95} />
      </mesh>

      {/* Lote com textura de grama arquitetônica */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.015, 0]}
        receiveShadow
        onClick={() => setSelected(null)}
      >
        <planeGeometry args={[project.lotWidth, project.lotDepth]} />
        <meshStandardMaterial map={grassTex} roughness={0.92} />
      </mesh>

      {/* Passarela de entrada em pedra natural */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.005, project.lotDepth / 2 - 1.1]}
        receiveShadow
      >
        <planeGeometry args={[project.lotWidth, 1.3]} />
        <meshStandardMaterial map={stoneWalkTex} roughness={0.62} />
      </mesh>

      {/* Muro baixo perimetral do lote (estética maquete arquitetônica) */}
      <group>
        <mesh
          castShadow
          receiveShadow
          position={[0, 0.25, -project.lotDepth / 2]}
        >
          <boxGeometry args={[project.lotWidth, 0.5, 0.16]} />
          <meshStandardMaterial color="#2D333D" roughness={0.85} />
        </mesh>
        <mesh
          castShadow
          receiveShadow
          position={[-project.lotWidth / 2, 0.25, 0]}
        >
          <boxGeometry args={[0.16, 0.5, project.lotDepth]} />
          <meshStandardMaterial color="#2D333D" roughness={0.85} />
        </mesh>
        <mesh
          castShadow
          receiveShadow
          position={[project.lotWidth / 2, 0.25, 0]}
        >
          <boxGeometry args={[0.16, 0.5, project.lotDepth]} />
          <meshStandardMaterial color="#2D333D" roughness={0.85} />
        </mesh>
      </group>

      <ContactShadows
        position={[0, 0.005, 0]}
        opacity={0.44}
        scale={26}
        blur={1.7}
        far={5}
      />

      <ExportableBuildingGroup
        floors={project.floors}
        roof={project.roof}
        showCeiling={project.showCeiling}
        cutawayWalls={cutawayWalls}
        interiorLightsOn={project.interiorLightsOn}
        selected={selected}
        onSelect={setSelected}
      />

      <CameraController cameraMode={cameraMode} />
    </>
  );
}

export function Scene3DCanvas() {
  const project = useProjectStore((s) => s.project);
  const selected = useProjectStore((s) => s.selected);
  const cameraMode = useProjectStore((s) => s.cameraMode);
  const cutawayWalls = useProjectStore((s) => s.cutawayWalls);
  const setCameraMode = useProjectStore((s) => s.setCameraMode);
  const setSunHour = useProjectStore((s) => s.setSunHour);
  const toggleInteriorLights = useProjectStore((s) => s.toggleInteriorLights);
  const toggleShowCeiling = useProjectStore((s) => s.toggleShowCeiling);
  const toggleCutawayWalls = useProjectStore((s) => s.toggleCutawayWalls);
  const updateFurniture = useProjectStore((s) => s.updateFurniture);
  const duplicateSelectedFurniture = useProjectStore(
    (s) => s.duplicateSelectedFurniture
  );
  const deleteSelected = useProjectStore((s) => s.deleteSelected);

  useEffect(() => {
    return () => registerCanvas3D(null);
  }, []);

  const activeFloor =
    project.floors.find((f) => f.id === project.activeFloorId) ??
    project.floors[0];
  const selectedFurniture =
    selected?.kind === "furniture"
      ? activeFloor?.furniture.find((f) => f.id === selected.id)
      : undefined;

  const formattedHour = `${String(Math.floor(project.sunHour)).padStart(2, "0")}:${
    project.sunHour % 1 >= 0.5 ? "30" : "00"
  }`;

  return (
    <div
      id="editor-3d-viewport"
      className="relative h-full w-full overflow-hidden bg-[#14181F]"
    >
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [10.5, 9.2, 11.2], fov: 45, near: 0.1, far: 120 }}
        gl={{
          antialias: true,
          preserveDrawingBuffer: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
        onCreated={({ gl }) => registerCanvas3D(gl.domElement)}
      >
        <ArchitecturalSceneContent />
      </Canvas>

      {/* Rótulo Superior Esquerdo */}
      <div className="pointer-events-none absolute top-3 left-3 flex items-center gap-2 rounded-[6px] border border-[#343B47] bg-[#20242B]/90 px-2.5 py-1.5 backdrop-blur-sm">
        <span className="font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-semibold uppercase tracking-[0.1em] text-[#FF7518]">
          3D Real
        </span>
        <span className="hidden 2xl:inline font-[family-name:var(--font-jetbrains-mono)] text-[11px] text-[#DDE1E6]">
          PBR · WebGL
        </span>
      </div>

      {/* Controles de Câmera 3D */}
      <div className="absolute top-3 right-3 flex items-center gap-1 rounded-[6px] border border-[#343B47] bg-[#20242B]/90 p-1 backdrop-blur-sm">
        {(
          [
            { id: "orbit", label: "Orbital", icon: Orbit },
            { id: "top", label: "Topo", icon: ArrowDownToLine },
            { id: "walk", label: "Entrar", icon: Eye },
          ] as const
        ).map((cam) => {
          const Icon = cam.icon;
          const active = cameraMode === cam.id;
          return (
            <button
              key={cam.id}
              id={`camera3d-${cam.id}`}
              type="button"
              onClick={() => setCameraMode(cam.id)}
              aria-pressed={active}
              className={`inline-flex h-7 items-center gap-1.5 rounded-[4px] px-2 text-xs font-medium cursor-pointer transition-colors ${
                active
                  ? "bg-[#FF7518] text-[#16191F]"
                  : "text-[#DDE1E6] hover:bg-[#292F38]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{cam.label}</span>
            </button>
          );
        })}
      </div>

      {/* Barra Flutuante Rápida quando um Móvel está selecionado (ótimo no mobile & 3D) */}
      {selectedFurniture && (
        <div className="absolute bottom-16 left-1/2 -translate-x-1/2 flex items-center gap-1.5 rounded-[8px] border border-[#FF7518]/50 bg-[#16191F]/95 px-2.5 py-1.5 shadow-2xl backdrop-blur-md">
          <span className="hidden sm:inline max-w-[140px] truncate text-xs font-semibold text-[#DDE1E6] pr-1">
            {selectedFurniture.name}
          </span>
          <button
            type="button"
            onClick={() =>
              updateFurniture(selectedFurniture.id, {
                rotationY:
                  (selectedFurniture.rotationY + Math.PI / 2) % (Math.PI * 2),
              })
            }
            className="inline-flex h-7 items-center gap-1 rounded bg-[#FF7518] px-2 text-[11px] font-semibold text-[#16191F] cursor-pointer"
          >
            <RotateCw className="h-3 w-3" />
            Girar 90°
          </button>
          <button
            type="button"
            onClick={duplicateSelectedFurniture}
            className="inline-flex h-7 items-center gap-1 rounded bg-[#DDE1E6] px-2 text-[11px] font-semibold text-[#20242B] cursor-pointer"
          >
            <Copy className="h-3 w-3" />
            Copiar
          </button>
          <button
            type="button"
            onClick={deleteSelected}
            className="inline-flex h-7 items-center gap-1 rounded bg-[#292F38] px-2 text-[11px] font-medium text-[#DDE1E6] hover:bg-[#B92B2B] cursor-pointer"
          >
            <Trash2 className="h-3 w-3" />
          </button>
        </div>
      )}

      {/* Barra Inferior de Iluminação Solar, Corte de Paredes e Teto */}
      <div className="absolute bottom-3 inset-x-3 flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-[#343B47] bg-[#20242B]/92 px-3 py-2 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          {project.sunHour >= 19 ? (
            <Moon className="h-4 w-4 text-[#DDE1E6]" />
          ) : (
            <Sun className="h-4 w-4 text-[#FF7518]" />
          )}
          <label
            htmlFor="sun-hour-slider"
            className="font-[family-name:var(--font-jetbrains-mono)] text-[11px] text-[#DDE1E6] whitespace-nowrap"
          >
            {formattedHour}
          </label>
          <input
            id="sun-hour-slider"
            type="range"
            min={6}
            max={22}
            step={0.5}
            value={project.sunHour}
            onChange={(e) => setSunHour(Number(e.target.value))}
            className="w-20 sm:w-28 accent-[#FF7518] cursor-pointer"
          />
        </div>

        <div className="flex items-center gap-1.5">
          <button
            id="toggle-cutaway"
            type="button"
            onClick={toggleCutawayWalls}
            aria-pressed={cutawayWalls}
            title="Abaixar paredes para visualizar melhor os móveis"
            className={`inline-flex h-7 items-center gap-1 rounded-[5px] border px-2 text-xs font-medium cursor-pointer ${
              cutawayWalls
                ? "bg-[#DDE1E6] text-[#20242B] border-[#DDE1E6]"
                : "bg-[#292F38] text-[#DDE1E6] border-[#343B47]"
            }`}
          >
            <Scissors className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Corte</span>
          </button>

          <button
            id="toggle-interior-lights"
            type="button"
            onClick={toggleInteriorLights}
            aria-pressed={project.interiorLightsOn}
            className={`inline-flex h-7 items-center gap-1 rounded-[5px] border px-2 text-xs font-medium cursor-pointer ${
              project.interiorLightsOn
                ? "bg-[#FF7518] text-[#16191F] border-[#FF7518]"
                : "bg-[#292F38] text-[#DDE1E6] border-[#343B47]"
            }`}
          >
            <Lightbulb className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Luzes</span>
          </button>

          <button
            id="toggle-ceiling"
            type="button"
            onClick={toggleShowCeiling}
            aria-pressed={project.showCeiling}
            className={`inline-flex h-7 items-center gap-1 rounded-[5px] border px-2 text-xs font-medium cursor-pointer ${
              project.showCeiling
                ? "bg-[#DDE1E6] text-[#20242B] border-[#DDE1E6]"
                : "bg-[#292F38] text-[#DDE1E6] border-[#343B47]"
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Teto</span>
          </button>
        </div>
      </div>
    </div>
  );
}
