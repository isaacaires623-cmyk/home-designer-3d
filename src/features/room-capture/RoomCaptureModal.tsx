"use client";

import { useEffect, useRef, useState } from "react";
import { X, Camera, Upload, Plus, Trash2, CheckCircle2, AlertTriangle } from "lucide-react";
import { useProjectStore } from "@/store/useProjectStore";
import type { MeasurementSource } from "@/core/geometry/types";
import {
  buildEditableRoomFromCalibration,
  type CalibratedOpeningSpec,
  type WallSide,
} from "@/core/reconstruction/solver";

interface RoomCaptureModalProps {
  open: boolean;
  onClose: () => void;
}

interface UploadedPhoto {
  id: string;
  tag: string;
  dataUrl: string;
}

const SOURCE_LABELS: Record<MeasurementSource, string> = {
  estimated_image: "Estimada por Imagem",
  sensor_measured: "Obtida por Sensor",
  manual_input: "Informada Manualmente",
  user_confirmed: "Confirmada pelo Usuário",
};

export function RoomCaptureModal({ open, onClose }: RoomCaptureModalProps) {
  const applyReconstructedRoom = useProjectStore((s) => s.applyReconstructedRoom);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [photoTag, setPhotoTag] = useState("Parede Norte");
  const [photos, setPhotos] = useState<UploadedPhoto[]>([]);

  // Calibração de Medidas Reais
  const [roomLabel, setRoomLabel] = useState("Sala de Estar Real");
  const [widthM, setWidthM] = useState(4.8);
  const [depthM, setDepthM] = useState(3.6);
  const [ceilingHeightM, setCeilingHeightM] = useState(2.8);
  const [wallThicknessM, setWallThicknessM] = useState(0.15);
  const [measurementSource, setMeasurementSource] =
    useState<MeasurementSource>("manual_input");
  const [openings, setOpenings] = useState<CalibratedOpeningSpec[]>([
    {
      id: "cal-op-1",
      side: "sul",
      type: "door",
      widthM: 0.9,
      heightM: 2.1,
      sillHeightM: 0,
      distanceFromCornerM: 0.6,
      source: "manual_input",
    },
    {
      id: "cal-op-2",
      side: "norte",
      type: "window",
      widthM: 1.8,
      heightM: 1.3,
      sillHeightM: 0.95,
      distanceFromCornerM: 1.5,
      source: "manual_input",
    },
  ]);

  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!open && streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      setCameraActive(false);
    }
  }, [open]);

  if (!open) return null;

  const handleStartCamera = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        "Câmera não disponível neste navegador. Utilize o upload de fotos da galeria abaixo."
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraActive(true);
    } catch {
      setCameraError(
        "Permissão de câmera negada ou dispositivo sem câmera. Envie fotos da galeria abaixo."
      );
    }
  };

  const handleSnapPhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement("canvas");
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
    setPhotos((prev) => [
      ...prev,
      { id: `ph-${Date.now()}`, tag: photoTag, dataUrl },
    ]);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setPhotos((prev) => [
            ...prev,
            {
              id: `up-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              tag: photoTag,
              dataUrl: reader.result as string,
            },
          ]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleAddOpening = () => {
    setOpenings((prev) => [
      ...prev,
      {
        id: `cal-op-${Date.now()}`,
        side: "leste",
        type: "window",
        widthM: 1.4,
        heightM: 1.2,
        sillHeightM: 1.0,
        distanceFromCornerM: 0.8,
        source: measurementSource,
      },
    ]);
  };

  const handleReconstruct = async () => {
    setLoading(true);
    setFeedback(null);

    const calibrationPayload = {
      roomLabel,
      widthM,
      depthM,
      ceilingHeightM,
      wallThicknessM,
      measurementSource,
      wallMaterialId: "tinta-neva",
      floorMaterialId: "porcelanato-prata",
      openings,
    };

    const commitGeometry = (
      geometry: ReturnType<typeof buildEditableRoomFromCalibration>,
      note: string
    ) => {
      applyReconstructedRoom({
        roomLabel,
        nodes: geometry.nodes,
        walls: geometry.walls,
        openings: geometry.openings,
        floorMaterialId: "porcelanato-prata",
        ceilingHeight: ceilingHeightM,
        capture: photos[0]
          ? {
              id: `cap-${Date.now()}`,
              roomLabel,
              imageDataUrl: photos[0].dataUrl,
              capturedAt: new Date().toISOString(),
              measurementSource,
              dimensionsM: {
                width: widthM,
                depth: depthM,
                height: ceilingHeightM,
              },
            }
          : undefined,
      });
      setFeedback(note);
      onClose();
    };

    try {
      const res = await fetch("/api/room-reconstruct", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...calibrationPayload,
          photoCount: photos.length,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.ok && data.geometry) {
          commitGeometry(data.geometry, data.providerNote);
          return;
        }
      }
      // Fallback transparente em hospedagem estática (GitHub Pages)
      const localGeo = buildEditableRoomFromCalibration(calibrationPayload);
      commitGeometry(
        localGeo,
        "Solver Geométrico Calibrado executado localmente (hospedagem estática GitHub Pages)."
      );
    } catch {
      const localGeo = buildEditableRoomFromCalibration(calibrationPayload);
      commitGeometry(
        localGeo,
        "Solver Geométrico Calibrado executado localmente (hospedagem estática GitHub Pages)."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="capture-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#16191F]/85 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-[12px] border border-[#343B47] bg-[#20242B] text-[#DDE1E6] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#343B47] bg-[#16191F] px-6 py-4">
          <div>
            <p className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] uppercase tracking-[0.14em] text-[#FF7518]">
              Captura Real · Calibração Métrica · Modelo Editável
            </p>
            <h2
              id="capture-modal-title"
              className="mt-0.5 font-[family-name:var(--font-space-grotesk)] text-xl font-semibold"
            >
              Capturar e Reconstruir Ambiente Real
            </h2>
          </div>
          <button
            id="capture-modal-close"
            type="button"
            onClick={onClose}
            aria-label="Fechar captura"
            className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-[#343B47] text-[#DDE1E6] hover:bg-[#292F38] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="flex items-start gap-3 rounded-[8px] border border-[#FF7518]/35 bg-[#16191F] p-3.5 text-xs text-[#DDE1E6]/90">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF7518]" />
            <p>
              <strong>Precisão Transparente:</strong> Fotografias comuns geram
              estimativas visuais; informe abaixo as medidas reais de calibração
              para gerar paredes, portas e janelas <strong>100% editáveis</strong>{" "}
              no 2D e 3D. Sensores LiDAR / ARKit RoomPlan exigem aplicativo nativo
              iOS futuro.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Etapa 1: Captura / Upload Guiado */}
            <div className="space-y-4 rounded-[10px] border border-[#343B47] bg-[#16191F] p-4">
              <div className="flex items-center justify-between">
                <h3 className="font-[family-name:var(--font-space-grotesk)] text-sm font-semibold">
                  1. Fotografias do Ambiente (Opcional p/ Referência)
                </h3>
                <select
                  value={photoTag}
                  onChange={(e) => setPhotoTag(e.target.value)}
                  className="h-7 rounded border border-[#343B47] bg-[#20242B] px-2 text-xs text-[#DDE1E6]"
                >
                  <option>Parede Norte</option>
                  <option>Parede Sul</option>
                  <option>Parede Leste</option>
                  <option>Parede Oeste</option>
                  <option>Piso e Teto</option>
                  <option>Ângulo Geral</option>
                </select>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleStartCamera}
                  className="inline-flex h-9 items-center gap-1.5 rounded-[6px] bg-[#292F38] border border-[#343B47] px-3 text-xs font-medium text-[#DDE1E6] hover:bg-[#313844] cursor-pointer"
                >
                  <Camera className="h-3.5 w-3.5 text-[#FF7518]" />
                  Usar Câmera
                </button>
                <label className="inline-flex h-9 items-center gap-1.5 rounded-[6px] bg-[#DDE1E6] px-3 text-xs font-semibold text-[#20242B] hover:bg-white cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  Importar da Galeria
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>

              {cameraError && (
                <p className="text-xs text-[#FF8C3D]">{cameraError}</p>
              )}

              {cameraActive && (
                <div className="space-y-2">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className="h-40 w-full rounded bg-black object-cover"
                  />
                  <button
                    type="button"
                    onClick={handleSnapPhoto}
                    className="w-full rounded bg-[#FF7518] py-1.5 text-xs font-semibold text-[#16191F] cursor-pointer"
                  >
                    Fotografar ({photoTag})
                  </button>
                </div>
              )}

              {photos.length > 0 ? (
                <div className="grid grid-cols-3 gap-2">
                  {photos.map((ph) => (
                    <div key={ph.id} className="relative overflow-hidden rounded border border-[#343B47]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={ph.dataUrl}
                        alt={ph.tag}
                        className="h-20 w-full object-cover"
                      />
                      <span className="block bg-[#20242B] px-1.5 py-0.5 text-[9px] text-[#DDE1E6] truncate">
                        {ph.tag}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs leading-relaxed text-[#9EA6B3]">
                  Dica: fotografe cada parede frontalmente e os cantos. A primeira
                  foto enviada também habilita o comparador <strong>Antes vs. Depois</strong>{" "}
                  na tela de Renderização.
                </p>
              )}
            </div>

            {/* Etapa 2: Calibração de Medidas Reais */}
            <div className="space-y-4 rounded-[10px] bg-[#DDE1E6] p-4 text-[#20242B]">
              <h3 className="font-[family-name:var(--font-space-grotesk)] text-sm font-semibold">
                2. Calibração de Medidas Reais (Metros)
              </h3>

              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block text-[10px] font-semibold uppercase text-[#20242B]/70">
                    Nome do Cômodo
                  </label>
                  <input
                    id="capture-room-label"
                    type="text"
                    value={roomLabel}
                    onChange={(e) => setRoomLabel(e.target.value)}
                    className="mt-1 h-9 w-full rounded border border-[#BCC3CE] bg-[#EDF0F4] px-2.5 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold uppercase text-[#20242B]/70">
                    Largura (m)
                  </label>
                  <input
                    id="capture-width-m"
                    type="number"
                    step={0.1}
                    min={1.5}
                    max={25}
                    value={widthM}
                    onChange={(e) => setWidthM(parseFloat(e.target.value) || 4)}
                    className="mt-1 h-9 w-full rounded border border-[#BCC3CE] bg-[#EDF0F4] px-2.5 font-[family-name:var(--font-jetbrains-mono)] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold uppercase text-[#20242B]/70">
                    Profundidade (m)
                  </label>
                  <input
                    id="capture-depth-m"
                    type="number"
                    step={0.1}
                    min={1.5}
                    max={25}
                    value={depthM}
                    onChange={(e) => setDepthM(parseFloat(e.target.value) || 3.5)}
                    className="mt-1 h-9 w-full rounded border border-[#BCC3CE] bg-[#EDF0F4] px-2.5 font-[family-name:var(--font-jetbrains-mono)] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold uppercase text-[#20242B]/70">
                    Pé-direito (m)
                  </label>
                  <input
                    type="number"
                    step={0.05}
                    min={2.0}
                    max={6.0}
                    value={ceilingHeightM}
                    onChange={(e) =>
                      setCeilingHeightM(parseFloat(e.target.value) || 2.8)
                    }
                    className="mt-1 h-9 w-full rounded border border-[#BCC3CE] bg-[#EDF0F4] px-2.5 font-[family-name:var(--font-jetbrains-mono)] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold uppercase text-[#20242B]/70">
                    Espessura Parede (m)
                  </label>
                  <input
                    type="number"
                    step={0.01}
                    min={0.09}
                    max={0.4}
                    value={wallThicknessM}
                    onChange={(e) =>
                      setWallThicknessM(parseFloat(e.target.value) || 0.15)
                    }
                    className="mt-1 h-9 w-full rounded border border-[#BCC3CE] bg-[#EDF0F4] px-2.5 font-[family-name:var(--font-jetbrains-mono)] text-xs"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-[10px] font-semibold uppercase text-[#20242B]/70">
                    Origem da Medida
                  </label>
                  <select
                    value={measurementSource}
                    onChange={(e) =>
                      setMeasurementSource(e.target.value as MeasurementSource)
                    }
                    className="mt-1 h-9 w-full rounded border border-[#BCC3CE] bg-[#EDF0F4] px-2 text-xs"
                  >
                    {Object.entries(SOURCE_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Portas e Janelas Calibradas */}
              <div className="border-t border-[#20242B]/15 pt-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold">
                    Portas e Janelas ({openings.length})
                  </span>
                  <button
                    type="button"
                    onClick={handleAddOpening}
                    className="inline-flex items-center gap-1 rounded bg-[#20242B] px-2 py-1 text-[10px] font-semibold text-[#DDE1E6] cursor-pointer"
                  >
                    <Plus className="h-3 w-3 text-[#FF7518]" />
                    Adicionar Vão
                  </button>
                </div>

                <div className="mt-2 space-y-1.5 max-h-32 overflow-y-auto">
                  {openings.map((op) => (
                    <div
                      key={op.id}
                      className="flex items-center gap-1.5 rounded bg-[#EDF0F4] p-1.5 text-[11px]"
                    >
                      <select
                        value={op.type}
                        onChange={(e) =>
                          setOpenings((prev) =>
                            prev.map((x) =>
                              x.id === op.id
                                ? {
                                    ...x,
                                    type: e.target.value as "door" | "window",
                                    sillHeightM:
                                      e.target.value === "door" ? 0 : 0.95,
                                  }
                                : x
                            )
                          )
                        }
                        className="h-7 rounded border border-[#BCC3CE] bg-white px-1 text-[11px]"
                      >
                        <option value="door">Porta</option>
                        <option value="window">Janela</option>
                      </select>
                      <select
                        value={op.side}
                        onChange={(e) =>
                          setOpenings((prev) =>
                            prev.map((x) =>
                              x.id === op.id
                                ? { ...x, side: e.target.value as WallSide }
                                : x
                            )
                          )
                        }
                        className="h-7 rounded border border-[#BCC3CE] bg-white px-1 text-[11px]"
                      >
                        <option value="norte">Norte</option>
                        <option value="sul">Sul</option>
                        <option value="leste">Leste</option>
                        <option value="oeste">Oeste</option>
                      </select>
                      <input
                        type="number"
                        step={0.1}
                        value={op.widthM}
                        title="Largura (m)"
                        onChange={(e) =>
                          setOpenings((prev) =>
                            prev.map((x) =>
                              x.id === op.id
                                ? { ...x, widthM: parseFloat(e.target.value) || 0.9 }
                                : x
                            )
                          )
                        }
                        className="h-7 w-14 rounded border border-[#BCC3CE] bg-white px-1 font-mono text-[11px]"
                      />
                      <span className="text-[10px]">m</span>
                      <button
                        type="button"
                        onClick={() =>
                          setOpenings((prev) => prev.filter((x) => x.id !== op.id))
                        }
                        aria-label="Remover abertura"
                        className="ml-auto text-[#20242B]/60 hover:text-[#B92B2B] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {feedback && (
            <div className="flex items-center gap-2 rounded bg-[#16191F] px-4 py-2.5 text-xs text-[#DDE1E6]">
              <CheckCircle2 className="h-4 w-4 text-[#FF7518]" />
              <span>{feedback}</span>
            </div>
          )}

          <div className="flex items-center justify-between border-t border-[#343B47] pt-4">
            <span className="font-[family-name:var(--font-jetbrains-mono)] text-xs text-[#9EA6B3]">
              Área calibrada: {(widthM * depthM).toFixed(2).replace(".", ",")} m² ·{" "}
              {SOURCE_LABELS[measurementSource]}
            </span>
            <button
              id="capture-reconstruct-btn"
              type="button"
              disabled={loading}
              onClick={handleReconstruct}
              className="inline-flex h-10 items-center gap-2 rounded-[8px] bg-[#FF7518] px-5 text-xs font-semibold text-[#16191F] hover:bg-[#E8630C] disabled:opacity-50 cursor-pointer"
            >
              {loading
                ? "Reconstruindo..."
                : "Gerar Planta 2D e Modelo 3D Editáveis"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
