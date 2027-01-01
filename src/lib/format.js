// "Raka Putra" menjadi "RP"
export function initials(name) {
  return (name ?? "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => [...word][0] ?? "")
    .join("")
    .toUpperCase();
}

// 204 menjadi "03:24", 3723 menjadi "1:02:03"
export function formatDuration(seconds) {
  const pad = (value) => String(value).padStart(2, "0");
  const total = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(total / 3600);
  const rest = `${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)}`;
  return hours ? `${hours}:${rest}` : rest;
}

const shortDate = new Intl.DateTimeFormat("id-ID", {
  day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta",
});

// "18 Des 2026"
export function formatShortDate(value) {
  return shortDate.format(new Date(value));
}
