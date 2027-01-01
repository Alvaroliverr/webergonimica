// Capa de acceso a la base de datos central de afiliados (src/data/products.json).
// Los componentes y páginas NUNCA deben importar products.json directamente:
// siempre a través de estas funciones, para que un cambio de forma en el JSON
// solo se tenga que arreglar en un sitio.
import raw from "./products.json";
import rawExtras from "./extras.json";

export interface Faq {
  pregunta: string;
  respuesta: string;
}

export interface Product {
  id: string;
  categoria: string;
  nombre: string;
  marca: string;
  asin: string;
  imagen: string;
  precio_aproximado: string;
  precio_raw: string;
  precio_anterior?: string;
  en_oferta?: boolean;
  badge_oferta?: string;
  amazon_affiliate_link: string;
  insignia: string;
  capacidad_carga: string;
  ajuste: string;
  garantia: string;
  puntuacion_setuppro: number;
  valoracion_amazon: number;
  num_opiniones: number;
  introduccion: string;
  materiales: string;
  pros: string[];
  contras: string[];
  preguntas_frecuentes: Faq[];
  comprala_si?: string[];
  evitala_si?: string[];
}

const products = (raw as { products: Product[] }).products;

export function getAllProducts(): Product[] {
  return products;
}

export function getProductsByCategory(categoria: string): Product[] {
  return products.filter((p) => p.categoria === categoria);
}

export function getProductById(id: string): Product | undefined {
  return products.find((p) => p.id === id);
}

/** Enlace de afiliado listo para usar en un CTA — siempre desde el JSON central. */
export function getAffiliateLink(productId: string): string {
  const p = getProductById(productId);
  return p ? p.amazon_affiliate_link : "https://www.amazon.es/?tag=eldeskops-21";
}

export interface ActiveDealItem {
  id: string;
  filterGroup: "sillas-ergonomicas" | "escritorios-elevables" | "monitores-extras";
  nombre: string;
  imagen: string;
  precio_aproximado: string;
  precio_anterior?: string;
  badge_oferta?: string;
  amazon_affiliate_link: string;
  valoracion_amazon: number;
  badge: string;
  descripcion: string;
  detailHref: string;
  detailLabel: string;
}

const EXTRA_GUIDE_BY_GROUP: Record<ExtraProduct["grupo"], { href: string; label: string }> = {
  addons: { href: "/guias/accesorios-ergonomicos-menos-60-euros/", label: "Ver guía accesorios" },
  "walking-pads": { href: "/guias/cintas-de-andar-escritorio-elevable/", label: "Ver guía cintas" },
  "monitor-arms": { href: "/guias/mejores-brazos-monitor-vesa/", label: "Ver guía brazos VESA" },
  "monitor-lamps": { href: "/guias/lampara-monitor-para-programar/", label: "Ver guía lámparas" },
};

function parseDiscountPct(badge?: string): number {
  return Math.abs(parseInt((badge ?? "").replace(/[^0-9]/g, "") || "0", 10));
}

/** Lista unificada de ofertas activas entre los 45 productos (catálogo + extras), ordenadas por % de descuento. */
export function getAllActiveDeals(): ActiveDealItem[] {
  const catalogDeals: ActiveDealItem[] = products
    .filter((p) => p.en_oferta)
    .map((p) => ({
      id: p.id,
      filterGroup:
        p.categoria === "sillas-ergonomicas"
          ? "sillas-ergonomicas"
          : p.categoria === "escritorios-elevables"
            ? "escritorios-elevables"
            : "monitores-extras",
      nombre: p.nombre,
      imagen: p.imagen,
      precio_aproximado: p.precio_aproximado,
      precio_anterior: p.precio_anterior,
      badge_oferta: p.badge_oferta,
      amazon_affiliate_link: p.amazon_affiliate_link,
      valoracion_amazon: p.valoracion_amazon,
      badge: p.insignia,
      descripcion: p.introduccion,
      detailHref: `/${p.categoria}/${p.id}/`,
      detailLabel: `Análisis ${p.nombre.split(" ").slice(0, 2).join(" ")}`,
    }));

  const extraDeals: ActiveDealItem[] = extras
    .filter((e) => e.en_oferta)
    .map((e) => {
      const guide = EXTRA_GUIDE_BY_GROUP[e.grupo];
      return {
        id: e.id,
        filterGroup: e.grupo === "walking-pads" ? "escritorios-elevables" : "monitores-extras",
        nombre: e.nombre,
        imagen: e.imagen,
        precio_aproximado: e.precio_aproximado,
        precio_anterior: e.precio_anterior,
        badge_oferta: e.badge_oferta,
        amazon_affiliate_link: e.amazon_affiliate_link,
        valoracion_amazon: e.valoracion_amazon,
        badge: e.badge,
        descripcion: e.highlights || e.descripcion || e.badge,
        detailHref: guide.href,
        detailLabel: guide.label,
      };
    });

  return [...catalogDeals, ...extraDeals].sort(
    (a, b) => parseDiscountPct(b.badge_oferta) - parseDiscountPct(a.badge_oferta)
  );
}

/** Resumen dinámico de ofertas activas (catálogo + extras) para banners, portadas y metadatos. */
export function getDealSummary(): { count: number; maxDiscountPct: number } {
  const active = getAllActiveDeals();
  const discounts = active.map((d) => parseDiscountPct(d.badge_oferta));
  return {
    count: active.length,
    maxDiscountPct: discounts.length > 0 ? Math.max(...discounts) : 0,
  };
}

/** Precio mínimo redondeado hacia abajo en euros para una categoría. */
export function getMinCategoryPriceFloor(categoria: string): number {
  const list = getProductsByCategory(categoria);
  if (list.length === 0) return 0;
  return Math.floor(Math.min(...list.map((p) => parseFloat(p.precio_raw))));
}

/**
 * Puntos de decisión rápida ("Cómprala si..." / "Evítala si...")
 * inspirados en los mejores patrones de conversión técnica.
 */
export function getDecisionPoints(product: Product): { buyIf: string[]; avoidIf: string[] } {
  if (product.comprala_si && product.evitala_si && product.comprala_si.length > 0) {
    return { buyIf: product.comprala_si, avoidIf: product.evitala_si };
  }

  const buyIf: string[] = [];
  const avoidIf: string[] = [];

  if (product.categoria === "sillas-ergonomicas") {
    buyIf.push(`Pasas más de 5-6 horas diarias sentado y priorizas la salud lumbar activa.`);
    if (product.pros && product.pros.length > 0) {
      buyIf.push(product.pros[0]);
      if (product.pros[1]) buyIf.push(product.pros[1]);
    }
    if (product.contras && product.contras.length > 0) {
      avoidIf.push(`Te preocupa especialmente: ${product.contras[0].toLowerCase()}`);
      if (product.contras[1]) avoidIf.push(product.contras[1]);
    }
  } else if (product.categoria === "escritorios-elevables") {
    buyIf.push(`Quieres alternar entre trabajar de pie y sentado para reactivar la circulación.`);
    if (product.pros && product.pros.length > 0) {
      buyIf.push(product.pros[0]);
      if (product.pros[1]) buyIf.push(product.pros[1]);
    }
    if (product.contras && product.contras.length > 0) {
      avoidIf.push(`Limitación de uso: ${product.contras[0].toLowerCase()}`);
      if (product.contras[1]) avoidIf.push(product.contras[1]);
    }
  } else {
    buyIf.push(`Buscas mejorar tu postura y ángulo de visión para evitar tensión cervical.`);
    if (product.pros && product.pros.length > 0) {
      buyIf.push(product.pros[0]);
      if (product.pros[1]) buyIf.push(product.pros[1]);
    }
    if (product.contras && product.contras.length > 0) {
      avoidIf.push(`Punto a revisar: ${product.contras[0].toLowerCase()}`);
      if (product.contras[1]) avoidIf.push(product.contras[1]);
    }
  }

  return { buyIf, avoidIf };
}

export interface ExtraProduct {
  id: string;
  grupo: "addons" | "walking-pads" | "monitor-arms" | "monitor-lamps";
  categoria_objetivo?: string;
  nombre: string;
  asin: string;
  imagen: string;
  precio_aproximado: string;
  precio_raw: string;
  precio_anterior?: string;
  en_oferta?: boolean;
  badge_oferta?: string;
  amazon_affiliate_link: string;
  badge: string;
  valoracion_amazon: number;
  num_opiniones: number;
  descripcion?: string;
  speed?: string;
  noiseAndMotor?: string;
  loadCapacity?: string;
  beltSize?: string;
  weight?: string;
  incline?: string;
  highlights?: string;
  buyIf?: string;
  avoidIf?: string;
  type?: "single" | "dual" | "ultrawide";
  typeLabel?: string;
  sizeRange?: string;
  vesa?: string;
}

const extras = (rawExtras as { extras: ExtraProduct[] }).extras;

export function getExtrasByGroup(grupo: ExtraProduct["grupo"]): ExtraProduct[] {
  return extras.filter((e) => e.grupo === grupo);
}

/** Devuelve los 6 accesorios ergonómicos con ErgoSolid F80 sincronizado en vivo desde products.json. */
export function getAddons(): ExtraProduct[] {
  const f80 = getProductById("ergosolid-f80-brazo");
  const baseAddons = getExtrasByGroup("addons");
  const f80Addon: ExtraProduct | null = f80
    ? {
        id: "brazo-monitor-ergosolid-f80",
        grupo: "addons",
        categoria_objetivo: "monitores",
        nombre: `Brazo Articulado con Pistón de Gas ${f80.nombre}`,
        asin: f80.asin,
        imagen: f80.imagen,
        precio_aproximado: f80.precio_aproximado,
        precio_raw: f80.precio_raw,
        precio_anterior: f80.precio_anterior,
        en_oferta: f80.en_oferta,
        badge_oferta: f80.badge_oferta,
        amazon_affiliate_link: f80.amazon_affiliate_link,
        badge: "Higiene Cervical",
        valoracion_amazon: f80.valoracion_amazon,
        num_opiniones: f80.num_opiniones,
        descripcion:
          'Compatible VESA 75/100 para monitores de 17" a 32". Libera el tablero y sitúa la pantalla a la altura exacta de tus ojos.',
      }
    : null;

  const list = [...baseAddons];
  if (f80Addon) list.splice(3, 0, f80Addon);
  return list;
}

/** Devuelve las 4 cintas de andar bajo escritorio con precios actualizados por el bot. */
export function getWalkingPads(): ExtraProduct[] {
  return getExtrasByGroup("walking-pads");
}

/** Devuelve los 5 brazos VESA incluyendo ErgoSolid F80 desde products.json + los 4 brazos extra. */
export function getMonitorArms(): Array<ExtraProduct & { detailHref?: string }> {
  const f80 = getProductById("ergosolid-f80-brazo");
  const f80Arm: (ExtraProduct & { detailHref?: string }) | null = f80
    ? {
        id: f80.id,
        grupo: "monitor-arms",
        nombre: f80.nombre,
        asin: f80.asin,
        imagen: f80.imagen,
        precio_aproximado: f80.precio_aproximado,
        precio_raw: f80.precio_raw,
        precio_anterior: f80.precio_anterior,
        en_oferta: f80.en_oferta,
        badge_oferta: f80.badge_oferta,
        amazon_affiliate_link: f80.amazon_affiliate_link,
        badge: "Equilibrado (1 Monitor)",
        type: "single",
        typeLabel: '1 monitor · 17"–32"',
        valoracion_amazon: f80.valoracion_amazon,
        num_opiniones: f80.num_opiniones,
        sizeRange: '17" a 32"',
        vesa: "75×75 / 100×100",
        highlights:
          "Pistón de gas muy estable para subir la pantalla a la altura exacta de tus ojos, rotación 360° (modo vertical para código) y gestión de cables oculta.",
        detailHref: "/monitores/ergosolid-f80-brazo/",
      }
    : null;

  const rest = getExtrasByGroup("monitor-arms");
  return f80Arm ? [f80Arm, ...rest] : rest;
}

/** Devuelve las 3 lámparas de monitor compartiendo Quntis 41 cm sin duplicar ASIN. */
export function getMonitorLamps(): ExtraProduct[] {
  const quntis41 = extras.find((e) => e.id === "barra-luz-monitor-screenbar");
  const quntis41Lamp: ExtraProduct | null = quntis41
    ? {
        ...quntis41,
        nombre: "Quntis lámpara de monitor 41 cm, control táctil y mando",
        descripcion:
          "La más valorada y con más opiniones de la lista. Compatible con monitores de 17 a 27 pulgadas según su ficha.",
      }
    : null;
  const others = getExtrasByGroup("monitor-lamps");
  return quntis41Lamp ? [quntis41Lamp, ...others] : others;
}

/** Precio mínimo redondeado hacia abajo en euros para cualquier lista de productos/extras. */
export function getMinExtraPriceFloor(items: Array<{ precio_raw: string }>): number {
  if (items.length === 0) return 0;
  return Math.floor(Math.min(...items.map((p) => parseFloat(p.precio_raw))));
}

