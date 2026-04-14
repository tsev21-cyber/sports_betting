import duckLogo from "@/assets/duck-logo.png";

interface DuckMascotProps {
  size?: number;
  mood?: "default" | "happy" | "thinking" | "sleeping";
  animated?: boolean;
  className?: string;
}

export default function DuckMascot({
  size = 80,
  mood = "default",
  animated = false,
  className = "",
}: DuckMascotProps) {
  const classes = [
    "duck-mascot",
    `duck-mascot-${mood}`,
    animated ? "duck-mascot-animated" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <img
      src={duckLogo}
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      className={classes}
      style={{ width: size, height: size }}
    />
  );
}
