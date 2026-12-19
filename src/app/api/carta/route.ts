import { NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";
import {
  guardarCarta,
  INSTRUCCIONES_PERSONAJE,
  obtenerCartasRecientes,
  seleccionarPersonaje,
} from "@/lib/santa";
import { ACTIVE_PROMPT_VERSION, getSantaSystemPrompt } from "@/lib/prompts";
import {
  CARTAS_COLLECTION,
  FieldValue,
  getFirestoreClient,
} from "@/lib/firestore";

const GEMINI_MODEL = "gemini-3.8-flash";
const MAX_CARTA_LENGTH = 500;
const GEMINI_LOCATION = process.env.GOOGLE_LOCATION || "global";
const PROJECT_ID = process.env.GOOGLE_PROJECT_ID || "gdp-event-5m35ev";

const ai = new GoogleGenAI({
  vertexai: true,
  project: PROJECT_ID,
  location: GEMINI_LOCATION,
});

function logRespuestaVertexAI(
  personaje: string,
  response: {
    candidates?: Array<{ finishReason?: string }>;
    usageMetadata?: unknown;
    text?: string;
  }
) {
  console.info("[Vertex AI] Respuesta recibida:", {
    model: GEMINI_MODEL,
    promptVersion: ACTIVE_PROMPT_VERSION,
    personaje,
    finishReason: response.candidates?.[0]?.finishReason,
    usageMetadata: response.usageMetadata,
    tieneTexto: Boolean(response.text?.trim()),
    textoRecibido: response.text,
  });
}

export async function GET() {
  const cartas = obtenerCartasRecientes();
  return NextResponse.json({ cartas });
}

export async function POST(request: Request) {
  try {

    if (!PROJECT_ID) {
      return NextResponse.json(
        {
          error: "El ID del proyecto no está configurado correctamente.",
        },
        { status: 500 }
      );
    }

    const body = await request.json();

    const nombre = typeof body?.nombre === "string" ? body.nombre.trim() : "";
    const ciudad = typeof body?.ciudad === "string" ? body.ciudad.trim() : "";
    const carta = typeof body?.carta === "string" ? body.carta.trim() : "";

    if (!nombre || !ciudad || !carta) {
      return NextResponse.json(
        {
          error:
            "Por favor completa tu nombre, tu ciudad y tu carta para Santa.",
        },
        { status: 400 }
      );
    }

    if (carta.length > MAX_CARTA_LENGTH) {
      return NextResponse.json(
        {
          error: `Tu carta no puede superar los ${MAX_CARTA_LENGTH} caracteres.`,
        },
        { status: 400 }
      );
    }

    const personaje = seleccionarPersonaje();

    const prompt = `Eres Santa Claus respondiendo una carta navideña desde el Polo Norte.
Responde en español (o en el idioma de la carta), con el tono asignado.
Dirígete a ${nombre} que te escribe desde ${ciudad}, agradece su carta y responde de forma cercana a lo que escribió (mencionando a los elfos, a Rodolfo o al trineo).
Además, evalúa del 1 al 10 (número entero) el espíritu navideño de la carta recibida según su entusiasmo, amabilidad y calidez.
Carta recibida: "${carta}"`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        systemInstruction: `${getSantaSystemPrompt()}\n\nPersonalidad asignada para esta carta:\n${INSTRUCCIONES_PERSONAJE[personaje]}`,
        maxOutputTokens: 1200,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            respuesta: {
              type: Type.STRING,
              description: "La respuesta completa de Santa Claus dirigida al remitente.",
            },
            espirituNavideno: {
              type: Type.INTEGER,
              description: "Calificación entera del 1 al 10 del espíritu navideño de la carta.",
            },
          },
          required: ["respuesta", "espirituNavideno"],
        },
        thinkingConfig: {
          thinkingBudget: 0,
        },
      },
    });

    // Descomentar para depurar tokens y respuesta cruda de Vertex AI:
    // logRespuestaVertexAI(personaje, response);

    const respuestaRespaldo = `¡Jo, jo, jo! Gracias por tu carta, ${nombre} de ${ciudad}. Los elfos y Rodolfo ya la leyeron conmigo en el Polo Norte.`;
    let respuesta = respuestaRespaldo;
    let espirituNavideno = 7;

    if (response.text) {
      try {
        const parsed = JSON.parse(response.text) as {
          respuesta?: unknown;
          espirituNavideno?: unknown;
        };
        if (typeof parsed.respuesta === "string" && parsed.respuesta.trim()) {
          respuesta = parsed.respuesta.trim();
        }
        if (
          typeof parsed.espirituNavideno === "number" &&
          Number.isFinite(parsed.espirituNavideno)
        ) {
          espirituNavideno = Math.min(
            10,
            Math.max(1, Math.round(parsed.espirituNavideno))
          );
        }
      } catch (parseError) {
        console.warn(
          "[Vertex AI] No se pudo parsear JSON estructurado, usando texto/respaldo:",
          parseError
        );
        if (response.text.trim()) {
          respuesta = response.text.trim();
        }
      }
    }

    const registro = guardarCarta(
      { nombre, ciudad, carta },
      respuesta,
      personaje
    );

    try {
      const db = getFirestoreClient();
      const docRef = await db.collection(CARTAS_COLLECTION).add({
        nombre,
        ciudad,
        carta,
        respuesta,
        espirituNavideno,
        createdAt: FieldValue.serverTimestamp(),
      });
      registro.id = docRef.id;
    } catch (firestoreError) {
      console.error(
        "[Firestore] Error al guardar la carta en la colección 'cartas':",
        firestoreError
      );
    }

    return NextResponse.json(
      { respuesta, carta: { ...registro, espirituNavideno } },
      { status: 201 }
    );
  } catch (err) {
    console.error("Santa está alimentando a los renos en este momento, intenta de nuevo", err);
    return NextResponse.json(
      { error: "No se pudo procesar tu carta. Inténtalo de nuevo." },
      { status: 500 }
    );
  }
}
