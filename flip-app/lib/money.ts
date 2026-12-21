/**
 * Dinero en FLIP: siempre enteros en la unidad mínima (centavos de ARS).
 * Nunca usar float para importes. Las tasas se expresan en puntos básicos (bps).
 * Los parámetros por defecto son SUPUESTOS A VALIDAR (ver docs/COSTS.md); en
 * producción se leen de la configuración del marketplace (tabla marketplace_config).
 */
export type Minor = number & { readonly __minor?: never };

export const ars = (pesos: number): Minor => Math.round(pesos * 100) as Minor;

export function formatArs(minor: number, opts: { cents?: boolean } = {}): string {
  const value = minor / 100;
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: opts.cents ? 2 : 0,
    minimumFractionDigits: opts.cents ? 2 : 0,
  }).format(value);
}

/** Porcentaje en bps de un importe, redondeo half-up, solo enteros. */
export function bps(amount: number, rateBps: number): number {
  if (!Number.isSafeInteger(amount) || !Number.isSafeInteger(rateBps)) {
    throw new RangeError("bps() requiere enteros");
  }
  return Math.floor((amount * rateBps + 5000) / 10_000);
}

export interface FeeConfig {
  /** Tarifa de protección al comprador, en bps del precio del artículo. */
  buyerProtectionBps: number;
  /** Cargo fijo por operación (minor). */
  fixedFee: number;
  /** Costo del procesador de pagos, en bps del total cobrado (supuesto). */
  processingBps: number;
  /** Impuesto sobre el ingreso de FLIP, en bps (supuesto, p. ej. IVA). */
  taxBps: number;
  /** Comisión al vendedor. Objetivo del MVP: 0. */
  sellerCommissionBps: number;
}

/**
 * Hallazgo de la Fase 0 (ver docs/COSTS.md): con costo de procesamiento ≈4,5 % sobre el
 * total cobrado e IVA 21 % sobre el ingreso de FLIP, una protección de 5 % + $300 da
 * margen NEGATIVO incluso en ventas de $100.000. Con 8 % + $500 el margen es positivo
 * desde precios bajos. Es una hipótesis comercial a validar en la beta, no un dato.
 */
export const DEFAULT_FEES: FeeConfig = {
  buyerProtectionBps: 800,
  fixedFee: 50_000,
  processingBps: 450,
  taxBps: 2100,
  sellerCommissionBps: 0,
};

export interface Breakdown {
  itemPrice: number;
  buyerProtection: number;
  fixedFee: number;
  shipping: number;
  /** Lo que paga el comprador. */
  buyerTotal: number;
  sellerCommission: number;
  /** Lo que recibe el vendedor. */
  sellerPayout: number;
  /** Ingreso bruto de FLIP (protección + cargo fijo + comisión). */
  platformRevenue: number;
  processingCost: number;
  taxCost: number;
  /** Costo logístico que FLIP paga al operador (se traslada al comprador). */
  logisticsCost: number;
  /** Margen = ingreso − procesamiento − impuestos. La logística es pass-through. */
  margin: number;
  negativeMargin: boolean;
}

export function breakdown(
  itemPrice: number,
  shipping: number,
  cfg: FeeConfig = DEFAULT_FEES,
): Breakdown {
  for (const [k, v] of Object.entries({ itemPrice, shipping })) {
    if (!Number.isSafeInteger(v) || v < 0) throw new RangeError(`${k} inválido`);
  }
  const buyerProtection = bps(itemPrice, cfg.buyerProtectionBps);
  const sellerCommission = bps(itemPrice, cfg.sellerCommissionBps);
  const buyerTotal = itemPrice + buyerProtection + cfg.fixedFee + shipping;
  const platformRevenue = buyerProtection + cfg.fixedFee + sellerCommission;
  const processingCost = bps(buyerTotal, cfg.processingBps);
  const taxCost = bps(platformRevenue, cfg.taxBps);
  const margin = platformRevenue - processingCost - taxCost;
  return {
    itemPrice,
    buyerProtection,
    fixedFee: cfg.fixedFee,
    shipping,
    buyerTotal,
    sellerCommission,
    sellerPayout: itemPrice - sellerCommission,
    platformRevenue,
    processingCost,
    taxCost,
    logisticsCost: shipping,
    margin,
    negativeMargin: margin < 0,
  };
}
