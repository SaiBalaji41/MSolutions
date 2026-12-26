interface BrandMarkProps {
  className?: string;
  size?: number;
}

export function BrandMark({ className = '', size = 36 }: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="48" height="48" rx="12" fill="#103D2D" />
      <rect
        x="1.25"
        y="1.25"
        width="45.5"
        height="45.5"
        rx="10.75"
        stroke="#C8F169"
        strokeOpacity="0.38"
        strokeWidth="1.5"
      />
      <path
        d="M12 31.5L18.5 16L24 26.8L29.5 16L36 31.5"
        stroke="#C8F169"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="24" cy="11.2" r="2.7" fill="#F8FAF6" />
    </svg>
  );
}
