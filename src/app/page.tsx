"use client";

import { useEffect, useMemo, useState } from "react";

type PersonajeSanta = "gamer" | "pirata" | "chef" | "grunon";

interface CartaRegistro {
  id: string;
  nombre: string;
  ciudad: string;
  carta?: string;
  respuesta: string;
  personaje?: PersonajeSanta;
  espirituNavideno?: number | null;
  fecha?: string;
  createdAt?: string | null;
}

function obtenerValoracionEspiritu(puntaje: number): {
  icono: string;
  etiqueta: string;
  acento: string;
} {
  if (puntaje <= 3) {
    return {
      icono: "❄️",
      etiqueta: "Espíritu navideño bajo",
      acento: "border-[#96121A]/35 bg-[#D9232E]/10 text-[#96121A]",
    };
  }
  if (puntaje <= 7) {
    return {
      icono: "🔔",
      etiqueta: "Espíritu navideño medio",
      acento: "border-[#C59B27]/55 bg-[#F5B82E]/20 text-[#2A1E17]",
    };
  }
  return {
    icono: "🌟",
    etiqueta: "Espíritu navideño alto",
    acento: "border-[#14532D]/40 bg-[#14532D]/10 text-[#14532D]",
  };
}

interface EstadisticasBuzon {
  total: number;
  totalCalificadas: number;
  promedioEspiritu: number | null;
  zonas: {
    bajo: number;
    medio: number;
    alto: number;
  };
  cartasHoy: number;
  ultimaCiudad: string | null;
  topCiudades: Array<{ nombre: string; cantidad: number }>;
}

function calcularEstadisticasBuzon(
  cartas: CartaRegistro[]
): EstadisticasBuzon {
  let sumaEspiritu = 0;
  let totalCalificadas = 0;
  const zonas = { bajo: 0, medio: 0, alto: 0 };
  let cartasHoy = 0;

  const ahora = new Date();
  const anioHoy = ahora.getFullYear();
  const mesHoy = ahora.getMonth();
  const diaHoy = ahora.getDate();

  const mapaCiudades = new Map<string, { nombre: string; cantidad: number }>();

  for (const item of cartas) {
    if (
      typeof item.espirituNavideno === "number" &&
      Number.isFinite(item.espirituNavideno)
    ) {
      const puntaje = Math.min(10, Math.max(1, Math.round(item.espirituNavideno)));
      sumaEspiritu += puntaje;
      totalCalificadas += 1;

      if (puntaje <= 3) {
        zonas.bajo += 1;
      } else if (puntaje <= 7) {
        zonas.medio += 1;
      } else {
        zonas.alto += 1;
      }
    }

    const fechaRaw = item.createdAt ?? item.fecha;
    if (fechaRaw) {
      const fecha = new Date(fechaRaw);
      if (
        !Number.isNaN(fecha.getTime()) &&
        fecha.getFullYear() === anioHoy &&
        fecha.getMonth() === mesHoy &&
        fecha.getDate() === diaHoy
      ) {
        cartasHoy += 1;
      }
    }

    const ciudadLimpia = item.ciudad.trim();
    if (ciudadLimpia) {
      const clave = ciudadLimpia.toLowerCase();
      const existente = mapaCiudades.get(clave);
      if (existente) {
        existente.cantidad += 1;
      } else {
        mapaCiudades.set(clave, { nombre: ciudadLimpia, cantidad: 1 });
      }
    }
  }

  const topCiudades = Array.from(mapaCiudades.values())
    .sort((a, b) => b.cantidad - a.cantidad)
    .slice(0, 4);

  return {
    total: cartas.length,
    totalCalificadas,
    promedioEspiritu:
      totalCalificadas > 0
        ? Math.round((sumaEspiritu / totalCalificadas) * 10) / 10
        : null,
    zonas,
    cartasHoy,
    ultimaCiudad: cartas[0]?.ciudad?.trim() || null,
    topCiudades,
  };
}

const DETALLES_PERSONAJE: Record<
  PersonajeSanta,
  { icono: string; etiqueta: string; sello: string; acento: string }
> = {
  gamer: {
    icono: "🎮",
    etiqueta: "Santa Gamer · Modo Speedrun",
    sello: "LVL 24",
    acento: "border-[#14532D] text-[#14532D] bg-[#14532D]/10",
  },
  pirata: {
    icono: "🏴‍☠️",
    etiqueta: "Santa Pirata · Bitácora del Trineo",
    sello: "AHOY",
    acento: "border-[#D9232E] text-[#D9232E] bg-[#D9232E]/10",
  },
  chef: {
    icono: "👨‍🍳",
    etiqueta: "Santa Chef · Receta del Polo Norte",
    sello: "HORNO",
    acento: "border-[#C59B27] text-[#2A1E17] bg-[#F5B82E]/25",
  },
  grunon: {
    icono: "😤",
    etiqueta: "Santa Gruñón · Edición Sin Paciencia",
    sello: "HUMPH",
    acento: "border-[#96121A] text-[#96121A] bg-[#D9232E]/10",
  },
};

const SUGERENCIAS_RAPIDAS = [
  {
    icono: "🎄",
    texto:
      "Gracias por alegrar cada diciembre; este año deseo mucha salud y momentos en familia.",
  },
  {
    icono: "🥛",
    texto:
      "Prometo dejar galletas recién horneadas y un vaso de leche tibia junto al árbol.",
  },
  {
    icono: "🦌",
    texto:
      "Mándale un saludo especial a Rodolfo y a los elfos por todo el trabajo en el taller.",
  },
  {
    icono: "✨",
    texto:
      "Mi mayor deseo esta Navidad es compartir tiempo, risas y paz con quienes quiero.",
  },
  {
    icono: "🛷",
    texto:
      "¿Me cuentas cómo se preparan en el Polo Norte para la noche del 24 de diciembre?",
  },
];

const COPOS_DECORATIVOS = [
  { left: "4%", delay: "0s", duration: "12s", size: 16, opacity: 0.85 },
  { left: "11%", delay: "4.5s", duration: "16s", size: 12, opacity: 0.7 },
  { left: "18%", delay: "3s", duration: "14s", size: 18, opacity: 0.8 },
  { left: "26%", delay: "1s", duration: "13s", size: 14, opacity: 0.75 },
  { left: "34%", delay: "6s", duration: "15s", size: 12, opacity: 0.7 },
  { left: "42%", delay: "2.2s", duration: "17s", size: 17, opacity: 0.8 },
  { left: "50%", delay: "5s", duration: "15s", size: 15, opacity: 0.85 },
  { left: "58%", delay: "0.5s", duration: "12s", size: 13, opacity: 0.7 },
  { left: "66%", delay: "2s", duration: "14s", size: 18, opacity: 0.8 },
  { left: "73%", delay: "5.5s", duration: "15s", size: 14, opacity: 0.75 },
  { left: "80%", delay: "4s", duration: "11s", size: 12, opacity: 0.85 },
  { left: "87%", delay: "1.8s", duration: "16s", size: 17, opacity: 0.75 },
  { left: "93%", delay: "0.8s", duration: "14s", size: 15, opacity: 0.8 },
  { left: "97%", delay: "3.6s", duration: "13s", size: 13, opacity: 0.75 },
];

const ESTRELLAS_CIRCULO = [
  { cx: 55, cy: 36, r: 1.5, delay: "0s" },
  { cx: 140, cy: 78, r: 1.2, delay: "1.2s" },
  { cx: 225, cy: 42, r: 2.0, delay: "0.6s" },
  { cx: 310, cy: 96, r: 1.4, delay: "2.1s" },
  { cx: 410, cy: 52, r: 1.8, delay: "0.3s" },
  { cx: 515, cy: 84, r: 1.3, delay: "1.7s" },
  { cx: 610, cy: 34, r: 2.1, delay: "0.9s" },
  { cx: 705, cy: 74, r: 1.5, delay: "2.4s" },
  { cx: 810, cy: 48, r: 1.8, delay: "1.1s" },
  { cx: 915, cy: 90, r: 1.3, delay: "0.5s" },
  { cx: 1010, cy: 40, r: 2.0, delay: "1.9s" },
  { cx: 1140, cy: 76, r: 1.4, delay: "0.7s" },
];

const ESTRELLAS_DESTELLO = [
  { x: 180, y: 58, scale: 1, delay: "0.4s" },
  { x: 465, y: 38, scale: 0.85, delay: "1.6s" },
  { x: 755, y: 42, scale: 1.1, delay: "0.9s" },
  { x: 965, y: 66, scale: 0.9, delay: "2.2s" },
];

const MAX_CARACTERES = 500;

function RamitaAcebo({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      width="42"
      height="34"
      viewBox="0 0 42 34"
      fill="none"
      className={className}
    >
      <path
        d="M21 17C14 10 5 10 2 16C7 18 12 21 19 19Z"
        fill="#1B5E3A"
        stroke="#0F3D24"
        strokeWidth="1.2"
      />
      <path
        d="M21 17C28 10 37 10 40 16C35 18 30 21 23 19Z"
        fill="#0F3D24"
        stroke="#0A2B19"
        strokeWidth="1.2"
      />
      <circle cx="21" cy="14.5" r="3.2" fill="#D9232E" />
      <circle cx="17.2" cy="18.8" r="3" fill="#D9232E" />
      <circle cx="24.8" cy="18.8" r="3" fill="#D9232E" />
      <circle cx="20" cy="13.5" r="0.9" fill="#FFFDF7" opacity="0.85" />
    </svg>
  );
}

function BuzonPoloNorteIcono() {
  return (
    <svg
      aria-hidden="true"
      width="34"
      height="34"
      viewBox="0 0 36 36"
      fill="none"
      className="shrink-0 drop-shadow-xs"
    >
      {/* Poste de madera */}
      <rect x="15.5" y="23" width="5" height="11" rx="1" fill="#6E3F24" />
      {/* Cuerpo rojo del buzón */}
      <path
        d="M7 15C7 10 11 7 18 7C25 7 29 10 29 15V24H7V15Z"
        fill="#D9232E"
        stroke="#6B0B11"
        strokeWidth="1.2"
      />
      {/* Puerta frontal */}
      <path
        d="M21 14C21 11.5 23 10 25.5 10C28 10 29 11.5 29 14V24H21V14Z"
        fill="#96121A"
      />
      {/* Ranura para cartas */}
      <rect x="10" y="15" width="8" height="2.2" rx="1" fill="#FFFDF7" />
      {/* Banderín dorado */}
      <line x1="15" y1="15" x2="15" y2="6" stroke="#C59B27" strokeWidth="1.8" />
      <polygon points="15,6 20,7.8 15,9.6" fill="#F5B82E" />
      {/* Nieve esponjosa encima */}
      <path
        d="M7 12C9 8.5 13 6.5 18 6.5C23 6.5 27 8.5 29 12C27 13 25 11.5 22.5 12.2C20 13 18 11.2 15.5 12.2C13 13 10 11.5 7 12Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

function SantaClausIlustrado() {
  return (
    <svg
      width="110"
      height="108"
      viewBox="0 0 110 108"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Mano saludando a la izquierda */}
      <g>
        <path
          d="M22 76C15 68 13 58 17 53C21 48 27 53 29 61L26 78Z"
          fill="#D9232E"
          stroke="#6B0B11"
          strokeWidth="1.5"
        />
        <rect
          x="14"
          y="55"
          width="11"
          height="5"
          rx="2.5"
          transform="rotate(-25 14 55)"
          fill="#FFFFFF"
          stroke="#CBD5E1"
          strokeWidth="1"
        />
        <circle
          cx="16"
          cy="49"
          r="5.5"
          fill="#F7C7A3"
          stroke="#D49B78"
          strokeWidth="1.2"
        />
      </g>

      {/* Hombros / abrigo */}
      <path
        d="M27 84C27 72 39 66 56 66C73 66 85 72 85 84V98H27V84Z"
        fill="#D9232E"
        stroke="#6B0B11"
        strokeWidth="1.5"
      />
      {/* Mano derecha apoyada en el borde */}
      <circle
        cx="84"
        cy="95"
        r="6"
        fill="#F7C7A3"
        stroke="#D49B78"
        strokeWidth="1.2"
      />

      {/* Gorro rojo con pompón caído */}
      <path
        d="M32 37C33 18 46 8 62 9C75 10 83 18 85 31L32 37Z"
        fill="#D9232E"
        stroke="#6B0B11"
        strokeWidth="1.5"
      />
      <path
        d="M78 16C88 16 95 22 96 31"
        stroke="#D9232E"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <circle
        cx="96"
        cy="34"
        r="7"
        fill="#FFFFFF"
        stroke="#DBEAFE"
        strokeWidth="1.5"
      />
      {/* Borde de peluche blanco del gorro */}
      <rect
        x="28"
        y="30"
        width="56"
        height="11"
        rx="5.5"
        fill="#FFFFFF"
        stroke="#DBEAFE"
        strokeWidth="1.5"
      />

      {/* Rostro expresivo */}
      <circle cx="56" cy="52" r="17" fill="#F7C7A3" />
      {/* Mejillas sonrosadas */}
      <ellipse cx="44" cy="56" rx="4.2" ry="2.6" fill="#F472B6" opacity="0.45" />
      <ellipse cx="68" cy="56" rx="4.2" ry="2.6" fill="#F472B6" opacity="0.45" />

      {/* Gafas pequeñas */}
      <circle cx="49" cy="49" r="4.8" stroke="#C59B27" strokeWidth="1.6" fill="#FFFDF7" fillOpacity="0.25" />
      <circle cx="63" cy="49" r="4.8" stroke="#C59B27" strokeWidth="1.6" fill="#FFFDF7" fillOpacity="0.25" />
      <line x1="53.8" y1="49" x2="58.2" y2="49" stroke="#C59B27" strokeWidth="1.6" />
      {/* Ojos alegres */}
      <circle cx="49" cy="49" r="1.7" fill="#2A1E17" />
      <circle cx="63" cy="49" r="1.7" fill="#2A1E17" />
      <circle cx="49.6" cy="48.3" r="0.6" fill="#FFFFFF" />
      <circle cx="63.6" cy="48.3" r="0.6" fill="#FFFFFF" />

      {/* Barba blanca esponjosa en capas */}
      <path
        d="M35 55C34 73 43 86 56 87C69 86 78 73 77 55C73 60 66 63 56 63C46 63 39 60 35 55Z"
        fill="#F8FAFC"
        stroke="#DCEBFA"
        strokeWidth="1.5"
      />
      <path
        d="M39 62C41 74 48 82 56 83C64 82 71 74 73 62C68 66 62 68 56 68C50 68 44 66 39 62Z"
        fill="#FFFFFF"
      />

      {/* Bigote esponjoso */}
      <path
        d="M56 57C50 54 42 56 40 61C45 63 52 62 56 59C60 62 67 63 72 61C70 56 62 54 56 57Z"
        fill="#FFFFFF"
        stroke="#DCEBFA"
        strokeWidth="1"
      />
      {/* Nariz */}
      <circle cx="56" cy="54" r="3.4" fill="#E11D48" opacity="0.85" />
    </svg>
  );
}

function RodolfoIlustrado() {
  return (
    <svg
      width="110"
      height="108"
      viewBox="0 0 110 108"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Astas ramificadas */}
      <g stroke="#5C3A21" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M40 34L28 11M34 22L22 18M31 17L36 8" />
        <path d="M70 34L82 11M76 22L88 18M79 17L74 8" />
      </g>

      {/* Orejas */}
      <ellipse
        cx="29"
        cy="42"
        rx="8"
        ry="4.5"
        transform="rotate(-22 29 42)"
        fill="#8B5A2B"
        stroke="#5C3A21"
        strokeWidth="1.4"
      />
      <ellipse
        cx="81"
        cy="42"
        rx="8"
        ry="4.5"
        transform="rotate(22 81 42)"
        fill="#8B5A2B"
        stroke="#5C3A21"
        strokeWidth="1.4"
      />

      {/* Bufanda roja y verde */}
      <path
        d="M36 74C36 69 44 66 55 66C66 66 74 69 74 74V85C74 89 66 91 55 91C44 91 36 89 36 85V74Z"
        fill="#D9232E"
        stroke="#6B0B11"
        strokeWidth="1.4"
      />
      <rect x="40" y="75" width="30" height="5" rx="2" fill="#1B5E3A" />
      <path
        d="M62 82L71 97H59L55 83Z"
        fill="#D9232E"
        stroke="#6B0B11"
        strokeWidth="1.3"
      />

      {/* Cara tierna */}
      <circle
        cx="55"
        cy="51"
        r="21"
        fill="#8B5A2B"
        stroke="#5C3A21"
        strokeWidth="1.5"
      />
      {/* Hocico crema */}
      <ellipse cx="55" cy="59" rx="13.5" ry="9.5" fill="#E6C29F" />

      {/* Ojos tiernos con brillo */}
      <circle cx="46.5" cy="46" r="3" fill="#2A1E17" />
      <circle cx="63.5" cy="46" r="3" fill="#2A1E17" />
      <circle cx="47.5" cy="45" r="1" fill="#FFFFFF" />
      <circle cx="64.5" cy="45" r="1" fill="#FFFFFF" />

      {/* Nariz roja brillante con halo de luz rojo/dorado */}
      <circle
        cx="55"
        cy="57"
        r="6.2"
        fill="#EF4444"
        style={{
          filter:
            "drop-shadow(0 0 8px rgba(239, 68, 68, 0.95)) drop-shadow(0 0 14px rgba(245, 184, 46, 0.85))",
        }}
      />
      <circle cx="53" cy="55" r="1.8" fill="#FFFDF7" opacity="0.9" />

      {/* Pezuñas apoyadas en el borde */}
      <circle cx="34" cy="96" r="6" fill="#5C3A21" />
      <circle cx="76" cy="96" r="6" fill="#5C3A21" />
    </svg>
  );
}

export default function HomePage() {
  const [nombre, setNombre] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [carta, setCarta] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [pestanaActiva, setPestanaActiva] = useState<
    "postal" | "recientes" | "bitacora"
  >("postal");
  const [postalActual, setPostalActual] = useState<CartaRegistro | null>(null);
  const [cartasRecientes, setCartasRecientes] = useState<CartaRegistro[]>([]);
  const [cargandoRecientes, setCargandoRecientes] = useState(false);

  const estadisticasBuzon = useMemo(
    () => calcularEstadisticasBuzon(cartasRecientes),
    [cartasRecientes]
  );

  async function cargarCartasRecientes() {
    setCargandoRecientes(true);
    try {
      const res = await fetch("/api/cartas");
      if (res.ok) {
        const data = await res.json();
        setCartasRecientes(data.cartas ?? []);
      }
    } catch {
      // Silencioso para no interrumpir la experiencia principal
    } finally {
      setCargandoRecientes(false);
    }
  }

  useEffect(() => {
    cargarCartasRecientes();
  }, []);

  function aplicarSugerencia(texto: string) {
    setCarta((prev) => {
      const combinado = prev.trim() ? `${prev.trim()} ${texto}` : texto;
      return combinado.slice(0, MAX_CARACTERES);
    });
    setError(null);
  }

  async function manejarEnvio(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!nombre.trim() || !ciudad.trim() || !carta.trim()) {
      setError("Por favor completa tu nombre, tu ciudad y tu carta para Santa.");
      return;
    }

    setEnviando(true);
    setPestanaActiva("postal");

    try {
      const res = await fetch("/api/carta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: nombre.trim(),
          ciudad: ciudad.trim(),
          carta: carta.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "No se pudo enviar tu carta.");
        return;
      }

      setPostalActual(data.carta);
      setNombre("");
      setCiudad("");
      setCarta("");
      await cargarCartasRecientes();
    } catch {
      setError("Ocurrió un problema de conexión con el Polo Norte.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden">
      {/* Cielo nocturno: estrellas, destellos dorados y luna creciente */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 220"
        className="pointer-events-none fixed inset-x-0 top-0 z-0 h-52 w-full"
        preserveAspectRatio="xMidYMin slice"
      >
        {ESTRELLAS_CIRCULO.map((star, idx) => (
          <circle
            key={`c-${idx}`}
            cx={star.cx}
            cy={star.cy}
            r={star.r}
            fill="#FFFDF7"
            className="estrella-titilante"
            style={{ animationDelay: star.delay }}
          />
        ))}
        {ESTRELLAS_DESTELLO.map((star, idx) => (
          <path
            key={`s-${idx}`}
            d="M0,-8 L2,-2 L8,0 L2,2 L0,8 L-2,2 L-8,0 L-2,-2 Z"
            fill="#FDE68A"
            className="estrella-titilante"
            transform={`translate(${star.x}, ${star.y}) scale(${star.scale})`}
            style={{ animationDelay: star.delay }}
          />
        ))}
        {/* Luna creciente cálida */}
        <path
          d="M1070 46C1062 46 1055 52 1055 60C1055 68 1062 74 1070 74C1065 77 1058 77 1052 73C1044 68 1042 57 1048 49C1053 42 1063 40 1070 46Z"
          fill="#FDE68A"
          style={{ filter: "drop-shadow(0 0 10px rgba(253, 230, 138, 0.7))" }}
        />
      </svg>

      {/* Copos de nieve con formas de cristal de hielo */}
      <div aria-hidden="true" className="pointer-events-none">
        {COPOS_DECORATIVOS.map((copo, idx) => (
          <svg
            key={idx}
            width={copo.size}
            height={copo.size}
            viewBox="0 0 24 24"
            fill="none"
            className="copo-nieve"
            style={{
              left: copo.left,
              opacity: copo.opacity,
              animationDelay: copo.delay,
              animationDuration: copo.duration,
            }}
          >
            <g stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round">
              <line x1="12" y1="2" x2="12" y2="22" />
              <line x1="3.3" y1="7" x2="20.7" y2="17" />
              <line x1="20.7" y1="7" x2="3.3" y2="17" />
              <path d="M9.5 4.5L12 7L14.5 4.5" />
              <path d="M9.5 19.5L12 17L14.5 19.5" />
            </g>
          </svg>
        ))}
      </div>

      {/* Guirnalda superior gruesa y frondosa (fija arriba en escritorio) */}
      <div
        aria-hidden="true"
        className="relative z-20 w-full overflow-hidden lg:pointer-events-none lg:fixed lg:inset-x-0 lg:top-0"
      >
        <svg
          viewBox="0 0 1200 68"
          fill="none"
          preserveAspectRatio="none"
          className="h-14 w-full drop-shadow-[0_6px_10px_rgba(0,0,0,0.45)]"
        >
          {/* Capa trasera de ramas de pino oscuro */}
          <path
            d="M0,0 L1200,0 L1200,22 Q1125,52 1050,24 Q975,54 900,22 Q825,52 750,24 Q675,54 600,22 Q525,52 450,24 Q375,54 300,22 Q225,52 150,24 Q75,54 0,22 Z"
            fill="#0F3D24"
          />
          {/* Capa frontal de agujas de pino */}
          <path
            d="M0,0 L1200,0 L1200,14 Q1125,40 1050,16 Q975,42 900,14 Q825,40 750,16 Q675,42 600,14 Q525,40 450,16 Q375,42 300,14 Q225,40 150,16 Q75,42 0,14 Z"
            fill="#1B5E3A"
          />
          {/* Lazos rojos con cintas */}
          {[150, 450, 750, 1050].map((x) => (
            <g key={`bow-${x}`} transform={`translate(${x}, 18)`}>
              <path d="M0,0 C-10,-8 -16,0 -8,6 L0,2 Z" fill="#D9232E" />
              <path d="M0,0 C10,-8 16,0 8,6 L0,2 Z" fill="#D9232E" />
              <path d="M-2,2 L-7,15 L-2,12 Z" fill="#96121A" />
              <path d="M2,2 L7,15 L2,12 Z" fill="#96121A" />
              <circle cx="0" cy="2" r="3" fill="#F5B82E" />
            </g>
          ))}
          {/* Esferas brillantes con reflejo */}
          {[
            { cx: 75, cy: 32, fill: "#D9232E" },
            { cx: 225, cy: 26, fill: "#F5B82E" },
            { cx: 300, cy: 32, fill: "#D9232E" },
            { cx: 375, cy: 26, fill: "#F5B82E" },
            { cx: 600, cy: 32, fill: "#D9232E" },
            { cx: 675, cy: 26, fill: "#F5B82E" },
            { cx: 900, cy: 32, fill: "#D9232E" },
            { cx: 975, cy: 26, fill: "#F5B82E" },
            { cx: 1125, cy: 30, fill: "#D9232E" },
          ].map((b, i) => (
            <g key={`ball-${i}`}>
              <circle cx={b.cx} cy={b.cy} r="7.5" fill={b.fill} />
              <circle cx={b.cx - 2.3} cy={b.cy - 2.5} r="2" fill="#FFFFFF" opacity="0.65" />
            </g>
          ))}
          {/* Bombillos cálidos con halo luminoso */}
          {[112, 262, 412, 525, 638, 788, 938, 1088].map((lx, i) => (
            <circle
              key={`lamp-${i}`}
              cx={lx}
              cy="28"
              r="4.5"
              fill="#FBBF24"
              style={{ filter: "drop-shadow(0 0 8px #FBBF24)" }}
            />
          ))}
        </svg>
      </div>

      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 pt-6 pb-6 sm:px-6 lg:px-8 lg:pt-16 lg:pb-44">
        {/* Tarjeta Hero Superior */}
        <header className="relative mb-5 rounded-xl border border-[#C59B27] bg-[#FFFDF7] p-2 shadow-2xl lg:mb-4">
          {/* Nieve esponjosa con volumen descansando sobre el techo */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1200 32"
            preserveAspectRatio="none"
            className="pointer-events-none absolute -top-4 left-2 right-2 z-10 h-7 w-[calc(100%-1rem)]"
          >
            <path
              d="M0,22 Q55,4 130,18 Q210,30 300,12 Q385,2 480,18 Q570,30 670,13 Q770,2 865,18 Q960,30 1055,12 Q1135,2 1200,20 L1200,32 L0,32 Z"
              fill="#DBEAFE"
            />
            <path
              d="M0,18 Q55,0 130,14 Q210,25 300,8 Q385,0 480,14 Q570,25 670,9 Q770,0 865,14 Q960,25 1055,8 Q1135,0 1200,16 L1200,26 L0,26 Z"
              fill="#FFFFFF"
            />
          </svg>

          {/* Santa / Rodolfo (108px) asomándose dinámicamente según cartasRecientes.length % 2 */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-[72px] right-4 z-20 drop-shadow-[0_10px_10px_rgba(42,30,23,0.4)] sm:right-8"
          >
            {cartasRecientes.length % 2 === 0 ? (
              <SantaClausIlustrado />
            ) : (
              <RodolfoIlustrado />
            )}
          </div>

          <div className="rounded-lg border-2 border-[#C59B27]/80 p-4 pt-5 sm:p-5 lg:px-6 lg:py-3">
            <div className="flex flex-col items-center justify-between gap-4 text-center lg:flex-row lg:gap-6 lg:text-left">
              <div className="shrink-0">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#D9232E]/30 bg-[#D9232E]/10 px-2.5 py-0.5">
                  <span className="text-xs" aria-hidden="true">
                    🎄
                  </span>
                  <p className="font-ui text-[10px] font-bold uppercase text-[#D9232E]">
                    Servicio Postal del Polo Norte
                  </p>
                </div>
                <h1 className="font-christmas mt-1 text-3xl font-bold tracking-wide text-[#14532D] drop-shadow-[0_2px_2px_rgba(0,0,0,0.08)] sm:text-4xl">
                  La Correspondencia de Santa
                </h1>
              </div>

              <p className="max-w-sm text-sm leading-snug text-[#2A1E17]/85 lg:border-l lg:border-[#C59B27]/40 lg:pl-5">
                Escribe tu carta navideña y recíbela de vuelta en formato de
                postal directamente desde el taller de Santa.
              </p>

              {/* Timbre postal dentado con sello circular rojo */}
              <div className="timbre-dentado relative flex shrink-0 items-center gap-2.5 rounded-sm px-4 py-2 shadow-sm lg:mr-20">
                <span className="text-2xl" aria-hidden="true">
                  🛷
                </span>
                <div className="text-left">
                  <p className="font-ui text-[10px] font-bold uppercase text-[#D9232E]">
                    Ruta Express
                  </p>
                  <p className="font-subheading text-sm font-semibold text-[#14532D]">
                    Trineo &amp; Rodolfo
                  </p>
                </div>
                <div
                  aria-hidden="true"
                  className="font-ui pointer-events-none ml-1 flex h-12 w-12 rotate-[-12deg] items-center justify-center rounded-full border-2 border-[#D9232E]/80 text-center text-[7px] font-bold uppercase leading-tight text-[#D9232E]/85"
                >
                  POLO NORTE
                  <br />• APROBADO •
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Panel izquierdo: Escribe tu carta */}
          <section
            aria-label="Formulario para escribir a Santa"
            className="relative overflow-hidden rounded-xl border border-[#C59B27]/70 bg-[#FFFDF7] shadow-2xl lg:col-span-6"
          >
            <div className="borde-postal-navidad h-2.5 w-full" />
            {/* Nieve esponjosa en esquinas superiores */}
            <svg
              aria-hidden="true"
              width="76"
              height="20"
              viewBox="0 0 76 20"
              className="pointer-events-none absolute top-2 left-0"
            >
              <path d="M0,0 L76,0 C60,12 42,4 28,14 C16,20 6,12 0,16 Z" fill="#DBEAFE" />
              <path d="M0,0 L72,0 C58,9 42,2 28,11 C16,16 6,9 0,13 Z" fill="#FFFFFF" />
            </svg>
            <svg
              aria-hidden="true"
              width="76"
              height="20"
              viewBox="0 0 76 20"
              className="pointer-events-none absolute top-2 right-0 scale-x-[-1]"
            >
              <path d="M0,0 L76,0 C60,12 42,4 28,14 C16,20 6,12 0,16 Z" fill="#DBEAFE" />
              <path d="M0,0 L72,0 C58,9 42,2 28,11 C16,16 6,9 0,13 Z" fill="#FFFFFF" />
            </svg>

            <RamitaAcebo className="pointer-events-none absolute top-5 left-3 opacity-90" />
            <RamitaAcebo className="pointer-events-none absolute top-5 right-3 opacity-90" />

            <div className="p-6 pt-10 sm:p-7 sm:pt-11">
              <div className="mb-5 flex items-center justify-between border-b border-[#C59B27]/35 pb-3">
                <h2 className="font-subheading flex items-center gap-2 text-2xl font-semibold text-[#14532D]">
                  <span aria-hidden="true">✉️</span>
                  Escribe tu carta
                </h2>
                <span className="font-ui rounded border border-[#D9232E]/35 bg-[#D9232E]/10 px-2.5 py-1 text-[10px] font-bold uppercase text-[#D9232E]">
                  Correo Aéreo
                </span>
              </div>

              <form onSubmit={manejarEnvio} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="nombre"
                      className="font-ui mb-1 block text-xs font-bold uppercase text-[#2A1E17]"
                    >
                      Tu nombre
                    </label>
                    <input
                      id="nombre"
                      type="text"
                      value={nombre}
                      onChange={(e) => setNombre(e.target.value)}
                      placeholder="Ej. Sofía"
                      maxLength={80}
                      className="w-full border-b-[1.5px] border-dashed border-[#B8A692] bg-transparent px-1 py-1.5 text-base text-[#2A1E17] placeholder:text-[#7C6A5A] focus:border-[#14532D] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="ciudad"
                      className="font-ui mb-1 block text-xs font-bold uppercase text-[#2A1E17]"
                    >
                      Tu ciudad
                    </label>
                    <input
                      id="ciudad"
                      type="text"
                      value={ciudad}
                      onChange={(e) => setCiudad(e.target.value)}
                      placeholder="Ej. Guadalajara"
                      maxLength={80}
                      className="w-full border-b-[1.5px] border-dashed border-[#B8A692] bg-transparent px-1 py-1.5 text-base text-[#2A1E17] placeholder:text-[#7C6A5A] focus:border-[#14532D] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label
                      htmlFor="carta"
                      className="font-ui block text-xs font-bold uppercase text-[#2A1E17]"
                    >
                      Tu carta para Santa
                    </label>
                    <span
                      className={`font-ui text-xs ${
                        carta.length >= MAX_CARACTERES
                          ? "font-bold text-[#D9232E]"
                          : "text-[#7C6A5A]"
                      }`}
                    >
                      {carta.length}/{MAX_CARACTERES}
                    </span>
                  </div>
                  <textarea
                    id="carta"
                    rows={4}
                    value={carta}
                    onChange={(e) =>
                      setCarta(e.target.value.slice(0, MAX_CARACTERES))
                    }
                    placeholder="Querido Santa, este año..."
                    className="hoja-rayada font-handwriting w-full resize-y rounded border border-[#C59B27]/50 px-3.5 py-1 text-[20px] text-[#2A1E17] placeholder:text-[#7C6A5A] focus:border-[#14532D] focus:outline-none"
                  />
                </div>

                <div>
                  <p className="font-ui mb-2.5 text-[11px] font-bold uppercase text-[#7C6A5A]">
                    ✨ Sugerencias rápidas
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {SUGERENCIAS_RAPIDAS.map((sugerencia) => (
                      <button
                        key={sugerencia.texto}
                        type="button"
                        onClick={() => aplicarSugerencia(sugerencia.texto)}
                        className="cursor-pointer rounded-md border border-[#C59B27]/60 bg-[#F7EFE2] px-3 py-1.5 text-left text-xs text-[#2A1E17] shadow-2xs transition hover:border-[#C59B27] hover:bg-[#F5B82E]/20"
                      >
                        <span aria-hidden="true" className="mr-1.5">
                          {sugerencia.icono}
                        </span>
                        {sugerencia.texto}
                      </button>
                    ))}
                  </div>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="rounded border border-[#D9232E]/40 bg-[#D9232E]/10 px-4 py-3 text-sm font-medium text-[#96121A]"
                  >
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={enviando}
                  className="boton-festivo relative flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-5 py-3.5 text-base font-semibold text-[#FFFDF7] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span
                    aria-hidden="true"
                    className="absolute top-1 right-2.5 text-xs opacity-90"
                  >
                    ❄
                  </span>
                  <span aria-hidden="true">🎅</span>
                  {enviando
                    ? "Enviando al Polo Norte..."
                    : "Enviar carta al Polo Norte"}
                </button>
              </form>
            </div>
          </section>

          {/* Panel derecho: Buzón Postal */}
          <section
            aria-label="Buzón postal navideño"
            className="relative flex flex-col overflow-hidden rounded-xl border border-[#C59B27]/70 bg-[#FFFDF7] shadow-2xl lg:col-span-6 lg:h-0 lg:min-h-full"
          >
            <div className="borde-postal-navidad h-2.5 w-full" />
            <svg
              aria-hidden="true"
              width="76"
              height="20"
              viewBox="0 0 76 20"
              className="pointer-events-none absolute top-2 left-0"
            >
              <path d="M0,0 L76,0 C60,12 42,4 28,14 C16,20 6,12 0,16 Z" fill="#DBEAFE" />
              <path d="M0,0 L72,0 C58,9 42,2 28,11 C16,16 6,9 0,13 Z" fill="#FFFFFF" />
            </svg>
            <svg
              aria-hidden="true"
              width="76"
              height="20"
              viewBox="0 0 76 20"
              className="pointer-events-none absolute top-2 right-0 scale-x-[-1]"
            >
              <path d="M0,0 L76,0 C60,12 42,4 28,14 C16,20 6,12 0,16 Z" fill="#DBEAFE" />
              <path d="M0,0 L72,0 C58,9 42,2 28,11 C16,16 6,9 0,13 Z" fill="#FFFFFF" />
            </svg>

            <RamitaAcebo className="pointer-events-none absolute top-5 left-3 opacity-90" />
            <RamitaAcebo className="pointer-events-none absolute top-5 right-3 opacity-90" />

            <div className="flex min-h-0 flex-1 flex-col p-6 pt-10 sm:p-7 sm:pt-11">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#C59B27]/35 pb-3">
                <h2 className="font-subheading flex items-center gap-2.5 text-2xl font-semibold text-[#14532D]">
                  <BuzonPoloNorteIcono />
                  Buzón Postal
                </h2>

                <div
                  role="tablist"
                  aria-label="Vistas del buzón"
                  className="inline-flex gap-1 rounded-md border border-[#C59B27]/45 bg-[#F7EFE2] p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={pestanaActiva === "postal"}
                    onClick={() => setPestanaActiva("postal")}
                    className={`font-ui cursor-pointer whitespace-nowrap rounded px-2.5 py-1.5 text-[11px] font-bold uppercase transition ${
                      pestanaActiva === "postal"
                        ? "bg-[#D9232E] text-[#FFFDF7] shadow-xs"
                        : "text-[#2A1E17]/75 hover:text-[#2A1E17]"
                    }`}
                  >
                    Postal
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={pestanaActiva === "recientes"}
                    onClick={() => setPestanaActiva("recientes")}
                    className={`font-ui cursor-pointer whitespace-nowrap rounded px-2.5 py-1.5 text-[11px] font-bold uppercase transition ${
                      pestanaActiva === "recientes"
                        ? "bg-[#D9232E] text-[#FFFDF7] shadow-xs"
                        : "text-[#2A1E17]/75 hover:text-[#2A1E17]"
                    }`}
                  >
                    Recientes ({cartasRecientes.length})
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={pestanaActiva === "bitacora"}
                    onClick={() => setPestanaActiva("bitacora")}
                    className={`font-ui cursor-pointer whitespace-nowrap rounded px-2.5 py-1.5 text-[11px] font-bold uppercase transition ${
                      pestanaActiva === "bitacora"
                        ? "bg-[#D9232E] text-[#FFFDF7] shadow-xs"
                        : "text-[#2A1E17]/75 hover:text-[#2A1E17]"
                    }`}
                  >
                    Bitácora
                  </button>
                </div>
              </div>

              {pestanaActiva === "postal" ? (
                <div className="flex min-h-0 flex-1 flex-col overflow-y-auto pr-1 max-h-[460px] lg:max-h-none">
                  {enviando ? (
                    <div className="my-auto rounded-lg border-2 border-dashed border-[#C59B27] bg-[#F7EFE2] p-8 text-center">
                      <p className="text-3xl" aria-hidden="true">
                        🦌
                      </p>
                      <p className="font-ui mt-2 text-xs font-bold uppercase text-[#C59B27]">
                        En tránsito
                      </p>
                      <p className="font-subheading mt-2 text-xl font-semibold text-[#14532D]">
                        Los elfos están entregando tu carta...
                      </p>
                      <p className="mt-2 text-sm text-[#7C6A5A]">
                        Rodolfo prepara el sello del Polo Norte para tu postal.
                      </p>
                    </div>
                  ) : postalActual ? (
                    <div className="borde-postal-navidad rounded-xl p-2 shadow-md">
                      <article className="relative rounded-lg bg-[#FFFDF7] p-6">
                        <div className="mb-4 flex items-start justify-between gap-4 border-b border-[#C59B27]/35 pb-4">
                          <div>
                            <p className="font-ui text-[11px] font-bold uppercase text-[#D9232E]">
                              ★ Postal Oficial del Polo Norte
                            </p>
                            <p className="mt-1 text-sm text-[#2A1E17]">
                              Para: <strong>{postalActual.nombre}</strong> (
                              {postalActual.ciudad})
                            </p>
                            {postalActual.personaje && (
                              <span
                                className={`font-ui mt-2 inline-flex items-center gap-1.5 rounded border px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                                  DETALLES_PERSONAJE[postalActual.personaje]
                                    .acento
                                }`}
                              >
                                <span
                                  aria-hidden="true"
                                  className="text-base leading-none"
                                >
                                  {
                                    DETALLES_PERSONAJE[postalActual.personaje]
                                      .icono
                                  }
                                </span>
                                {
                                  DETALLES_PERSONAJE[postalActual.personaje]
                                    .etiqueta
                                }
                              </span>
                            )}
                          </div>
                          <div className="font-ui shrink-0 rotate-[-3deg] rounded border-2 border-[#D9232E] bg-[#FFFDF7] px-3 py-1.5 text-center text-[10px] font-bold uppercase leading-tight text-[#D9232E] shadow-xs">
                            {postalActual.personaje
                              ? `${
                                  DETALLES_PERSONAJE[postalActual.personaje]
                                    .icono
                                } ${
                                  DETALLES_PERSONAJE[postalActual.personaje]
                                    .sello
                                }`
                              : "❄ Polo Norte"}
                            <br />
                            24 DIC
                          </div>
                        </div>

                        <div className="whitespace-pre-line text-base leading-relaxed text-[#2A1E17]">
                          {postalActual.respuesta}
                        </div>

                        <div className="mt-5 flex items-center justify-between border-t border-[#C59B27]/30 pt-3">
                          <span className="font-ui text-[10px] font-bold uppercase text-[#C59B27]">
                            Sello de Lacre Real
                          </span>
                          <span className="font-ui text-[11px] font-bold uppercase text-[#14532D]">
                            ✓ Entregada con magia navideña
                          </span>
                        </div>
                      </article>
                    </div>
                  ) : (
                    /* Reverso de postal vintage con sello de lacre rojo brillante */
                    <div className="relative my-auto rounded-lg border border-[#C59B27]/70 bg-[#F7EFE2] p-6 shadow-inner">
                      {/* Sello de lacre rojo brillante en esquina inferior izquierda */}
                      <svg
                        aria-hidden="true"
                        width="38"
                        height="38"
                        viewBox="0 0 38 38"
                        className="pointer-events-none absolute -bottom-3 -left-3 drop-shadow-md"
                      >
                        <circle cx="19" cy="19" r="16" fill="#96121A" />
                        <circle cx="19" cy="19" r="12.5" fill="#D9232E" stroke="#F5B82E" strokeWidth="1" />
                        <path
                          d="M19 10L21.5 15.8L27.5 16.3L23 20.3L24.3 26.2L19 23L13.7 26.2L15 20.3L10.5 16.3L16.5 15.8Z"
                          fill="#F5B82E"
                        />
                      </svg>

                      <div className="grid grid-cols-1 gap-6 sm:grid-cols-12">
                        <div className="flex flex-col justify-between sm:col-span-6 sm:border-r sm:border-[#C59B27]/45 sm:pr-5">
                          <div className="text-center sm:text-left">
                            <svg
                              aria-hidden="true"
                              width="58"
                              height="44"
                              viewBox="0 0 58 44"
                              fill="none"
                              className="mx-auto mb-3 sm:mx-0"
                            >
                              <rect
                                x="2"
                                y="6"
                                width="54"
                                height="35"
                                rx="3"
                                fill="#FFFDF7"
                                stroke="#C59B27"
                                strokeWidth="1.5"
                              />
                              <path
                                d="M3 8L29 25L55 8"
                                stroke="#C59B27"
                                strokeWidth="1.5"
                                fill="none"
                              />
                              <circle cx="29" cy="24" r="6.5" fill="#D9232E" />
                              <circle cx="29" cy="24" r="3" fill="#96121A" />
                            </svg>
                            <p className="font-subheading text-lg font-semibold text-[#14532D]">
                              Tu postal aparecerá aquí
                            </p>
                            <p className="mt-1.5 text-sm text-[#7C6A5A]">
                              Completa el formulario de la izquierda y envíalo al
                              Polo Norte para recibir la respuesta de Santa.
                            </p>
                          </div>
                          <p className="font-handwriting mt-4 text-lg text-[#14532D]">
                            Con cariño, el taller...
                          </p>
                        </div>

                        <div className="flex flex-col justify-between sm:col-span-6">
                          <div className="flex justify-end">
                            <div className="timbre-dentado flex h-14 w-12 items-center justify-center text-center text-[9px] font-semibold uppercase text-[#7C6A5A]">
                              Estampilla
                            </div>
                          </div>
                          <div className="mt-6 space-y-3.5">
                            <div className="border-b border-dashed border-[#B8A692] pb-1 text-xs text-[#7C6A5A]">
                              Para: ________________________
                            </div>
                            <div className="border-b border-dashed border-[#B8A692] pb-1 text-xs text-[#7C6A5A]">
                              Ciudad: ______________________
                            </div>
                            <div className="border-b border-dashed border-[#B8A692] pb-1 text-xs text-[#7C6A5A]">
                              Polo Norte · 24 de Diciembre
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : pestanaActiva === "recientes" ? (
                <div className="min-h-0 flex-1 max-h-[460px] space-y-3 overflow-y-auto pr-1.5 lg:max-h-none">
                  {cargandoRecientes && cartasRecientes.length === 0 ? (
                    <p className="py-8 text-center text-sm text-[#7C6A5A]">
                      Cargando cartas recientes...
                    </p>
                  ) : cartasRecientes.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-[#C59B27]/55 bg-[#F7EFE2] p-8 text-center">
                      <p className="text-3xl" aria-hidden="true">
                        🎄
                      </p>
                      <p className="font-subheading mt-2 text-lg font-semibold text-[#14532D]">
                        Aún no hay cartas en el buzón
                      </p>
                      <p className="mt-1 text-sm text-[#7C6A5A]">
                        Sé la primera persona en escribirle a Santa hoy.
                      </p>
                    </div>
                  ) : (
                    cartasRecientes.map((item) => {
                      const valoracion =
                        typeof item.espirituNavideno === "number"
                          ? obtenerValoracionEspiritu(item.espirituNavideno)
                          : null;

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setPostalActual(item);
                            setPestanaActiva("postal");
                          }}
                          className="w-full cursor-pointer rounded-lg border border-[#C59B27]/45 bg-[#F7EFE2] p-4 text-left transition hover:border-[#D9232E] hover:bg-[#FFFDF7]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-subheading font-semibold text-[#14532D]">
                              🎄 {item.nombre} · {item.ciudad}
                            </span>
                            <div className="flex shrink-0 items-center gap-2">
                              {valoracion && (
                                <span
                                  title={`${valoracion.etiqueta}: ${item.espirituNavideno}/10`}
                                  className={`font-ui inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[11px] font-semibold leading-none ${valoracion.acento}`}
                                >
                                  <span aria-hidden="true">{valoracion.icono}</span>
                                  <span>{item.espirituNavideno}/10</span>
                                </span>
                              )}
                              <span className="font-ui text-[10px] font-bold uppercase text-[#D9232E]">
                                Ver postal →
                              </span>
                            </div>
                          </div>
                          <p className="mt-1.5 line-clamp-2 text-sm text-[#2A1E17]/80">
                            {item.respuesta}
                          </p>
                        </button>
                      );
                    })
                  )}
                </div>
              ) : (
                <div className="min-h-0 flex-1 max-h-[460px] space-y-4 overflow-y-auto pr-1.5 lg:max-h-none">
                  {estadisticasBuzon.total === 0 ? (
                    <div className="rounded-lg border border-dashed border-[#C59B27]/55 bg-[#F7EFE2] p-8 text-center">
                      <p className="text-3xl" aria-hidden="true">
                        📒
                      </p>
                      <p className="font-subheading mt-2 text-lg font-semibold text-[#14532D]">
                        La bitácora del taller está vacía
                      </p>
                      <p className="mt-1 text-sm text-[#7C6A5A]">
                        Cuando lleguen cartas al Polo Norte verás aquí el pulso
                        navideño.
                      </p>
                    </div>
                  ) : (
                    <>
                      {/* 1. Dos tarjetas resumen */}
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div className="rounded-lg border border-[#C59B27]/45 bg-[#F7EFE2] p-3.5">
                          <p className="font-ui text-[10px] font-bold uppercase text-[#7C6A5A]">
                            Espíritu promedio
                          </p>
                          <div className="mt-1.5 flex items-baseline gap-2">
                            {estadisticasBuzon.promedioEspiritu !== null ? (
                              <>
                                <span className="text-xl" aria-hidden="true">
                                  {
                                    obtenerValoracionEspiritu(
                                      Math.round(
                                        estadisticasBuzon.promedioEspiritu
                                      )
                                    ).icono
                                  }
                                </span>
                                <span className="font-subheading text-2xl font-bold text-[#14532D]">
                                  {estadisticasBuzon.promedioEspiritu}
                                </span>
                                <span className="text-xs text-[#7C6A5A]">
                                  / 10
                                </span>
                              </>
                            ) : (
                              <span className="font-subheading text-2xl font-bold text-[#7C6A5A]">
                                —
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="rounded-lg border border-[#C59B27]/45 bg-[#F7EFE2] p-3.5">
                          <p className="font-ui text-[10px] font-bold uppercase text-[#7C6A5A]">
                            Pulso del buzón
                          </p>
                          <p className="font-subheading mt-1.5 text-xl font-bold text-[#14532D]">
                            {estadisticasBuzon.cartasHoy}{" "}
                            <span className="text-sm font-normal text-[#2A1E17]">
                              {estadisticasBuzon.cartasHoy === 1
                                ? "carta hoy"
                                : "cartas hoy"}
                            </span>
                          </p>
                          {estadisticasBuzon.ultimaCiudad && (
                            <p className="mt-0.5 truncate text-xs text-[#7C6A5A]">
                              Última desde {estadisticasBuzon.ultimaCiudad}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* 2. Termómetro por zonas */}
                      <div className="rounded-lg border border-[#C59B27]/45 bg-[#F7EFE2] p-4">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-ui text-[10px] font-bold uppercase text-[#7C6A5A]">
                            Termómetro navideño
                          </p>
                          <span className="text-[11px] text-[#7C6A5A]">
                            {estadisticasBuzon.totalCalificadas} valoradas
                          </span>
                        </div>

                        <div className="mt-2.5 flex h-3 w-full overflow-hidden rounded-full bg-[#FFFDF7] ring-1 ring-[#C59B27]/35">
                          {estadisticasBuzon.totalCalificadas > 0 && (
                            <>
                              <div
                                style={{
                                  width: `${
                                    (estadisticasBuzon.zonas.bajo /
                                      estadisticasBuzon.totalCalificadas) *
                                    100
                                  }%`,
                                }}
                                className="bg-[#D9232E]/75 transition-all"
                                title={`Bajo (1–3): ${estadisticasBuzon.zonas.bajo}`}
                              />
                              <div
                                style={{
                                  width: `${
                                    (estadisticasBuzon.zonas.medio /
                                      estadisticasBuzon.totalCalificadas) *
                                    100
                                  }%`,
                                }}
                                className="bg-[#F5B82E] transition-all"
                                title={`Medio (4–7): ${estadisticasBuzon.zonas.medio}`}
                              />
                              <div
                                style={{
                                  width: `${
                                    (estadisticasBuzon.zonas.alto /
                                      estadisticasBuzon.totalCalificadas) *
                                    100
                                  }%`,
                                }}
                                className="bg-[#14532D] transition-all"
                                title={`Alto (8–10): ${estadisticasBuzon.zonas.alto}`}
                              />
                            </>
                          )}
                        </div>

                        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                          <div className="rounded border border-[#96121A]/20 bg-[#FFFDF7] px-2 py-1.5">
                            <p className="text-xs font-semibold text-[#96121A]">
                              ❄️ {estadisticasBuzon.zonas.bajo}
                            </p>
                            <p className="font-ui text-[10px] text-[#7C6A5A]">
                              1–3 Bajo
                            </p>
                          </div>
                          <div className="rounded border border-[#C59B27]/35 bg-[#FFFDF7] px-2 py-1.5">
                            <p className="text-xs font-semibold text-[#2A1E17]">
                              🔔 {estadisticasBuzon.zonas.medio}
                            </p>
                            <p className="font-ui text-[10px] text-[#7C6A5A]">
                              4–7 Medio
                            </p>
                          </div>
                          <div className="rounded border border-[#14532D]/25 bg-[#FFFDF7] px-2 py-1.5">
                            <p className="text-xs font-semibold text-[#14532D]">
                              🌟 {estadisticasBuzon.zonas.alto}
                            </p>
                            <p className="font-ui text-[10px] text-[#7C6A5A]">
                              8–10 Alto
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* 3. Top 4 ciudades */}
                      <div className="rounded-lg border border-[#C59B27]/45 bg-[#F7EFE2] p-4">
                        <p className="font-ui text-[10px] font-bold uppercase text-[#7C6A5A]">
                          Ciudades que más escriben
                        </p>
                        <div className="mt-2.5 space-y-2">
                          {estadisticasBuzon.topCiudades.map((ciudadItem) => {
                            const maxCantidad =
                              estadisticasBuzon.topCiudades[0]?.cantidad || 1;
                            const porcentaje = Math.round(
                              (ciudadItem.cantidad / maxCantidad) * 100
                            );

                            return (
                              <div key={ciudadItem.nombre} className="space-y-1">
                                <div className="flex items-center justify-between text-xs">
                                  <span className="font-medium text-[#2A1E17]">
                                    📍 {ciudadItem.nombre}
                                  </span>
                                  <span className="font-ui text-[11px] font-semibold text-[#14532D]">
                                    {ciudadItem.cantidad}{" "}
                                    {ciudadItem.cantidad === 1
                                      ? "carta"
                                      : "cartas"}
                                  </span>
                                </div>
                                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#FFFDF7]">
                                  <div
                                    style={{ width: `${porcentaje}%` }}
                                    className="h-full rounded-full bg-[#C59B27]"
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <p className="text-center text-[11px] text-[#7C6A5A]">
                        Basado en las últimas {estadisticasBuzon.total} cartas
                        recibidas.
                      </p>
                    </>
                  )}
                </div>
              )}
            </div>
          </section>
        </div>
      </main>

      {/* Paisaje invernal panorámico detallado (fijo al pie en escritorio) */}
      <footer className="relative z-10 mt-auto w-full overflow-hidden pt-4 lg:pointer-events-none lg:fixed lg:inset-x-0 lg:bottom-0 lg:z-0 lg:pt-0">
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 210"
          preserveAspectRatio="none"
          className="block h-32 w-full sm:h-40"
        >
          {/* Montañas nevadas lejanas (#163863) */}
          <path
            d="M0,145 L130,68 L260,130 L410,56 L580,138 L740,64 L910,132 L1065,58 L1200,128 L1200,210 L0,210 Z"
            fill="#163863"
          />
          {/* Picos nevados en montañas */}
          <polygon points="130,68 102,94 128,88 156,95" fill="#DCEBFA" opacity="0.7" />
          <polygon points="410,56 378,86 410,78 442,88" fill="#DCEBFA" opacity="0.7" />
          <polygon points="740,64 710,90 742,84 772,92" fill="#DCEBFA" opacity="0.7" />
          <polygon points="1065,58 1032,88 1066,80 1096,90" fill="#DCEBFA" opacity="0.7" />

          {/* Colina intermedia azulada */}
          <path
            d="M0,142 Q260,96 540,138 T1200,125 L1200,210 L0,210 Z"
            fill="#DCEBFA"
          />

          {/* Pinos navideños en capas */}
          {[
            { x: 75, y: 148, s: 1.05 },
            { x: 132, y: 154, s: 0.85 },
            { x: 345, y: 146, s: 0.95 },
            { x: 840, y: 148, s: 0.9 },
            { x: 1055, y: 146, s: 1.1 },
            { x: 1120, y: 154, s: 0.85 },
          ].map((tree, idx) => (
            <g
              key={`pine-${idx}`}
              transform={`translate(${tree.x}, ${tree.y}) scale(${tree.s})`}
            >
              <rect x="-4" y="-6" width="8" height="14" fill="#6E3F24" />
              <path d="M0,-62 L-24,-22 L24,-22 Z" fill="#0F3D24" />
              <path d="M0,-48 L-20,-10 L20,-10 Z" fill="#1B5E3A" />
              <path d="M0,-34 L-16,0 L16,0 Z" fill="#0F3D24" />
              {/* Nieve en las puntas */}
              <path d="M0,-62 L-11,-44 Q0,-40 11,-44 Z" fill="#FFFFFF" />
              <path d="M0,-48 L-10,-32 Q0,-29 10,-32 Z" fill="#FFFFFF" opacity="0.9" />
            </g>
          ))}

          {/* Cabaña izquierda del Polo Norte con humo y ventana cálida */}
          <g transform="translate(210, 98)">
            {/* Chimenea de piedra y humo */}
            <rect x="52" y="-12" width="12" height="24" fill="#64748B" />
            <path
              d="M58,-15 C54,-24 64,-30 58,-39 C54,-46 62,-50 58,-56"
              stroke="#DCEBFA"
              strokeWidth="3"
              strokeLinecap="round"
              fill="none"
              opacity="0.7"
            />
            {/* Paredes de madera */}
            <rect x="8" y="18" width="66" height="42" fill="#6E3F24" />
            {/* Puerta */}
            <rect x="18" y="34" width="15" height="26" rx="1" fill="#4A2815" />
            <circle cx="30" cy="48" r="1.5" fill="#F5B82E" />
            {/* Ventana iluminada */}
            <rect
              x="42"
              y="30"
              width="20"
              height="16"
              rx="1"
              fill="#FDE047"
              style={{ filter: "drop-shadow(0 0 8px rgba(253, 224, 71, 0.85))" }}
            />
            <line x1="52" y1="30" x2="52" y2="46" stroke="#6E3F24" strokeWidth="1.5" />
            <line x1="42" y1="38" x2="62" y2="38" stroke="#6E3F24" strokeWidth="1.5" />
            {/* Techo cubierto de nieve gruesa */}
            <polygon points="0,22 41,-6 82,22" fill="#96121A" />
            <path d="M-2,22 Q41,-10 84,22 Q68,26 52,18 Q36,26 20,18 Q8,25 -2,22 Z" fill="#FFFFFF" />
          </g>

          {/* Cabaña derecha del Polo Norte */}
          <g transform="translate(925, 100)">
            <rect x="14" y="-10" width="12" height="22" fill="#64748B" />
            <path
              d="M20,-13 C24,-22 14,-28 20,-37"
              stroke="#DCEBFA"
              strokeWidth="3"
              strokeLinecap="round"
              fill="none"
              opacity="0.7"
            />
            <rect x="8" y="18" width="66" height="42" fill="#6E3F24" />
            <rect x="46" y="34" width="15" height="26" rx="1" fill="#4A2815" />
            <rect
              x="16"
              y="30"
              width="20"
              height="16"
              rx="1"
              fill="#FDE047"
              style={{ filter: "drop-shadow(0 0 8px rgba(253, 224, 71, 0.85))" }}
            />
            <line x1="26" y1="30" x2="26" y2="46" stroke="#6E3F24" strokeWidth="1.5" />
            <line x1="16" y1="38" x2="36" y2="38" stroke="#6E3F24" strokeWidth="1.5" />
            <polygon points="0,22 41,-6 82,22" fill="#96121A" />
            <path d="M-2,22 Q41,-10 84,22 Q68,26 52,18 Q36,26 20,18 Q8,25 -2,22 Z" fill="#FFFFFF" />
          </g>

          {/* Colina delantera de nieve blanca */}
          <path
            d="M0,162 Q300,130 600,158 T1200,148 L1200,210 L0,210 Z"
            fill="#FFFFFF"
          />

          {/* Regalos apilados junto al letrero central */}
          <g transform="translate(385, 146)">
            <rect x="0" y="12" width="22" height="18" rx="2" fill="#D9232E" />
            <rect x="9" y="12" width="4" height="18" fill="#F5B82E" />
            <rect x="0" y="19" width="22" height="4" fill="#F5B82E" />
            <rect x="26" y="16" width="18" height="14" rx="2" fill="#1B5E3A" />
            <rect x="33" y="16" width="4" height="14" fill="#FFFFFF" />
          </g>

          {/* Trineo silueteado a la derecha */}
          <g transform="translate(780, 148)">
            <path
              d="M0,22 C10,22 14,12 24,12 L46,12 L52,22"
              stroke="#6E3F24"
              strokeWidth="3"
              fill="none"
            />
            <path d="M8,16 L46,16 L42,6 L14,6 Z" fill="#96121A" />
            <path d="M-4,25 L54,25 C58,25 60,21 57,19" stroke="#C59B27" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          </g>
        </svg>

        <div className="bg-white pb-5 text-center">
          <div className="inline-block rounded-md border-2 border-[#C59B27] bg-[#6E3F24] px-6 py-2.5 shadow-md">
            <p className="font-ui text-xs font-bold uppercase text-[#FFFDF7]">
              Taller de Santa • Polo Norte • Hecho con espíritu navideño
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
