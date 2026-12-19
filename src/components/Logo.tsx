export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-3 shrink-0 whitespace-nowrap select-none tap-pop">
      <svg
        width={compact ? 32 : 36}
        height={compact ? 32 : 36}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect x="4" y="8" width="22" height="26" rx="6" transform="rotate(-12 4 8)" fill="#0B5D1E" />
        <rect x="11" y="5" width="22" height="26" rx="6" transform="rotate(6 11 5)" fill="#16A34A" />
        <rect x="15" y="9" width="20" height="24" rx="5" fill="#FACC15" />
        <rect x="18" y="12" width="14" height="18" rx="3" fill="#FFFFFF" />
        <circle cx="25" cy="18" r="3" fill="#DC2626" />
        <path d="M20 27l3.5-4 2.5 2.5 2-2 2 3.5H20z" fill="#0F7A2E" />
      </svg>
      {!compact && (
        <span className="text-[21px] font-extrabold tracking-[0.01em] text-[#0A3F2B] dark:text-emerald-300 whitespace-nowrap">
          কার্ড স্টুডিও বিডি
        </span>
      )}
    </span>
  );
}
