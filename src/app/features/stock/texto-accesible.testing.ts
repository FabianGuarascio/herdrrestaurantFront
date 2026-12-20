/**
 * Aproximacion del texto que expone un subarbol al lector de pantalla: el texto de los
 * nodos, salteando lo que esta oculto con `aria-hidden="true"` y los `<svg>` sin titulo.
 * Sirve para asegurar que la informacion no vive solo en el dibujo.
 */
export function textoAccesible(nodo: Node): string {
  if (nodo.nodeType === Node.TEXT_NODE) {
    return nodo.textContent ?? '';
  }
  if (nodo instanceof Element) {
    if (nodo.getAttribute('aria-hidden') === 'true') {
      return '';
    }
    const etiqueta = nodo.getAttribute('aria-label');
    if (etiqueta) {
      return ` ${etiqueta} `;
    }
  }
  return Array.from(nodo.childNodes)
    .map((hijo) => textoAccesible(hijo))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}
