// Line icons on a 24×24 grid. Usable inside an <svg> (as <g>) or standalone via <Icon>.

export type IconName =
  | "browser" | "mail" | "database" | "file" | "ai" | "server" | "layers" | "queue" | "user" | "phone"
  | "clock" | "search" | "send" | "briefcase" | "check" | "shield" | "sync" | "chat" | "list" | "chart";

export function IconPaths({ name }: { name: IconName }) {
  switch (name) {
    case "browser":
      return <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 9h18" /><path d="M6 6.5h.01M8.5 6.5h.01" /></>;
    case "mail":
      return <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>;
    case "database":
      return <><ellipse cx="12" cy="5" rx="8" ry="3" /><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5" /><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" /></>;
    case "file":
      return <><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" /><path d="M14 3v6h6" /></>;
    case "ai":
      return <><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" /><path d="M19 15l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" /></>;
    case "server":
      return <><rect x="3" y="4" width="18" height="7" rx="2" /><rect x="3" y="13" width="18" height="7" rx="2" /><path d="M7 7.5h.01M7 16.5h.01" /></>;
    case "layers":
      return <><path d="M12 2 22 7 12 12 2 7z" /><path d="m2 12 10 5 10-5" /><path d="m2 17 10 5 10-5" /></>;
    case "queue":
      return <><rect x="4" y="4" width="16" height="4" rx="1.5" /><rect x="4" y="10" width="16" height="4" rx="1.5" /><rect x="4" y="16" width="16" height="4" rx="1.5" /></>;
    case "user":
      return <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></>;
    case "phone":
      return <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />;
    case "clock":
      return <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>;
    case "search":
      return <><circle cx="11" cy="11" r="7" /><path d="m16 16 5 5" /></>;
    case "send":
      return <><path d="M22 2 11 13" /><path d="M22 2 15 22l-4-9-9-4z" /></>;
    case "briefcase":
      return <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></>;
    case "check":
      return <><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></>;
    case "shield":
      return <><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" /><path d="m9 12 2 2 4-4" /></>;
    case "sync":
      return <><path d="M21 12a9 9 0 0 1-15 6.7L3 16" /><path d="M3 12a9 9 0 0 1 15-6.7L21 8" /><path d="M21 3v5h-5M3 21v-5h5" /></>;
    case "chat":
      return <path d="M21 12a8 8 0 0 1-11.8 7L3 21l2-6.2A8 8 0 1 1 21 12z" />;
    case "list":
      return <><path d="M9 6h11M9 12h11M9 18h11" /><path d="M4 6h.01M4 12h.01M4 18h.01" /></>;
    case "chart":
      return <><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></>;
  }
}

export const TONE = {
  client: "#2563eb",
  app: "#7c3aed",
  data: "#d97706",
  ai: "#0a0a0a",
  ext: "#059669",
  next: "#9ca3af",
} as const;
export type Tone = keyof typeof TONE;

/** Coloured icon tile for HTML. */
export function IconTile({ name, tone, size = 36 }: { name: IconName; tone: Tone; size?: number }) {
  return (
    <span className="grid shrink-0 place-items-center rounded-lg" style={{ width: size, height: size, background: TONE[tone] }}>
      <svg viewBox="0 0 24 24" width={size * 0.55} height={size * 0.55} fill="none" stroke="#fff" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <IconPaths name={name} />
      </svg>
    </span>
  );
}

/** Coloured icon tile inside an SVG diagram, top-left at (x, y). */
export function SvgTile({ x, y, name, tone, size = 34 }: { x: number; y: number; name: IconName; tone: Tone; size?: number }) {
  const s = (size * 0.56) / 24;
  return (
    <g>
      <rect x={x} y={y} width={size} height={size} rx={8} fill={TONE[tone]} />
      <g transform={`translate(${x + size * 0.22} ${y + size * 0.22}) scale(${s})`} fill="none" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
        <IconPaths name={name} />
      </g>
    </g>
  );
}
