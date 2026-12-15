export default function HeartMark({ size = 16, className = "" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      aria-hidden
    >
      <path
        d="M12 21s-7.5-4.6-10-9.2C.4 8.3 2.2 5 5.6 5c2 0 3.4 1.1 4.4 2.6C11 6.1 12.4 5 14.4 5 17.8 5 19.6 8.3 18 11.8 15.5 16.4 12 21 12 21z"
        fill="currentColor"
      />
    </svg>
  );
}