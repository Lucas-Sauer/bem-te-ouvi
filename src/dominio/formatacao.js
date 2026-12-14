// "2026-11-05" -> "05/11/2026"
export function formatarData(iso) {
  return iso ? iso.split('-').reverse().join('/') : '';
}
