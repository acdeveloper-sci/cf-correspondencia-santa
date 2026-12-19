# Plan de Implementación: La Correspondencia de Santa

Aplicación web full-stack con **Next.js (App Router)**, **TypeScript** y **Tailwind CSS**, lista para desplegarse en **Google Cloud Run**.

## 1. Estructura del Proyecto

Se inicializará el proyecto con la siguiente estructura base:

- `package.json`, `tsconfig.json`, `next.config.ts` (con `output: 'standalone'`), `postcss.config.mjs` / configuración de Tailwind CSS.
- `src/app/layout.tsx` y `src/app/globals.css`: tipografías (`DM Serif Display` y `JetBrains Mono`) y paleta cálida navideña/editorial.
- `src/app/page.tsx`: interfaz principal en dos paneles.
- `src/app/api/carta/route.ts`: endpoints `POST` y `GET` para enviar cartas y listar las recientes.
- `src/lib/santa.ts`: lógica de generación de respuestas festivas (`generarRespuesta`) y almacenamiento en memoria.
- `Dockerfile`, `.dockerignore`, `.gcloudignore`, `.gitignore`: empaquetado y despliegue en Google Cloud Run.

## 2. Interfaz Principal (`src/app/page.tsx`)

- **Diseño en dos paneles** (responsivo, apilado en móvil y lado a lado en escritorio):
  - **Panel izquierdo (Formulario):**
    - Campos: *"Tu nombre"*, *"Tu ciudad"* y *"Tu carta para Santa"* (con contador hasta 500 caracteres).
    - Chips de sugerencias rápidas que rellenan o complementan el texto de la carta.
    - Botón *"Enviar carta al Polo Norte"*.
  - **Panel derecho (Buzón postal navideño):**
    - Dos pestañas: **"Postal de Santa"** y **"Cartas recientes"**.
    - Estado de carga al enviar: *"Los elfos están entregando tu carta..."*.
    - Visualización de la respuesta en formato de postal navideña con sello/matasellos del Polo Norte.
    - Lista de cartas recientes obtenidas desde `GET /api/carta`.

## 3. Backend y Lógica (`src/app/api/carta/route.ts` y `src/lib/santa.ts`)

- **`src/lib/santa.ts`**:
  - Función `generarRespuesta({ nombre, ciudad, carta })` que selecciona entre varias plantillas cálidas en español, personalizando con `nombre` y `ciudad`, mencionando a los elfos, a Rodolfo o al trineo, y agradeciendo la carta. Diseñada con una interfaz limpia para reemplazarse fácilmente por una llamada a un modelo de IA en el futuro.
  - Almacenamiento en memoria del servidor para las cartas recientes.
- **`src/app/api/carta/route.ts`**:
  - `POST`: valida que `nombre`, `ciudad` y `carta` no estén vacíos y que `carta` no supere los 500 caracteres; guarda la entrada y devuelve la postal de respuesta.
  - `GET`: devuelve la lista de cartas recientes.

## 4. Configuración para Google Cloud Run

- `next.config.ts` con `output: 'standalone'`.
- `Dockerfile` multi-etapa (`deps`, `builder`, `runner`) que expone el puerto `8080` y escucha en `0.0.0.0` (`HOSTNAME=0.0.0.0`, `PORT=8080`).
- `.dockerignore` y `.gcloudignore` excluyendo `node_modules`, `.next`, `.git` y `.env*`.
- `.gitignore` estándar de Next.js excluyendo `.env*`.

## Verificación Propuesta

- Instalación de dependencias y compilación de producción (`npm run build`).
- Validación de tipos TypeScript (`npx tsc --noEmit`).
- Prueba manual de `POST /api/carta` y `GET /api/carta` en servidor local.
