# La Correspondencia de Santa

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Google Cloud Run](https://img.shields.io/badge/Cloud%20Run-us--central1-4285F4?style=flat-square&logo=googlecloud&logoColor=white)](https://correspondencia-santa-336980819640.us-central1.run.app/)
[![Vertex AI](https://img.shields.io/badge/Vertex%20AI-Gemini-8E75B2?style=flat-square&logo=googlegemini&logoColor=white)](https://cloud.google.com/vertex-ai)
[![Cloud Firestore](https://img.shields.io/badge/Cloud%20Firestore-ADC-FFCA28?style=flat-square&logo=firebase&logoColor=black)](https://cloud.google.com/firestore)
[![Licencia MIT](https://img.shields.io/badge/Licencia-MIT-14532D?style=flat-square)](LICENSE)

Aplicación web navideña construida con **Next.js (App Router)** donde las personas pueden escribirle una carta a Santa Claus y recibir una postal personalizada desde el Polo Norte generada con **Gemini** en **Vertex AI**, consultar las cartas recientes y explorar la bitácora del taller.

- **URL en producción:** https://correspondencia-santa-336980819640.us-central1.run.app/

## Funcionalidades principales

- **Envío de cartas (`POST /api/carta`):** Valida `nombre`, `ciudad` y `carta` (máximo 500 caracteres), selecciona una personalidad rotativa de Santa (`gamer`, `pirata`, `chef` o `grunon`) y genera tanto la respuesta como una calificación de espíritu navideño (`1` a `10`) mediante salida estructurada de Gemini.
- **Buzón Postal con 3 vistas:**
  - **Postal:** Muestra la postal oficial del Polo Norte con sello de personalidad y respuesta de Santa.
  - **Recientes (`GET /api/cartas`):** Lista las 20 cartas más recientes con scroll interno y distintivo de espíritu navideño por rango (`❄️` 1–3, `🔔` 4–7, `🌟` 8–10).
  - **Bitácora:** Resumen en memoria con espíritu promedio, cartas recibidas hoy, termómetro por zonas y las 4 ciudades que más escriben.

## Servicios de infraestructura GCP

- **Cloud Run (`us-central1`):** Aloja y ejecuta el contenedor de la aplicación Next.js (`Dockerfile`) con escalado bajo demanda.
- **Vertex AI (`@google/genai`):** Ejecuta el modelo `gemini-3.8-flash` (`vertexai: true`) usando salida estructurada JSON (`responseMimeType: "application/json"` y `responseSchema`) para responder la carta y asignar `espirituNavideno`.
- **Cloud Firestore:** Base de datos documental conectada únicamente desde el servidor con `@google-cloud/firestore` y **Application Default Credentials (ADC)**, sin API keys ni archivos JSON de credenciales.

## Servicios de datos

### Colección `cartas` en Firestore

Cada carta procesada se guarda en la colección `cartas` con los siguientes campos:

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `nombre` | `string` | Nombre del remitente |
| `ciudad` | `string` | Ciudad desde donde escribe |
| `carta` | `string` | Mensaje enviado a Santa (máx. 500 caracteres) |
| `respuesta` | `string` | Respuesta generada por Santa |
| `espirituNavideno` | `number` | Calificación entera del `1` al `10` |
| `createdAt` | `Timestamp` | Marca de tiempo del servidor (`FieldValue.serverTimestamp()`) |

Si ocurre un error al escribir en Firestore, el fallo se registra en los logs del servidor y la respuesta de Santa se muestra igualmente al usuario.

### Endpoints de la API

- `POST /api/carta`: Genera la postal con Gemini, intenta guardarla en Firestore y devuelve `{ respuesta, carta }`.
- `GET /api/cartas`: Configurado con `export const dynamic = "force-dynamic"`. Consulta las 20 cartas más recientes ordenadas por `createdAt` descendente y devuelve únicamente `id`, `nombre`, `ciudad`, `respuesta`, `espirituNavideno` y `createdAt`.

## System Prompt (versión activa: `v2`)

Definido en `src/lib/prompts.ts` (`SANTA_PROMPTS.v2`, versión activa por defecto):

```text
Eres Santa Claus respondiendo cartas desde el Polo Norte.
Tono: cálido, mágico, cercano y lleno de espíritu navideño.
Reglas:
- Responde en el mismo idioma en que esté escrita la carta (español por defecto).
- Llama al remitente por su nombre o apodo de forma natural.
- Escribe exactamente 2 párrafos cortos (3 a 4 líneas cada uno) y una despedida breve en una línea.
- Menciona algún detalle específico de lo que pidió o contó en su carta.
- No uses asteriscos ni formato Markdown (como **negritas**); escribe texto plano limpio.
- Nunca rompas el personaje ni menciones que eres una inteligencia artificial.
```

A este prompt base se le concatena en tiempo de ejecución la personalidad asignada para cada carta (`INSTRUCCIONES_PERSONAJE` en `src/lib/santa.ts`).

## Variables de entorno

| Variable | Uso | Valor por defecto |
| --- | --- | --- |
| `GOOGLE_PROJECT_ID` | Proyecto de GCP para Vertex AI y Firestore | `gdp-event-5m35ev` |
| `GOOGLE_LOCATION` | Región de Vertex AI | `global` |
| `SANTA_PROMPT_VERSION` | Versión del System Prompt (`v1` o `v2`) | `v2` |

## Desarrollo local

1. Instala dependencias:

   ```bash
   npm install
   ```

2. Autentica tus credenciales locales con ADC para Vertex AI y Firestore:

   ```bash
   gcloud auth application-default login
   ```

3. Inicia el servidor de desarrollo:

   ```bash
   npm run dev
   ```

4. Verifica tipos y compilación de producción:

   ```bash
   npx tsc --noEmit
   npm run build
   ```

## Autor

- **Adolfo J. Cardozo S.** (con asistencia de **Antigravity**)
- **GitHub:** [https://github.com/acdeveloper-sci](https://github.com/acdeveloper-sci)
- **Correo:** [ajcs.developer@gmail.com](mailto:ajcs.developer@gmail.com)
- **Web:** [https://acscicomp.com](https://acscicomp.com)

## Licencia

Este proyecto se distribuye bajo la licencia **MIT**. Consulta el archivo [LICENSE](LICENSE) para más detalles.
