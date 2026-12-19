import { NextResponse } from "next/server";
import { CARTAS_COLLECTION, getFirestoreClient } from "@/lib/firestore";

export const dynamic = "force-dynamic";

const MAX_CARTAS_RECIENTES = 20;

export async function GET() {
  try {
    const db = getFirestoreClient();
    const snapshot = await db
      .collection(CARTAS_COLLECTION)
      .orderBy("createdAt", "desc")
      .limit(MAX_CARTAS_RECIENTES)
      .get();

    const cartas = snapshot.docs.map((doc) => {
      const data = doc.data();
      const createdAt =
        typeof data.createdAt?.toDate === "function"
          ? data.createdAt.toDate().toISOString()
          : data.createdAt instanceof Date
            ? data.createdAt.toISOString()
            : null;

      const espirituNavideno =
        typeof data.espirituNavideno === "number" &&
        Number.isFinite(data.espirituNavideno)
          ? Math.min(10, Math.max(1, Math.round(data.espirituNavideno)))
          : null;

      return {
        id: doc.id,
        nombre: typeof data.nombre === "string" ? data.nombre : "",
        ciudad: typeof data.ciudad === "string" ? data.ciudad : "",
        respuesta: typeof data.respuesta === "string" ? data.respuesta : "",
        espirituNavideno,
        createdAt,
      };
    });

    return NextResponse.json({ cartas });
  } catch (err) {
    console.error("[Firestore] Error al obtener cartas recientes:", err);
    return NextResponse.json(
      { error: "No se pudieron obtener las cartas recientes." },
      { status: 500 }
    );
  }
}
