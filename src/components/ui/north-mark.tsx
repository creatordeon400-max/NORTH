export type NorthMarkProps = {
  className?: string;
  variant?: "default" | "light" | "mono";
};

export function NorthMark({ className, variant = "default" }: NorthMarkProps) {
  const dark = variant !== "light";
  const bg = dark ? "#1D1D1F" : "#F5F5F7";
  const skin = dark ? "#F5EDEA" : "#2A2628";
  const hair = dark ? "#3A353A" : "#D9D3CF";
  const shirt = dark ? "#F5F5F7" : "#1D1D1F";
  const eye = dark ? "#1D1D1F" : "#F5F5F7";
  const accent = variant === "mono" ? (dark ? "#F5EDEA" : "#1D1D1F") : "#C81E2A";
  const blush = variant === "mono" ? "transparent" : dark ? "#E8CFCB" : "#5A4A4A";

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 64"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="64" height="64" rx="18" fill={bg} />
      <circle cx="32" cy="27.5" r="13.5" fill={skin} />
      <path
        d="M19.5 25.5C19.5 18.6 24.8 14 32 14C39.2 14 44.5 18.6 44.5 25.5C44.5 21 40.8 18.2 36.5 17.2C34.8 19.8 32.2 21.2 28.5 21.5C24.2 21.8 21.2 23.2 19.5 26.5V25.5Z"
        fill={hair}
      />
      <path
        d="M20 38.5C20 35.2 22.7 33 26.2 32.5L32 37.5L37.8 32.5C41.3 33 44 35.2 44 38.5V48H20V38.5Z"
        fill={shirt}
      />
      <path d="M32 37.5L34.5 48H29.5L32 37.5Z" fill={accent} />
      <circle cx="28" cy="28.5" r="1.7" fill={eye} />
      <circle cx="36" cy="28.5" r="1.7" fill={eye} />
      <circle cx="28.55" cy="27.95" r="0.55" fill={dark ? "#FFFFFF" : "#1D1D1F"} />
      <circle cx="36.55" cy="27.95" r="0.55" fill={dark ? "#FFFFFF" : "#1D1D1F"} />
      <circle cx="25.2" cy="32.2" r="1.6" fill={blush} opacity="0.55" />
      <circle cx="38.8" cy="32.2" r="1.6" fill={blush} opacity="0.55" />
      <path d="M30.4 33.2C31.1 33.9 31.6 34.2 32 34.2C32.4 34.2 32.9 33.9 33.6 33.2" stroke={eye} strokeWidth="1" strokeLinecap="round" strokeOpacity="0.55" />
      <path d="M29.2 36C30.3 37.3 31.2 37.8 32 37.8C32.8 37.8 33.7 37.3 34.8 36" stroke={eye} strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="46.5" cy="18.5" r="5.5" fill={accent} />
      <path d="M46.5 15.2V21.8M43.2 18.5H49.8" stroke={dark ? "#FFFFFF" : "#F5F5F7"} strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}
