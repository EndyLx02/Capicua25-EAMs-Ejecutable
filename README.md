# Capicúa25 — Marcador de Dominó

## Estructura del proyecto

```
capicua25/
├── index.html      → Estructura HTML (marcado)
├── styles.css      → Estilos y variables de color
├── app.js          → Toda la lógica JavaScript
└── background.jpg  → (opcional) Tu imagen de fondo
```

## Cómo agregar la imagen de fondo

1. Copia tu imagen a esta carpeta y nómbrala `background.jpg`
   (o el nombre que prefieras).

2. Abre `styles.css` y busca el bloque comentado:

```css
/* Uncomment and set your image path here:
body {
  background-image: url('background.jpg');
  background-size: cover;
  background-position: center;
  background-attachment: fixed;
}
*/
```

3. Quita los comentarios `/*` y `*/` para activarlo.

4. Si quieres que el patrón de puntos y los paneles sigan
   siendo visibles, puedes ajustar la opacidad del overlay
   en `body::before { opacity: .35; }` (más alto = más oscuro).

## Cómo abrir en VS Code + Live Preview

1. Abre la carpeta `capicua25/` en VS Code.
2. Instala la extensión **Live Preview** (Microsoft).
3. Click derecho en `index.html` → "Show Preview".
