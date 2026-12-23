// Venue and year line for research entries. A venue that already names the year
// (for example "IEEE ICEESI 2026") is shown on its own, so the year is not repeated.
export function formatCitation(venue: string | undefined, year: string | undefined): string {
  if (!venue) return year ?? "";
  if (!year || venue.includes(year)) return venue;
  return `${venue} · ${year}`;
}
