export type PersonajeSanta = "gamer" | "pirata" | "chef" | "grunon";

export interface CartaInput {
  nombre: string;
  ciudad: string;
  carta: string;
}

export interface CartaRegistro extends CartaInput {
  id: string;
  respuesta: string;
  personaje: PersonajeSanta;
  fecha: string;
}

const MAX_CARTAS_RECIENTES = 25;

// Almacenamiento en memoria del servidor (se reinicia al reiniciar el contenedor)
const cartasEnMemoria: CartaRegistro[] = [];

interface PlantillaPersonaje {
  personaje: PersonajeSanta;
  generar: (datos: CartaInput) => string;
}

const PLANTILLAS_SANTA: PlantillaPersonaje[] = [
  {
    personaje: "gamer",
    generar: ({ nombre, ciudad }) =>
      `¡GG, ${nombre}!\n\n` +
      `Acabo de recibir tu carta desde ${ciudad} en el servidor principal del Polo Norte. Los elfos dejaron un segundo sus controles para leerla y ya te sumamos +1000 puntos de espíritu navideño.\n\n` +
      `Gracias por escribirme. El trineo ya tiene los motores al máximo y Rodolfo está listo para hacer speedrun por los tejados de ${ciudad} esta Nochebuena.\n\n` +
      `¡Nos vemos en la próxima partida!\nSanta Claus`,
  },
  {
    personaje: "pirata",
    generar: ({ nombre, ciudad }) =>
      `¡Ahoy, ${nombre} de ${ciudad}!\n\n` +
      `Tu mensaje llegó en una botella helada directo a la cubierta del Polo Norte. Los elfos grumetes la recogieron entre la nieve y la celebraron con un buen brindis de chocolate caliente.\n\n` +
      `Mil gracias por tu carta, valiente. Ya trazamos el rumbo en el mapa: el trineo zarpará por los cielos y la nariz de Rodolfo será nuestro faro hasta ${ciudad}.\n\n` +
      `¡Viento en popa y Feliz Navidad!\nCapitán Santa`,
  },
  {
    personaje: "chef",
    generar: ({ nombre, ciudad }) =>
      `Querido/a ${nombre},\n\n` +
      `¡Qué aroma tan bueno trajo tu carta desde ${ciudad}! Estaba en la cocina del Polo Norte horneando galletas de jengibre con los elfos cuando llegó tu sobre directo a la mesa.\n\n` +
      `Muchas gracias por escribirme con tanto cariño. En cuanto terminemos de glasear los últimos bastones de caramelo, cargaremos el trineo y Rodolfo nos guiará hasta ${ciudad}.\n\n` +
      `Con el corazón calentito como recién salido del horno,\nSanta Claus`,
  },
  {
    personaje: "grunon",
    generar: ({ nombre, ciudad }) =>
      `A ver, ${nombre} de ${ciudad}...\n\n` +
      `Ya recibí tu carta. Aquí en el Polo Norte hace un frío terrible, los elfos no paran de cantar villancicos y encima tengo que revisar montañas de correo... pero admito que leer la tuya me sacó una sonrisa.\n\n` +
      `Gracias por tomarte la molestia de escribir. Aunque me queje un poco, el trineo saldrá puntual y Rodolfo iluminará el camino hasta ${ciudad}. Pórtate bien, que no quiero trabajo extra.\n\n` +
      `Con afecto (aunque no lo parezca),\nSanta`,
  },
];

export const INSTRUCCIONES_PERSONAJE: Record<PersonajeSanta, string> = {
  gamer:
    "Personaje: Santa Gamer. Usa un tono entusiasta con guiños gamer (como 'GG', 'speedrun', 'subir de nivel', 'puntos de espíritu navideño' o mencionar que los elfos juegan entre envíos). Despídete como Santa Claus.",
  pirata:
    "Personaje: Santa Pirata. Habla como un capitán amigable de los cielos ('¡Ahoy!', mencionar la cubierta del Polo Norte, los elfos grumetes, trazar el rumbo con el trineo y la nariz de Rodolfo como faro). Firma como Capitán Santa.",
  chef:
    "Personaje: Santa Chef. Usa metáforas cálidas de cocina navideña (hornear galletas de jengibre con los elfos, glasear bastones de caramelo, aromas dulces, corazón calentito como recién salido del horno). Firma como Santa Claus.",
  grunon:
    "Personaje: Santa Gruñón. Quejumbroso pero entrañable: quéjate con humor del frío, de la montaña de correo o de los elfos cantando villancicos, pero deja claro que te alegró su carta y que Rodolfo y el trineo llegarán puntuales. Firma con afecto (aunque no lo parezca) como Santa.",
};

export function seleccionarPersonaje(): PersonajeSanta {
  const ultimosDos = new Set(
    cartasEnMemoria.slice(0, 2).map((c) => c.personaje)
  );
  const disponibles = PLANTILLAS_SANTA.filter(
    (p) => !ultimosDos.has(p.personaje)
  );

  const indice = Math.floor(Math.random() * disponibles.length);
  return disponibles[indice].personaje;
}

export function generarPostal(
  datos: CartaInput,
  personajeForzado?: PersonajeSanta
): {
  respuesta: string;
  personaje: PersonajeSanta;
} {
  const personaje = personajeForzado ?? seleccionarPersonaje();
  const seleccionada =
    PLANTILLAS_SANTA.find((p) => p.personaje === personaje) ??
    PLANTILLAS_SANTA[0];

  return {
    personaje: seleccionada.personaje,
    respuesta: seleccionada.generar(datos),
  };
}

/**
 * Genera una respuesta festiva de Santa Claus.
 * Diseñada para poder reemplazarse fácilmente por una llamada a un modelo de IA.
 */
export function generarRespuesta(datos: CartaInput): string {
  return generarPostal(datos).respuesta;
}

export function guardarCarta(
  datos: CartaInput,
  respuestaPersonalizada?: string,
  personajeForzado?: PersonajeSanta
): CartaRegistro {
  const { respuesta: respuestaPlantilla, personaje } = generarPostal(
    datos,
    personajeForzado
  );

  const registro: CartaRegistro = {
    id: crypto.randomUUID(),
    nombre: datos.nombre,
    ciudad: datos.ciudad,
    carta: datos.carta,
    respuesta: respuestaPersonalizada ?? respuestaPlantilla,
    personaje,
    fecha: new Date().toISOString(),
  };

  cartasEnMemoria.unshift(registro);
  if (cartasEnMemoria.length > MAX_CARTAS_RECIENTES) {
    cartasEnMemoria.length = MAX_CARTAS_RECIENTES;
  }

  return registro;
}

export function obtenerCartasRecientes(): CartaRegistro[] {
  return [...cartasEnMemoria];
}
