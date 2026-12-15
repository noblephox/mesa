export function MesaLogo({ className = 'h-6 w-6' }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 128 128"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect width="128" height="128" rx="28" className="fill-zinc-900 dark:fill-zinc-900" />
      <rect
        x="3"
        y="3"
        width="122"
        height="122"
        rx="25"
        strokeWidth="3"
        className="stroke-zinc-800 dark:stroke-zinc-700/80"
      />
      <path d="M22 92L38 48H90L106 92H22Z" fill="#F59E0B" fillOpacity="0.16" />
      <path d="M36 48H92L98 62H30L36 48Z" fill="#F59E0B" />
      <path d="M28 70H100L104 80H24L28 70Z" fill="#FBBF24" fillOpacity="0.82" />
      <path d="M22 88H106V96H22V88Z" fill="#FDE68A" fillOpacity="0.48" />
    </svg>
  );
}
