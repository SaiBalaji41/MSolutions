interface BrandMarkProps {
  className?: string;
  size?: number;
}

export function BrandMark({ className = '', size = 40 }: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="14" fill="#071D1A" />
      <rect
        x="1.5"
        y="1.5"
        width="61"
        height="61"
        rx="12.5"
        stroke="#C9B381"
        strokeOpacity="0.5"
        strokeWidth="1.5"
      />
      <circle cx="32" cy="32" r="24" stroke="#C9B381" strokeOpacity="0.22" strokeWidth="0.9" />
      <path
        d="M18.5 22.5C14.8 25.5 14.8 38.5 18.5 41.5"
        stroke="#C9B381"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M45.5 22.5C49.2 25.5 49.2 38.5 45.5 41.5"
        stroke="#C9B381"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M37.5 19.2C36 15.5 27.6 15.2 26.8 20C26 24.4 31.2 27.8 36 33C40.5 37.8 39.2 46.8 31.6 47.4C26.4 47.8 23.2 44.6 22.8 40.6"
        stroke="#C9B381"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M21.5 39.5V24.5L32 34.5L42.5 24.5V39.5"
        stroke="#071D1A"
        strokeWidth="5.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M21.5 39.5V24.5L32 34.5L42.5 24.5V39.5"
        stroke="#C9B381"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
