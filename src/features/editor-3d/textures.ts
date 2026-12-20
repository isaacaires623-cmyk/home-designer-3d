"use client";

import * as THREE from "three";

const textureCache = new Map<string, THREE.CanvasTexture>();

function createCanvas(size = 512): [HTMLCanvasElement, CanvasRenderingContext2D | null] {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  return [canvas, canvas.getContext("2d")];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  isColor = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Gera texturas PBR procedurais leves (100% client-side, sem CDN externo)
 * para pisos, paredes, madeira, porcelanato com rejunte, mármore, concreto e grama.
 */
export function getProceduralMaterialTexture(
  materialId: string
): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const cached = textureCache.get(materialId);
  if (cached) return cached;

  const [canvas, ctx] = createCanvas(512);
  if (!ctx) return null;

  let tex: THREE.CanvasTexture;

  if (materialId === "porcelanato-prata") {
    // Placas 2x2 de porcelanato acetinado com leve variação mineral e rejunte fino
    ctx.fillStyle = "#D2D7DE";
    ctx.fillRect(0, 0, 512, 512);

    const tiles = 2;
    const step = 512 / tiles;
    for (let tx = 0; tx < tiles; tx++) {
      for (let ty = 0; ty < tiles; ty++) {
        const shade = (tx + ty) % 2 === 0 ? "#D6DBE2" : "#CDD3DB";
        ctx.fillStyle = shade;
        ctx.fillRect(tx * step + 2, ty * step + 2, step - 4, step - 4);

        // Veios sutis minerais
        ctx.strokeStyle = "rgba(140, 150, 165, 0.14)";
        ctx.lineWidth = 1.5;
        for (let v = 0; v < 4; v++) {
          ctx.beginPath();
          ctx.moveTo(tx * step + 10, ty * step + 40 + v * 55);
          ctx.bezierCurveTo(
            tx * step + step * 0.35,
            ty * step + 20 + v * 58,
            tx * step + step * 0.7,
            ty * step + 70 + v * 52,
            tx * step + step - 10,
            ty * step + 45 + v * 54
          );
          ctx.stroke();
        }
      }
    }

    // Rejunte arquitetônico fino
    ctx.strokeStyle = "#AEB6C2";
    ctx.lineWidth = 3;
    for (let i = 0; i <= tiles; i++) {
      ctx.beginPath();
      ctx.moveTo(i * step, 0);
      ctx.lineTo(i * step, 512);
      ctx.moveTo(0, i * step);
      ctx.lineTo(512, i * step);
      ctx.stroke();
    }
    tex = finalizeTexture(canvas, 0.7, 0.7);
  } else if (materialId === "madeira-carvalho") {
    // Tábuas corridas de carvalho natural com veios orgânicos
    const planks = 6;
    const plankH = 512 / planks;
    const tones = ["#A67E58", "#9B734E", "#AE865F", "#946D49", "#A27A55", "#9D7550"];

    for (let p = 0; p < planks; p++) {
      const y = p * plankH;
      ctx.fillStyle = tones[p % tones.length];
      ctx.fillRect(0, y, 512, plankH);

      // Veios longitudinais da madeira
      for (let g = 0; g < 22; g++) {
        const gy = y + (g / 22) * plankH;
        ctx.strokeStyle =
          g % 3 === 0 ? "rgba(62, 40, 22, 0.14)" : "rgba(225, 195, 160, 0.08)";
        ctx.lineWidth = g % 4 === 0 ? 1.8 : 0.9;
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.bezierCurveTo(
          160,
          gy + Math.sin(g + p) * 3,
          350,
          gy - Math.cos(g + p) * 3,
          512,
          gy
        );
        ctx.stroke();
      }

      // Junta entre tábuas + emenda vertical alternada
      ctx.strokeStyle = "rgba(52, 34, 18, 0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      const jointX = ((p * 173 + 90) % 420) + 40;
      ctx.moveTo(jointX, y);
      ctx.lineTo(jointX, y + plankH);
      ctx.stroke();
    }
    tex = finalizeTexture(canvas, 0.65, 0.65);
  } else if (materialId === "marmore-travertino") {
    ctx.fillStyle = "#DDD6CA";
    ctx.fillRect(0, 0, 512, 512);

    // Bandas sedimentares do travertino
    for (let i = 0; i < 42; i++) {
      const y = (i / 42) * 512;
      ctx.fillStyle =
        i % 2 === 0 ? "rgba(182, 169, 148, 0.24)" : "rgba(248, 245, 239, 0.22)";
      ctx.fillRect(0, y, 512, 6 + (i % 5) * 2);
    }

    // Rejunte sutil de pedra natural
    ctx.strokeStyle = "rgba(145, 134, 118, 0.35)";
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, 254, 254);
    ctx.strokeRect(256, 1, 254, 254);
    ctx.strokeRect(1, 256, 254, 254);
    ctx.strokeRect(256, 256, 254, 254);
    tex = finalizeTexture(canvas, 0.65, 0.65);
  } else if (
    materialId === "concreto-grafite" ||
    materialId === "cimento-queimado" ||
    materialId === "granito-preto"
  ) {
    const base =
      materialId === "granito-preto"
        ? "#2A2F38"
        : materialId === "concreto-grafite"
        ? "#3E4552"
        : "#6E7682";
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 512, 512);

    // Manchas sutis de concreto desempenado / granito
    for (let i = 0; i < 480; i++) {
      const x = (i * 97) % 512;
      const y = (i * 151) % 512;
      const r = 6 + (i % 22);
      ctx.fillStyle =
        i % 2 === 0
          ? "rgba(255, 255, 255, 0.032)"
          : "rgba(12, 15, 20, 0.055)";
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Juntas arquitetônicas de painel de concreto
    if (materialId === "concreto-grafite") {
      ctx.strokeStyle = "rgba(16, 19, 24, 0.35)";
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, 510, 254);
      ctx.strokeRect(1, 256, 510, 254);
    }
    tex = finalizeTexture(canvas, 0.55, 0.55);
  } else if (materialId === "papel-parede-linho") {
    ctx.fillStyle = "#E6E1D7";
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = "rgba(155, 145, 130, 0.14)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 512; i += 6) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }
    tex = finalizeTexture(canvas, 1.4, 1.4);
  } else if (materialId === "__grass__") {
    ctx.fillStyle = "#355338";
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2400; i++) {
      const x = (i * 73) % 512;
      const y = (i * 137) % 512;
      ctx.fillStyle =
        i % 3 === 0
          ? "rgba(82, 128, 76, 0.32)"
          : i % 3 === 1
          ? "rgba(35, 58, 38, 0.35)"
          : "rgba(105, 148, 86, 0.22)";
      ctx.fillRect(x, y, 3, 7);
    }
    tex = finalizeTexture(canvas, 9, 9);
  } else {
    // Tinta arquitetônica com micro-textura fosca realista (evita aspecto plástico)
    const tint =
      materialId === "tinta-areia"
        ? "#DBD4C7"
        : materialId === "tinta-terracota"
        ? "#BA603F"
        : "#E2E5EA";
    ctx.fillStyle = tint;
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 900; i++) {
      const x = (i * 89) % 512;
      const y = (i * 193) % 512;
      ctx.fillStyle =
        i % 2 === 0
          ? "rgba(255, 255, 255, 0.035)"
          : "rgba(20, 24, 30, 0.025)";
      ctx.fillRect(x, y, 4, 4);
    }
    tex = finalizeTexture(canvas, 1, 1);
  }

  textureCache.set(materialId, tex);
  return tex;
}
