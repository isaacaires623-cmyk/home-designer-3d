import { describe, it, expect } from "vitest";
import {
  PLATFORM_MODULES,
  PROJECT_EXAMPLES,
  PRICING_PLANS,
  LEGAL_DOCUMENTS_INDEX,
} from "@/lib/site-data";

describe("Integridade dos dados institucionais", () => {
  it("contém todos os 8 módulos arquitetônicos planejados", () => {
    expect(PLATFORM_MODULES).toHaveLength(8);
  });

  it("contém os 4 planos comerciais obrigatórios com desconto anual consistente", () => {
    expect(PRICING_PLANS.map((p) => p.id)).toEqual([
      "gratuito",
      "basico",
      "profissional",
      "avancado",
    ]);

    for (const plan of PRICING_PLANS) {
      expect(plan.precoAnualMensalBRL).toBeLessThanOrEqual(plan.precoMensalBRL);
    }
  });

  it("lista os 10 documentos institucionais e jurídicos obrigatórios", () => {
    expect(LEGAL_DOCUMENTS_INDEX).toHaveLength(10);
  });

  it("define medidas positivas em metros para todos os projetos de exemplo", () => {
    expect(PROJECT_EXAMPLES.length).toBeGreaterThanOrEqual(3);
    for (const ex of PROJECT_EXAMPLES) {
      expect(ex.areaTotalM2).toBeGreaterThan(0);
      expect(ex.peDireitoM).toBeGreaterThan(2);
      expect(ex.imagem.startsWith("/assets/")).toBe(true);
    }
  });
});
