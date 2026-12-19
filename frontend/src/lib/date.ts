export function isToday(iso: string | null): boolean {
  return iso !== null && new Date(iso).toDateString() === new Date().toDateString();
}
