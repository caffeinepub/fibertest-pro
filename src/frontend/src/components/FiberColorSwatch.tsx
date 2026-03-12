export const FIBER_COLORS: Record<string, string> = {
  blue: "#1a6fc4",
  orange: "#FF6600",
  green: "#00B050",
  brown: "#7B3F00",
  slate: "#708090",
  white: "#e5e7eb",
  red: "#DC2626",
  black: "#111827",
  yellow: "#EAB308",
  violet: "#7C3AED",
  rose: "#F43F5E",
  aqua: "#06B6D4",
};

export const FIBER_COLOR_OPTIONS = Object.keys(FIBER_COLORS);

export function FiberColorSwatch({
  color,
  size = 16,
}: { color: string; size?: number }) {
  const hex = FIBER_COLORS[color.toLowerCase()] ?? "#ccc";
  return (
    <span
      style={{
        backgroundColor: hex,
        width: size,
        height: size,
        display: "inline-block",
        borderRadius: 4,
        border: "1px solid rgba(0,0,0,0.15)",
        verticalAlign: "middle",
        marginRight: 6,
      }}
      title={color}
    />
  );
}
