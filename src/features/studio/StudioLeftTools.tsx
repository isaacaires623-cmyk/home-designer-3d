"use client";

import { useRef, useState } from "react";
import {
  MousePointer2,
  PenTool,
  DoorOpen,
  AppWindow,
  Armchair,
  PaintBucket,
  Layers,
  Plus,
  Columns3,
  Home,
  LayoutGrid,
  Search,
  X,
  Move,
  TrendingUp,
  FileImage,
  Upload,
  Ruler,
  Eye,
  EyeOff,
  Trash2,
} from "lucide-react";
import { useProjectStore } from "@/store/useProjectStore";
import {
  FURNITURE_CATALOG,
  FURNITURE_CATEGORIES,
  type FurnitureCategory,
} from "@/core/catalog/furniture";
import {
  ARCHITECTURAL_MATERIALS,
  DECORATION_STYLES,
} from "@/core/materials/catalog";
import type { EditorTool, RoofStyle } from "@/core/geometry/types";

export type LeftDrawerTab =
  | "catalog"
  | "rooms"
  | "materials"
  | "roof_styles"
  | "floors"
  | "blueprint";

interface StudioLeftToolsProps {
  mobileDrawerTab?: LeftDrawerTab | null;
  onSelectMobileTab?: (tab: LeftDrawerTab) => void;
  onCloseMobileDrawer?: () => void;
}

const ROOM_PRESETS: {
  id: string;
  label: string;
  widthM: number;
  depthM: number;
  floorMaterialId: string;
  hint: string;
}[] = [
  {
    id: "sala",
    label: "Sala de Estar",
    widthM: 5.0,
    depthM: 4.0,
    floorMaterialId: "porcelanato-prata",
    hint: "5,0 × 4,0 m · Porcelanato",
  },
  {
    id: "quarto",
    label: "Quarto",
    widthM: 3.5,
    depthM: 4.0,
    floorMaterialId: "madeira-carvalho",
    hint: "3,5 × 4,0 m · Carvalho",
  },
  {
    id: "suite",
    label: "Suíte Master",
    widthM: 4.5,
    depthM: 4.2,
    floorMaterialId: "madeira-carvalho",
    hint: "4,5 × 4,2 m · Carvalho",
  },
  {
    id: "cozinha",
    label: "Cozinha",
    widthM: 3.6,
    depthM: 3.0,
    floorMaterialId: "marmore-travertino",
    hint: "3,6 × 3,0 m · Mármore",
  },
  {
    id: "banheiro",
    label: "Banheiro",
    widthM: 2.2,
    depthM: 2.6,
    floorMaterialId: "porcelanato-prata",
    hint: "2,2 × 2,6 m · Porcelanato",
  },
  {
    id: "escritorio",
    label: "Escritório",
    widthM: 3.0,
    depthM: 3.0,
    floorMaterialId: "madeira-carvalho",
    hint: "3,0 × 3,0 m · Carvalho",
  },
  {
    id: "garagem",
    label: "Garagem",
    widthM: 3.6,
    depthM: 5.5,
    floorMaterialId: "cimento-queimado",
    hint: "3,6 × 5,5 m · Cimento",
  },
];

export function StudioLeftTools({
  mobileDrawerTab = null,
  onSelectMobileTab,
  onCloseMobileDrawer,
}: StudioLeftToolsProps) {
  const activeTool = useProjectStore((s) => s.activeTool);
  const placingCatalogId = useProjectStore((s) => s.placingCatalogId);
  const paintBucketMaterialId = useProjectStore((s) => s.paintBucketMaterialId);
  const project = useProjectStore((s) => s.project);

  const setActiveTool = useProjectStore((s) => s.setActiveTool);
  const setPlacingCatalogId = useProjectStore((s) => s.setPlacingCatalogId);
  const setPaintBucketMaterialId = useProjectStore(
    (s) => s.setPaintBucketMaterialId
  );
  const addFurnitureAt = useProjectStore((s) => s.addFurnitureAt);
  const addCustomGlbFurniture = useProjectStore(
    (s) => s.addCustomGlbFurniture
  );
  const addRoomBlock = useProjectStore((s) => s.addRoomBlock);
  const setFloorMaterial = useProjectStore((s) => s.setFloorMaterial);
  const setActiveFloor = useProjectStore((s) => s.setActiveFloor);
  const addFloor = useProjectStore((s) => s.addFloor);
  const updateRoof = useProjectStore((s) => s.updateRoof);
  const applyDecorationStyle = useProjectStore((s) => s.applyDecorationStyle);
  const setBlueprintOverlay = useProjectStore((s) => s.setBlueprintOverlay);
  const updateBlueprintOverlay = useProjectStore(
    (s) => s.updateBlueprintOverlay
  );
  const setBlueprintCalibrationMode = useProjectStore(
    (s) => s.setBlueprintCalibrationMode
  );

  const glbInputRef = useRef<HTMLInputElement | null>(null);
  const blueprintInputRef = useRef<HTMLInputElement | null>(null);

  const [drawerTab, setDrawerTab] = useState<LeftDrawerTab>("catalog");
  const [category, setCategory] = useState<FurnitureCategory>("sala");
  const [searchQuery, setSearchQuery] = useState("");

  // Estado para criação de cômodo personalizado
  const [customRoomName, setCustomRoomName] = useState("Varanda Gourmet");
  const [customRoomW, setCustomRoomW] = useState(4.0);
  const [customRoomD, setCustomRoomD] = useState(3.2);
  const [customRoomMat, setCustomRoomMat] = useState("porcelanato-prata");

  const activeTab: LeftDrawerTab = mobileDrawerTab ?? drawerTab;

  const selectTab = (tab: LeftDrawerTab) => {
    setDrawerTab(tab);
    onSelectMobileTab?.(tab);
  };

  const activeFloor =
    project.floors.find((f) => f.id === project.activeFloorId) ??
    project.floors[0];

  const roof = project.roof ?? {
    enabled: false,
    style: "platibanda" as RoofStyle,
    overhang: 0.45,
    pitchHeight: 1.4,
    color: "#2C323C",
  };

  const tools: {
    id: EditorTool;
    label: string;
    shortcut: string;
    icon: typeof MousePointer2;
  }[] = [
    { id: "select", label: "Selecionar", shortcut: "V", icon: MousePointer2 },
    { id: "wall", label: "Parede", shortcut: "W", icon: PenTool },
    { id: "door", label: "Porta", shortcut: "D", icon: DoorOpen },
    { id: "window", label: "Janela", shortcut: "J", icon: AppWindow },
    { id: "pillar", label: "Pilar", shortcut: "P", icon: Columns3 },
    { id: "stair", label: "Escada", shortcut: "E", icon: TrendingUp },
    { id: "furniture", label: "Móvel 3D", shortcut: "M", icon: Armchair },
  ];

  const handleGlbUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const cleanName = file.name.replace(/\.(glb|gltf)$/i, "");
    addCustomGlbFurniture(cleanName, url, 1.1, 1.1, 1.0);
    onCloseMobileDrawer?.();
    e.target.value = "";
  };

  const handleBlueprintUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      const img = new Image();
      img.onload = () => {
        const aspectRatio = img.width > 0 && img.height > 0 ? img.width / img.height : 1.4;
        setBlueprintOverlay({
          dataUrl,
          name: file.name,
          opacity: 0.45,
          scaleWidthM: 12,
          aspectRatio,
          offsetX: 0,
          offsetZ: 0,
          visible: true,
        });
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const normalizedQuery = searchQuery
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  const filteredFurniture = normalizedQuery
    ? FURNITURE_CATALOG.filter((item) => {
        const hay = `${item.name} ${item.category} ${item.id}`
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "");
        return hay.includes(normalizedQuery);
      })
    : FURNITURE_CATALOG.filter((item) => item.category === category);

  const drawerTitle =
    activeTab === "catalog"
      ? `Biblioteca 3D (${FURNITURE_CATALOG.length})`
      : activeTab === "rooms"
      ? "Cômodos Prontos"
      : activeTab === "materials"
      ? "Materiais & Pintura 3D"
      : activeTab === "roof_styles"
      ? "Telhado & Estilos"
      : activeTab === "blueprint"
      ? "Planta Guia (Foto)"
      : "Pavimentos";

  const renderDrawerBody = () => (
    <div className="flex-1 overflow-y-auto p-3">
      {activeTab === "catalog" && (
        <div className="space-y-3">
          {/* Busca instantânea em todos os 26 móveis 3D */}
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#9EA6B3]" />
            <input
              id="catalog-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar sofá, cadeira, cama, pia..."
              className="h-8 w-full rounded-[6px] border border-[#343B47] bg-[#16191F] pl-8 pr-7 text-xs text-[#DDE1E6] placeholder:text-[#9EA6B3]/70 focus:border-[#FF7518] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Limpar busca"
                onClick={() => setSearchQuery("")}
                className="absolute top-1/2 right-2 -translate-y-1/2 text-[#9EA6B3] hover:text-[#DDE1E6] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {!normalizedQuery && (
            <div className="flex flex-wrap gap-1">
              {FURNITURE_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`rounded-[4px] px-2 py-1 text-[11px] font-medium cursor-pointer transition-colors ${
                    category === cat.id
                      ? "bg-[#FF7518] text-[#16191F]"
                      : "bg-[#292F38] text-[#DDE1E6] hover:bg-[#313844]"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          )}

          {filteredFurniture.length === 0 ? (
            <p className="rounded-[8px] border border-[#343B47] bg-[#16191F]/70 p-3 text-center text-xs text-[#9EA6B3]">
              Nenhum móvel encontrado para &ldquo;{searchQuery}&rdquo;.
            </p>
          ) : (
            <div className="space-y-2">
              {filteredFurniture.map((item) => {
                const isActive =
                  activeTool === "furniture" && placingCatalogId === item.id;
                return (
                  <div
                    key={item.id}
                    className={`rounded-[8px] border p-2.5 transition-colors ${
                      isActive
                        ? "border-[#FF7518] bg-[#292F38]"
                        : "border-[#343B47] bg-[#16191F]/70 hover:bg-[#292F38]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        id={`catalog-select-${item.id}`}
                        type="button"
                        onClick={() => {
                          setPlacingCatalogId(item.id);
                          onCloseMobileDrawer?.();
                        }}
                        className="text-left flex-1 cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className="inline-block h-3 w-3 shrink-0 rounded-[2px] border border-white/20"
                            style={{ backgroundColor: item.defaultColor }}
                          />
                          <span className="text-xs font-semibold text-[#DDE1E6]">
                            {item.name}
                          </span>
                        </div>
                        <p className="mt-1 font-[family-name:var(--font-jetbrains-mono)] text-[10px] text-[#9EA6B3]">
                          {item.width.toFixed(2)} × {item.depth.toFixed(2)} ×{" "}
                          {item.height.toFixed(2)} m
                        </p>
                      </button>

                      <button
                        id={`catalog-insert-${item.id}`}
                        type="button"
                        onClick={() => {
                          addFurnitureAt(item.id, { x: 0, z: 0 });
                          onCloseMobileDrawer?.();
                        }}
                        title={`Inserir ${item.name} no projeto`}
                        className="inline-flex h-7 shrink-0 items-center gap-1 rounded-[5px] bg-[#DDE1E6] px-2 text-[11px] font-semibold text-[#20242B] hover:bg-[#FF7518] hover:text-[#16191F] cursor-pointer"
                      >
                        <Plus className="h-3 w-3" />
                        Inserir
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Importar modelo 3D real .GLB/.glTF do computador/celular */}
          <div className="pt-2 border-t border-[#343B47]">
            <input
              ref={glbInputRef}
              type="file"
              accept=".glb,.gltf"
              onChange={handleGlbUpload}
              className="hidden"
            />
            <button
              id="catalog-import-glb-btn"
              type="button"
              onClick={() => glbInputRef.current?.click()}
              className="flex w-full items-center justify-center gap-1.5 rounded-[6px] border border-[#FF7518]/50 bg-[#16191F] py-2 text-xs font-semibold text-[#DDE1E6] hover:border-[#FF7518] cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5 text-[#FF7518]" />
              Importar Modelo .GLB
            </button>
          </div>
        </div>
      )}

      {activeTab === "rooms" && (
        <div className="space-y-4">
          <div className="flex items-start gap-2 rounded-[8px] border border-[#FF7518]/35 bg-[#FF7518]/10 p-2.5 text-[11px] leading-relaxed text-[#DDE1E6]">
            <Move className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF7518]" />
            <span>
              Adicione um cômodo completo com 1 clique e{" "}
              <strong>arraste-o no 2D</strong> (ou use as setas em Propriedades)
              para posicioná-lo onde quiser.
            </span>
          </div>

          <div className="space-y-1.5">
            <span className="block font-[family-name:var(--font-jetbrains-mono)] text-[10px] font-semibold uppercase tracking-[0.08em] text-[#9EA6B3]">
              Blocos Prontos (1 clique)
            </span>
            {ROOM_PRESETS.map((preset) => (
              <button
                key={preset.id}
                id={`add-room-preset-${preset.id}`}
                type="button"
                onClick={() => {
                  addRoomBlock({
                    label: preset.label,
                    widthM: preset.widthM,
                    depthM: preset.depthM,
                    floorMaterialId: preset.floorMaterialId,
                  });
                  onCloseMobileDrawer?.();
                }}
                className="flex w-full items-center justify-between gap-2 rounded-[8px] border border-[#343B47] bg-[#16191F]/80 p-2.5 text-left hover:border-[#FF7518] hover:bg-[#292F38] cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[#DDE1E6]">
                    {preset.label}
                  </p>
                  <p className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] text-[#9EA6B3]">
                    {preset.hint}
                  </p>
                </div>
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded bg-[#FF7518] text-[#16191F]">
                  <Plus className="h-3.5 w-3.5" />
                </span>
              </button>
            ))}
          </div>

          {/* Cômodo com medidas personalizadas */}
          <div className="space-y-2.5 rounded-[8px] border border-[#343B47] bg-[#16191F] p-3">
            <span className="block font-[family-name:var(--font-jetbrains-mono)] text-[10px] font-semibold uppercase text-[#FF7518]">
              Cômodo Personalizado
            </span>
            <div>
              <label className="block text-[10px] text-[#9EA6B3]">Nome</label>
              <input
                type="text"
                value={customRoomName}
                onChange={(e) => setCustomRoomName(e.target.value)}
                className="mt-0.5 h-8 w-full rounded border border-[#343B47] bg-[#20242B] px-2 text-xs text-[#DDE1E6] focus:border-[#FF7518] focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] text-[#9EA6B3]">
                  Larg. (m)
                </label>
                <input
                  type="number"
                  min={1.8}
                  max={16}
                  step={0.2}
                  value={customRoomW}
                  onChange={(e) =>
                    setCustomRoomW(Math.max(1.8, parseFloat(e.target.value) || 3))
                  }
                  className="mt-0.5 h-8 w-full rounded border border-[#343B47] bg-[#20242B] px-2 font-mono text-xs text-[#DDE1E6]"
                />
              </div>
              <div>
                <label className="block text-[10px] text-[#9EA6B3]">
                  Prof. (m)
                </label>
                <input
                  type="number"
                  min={1.8}
                  max={16}
                  step={0.2}
                  value={customRoomD}
                  onChange={(e) =>
                    setCustomRoomD(Math.max(1.8, parseFloat(e.target.value) || 3))
                  }
                  className="mt-0.5 h-8 w-full rounded border border-[#343B47] bg-[#20242B] px-2 font-mono text-xs text-[#DDE1E6]"
                />
              </div>
            </div>
            <div>
              <label className="block text-[10px] text-[#9EA6B3]">Piso PBR</label>
              <select
                value={customRoomMat}
                onChange={(e) => setCustomRoomMat(e.target.value)}
                className="mt-0.5 h-8 w-full rounded border border-[#343B47] bg-[#20242B] px-2 text-xs text-[#DDE1E6]"
              >
                {ARCHITECTURAL_MATERIALS.filter(
                  (m) => m.category === "piso" || m.category === "ambos"
                ).map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <button
              id="add-custom-room-btn"
              type="button"
              onClick={() => {
                addRoomBlock({
                  label: customRoomName.trim() || "Novo Cômodo",
                  widthM: customRoomW,
                  depthM: customRoomD,
                  floorMaterialId: customRoomMat,
                });
                onCloseMobileDrawer?.();
              }}
              className="flex w-full items-center justify-center gap-1.5 rounded-[6px] bg-[#FF7518] py-2 text-xs font-semibold text-[#16191F] hover:bg-[#E8630C] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Inserir Cômodo ({(customRoomW * customRoomD).toFixed(1)} m²)
            </button>
          </div>
        </div>
      )}

      {activeTab === "materials" && (
        <div className="space-y-2.5">
          <p className="text-[11px] leading-relaxed text-[#9EA6B3]">
            Clique no material para aplicar no piso geral ou use{" "}
            <strong className="text-[#FF7518]">Pintar 3D</strong> para clicar
            direto em qualquer parede ou piso no 3D.
          </p>
          {ARCHITECTURAL_MATERIALS.map((mat) => {
            const isSelected = activeFloor?.floorMaterialId === mat.id;
            const isBucket = paintBucketMaterialId === mat.id;
            return (
              <div
                key={mat.id}
                className={`flex items-center justify-between gap-2 rounded-[8px] border p-2 transition-colors ${
                  isBucket || isSelected
                    ? "border-[#FF7518] bg-[#292F38]"
                    : "border-[#343B47] bg-[#16191F]/70 hover:bg-[#292F38]"
                }`}
              >
                <button
                  id={`floor-mat-${mat.id}`}
                  type="button"
                  onClick={() => {
                    if (mat.category === "piso" || mat.category === "ambos") {
                      setFloorMaterial(mat.id);
                    } else {
                      setPaintBucketMaterialId(mat.id);
                    }
                  }}
                  className="flex flex-1 min-w-0 items-center gap-2.5 text-left cursor-pointer"
                >
                  <span
                    className="h-7 w-7 shrink-0 rounded-[5px] border border-white/15"
                    style={{ backgroundColor: mat.color }}
                  />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[#DDE1E6]">
                      {mat.name}
                    </p>
                    <p className="truncate text-[10px] text-[#9EA6B3]">
                      {mat.category === "parede" ? "Parede" : "Piso & Parede"}
                    </p>
                  </div>
                </button>
                <button
                  id={`paint-3d-${mat.id}`}
                  type="button"
                  onClick={() => {
                    setPaintBucketMaterialId(isBucket ? null : mat.id);
                    onCloseMobileDrawer?.();
                  }}
                  title="Ativar Balde 3D e clicar na parede ou piso"
                  className={`inline-flex h-7 shrink-0 items-center gap-1 rounded-[5px] px-2 text-[10.5px] font-semibold cursor-pointer ${
                    isBucket
                      ? "bg-[#FF7518] text-[#16191F]"
                      : "bg-[#20242B] text-[#DDE1E6] border border-[#343B47] hover:border-[#FF7518]"
                  }`}
                >
                  <PaintBucket className="h-3 w-3" />
                  3D
                </button>
              </div>
            );
          })}
        </div>
      )}

      {activeTab === "roof_styles" && (
        <div className="space-y-5">
          {/* Cobertura / Telhado 3D */}
          <div className="space-y-3 rounded-[8px] border border-[#343B47] bg-[#16191F] p-3">
            <div className="flex items-center justify-between">
              <span className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] font-semibold uppercase text-[#FF7518]">
                Cobertura & Telhado 3D
              </span>
              <button
                id="roof-toggle-btn"
                type="button"
                onClick={() => updateRoof({ enabled: !roof.enabled })}
                className={`rounded px-2 py-0.5 text-[10px] font-semibold cursor-pointer ${
                  roof.enabled
                    ? "bg-[#FF7518] text-[#16191F]"
                    : "bg-[#292F38] text-[#DDE1E6]"
                }`}
              >
                {roof.enabled ? "Ativo" : "Ativar"}
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1">
              {(
                [
                  { id: "platibanda", label: "Platibanda" },
                  { id: "duas_aguas", label: "2 Águas" },
                  { id: "quatro_aguas", label: "4 Águas" },
                ] as { id: RoofStyle; label: string }[]
              ).map((st) => (
                <button
                  key={st.id}
                  id={`roof-style-${st.id}`}
                  type="button"
                  onClick={() => updateRoof({ enabled: true, style: st.id })}
                  className={`rounded py-1.5 text-[10.5px] font-medium cursor-pointer border ${
                    roof.enabled && roof.style === st.id
                      ? "bg-[#DDE1E6] text-[#20242B] border-[#DDE1E6]"
                      : "bg-[#20242B] text-[#DDE1E6] border-[#343B47]"
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>

            {roof.enabled && roof.style !== "platibanda" && (
              <div>
                <label className="flex justify-between text-[10px] text-[#9EA6B3]">
                  <span>Cumeeira (altura)</span>
                  <span>{roof.pitchHeight.toFixed(1)} m</span>
                </label>
                <input
                  type="range"
                  min={0.6}
                  max={3.2}
                  step={0.1}
                  value={roof.pitchHeight}
                  onChange={(e) =>
                    updateRoof({ pitchHeight: parseFloat(e.target.value) })
                  }
                  className="mt-1 w-full accent-[#FF7518]"
                />
              </div>
            )}
          </div>

          {/* Estilos de Decoração Oficiais */}
          <div className="space-y-2">
            <span className="block font-[family-name:var(--font-jetbrains-mono)] text-[10px] font-semibold uppercase text-[#DDE1E6]">
              Estilos de Decoração (1 clique)
            </span>
            {DECORATION_STYLES.map((st) => (
              <button
                key={st.id}
                id={`style-preset-${st.id}`}
                type="button"
                onClick={() => applyDecorationStyle(st.id)}
                className="w-full rounded-[8px] border border-[#343B47] bg-[#16191F]/80 p-2.5 text-left hover:border-[#FF7518] cursor-pointer"
              >
                <p className="text-xs font-semibold text-[#DDE1E6]">{st.name}</p>
                <p className="mt-0.5 text-[10px] leading-snug text-[#9EA6B3]">
                  {st.summary}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}

      {activeTab === "floors" && (
        <div className="space-y-3">
          <p className="text-[11px] leading-relaxed text-[#9EA6B3]">
            Gerencie múltiplos pavimentos empilhados em elevação real no 3D.
          </p>
          <div className="space-y-2">
            {project.floors.map((fl) => {
              const active = fl.id === project.activeFloorId;
              return (
                <button
                  key={fl.id}
                  type="button"
                  onClick={() => setActiveFloor(fl.id)}
                  className={`flex w-full items-center justify-between rounded-[8px] border px-3 py-2.5 text-left cursor-pointer ${
                    active
                      ? "border-[#FF7518] bg-[#292F38] text-[#DDE1E6]"
                      : "border-[#343B47] bg-[#16191F]/70 text-[#9EA6B3] hover:text-[#DDE1E6]"
                  }`}
                >
                  <div>
                    <p className="text-xs font-semibold">{fl.name}</p>
                    <p className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] text-[#9EA6B3]">
                      Elevação +{fl.elevation.toFixed(2)} m · h={fl.ceilingHeight}m
                    </p>
                  </div>
                  <span className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] text-[#FF7518]">
                    {fl.walls.length} par.
                  </span>
                </button>
              );
            })}
          </div>

          <button
            id="studio-add-floor-btn"
            type="button"
            onClick={addFloor}
            className="flex w-full items-center justify-center gap-1.5 rounded-[6px] bg-[#FF7518] py-2 text-xs font-semibold text-[#16191F] hover:bg-[#E8630C] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Adicionar Pavimento Superior
          </button>
        </div>
      )}

      {activeTab === "blueprint" && (
        <div className="space-y-4">
          <p className="text-[11px] leading-relaxed text-[#9EA6B3]">
            Suba a imagem de uma planta baixa (PNG/JPG), calibre uma medida
            real e desenhe as paredes 2D/3D por cima com precisão.
          </p>

          <input
            ref={blueprintInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleBlueprintUpload}
            className="hidden"
          />

          <button
            id="upload-blueprint-btn"
            type="button"
            onClick={() => blueprintInputRef.current?.click()}
            className="flex w-full items-center justify-center gap-1.5 rounded-[6px] bg-[#FF7518] py-2.5 text-xs font-semibold text-[#16191F] hover:bg-[#E8630C] cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" />
            {project.blueprint ? "Trocar Imagem da Planta" : "Subir Planta Baixa"}
          </button>

          {project.blueprint && (
            <div className="space-y-3 rounded-[8px] border border-[#343B47] bg-[#16191F] p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-xs font-semibold text-[#DDE1E6]">
                  {project.blueprint.name}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    updateBlueprintOverlay({
                      visible: !project.blueprint?.visible,
                    })
                  }
                  title="Mostrar / ocultar planta guia"
                  className="text-[#DDE1E6] hover:text-[#FF7518] cursor-pointer"
                >
                  {project.blueprint.visible ? (
                    <Eye className="h-4 w-4" />
                  ) : (
                    <EyeOff className="h-4 w-4 text-[#9EA6B3]" />
                  )}
                </button>
              </div>

              <div>
                <label className="flex justify-between text-[10.5px] text-[#9EA6B3]">
                  <span>Transparência</span>
                  <span>{Math.round(project.blueprint.opacity * 100)}%</span>
                </label>
                <input
                  type="range"
                  min={0.1}
                  max={0.95}
                  step={0.05}
                  value={project.blueprint.opacity}
                  onChange={(e) =>
                    updateBlueprintOverlay({
                      opacity: parseFloat(e.target.value),
                    })
                  }
                  className="mt-1 w-full accent-[#FF7518]"
                />
              </div>

              <div>
                <label className="block text-[10.5px] text-[#9EA6B3]">
                  Largura Total da Imagem (m)
                </label>
                <input
                  type="number"
                  step={0.5}
                  min={2}
                  max={80}
                  value={project.blueprint.scaleWidthM}
                  onChange={(e) =>
                    updateBlueprintOverlay({
                      scaleWidthM: Math.max(2, parseFloat(e.target.value) || 12),
                    })
                  }
                  className="mt-1 h-8 w-full rounded border border-[#343B47] bg-[#20242B] px-2 font-mono text-xs text-[#DDE1E6]"
                />
              </div>

              <button
                id="calibrate-blueprint-btn"
                type="button"
                onClick={() => {
                  setBlueprintCalibrationMode(true);
                  onCloseMobileDrawer?.();
                }}
                className="flex w-full items-center justify-center gap-1.5 rounded-[6px] border border-[#FF7518]/60 bg-[#20242B] py-2 text-xs font-semibold text-[#FF7518] hover:bg-[#292F38] cursor-pointer"
              >
                <Ruler className="h-3.5 w-3.5" />
                Calibrar Escala (2 Pontos)
              </button>

              <button
                type="button"
                onClick={() => setBlueprintOverlay(null)}
                className="flex w-full items-center justify-center gap-1.5 rounded-[6px] bg-[#20242B] py-1.5 text-[11px] text-[#9EA6B3] hover:text-[#EF4444] cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remover Planta Guia
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );

  return (
    <>
      <aside className="flex shrink-0 border-r border-[#343B47] bg-[#20242B]">
        {/* Trilho Principal de Ferramentas CAD */}
        <div className="flex w-14 sm:w-16 flex-col items-center gap-1 border-r border-[#343B47] bg-[#16191F] py-2 overflow-y-auto">
          {tools.map((tool) => {
            const Icon = tool.icon;
            const active = activeTool === tool.id;
            return (
              <button
                key={tool.id}
                id={`tool-${tool.id}`}
                type="button"
                onClick={() => {
                  setActiveTool(tool.id);
                  if (tool.id === "furniture") selectTab("catalog");
                }}
                aria-pressed={active}
                title={`${tool.label} (${tool.shortcut})`}
                className={`flex h-10 w-11 sm:h-11 sm:w-12 shrink-0 flex-col items-center justify-center rounded-[8px] transition-colors cursor-pointer ${
                  active
                    ? "bg-[#FF7518] text-[#16191F]"
                    : "text-[#DDE1E6] hover:bg-[#292F38]"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="mt-0.5 text-[9px] font-medium leading-none">
                  {tool.label.split(" ")[0]}
                </span>
              </button>
            );
          })}

          <div className="my-1 h-px w-8 bg-[#343B47]" />

          <button
            id="drawer-tab-rooms"
            type="button"
            onClick={() => selectTab("rooms")}
            title="Adicionar Cômodos Prontos"
            className={`flex h-10 w-11 sm:h-11 sm:w-12 shrink-0 flex-col items-center justify-center rounded-[8px] transition-colors cursor-pointer ${
              activeTab === "rooms"
                ? "bg-[#DDE1E6] text-[#20242B]"
                : "text-[#9EA6B3] hover:bg-[#292F38] hover:text-[#DDE1E6]"
            }`}
          >
            <LayoutGrid className="h-4 w-4" />
            <span className="mt-0.5 text-[9px] font-medium leading-none">
              Cômodos
            </span>
          </button>

          <button
            id="drawer-tab-materials"
            type="button"
            onClick={() => selectTab("materials")}
            title="Pisos e Pintura 3D"
            className={`flex h-10 w-11 sm:h-11 sm:w-12 shrink-0 flex-col items-center justify-center rounded-[8px] transition-colors cursor-pointer ${
              activeTab === "materials"
                ? "bg-[#DDE1E6] text-[#20242B]"
                : "text-[#9EA6B3] hover:bg-[#292F38] hover:text-[#DDE1E6]"
            }`}
          >
            <PaintBucket className="h-4 w-4" />
            <span className="mt-0.5 text-[9px] font-medium leading-none">
              Pintar
            </span>
          </button>

          <button
            id="drawer-tab-blueprint"
            type="button"
            onClick={() => selectTab("blueprint")}
            title="Planta Guia (Subir foto para desenhar por cima)"
            className={`flex h-10 w-11 sm:h-11 sm:w-12 shrink-0 flex-col items-center justify-center rounded-[8px] transition-colors cursor-pointer ${
              activeTab === "blueprint"
                ? "bg-[#DDE1E6] text-[#20242B]"
                : "text-[#9EA6B3] hover:bg-[#292F38] hover:text-[#DDE1E6]"
            }`}
          >
            <FileImage className="h-4 w-4" />
            <span className="mt-0.5 text-[9px] font-medium leading-none">
              Planta
            </span>
          </button>

          <button
            id="drawer-tab-roof"
            type="button"
            onClick={() => selectTab("roof_styles")}
            title="Telhado, Fachada e Estilos"
            className={`flex h-10 w-11 sm:h-11 sm:w-12 shrink-0 flex-col items-center justify-center rounded-[8px] transition-colors cursor-pointer ${
              activeTab === "roof_styles"
                ? "bg-[#DDE1E6] text-[#20242B]"
                : "text-[#9EA6B3] hover:bg-[#292F38] hover:text-[#DDE1E6]"
            }`}
          >
            <Home className="h-4 w-4" />
            <span className="mt-0.5 text-[9px] font-medium leading-none">
              Telhado
            </span>
          </button>

          <button
            id="drawer-tab-floors"
            type="button"
            onClick={() => selectTab("floors")}
            title="Pavimentos"
            className={`flex h-10 w-11 sm:h-11 sm:w-12 shrink-0 flex-col items-center justify-center rounded-[8px] transition-colors cursor-pointer ${
              activeTab === "floors"
                ? "bg-[#DDE1E6] text-[#20242B]"
                : "text-[#9EA6B3] hover:bg-[#292F38] hover:text-[#DDE1E6]"
            }`}
          >
            <Layers className="h-4 w-4" />
            <span className="mt-0.5 text-[9px] font-medium leading-none">
              Andares
            </span>
          </button>
        </div>

        {/* Gaveta Lateral Fixa em Desktop (lg+) */}
        <div className="hidden lg:flex w-64 flex-col overflow-hidden bg-[#20242B]">
          <div className="flex items-center justify-between border-b border-[#343B47] px-3.5 py-2.5">
            <h2 className="font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-semibold uppercase tracking-[0.1em] text-[#DDE1E6]">
              {drawerTitle}
            </h2>
            {activeTab !== "catalog" && (
              <button
                type="button"
                onClick={() => setDrawerTab("catalog")}
                className="text-[11px] text-[#FF7518] hover:underline cursor-pointer"
              >
                Móveis
              </button>
            )}
          </div>
          {renderDrawerBody()}
        </div>
      </aside>

      {/* Gaveta Slide-Over Responsiva em Mobile / Tablet (< lg) */}
      {mobileDrawerTab && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={drawerTitle}
          className="fixed inset-0 z-40 flex lg:hidden bg-[#16191F]/70 backdrop-blur-xs"
          onClick={onCloseMobileDrawer}
        >
          <div
            className="flex h-full w-[82vw] max-w-xs flex-col border-r border-[#343B47] bg-[#20242B] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#343B47] bg-[#16191F] px-4 py-3">
              <h2 className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold uppercase tracking-[0.1em] text-[#FF7518]">
                {drawerTitle}
              </h2>
              <button
                id="mobile-left-drawer-close"
                type="button"
                onClick={onCloseMobileDrawer}
                aria-label="Fechar gaveta"
                className="flex h-7 w-7 items-center justify-center rounded-[6px] border border-[#343B47] text-[#DDE1E6]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderDrawerBody()}
          </div>
        </div>
      )}
    </>
  );
}
