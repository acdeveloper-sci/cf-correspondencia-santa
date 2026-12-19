import { FieldValue, Firestore } from "@google-cloud/firestore";

const globalForFirestore = globalThis as typeof globalThis & {
  __firestoreClient?: Firestore;
};

/**
 * Cliente singleton de Firestore usando Application Default Credentials (ADC).
 * Solo debe importarse desde rutas o módulos del servidor.
 */
export function getFirestoreClient(): Firestore {
  if (!globalForFirestore.__firestoreClient) {
    const projectId = process.env.GOOGLE_PROJECT_ID || undefined;
    globalForFirestore.__firestoreClient = new Firestore(
      projectId ? { projectId } : undefined
    );
  }

  return globalForFirestore.__firestoreClient;
}

export const CARTAS_COLLECTION = "cartas";
export { FieldValue };
