---
name: impeccable-web-design
description: >-
  Guía de diseño web basada en el sistema Impeccable (.agents/DESIGN.md),
  edición Villa Mágica del Polo Norte. Úsala al crear o estilizar interfaces
  navideñas ilustradas con cielo nocturno invernal, SVG inline, tipografía
  Mountains of Christmas, Fraunces, Caveat y Plus Jakarta Sans.
---

# Impeccable Web Design Skill (Villa Mágica del Polo Norte)

Sistema de diseño navideño escenográfico e ilustrado con SVG inline, gradientes atmosféricos y texturas táctiles de papel.

## 1. Tokens de Diseño (CSS Custom Properties)

```css
:root {
  --color-sky-top: #0B1E3D;
  --color-sky-mid: #183B6B;
  --color-sky-bottom: #244F82;
  --color-cream: #FFFDF7;
  --color-tag: #F7EFE2;
  --color-crimson: #D9232E;
  --color-crimson-dark: #96121A;
  --color-forest: #14532D;
  --color-pine: #1B5E3A;
  --color-gold: #C59B27;
  --color-gold-bright: #F5B82E;
  --color-ink: #2A1E17;
  --color-ink-muted: #7C6A5A;
}
```

## 2. Tipografía vía Google Fonts

- **Título principal (`h1`):** `Mountains of Christmas` (700) en `#14532D`.
- **Subtítulos (`h2`):** `Fraunces` (600, 700).
- **Texto manuscrito (`textarea`):** `Caveat` (500, 600) sobre renglones horizontales de `28px`.
- **Etiquetas UI:** `Plus Jakarta Sans` en mayúsculas con `letter-spacing: 0.08em`.

## 3. Reglas Escenográficas y Componentes

- **Escenario completo:** Degradado vertical invernal (`#0B1E3D` -> `#183B6B` -> `#244F82`), estrellas titilantes SVG, nieve cayendo (`pointer-events: none`, `z-index: 1`) y horizonte inferior panorámico con colinas nevadas, pinos, cabañas iluminadas y letrero de madera (`#6E3F24`).
- **Cabecera:** Guirnalda frondosa de pino en SVG, tarjeta `#FFFDF7` con doble borde dorado (`#C59B27`), nieve acumulada en el borde superior, timbre postal dentado y personaje en la esquina.
- **Paneles:** Borde superior *Air Mail* (`#D9232E`, `#FFFFFF`, `#1B5E3A`), ramitas de acebo SVG en las esquinas, etiquetas de regalo (`#F7EFE2`), botón 3D en relieve (`0 4px 0 #6B0B11`) y reverso de postal vintage para el estado vacío.
