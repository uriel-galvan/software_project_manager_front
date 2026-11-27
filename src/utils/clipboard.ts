/**
 * Copiar al portapapeles.
 *
 * `navigator.clipboard` solo existe en contextos seguros (HTTPS o localhost): el
 * hub se sirve por HTTP en una IP de la LAN, y ahí es `undefined`. Se cae al
 * `execCommand`, que sigue funcionando, en vez de dejar el botón muerto.
 */
export async function copyText(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Permiso denegado: se intenta el camino viejo.
    }
  }
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  try {
    return document.execCommand('copy');
  } finally {
    document.body.removeChild(area);
  }
}
