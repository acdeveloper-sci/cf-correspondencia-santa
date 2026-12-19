# Especificación: La Correspondencia de Santa

## Objetivo

**La Correspondencia de Santa** es una aplicación web interactiva donde las personas pueden escribir una carta navideña dirigida a Santa Claus y recibir una respuesta personalizada en formato de postal del Polo Norte, además de consultar las cartas enviadas recientemente.

## Stack técnico

- **Framework:** Next.js 15 (App Router)
- **Lenguaje:** TypeScript
- **Estilos:** Tailwind CSS v4 con sistema de diseño navideño nocturno (`#0F1A1E` cielo nocturno con brillo de luna, `#9E1946` barra superior carmesí, `#C81D25` rojo Navidad, `#1E6F50` verde pino, `#E09F3E` dorado cálido, `#FDF6EC` crema navideño, `#FFFDF9` superficie marfil y `#2B1810` texto marrón oscuro)
- **Tipografías:** `Chakra Petch` y `JetBrains Mono` (Google Fonts)
- **Contenedor y despliegue:** Docker multi-etapa (`output: "standalone"`) preparado para Google Cloud Run (puerto `8080`, host `0.0.0.0`).

## Funcionalidades

### 1. Formulario (`src/app/page.tsx`)
- Tres campos obligatorios: **Tu nombre**, **Tu ciudad** y **Tu carta para Santa** (máximo 500 caracteres con contador en tiempo real).
- **Chips de sugerencias rápidas** que permiten rellenar o complementar el texto de la carta con un clic.
- Validación en cliente y servidor para evitar campos vacíos o cartas que superen los 500 caracteres.
- Estado de carga al enviar: *"Los elfos están entregando tu carta..."*.

### 2. Postal de Santa (`src/app/page.tsx` + `src/app/api/carta/route.ts`)
- Al enviar el formulario (`POST /api/carta`), el servidor genera la respuesta de Santa y la devuelve para mostrarse en la pestaña **Postal de Santa**.
- Presentación en formato de postal navideña con borde clásico tricolor, sello inclinado del Polo Norte, destinatario, ciudad y mensaje festivo.
- Ambientación navideña en CSS puro: barra superior carmesí (`#9E1946`) con guirnalda de luces animadas, nieve blanca cayendo sobre fondo nocturno y tarjeta informativa de ruta (*Trineo & Rodolfo*).

### 3. Cartas recientes (`src/app/page.tsx` + `src/app/api/carta/route.ts`)
- La pestaña **Cartas recientes** consulta `GET /api/carta` y muestra el listado de cartas enviadas en la sesión del servidor.
- Al hacer clic en cualquier carta reciente, se abre su postal correspondiente en la pestaña **Postal de Santa**.

## Estructura de archivos

```text
correspondencia-santa/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── carta/
│   │   │       └── route.ts    # Endpoints GET y POST
│   │   ├── globals.css         # Estilos base y utilidades tipográficas
│   │   ├── layout.tsx          # Layout raíz y carga de Google Fonts
│   │   └── page.tsx            # Interfaz principal en dos paneles
│   └── lib/
│       └── santa.ts            # generarRespuesta() y almacenamiento en memoria
├── public/
│   └── .gitkeep
├── specs/
│   └── spec.md                 # Este documento
├── Dockerfile                  # Build multi-etapa para Cloud Run (puerto 8080)
├── .dockerignore
├── .gcloudignore
├── .gitignore
├── next.config.ts              # output: "standalone"
├── postcss.config.mjs
├── package.json
└── tsconfig.json
```

## Cómo correr en local

1. Instalar dependencias:
   ```bash
   npm install
   ```
2. Iniciar el servidor de desarrollo:
   ```bash
   npm run dev
   ```
3. Abrir `http://localhost:3000` en el navegador.

Para probar la compilación de producción:
```bash
npm run build
npm run start
```

## Cómo desplegar en Cloud Run

Con `gcloud` CLI autenticado y un proyecto seleccionado:

```bash
gcloud run deploy correspondencia-santa \
  --source . \
  --region us-central1 \
  --allow-unauthenticated \
  --port 8080
```

`gcloud` utilizará el `Dockerfile` y `.gcloudignore` del proyecto para construir la imagen y desplegarla escuchando en `0.0.0.0:8080`.

## Decisiones tomadas

- **Respuestas prediseñadas por ahora:** `generarRespuesta({ nombre, ciudad, carta })` en `src/lib/santa.ts` selecciona entre plantillas festivas en español sin depender de una API externa. Su firma está pensada para reemplazarse por una llamada a un modelo de IA sin cambiar el contrato del endpoint.
- **Cartas guardadas en memoria:** Las cartas recientes se almacenan en un arreglo en memoria del servidor (con un límite de 25 registros) para mantener la arquitectura simple en esta primera versión; los datos se reinician si el contenedor se reinicia.
- **Fuentes vía `<link>`:** Se cargan desde Google Fonts en `layout.tsx` para evitar que `next build` dependa de acceso a red en tiempo de compilación.

## Pendientes

- **Conectar un modelo de IA:** Reemplazar la lógica de plantillas en `generarRespuesta` (`src/lib/santa.ts`) por una llamada a un modelo generativo (por ejemplo, Gemini) para crear respuestas únicas según el contenido de cada carta.
- **Persistencia permanente:** Guardar las cartas y postales en una base de datos (como Firestore, Cloud SQL o Supabase) en lugar de memoria del servidor.
