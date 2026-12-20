"use client";

import { useState } from "react";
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

type DrawerTab = "catalog" | "materials" | "roof_styles" | "floors";

export function StudioLeftTools() {
  const activeTool = useProjectStore((s) => s.activeTool);
  const placingCatalogId = useProjectStore((s) => s.placingCatalogId);
  const project = useProjectStore((s) => s.project);

  const setActiveTool = useProjectStore((s) => s.setActiveTool);
  const setPlacingCatalogId = useProjectStore((s) => s.setPlacingCatalogId);
  const addFurnitureAt = useProjectStore((s) => s.addFurnitureAt);
  const setFloorMaterial = useProjectStore((s) => s.setFloorMaterial);
  const setActiveFloor = useProjectStore((s) => s.setActiveFloor);
  const addFloor = useProjectStore((s) => s.addFloor);
  const updateRoof = useProjectStore((s) => s.updateRoof);
  const applyDecorationStyle = useProjectStore((s) => s.applyDecorationStyle);

  const [drawerTab, setDrawerTab] = useState<DrawerTab>("catalog");
  const [category, setCategory] = useState<FurnitureCategory>("sala");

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
    { id: "furniture", label: "Móvel 3D", shortcut: "M", icon: Armchair },
  ];

  const filteredFurniture = FURNITURE_CATALOG.filter(
    (item) => item.category === category
  );

  return (
    <aside className="flex shrink-0 border-r border-[#343B47] bg-[#20242B]">
      {/* Trilho Principal de Ferramentas CAD */}
      <div className="flex w-16 flex-col items-center gap-1 border-r border-[#343B47] bg-[#16191F] py-2.5 overflow-y-auto">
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
                if (tool.id === "furniture") setDrawerTab("catalog");
              }}
              aria-pressed={active}
              title={`${tool.label} (${tool.shortcut})`}
              className={`flex h-11 w-12 shrink-0 flex-col items-center justify-center rounded-[8px] transition-colors cursor-pointer ${
                active
                  ? "bg-[#FF7518] text-[#16191F]"
                  : "text-[#DDE1E6] hover:bg-[#292F38]"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="mt-0.5 text-[9.5px] font-medium leading-none">
                {tool.label.split(" ")[0]}
              </span>
            </button>
          );
        })}

        <div className="my-1 h-px w-8 bg-[#343B47]" />

        <button
          id="drawer-tab-materials"
          type="button"
          onClick={() => setDrawerTab("materials")}
          title="Pisos e Materiais PBR"
          className={`flex h-11 w-12 shrink-0 flex-col items-center justify-center rounded-[8px] transition-colors cursor-pointer ${
            drawerTab === "materials"
              ? "bg-[#DDE1E6] text-[#20242B]"
              : "text-[#9EA6B3] hover:bg-[#292F38] hover:text-[#DDE1E6]"
          }`}
        >
          <PaintBucket className="h-4 w-4" />
          <span className="mt-0.5 text-[9.5px] font-medium leading-none">
            Pisos
          </span>
        </button>

        <button
          id="drawer-tab-roof"
          type="button"
          onClick={() => setDrawerTab("roof_styles")}
          title="Telhado, Fachada e Estilos"
          className={`flex h-11 w-12 shrink-0 flex-col items-center justify-center rounded-[8px] transition-colors cursor-pointer ${
            drawerTab === "roof_styles"
              ? "bg-[#DDE1E6] text-[#20242B]"
              : "text-[#9EA6B3] hover:bg-[#292F38] hover:text-[#DDE1E6]"
          }`}
        >
          <Home className="h-4 w-4" />
          <span className="mt-0.5 text-[9.5px] font-medium leading-none">
            Telhado
          </span>
        </button>

        <button
          id="drawer-tab-floors"
          type="button"
          onClick={() => setDrawerTab("floors")}
          title="Pavimentos"
          className={`flex h-11 w-12 shrink-0 flex-col items-center justify-center rounded-[8px] transition-colors cursor-pointer ${
            drawerTab === "floors"
              ? "bg-[#DDE1E6] text-[#20242B]"
              : "text-[#9EA6B3] hover:bg-[#292F38] hover:text-[#DDE1E6]"
          }`}
        >
          <Layers className="h-4 w-4" />
          <span className="mt-0.5 text-[9.5px] font-medium leading-none">
            Andares
          </span>
        </button>
      </div>

      {/* Gaveta Lateral */}
      <div className="hidden lg:flex w-64 flex-col overflow-hidden bg-[#20242B]">
        <div className="flex items-center justify-between border-b border-[#343B47] px-3.5 py-2.5">
          <h2 className="font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-semibold uppercase tracking-[0.1em] text-[#DDE1E6]">
            {drawerTab === "catalog"
              ? "Biblioteca 3D"
              : drawerTab === "materials"
              ? "Acabamento de Piso"
              : drawerTab === "roof_styles"
              ? "Telhado & Estilos"
              : "Pavimentos"}
          </h2>
          {drawerTab !== "catalog" && (
            <button
              type="button"
              onClick={() => setDrawerTab("catalog")}
              className="text-[11px] text-[#FF7518] hover:underline cursor-pointer"
            >
              Móveis
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          {drawerTab === "catalog" && (
            <div className="space-y-3">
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
                          onClick={() => setPlacingCatalogId(item.id)}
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
                          onClick={() => addFurnitureAt(item.id, { x: 0, z: 0 })}
                          title={`Inserir ${item.name} no centro`}
                          className="inline-flex h-7 items-center gap-1 rounded-[5px] bg-[#DDE1E6] px-2 text-[11px] font-semibold text-[#20242B] hover:bg-[#FF7518] hover:text-[#16191F] cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                          Inserir
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {drawerTab === "materials" && (
            <div className="space-y-2.5">
              <p className="text-[11px] leading-relaxed text-[#9EA6B3]">
                Aplique pisos PBR em tempo real no pavimento ativo.
              </p>
              {ARCHITECTURAL_MATERIALS.filter(
                (m) => m.category === "piso" || m.category === "ambos"
              ).map((mat) => {
                const isSelected = activeFloor?.floorMaterialId === mat.id;
                return (
                  <button
                    key={mat.id}
                    id={`floor-mat-${mat.id}`}
                    type="button"
                    onClick={() => setFloorMaterial(mat.id)}
                    className={`flex w-full items-center gap-3 rounded-[8px] border p-2.5 text-left cursor-pointer ${
                      isSelected
                        ? "border-[#FF7518] bg-[#292F38]"
                        : "border-[#343B47] bg-[#16191F]/70 hover:bg-[#292F38]"
                    }`}
                  >
                    <span
                      className="h-8 w-8 shrink-0 rounded-[5px] border border-white/15"
                      style={{ backgroundColor: mat.color }}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[#DDE1E6]">
                        {mat.name}
                      </p>
                      <p className="truncate text-[10px] text-[#9EA6B3]">
                        Rugosidade {mat.roughness}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {drawerTab === "roof_styles" && (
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
                    <p className="text-xs font-semibold text-[#DDE1E6]">
                      {st.name}
                    </p>
                    <p className="mt-0.5 text-[10px] leading-snug text-[#9EA6B3]">
                      {st.summary}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {drawerTab === "floors" && (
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
        </div>
      </div>
    </aside>
  );
}
