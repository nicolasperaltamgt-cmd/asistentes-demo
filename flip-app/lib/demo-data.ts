/**
 * DATOS DE DEMOSTRACIÓN — FASE 1.
 * Todo lo de este archivo es ficticio: personas, productos, precios, reseñas y
 * movimientos. No representa usuarios, demanda ni ventas reales. Se reemplaza
 * por datos de PostgreSQL en la Fase 2/3. La UI lo señala con <DemoTag />.
 */
import { ars } from "./money.ts";

export const CATEGORIES = ["Ropa", "Tecnología", "Videojuegos", "Accesorios", "Hogar", "Deportes"] as const;
export type Category = (typeof CATEGORIES)[number];

export const CONDITIONS = ["Como nuevo", "Excelente", "Muy bueno", "Bueno", "Usado"] as const;
export type Condition = (typeof CONDITIONS)[number];

export interface DemoUser {
  id: string; name: string; handle: string; city: string; verified: boolean;
  rating: number; reviews: number; sales: number; since: string;
}
export interface DemoProduct {
  id: string; title: string; brand: string; category: Category; size?: string;
  condition: Condition; price: number; oldPrice?: number; sellerId: string;
  city: string; description: string; photos: number; distanceKm: number;
}

export const ME_ID = "u-me";
/** Cotización de envío ficticia; la real vendrá de un operador en la Fase 7. */
export const SHIPPING_DEMO = ars(4_500);

export const USERS: Record<string, DemoUser> = {
  "u-me": { id: "u-me", name: "Martín G.", handle: "martin.demo", city: "Palermo, CABA", verified: true, rating: 4.9, reviews: 127, sales: 38, since: "ene. 2026" },
  "u-luc": { id: "u-luc", name: "Lucía P.", handle: "lucia.demo", city: "Villa Crespo, CABA", verified: true, rating: 4.8, reviews: 41, sales: 41, since: "mar. 2026" },
  "u-mat": { id: "u-mat", name: "Matías R.", handle: "matias.demo", city: "Belgrano, CABA", verified: true, rating: 4.9, reviews: 37, sales: 58, since: "feb. 2026" },
  "u-sof": { id: "u-sof", name: "Sofía M.", handle: "sofia.demo", city: "Vicente López", verified: false, rating: 5.0, reviews: 9, sales: 23, since: "abr. 2026" },
};

export const PRODUCTS: DemoProduct[] = [
  { id: "p1", title: "Zapatillas Nike Air Force 1", brand: "Nike", category: "Ropa", size: "42", condition: "Excelente", price: ars(110_000), sellerId: "u-luc", city: "Villa Crespo, CABA", distanceKm: 2.4, photos: 5, description: "Originales, poco uso, sin detalles en la suela. Se entregan con caja." },
  { id: "p2", title: "Joystick PS5 DualSense", brand: "Sony", category: "Videojuegos", condition: "Muy bueno", price: ars(145_000), sellerId: "u-me", city: "Palermo, CABA", distanceKm: 0.8, photos: 4, description: "Funciona perfecto, sin drift. Incluye cable USB-C." },
  { id: "p3", title: "Buzo Nike Tech Fleece", brand: "Nike", category: "Ropa", size: "L", condition: "Como nuevo", price: ars(65_000), sellerId: "u-sof", city: "Vicente López", distanceKm: 11, photos: 3, description: "Usado dos veces. Gris, talle L." },
  { id: "p4", title: "Zapatillas Adidas Samba", brand: "Adidas", category: "Ropa", size: "42", condition: "Muy bueno", price: ars(85_000), oldPrice: ars(140_000), sellerId: "u-mat", city: "Belgrano, CABA", distanceKm: 5.1, photos: 6, description: "Talle 42. Suela en muy buen estado, cordones nuevos." },
  { id: "p5", title: "PlayStation 5 con lector", brand: "Sony", category: "Videojuegos", condition: "Usado", price: ars(620_000), sellerId: "u-me", city: "Palermo, CABA", distanceKm: 0.8, photos: 6, description: "Con dos joysticks y caja original. Sin juegos." },
  { id: "p6", title: "Campera The North Face", brand: "The North Face", category: "Ropa", size: "L", condition: "Excelente", price: ars(180_000), sellerId: "u-luc", city: "Villa Crespo, CABA", distanceKm: 2.4, photos: 4, description: "Campera puffer negra, talle L." },
  { id: "p7", title: "Auriculares Sony WH-1000XM4", brand: "Sony", category: "Accesorios", condition: "Excelente", price: ars(290_000), oldPrice: ars(420_000), sellerId: "u-mat", city: "Belgrano, CABA", distanceKm: 5.1, photos: 6, description: "Cancelación de ruido, inalámbricos. Incluye estuche y cable." },
  { id: "p8", title: "iPhone 13 128GB", brand: "Apple", category: "Tecnología", condition: "Muy bueno", price: ars(650_000), sellerId: "u-me", city: "Palermo, CABA", distanceKm: 0.8, photos: 6, description: "Batería al 89 %. Libre de operador. Incluye caja y cable." },
  { id: "p9", title: "Jean Levi's 501", brand: "Levi's", category: "Ropa", size: "32", condition: "Bueno", price: ars(38_000), sellerId: "u-sof", city: "Vicente López", distanceKm: 11, photos: 3, description: "Corte clásico 501, talle 32." },
  { id: "p10", title: "Reloj Casio vintage", brand: "Casio", category: "Accesorios", condition: "Bueno", price: ars(45_000), sellerId: "u-mat", city: "Belgrano, CABA", distanceKm: 5.1, photos: 4, description: "Dorado, funciona correctamente. Malla original." },
  { id: "p11", title: "Mancuernas 2 × 10 kg", brand: "Sin marca", category: "Deportes", condition: "Muy bueno", price: ars(42_000), sellerId: "u-sof", city: "Vicente López", distanceKm: 11, photos: 2, description: "Par con rosca y discos intercambiables." },
  { id: "p12", title: "Lámpara de escritorio articulada", brand: "Sin marca", category: "Hogar", condition: "Muy bueno", price: ars(18_000), sellerId: "u-luc", city: "Villa Crespo, CABA", distanceKm: 2.4, photos: 2, description: "Luz cálida, brazo articulado, 220 V." },
];

export const product = (id: string) => PRODUCTS.find((p) => p.id === id);
export const seller = (id: string) => USERS[id];

export interface DemoMessage { from: "me" | "them"; text: string; at: string }
export interface DemoChat {
  id: string; productId: string; withId: string; unread: number; messages: DemoMessage[];
  /** Contraoferta pendiente del vendedor, en centavos. */
  counterOffer?: number;
}
export const CHATS: DemoChat[] = [
  { id: "c1", productId: "p1", withId: "u-luc", unread: 1, counterOffer: ars(100_000), messages: [
    { from: "me", text: "Hola, ¿siguen disponibles?", at: "11:24" },
    { from: "them", text: "Hola, sí, están disponibles.", at: "11:26" },
    { from: "me", text: "¿Aceptás $95.000?", at: "11:28" },
    { from: "them", text: "Puedo bajarlo a $100.000. Están en excelente estado.", at: "11:30" },
  ]},
  { id: "c2", productId: "p7", withId: "u-mat", unread: 0, messages: [
    { from: "me", text: "¿Tienen la caja original?", at: "ayer" },
    { from: "them", text: "Tengo el estuche y los cables, la caja no.", at: "ayer" },
  ]},
];

export interface DemoOrder {
  id: string; productId: string; role: "buy" | "sell"; amount: number; shipping: number;
  step: 0 | 1 | 2 | 3; eta: string; tracking: string; carrier: string; counterpartId: string;
}
export const ORDERS: DemoOrder[] = [
  { id: "o1", productId: "p6", role: "buy", amount: ars(180_000), shipping: ars(4_500), step: 2, eta: "vie. 26 dic.", tracking: "DEMO-000123", carrier: "Operador (demo)", counterpartId: "u-luc" },
  { id: "o2", productId: "p10", role: "buy", amount: ars(45_000), shipping: ars(4_500), step: 3, eta: "entregado", tracking: "DEMO-000098", carrier: "Operador (demo)", counterpartId: "u-mat" },
  { id: "o3", productId: "p2", role: "sell", amount: ars(150_000), shipping: ars(4_500), step: 1, eta: "mar. 30 dic.", tracking: "DEMO-000131", carrier: "Operador (demo)", counterpartId: "u-sof" },
];
export const SHIPPING_STEPS = ["Pago confirmado", "Despachado", "En camino", "Entregado"] as const;

export interface DemoReview { id: string; byId: string; stars: 1 | 2 | 3 | 4 | 5; text: string; when: string }
export const REVIEWS: DemoReview[] = [
  { id: "r1", byId: "u-luc", stars: 5, text: "Todo como en las fotos. Despachó el mismo día.", when: "hace 3 días" },
  { id: "r2", byId: "u-mat", stars: 5, text: "Muy buena comunicación y empaque cuidado.", when: "hace 2 semanas" },
  { id: "r3", byId: "u-sof", stars: 4, text: "El producto estaba bien, tardó un poco en responder.", when: "hace 1 mes" },
];

export interface DemoNotification { id: string; kind: "oferta" | "match" | "envio" | "sistema"; title: string; body: string; when: string; href: string; unread: boolean }
export const NOTIFICATIONS: DemoNotification[] = [
  { id: "n1", kind: "oferta", title: "Lucía te hizo una contraoferta", body: "$100.000 por las Nike Air Force 1.", when: "11:31", href: "/chats/c1", unread: true },
  { id: "n2", kind: "envio", title: "Tu pedido está en camino", body: "Campera The North Face · llega el vie. 26 dic.", when: "ayer", href: "/envio/o1", unread: true },
  { id: "n3", kind: "sistema", title: "Bienvenido a FLIP", body: "Contanos qué estás buscando y te avisamos si aparece.", when: "hace 3 días", href: "/estoy-buscando", unread: false },
];

export const LEDGER = [
  { id: "l1", label: "Venta · Joystick PS5 DualSense", amount: ars(150_000), state: "Disponible" as const, when: "hace 2 días" },
  { id: "l2", label: "Venta · Mancuernas 2 × 10 kg", amount: ars(45_000), state: "Retenido hasta confirmar recepción" as const, when: "hoy" },
  { id: "l3", label: "Retiro a cuenta bancaria", amount: -ars(108_500), state: "Acreditado" as const, when: "hace 1 semana" },
];
