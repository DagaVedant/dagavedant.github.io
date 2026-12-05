export function relativeTime(iso) {
  if (!iso) return "";
  const secs = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 1000));

  const units = [
    ["year", 31536000, "last year"],
    ["month", 2592000, "last month"],
    ["week", 604800, "last week"],
    ["day", 86400, "yesterday"],
    ["hour", 3600, "1 hour ago"],
    ["minute", 60, "1 minute ago"],
  ];

  for (const [name, size, singular] of units) {
    const n = Math.floor(secs / size);
    if (n >= 1) return n === 1 ? singular : `${n} ${name}s ago`;
  }
  return "just now";
}
