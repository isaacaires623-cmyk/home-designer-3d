"use client";

import { useMemo, useState } from "react";
import { X, Plus, Download, AlertTriangle, Trash2 } from "lucide-react";
import { useProjectStore } from "@/store/useProjectStore";
import {
  calculateFloorBudget,
  DEFAULT_PRICE_TABLE,
  DEFAULT_SUPPLIERS,
  formatBRL,
  type BudgetLineItem,
  type SupplierRecord,
} from "@/core/budget/calculator";
import { triggerFileDownload } from "@/core/exports/sceneExporters";

interface BudgetModalProps {
  open: boolean;
  onClose: () => void;
}

export function BudgetModal({ open, onClose }: BudgetModalProps) {
  const project = useProjectStore((s) => s.project);
  const floor =
    project.floors.find((f) => f.id === project.activeFloorId) ??
    project.floors[0];

  const [wastePercent, setWastePercent] = useState(
    DEFAULT_PRICE_TABLE.wasteFactorPercent
  );
  const [unitOverrides, setUnitOverrides] = useState<Record<string, number>>({});
  const [manualItems, setManualItems] = useState<BudgetLineItem[]>([]);
  const [suppliers, setSuppliers] = useState<SupplierRecord[]>(DEFAULT_SUPPLIERS);

  // Form item manual
  const [mDesc, setMDesc] = useState("");
  const [mQty, setMQty] = useState("1");
  const [mUnit, setMUnit] = useState("un");
  const [mPrice, setMPrice] = useState("450");

  // Form fornecedor
  const [sName, setSName] = useState("");
  const [sSpec, setSSpec] = useState("");

  const summary = useMemo(
    () =>
      calculateFloorBudget(
        floor,
        { ...DEFAULT_PRICE_TABLE, wasteFactorPercent: wastePercent },
        manualItems,
        unitOverrides
      ),
    [floor, wastePercent, manualItems, unitOverrides]
  );

  if (!open) return null;

  const handleAddManualItem = () => {
    const desc = mDesc.trim();
    const qty = parseFloat(mQty);
    const price = parseFloat(mPrice);
    if (!desc || Number.isNaN(qty) || qty <= 0 || Number.isNaN(price) || price < 0) {
      return;
    }
    setManualItems((prev) => [
      ...prev,
      {
        id: `man-${Date.now()}`,
        category: "manual",
        description: desc,
        roomName: "Informado Manualmente",
        quantity: qty,
        unit: mUnit || "un",
        unitPriceBRL: price,
        totalBRL: Math.round(qty * price * 100) / 100,
        origin: "manual",
      },
    ]);
    setMDesc("");
  };

  const handleAddSupplier = () => {
    if (!sName.trim()) return;
    setSuppliers((prev) => [
      ...prev,
      {
        id: `sup-${Date.now()}`,
        name: sName.trim(),
        specialty: sSpec.trim() || "Materiais Gerais",
        contact: "Cadastrado no projeto",
      },
    ]);
    setSName("");
    setSSpec("");
  };

  const handleExportCsv = () => {
    const header = "Descricao;Ambiente;Quantidade;Unidade;PrecoUnitarioBRL;SubtotalBRL;Origem\n";
    const rows = summary.lines
      .map(
        (l) =>
          `"${l.description}";"${l.roomName}";${l.quantity};"${l.unit}";${l.unitPriceBRL};${l.totalBRL};"${l.origin}"`
      )
      .join("\n");
    triggerFileDownload(
      new Blob([header + rows], { type: "text/csv;charset=utf-8" }),
      `orcamento-${project.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.csv`
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="budget-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#16191F]/85 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-[12px] border border-[#343B47] bg-[#20242B] text-[#DDE1E6] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#343B47] bg-[#16191F] px-6 py-4">
          <div>
            <p className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] uppercase tracking-[0.14em] text-[#FF7518]">
              Quantitativos Reais · {floor.name}
            </p>
            <h2
              id="budget-modal-title"
              className="mt-0.5 font-[family-name:var(--font-space-grotesk)] text-xl font-semibold"
            >
              Orçamento e Lista de Materiais
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="budget-export-csv"
              type="button"
              onClick={handleExportCsv}
              className="inline-flex h-8 items-center gap-1.5 rounded-[6px] bg-[#DDE1E6] px-3 text-xs font-semibold text-[#20242B] hover:bg-white cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              Exportar CSV
            </button>
            <button
              id="budget-modal-close"
              type="button"
              onClick={onClose}
              aria-label="Fechar orçamento"
              className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-[#343B47] text-[#DDE1E6] hover:bg-[#292F38] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Aviso Obrigatório */}
          <div className="flex items-start gap-3 rounded-[8px] border border-[#FF7518]/35 bg-[#16191F] p-3.5 text-xs text-[#DDE1E6]/90">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF7518]" />
            <p>
              Os valores abaixo diferenciam quantidades <strong>Calculadas</strong>{" "}
              (extraídas da geometria real em metros), <strong>Estimadas</strong>{" "}
              (com fator de perda/rendimento) e <strong>Manuais</strong>. Não
              substituem orçamento executivo definitivo de obra.
            </p>
          </div>

          {/* Cartões de Totais */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-[8px] border border-[#343B47] bg-[#16191F] p-4">
              <span className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] uppercase text-[#9EA6B3]">
                Calculado (Geometria)
              </span>
              <p className="mt-1 font-[family-name:var(--font-space-grotesk)] text-lg font-semibold">
                {formatBRL(summary.totalCalculatedBRL)}
              </p>
            </div>
            <div className="rounded-[8px] border border-[#343B47] bg-[#16191F] p-4">
              <span className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] uppercase text-[#9EA6B3]">
                Estimado (Perda/Mão Obra)
              </span>
              <p className="mt-1 font-[family-name:var(--font-space-grotesk)] text-lg font-semibold">
                {formatBRL(summary.totalEstimatedBRL)}
              </p>
            </div>
            <div className="rounded-[8px] border border-[#343B47] bg-[#16191F] p-4">
              <span className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] uppercase text-[#9EA6B3]">
                Informado Manualmente
              </span>
              <p className="mt-1 font-[family-name:var(--font-space-grotesk)] text-lg font-semibold">
                {formatBRL(summary.totalManualBRL)}
              </p>
            </div>
            <div className="rounded-[8px] bg-[#DDE1E6] p-4 text-[#20242B]">
              <span className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] font-semibold uppercase text-[#20242B]/70">
                Total Geral Estimado
              </span>
              <p className="mt-1 font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-[#20242B]">
                {formatBRL(summary.grandTotalBRL)}
              </p>
            </div>
          </div>

          {/* Orçamento por Ambiente + Margem de Perda */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-[8px] border border-[#343B47] bg-[#292F38] px-4 py-3">
            <div className="flex flex-wrap gap-2">
              {summary.byRoom.map((r) => (
                <span
                  key={r.roomName}
                  className="rounded-[5px] bg-[#20242B] px-2.5 py-1 font-[family-name:var(--font-jetbrains-mono)] text-[11px]"
                >
                  {r.roomName} ({r.areaM2} m²):{" "}
                  <strong className="text-[#FF7518]">
                    {formatBRL(r.estimatedBRL)}
                  </strong>
                </span>
              ))}
            </div>
            <label className="flex items-center gap-2 text-xs">
              <span>Perda de piso (%):</span>
              <input
                type="number"
                min={0}
                max={30}
                value={wastePercent}
                onChange={(e) => setWastePercent(Number(e.target.value) || 0)}
                className="h-7 w-16 rounded border border-[#343B47] bg-[#16191F] px-2 font-[family-name:var(--font-jetbrains-mono)] text-xs text-[#DDE1E6]"
              />
            </label>
          </div>

          {/* Tabela Editável de Itens */}
          <div className="overflow-x-auto rounded-[8px] border border-[#343B47]">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead>
                <tr className="bg-[#16191F] font-[family-name:var(--font-jetbrains-mono)] text-[10px] uppercase text-[#9EA6B3]">
                  <th className="px-4 py-3">Item / Material</th>
                  <th className="px-3 py-3">Ambiente</th>
                  <th className="px-3 py-3">Qtd.</th>
                  <th className="px-3 py-3">Unitário (R$)</th>
                  <th className="px-3 py-3">Subtotal</th>
                  <th className="px-3 py-3">Origem</th>
                  <th className="px-2 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[#343B47]">
                {summary.lines.map((line) => (
                  <tr key={line.id} className="hover:bg-[#292F38]/60">
                    <td className="px-4 py-2.5 font-medium text-[#DDE1E6]">
                      {line.description}
                    </td>
                    <td className="px-3 py-2.5 text-[#9EA6B3]">{line.roomName}</td>
                    <td className="px-3 py-2.5 font-[family-name:var(--font-jetbrains-mono)]">
                      {line.quantity} {line.unit}
                    </td>
                    <td className="px-3 py-2.5">
                      {line.origin === "manual" ? (
                        <span className="font-[family-name:var(--font-jetbrains-mono)]">
                          {formatBRL(line.unitPriceBRL)}
                        </span>
                      ) : (
                        <input
                          type="number"
                          min={0}
                          step={5}
                          value={line.unitPriceBRL}
                          onChange={(e) =>
                            setUnitOverrides((prev) => ({
                              ...prev,
                              [line.id]: Math.max(0, parseFloat(e.target.value) || 0),
                            }))
                          }
                          aria-label={`Preço unitário de ${line.description}`}
                          className="h-7 w-24 rounded border border-[#343B47] bg-[#16191F] px-2 font-[family-name:var(--font-jetbrains-mono)] text-xs text-[#DDE1E6]"
                        />
                      )}
                    </td>
                    <td className="px-3 py-2.5 font-[family-name:var(--font-jetbrains-mono)] font-semibold">
                      {formatBRL(line.totalBRL)}
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        className={`rounded px-2 py-0.5 font-[family-name:var(--font-jetbrains-mono)] text-[10px] uppercase ${
                          line.origin === "calculado"
                            ? "bg-[#DDE1E6] text-[#20242B]"
                            : line.origin === "estimado"
                            ? "bg-[#FF7518]/20 text-[#FF7518]"
                            : "bg-[#292F38] text-[#DDE1E6] border border-[#343B47]"
                        }`}
                      >
                        {line.origin}
                      </span>
                    </td>
                    <td className="px-2 py-2.5">
                      {line.origin === "manual" && (
                        <button
                          type="button"
                          onClick={() =>
                            setManualItems((prev) =>
                              prev.filter((m) => m.id !== line.id)
                            )
                          }
                          aria-label="Remover item manual"
                          className="text-[#9EA6B3] hover:text-[#EF4444] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Adicionar Item Manual + Cadastro de Fornecedor */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-[8px] bg-[#DDE1E6] p-4 text-[#20242B]">
              <h3 className="font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-semibold uppercase tracking-[0.08em]">
                Adicionar Item Manual ao Orçamento
              </h3>
              <div className="mt-3 grid grid-cols-12 gap-2">
                <input
                  type="text"
                  placeholder="Ex.: Forro de gesso acartonado"
                  value={mDesc}
                  onChange={(e) => setMDesc(e.target.value)}
                  className="col-span-12 sm:col-span-6 h-9 rounded border border-[#BCC3CE] bg-[#EDF0F4] px-2.5 text-xs"
                />
                <input
                  type="number"
                  placeholder="Qtd"
                  value={mQty}
                  onChange={(e) => setMQty(e.target.value)}
                  className="col-span-4 sm:col-span-2 h-9 rounded border border-[#BCC3CE] bg-[#EDF0F4] px-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Un"
                  value={mUnit}
                  onChange={(e) => setMUnit(e.target.value)}
                  className="col-span-4 sm:col-span-2 h-9 rounded border border-[#BCC3CE] bg-[#EDF0F4] px-2 text-xs"
                />
                <input
                  type="number"
                  placeholder="R$ unit."
                  value={mPrice}
                  onChange={(e) => setMPrice(e.target.value)}
                  className="col-span-4 sm:col-span-2 h-9 rounded border border-[#BCC3CE] bg-[#EDF0F4] px-2 text-xs"
                />
              </div>
              <button
                id="budget-add-manual-btn"
                type="button"
                onClick={handleAddManualItem}
                className="mt-3 inline-flex items-center gap-1.5 rounded-[6px] bg-[#FF7518] px-3 py-1.5 text-xs font-semibold text-[#16191F] hover:bg-[#E8630C] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Incluir item manual
              </button>
            </div>

            <div className="rounded-[8px] border border-[#343B47] bg-[#16191F] p-4">
              <h3 className="font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-semibold uppercase tracking-[0.08em] text-[#FF7518]">
                Fornecedores de Referência ({suppliers.length})
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs text-[#DDE1E6]/90">
                {suppliers.map((s) => (
                  <li key={s.id} className="flex justify-between border-b border-[#343B47] pb-1">
                    <span className="font-medium">{s.name}</span>
                    <span className="text-[#9EA6B3]">{s.specialty}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex gap-2">
                <input
                  type="text"
                  placeholder="Nome do fornecedor"
                  value={sName}
                  onChange={(e) => setSName(e.target.value)}
                  className="h-8 flex-1 rounded border border-[#343B47] bg-[#20242B] px-2.5 text-xs text-[#DDE1E6]"
                />
                <input
                  type="text"
                  placeholder="Especialidade"
                  value={sSpec}
                  onChange={(e) => setSSpec(e.target.value)}
                  className="h-8 w-36 rounded border border-[#343B47] bg-[#20242B] px-2.5 text-xs text-[#DDE1E6]"
                />
                <button
                  type="button"
                  onClick={handleAddSupplier}
                  className="rounded bg-[#DDE1E6] px-2.5 text-xs font-semibold text-[#20242B] hover:bg-white cursor-pointer"
                >
                  Salvar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
