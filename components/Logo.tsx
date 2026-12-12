export default function Logo({ className = "w-9 h-9" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="TruePro Logo"
    >
      <rect width="40" height="40" rx="11" fill="#2563EB" />
      <path
        d="M20 7L30 11.2V19.5C30 25.8 25.7 31.3 20 33C14.3 31.3 10 25.8 10 19.5V11.2L20 7Z"
        fill="white"
        fillOpacity="0.16"
        stroke="white"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M15.2 20.2L18.4 23.4L25.2 16.6"
        stroke="white"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="30.5" cy="9.5" r="4.5" fill="#EF4444" stroke="white" strokeWidth="1.5" />
    </svg>
  );
}
