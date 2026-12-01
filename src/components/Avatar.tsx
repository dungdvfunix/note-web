const SIZES = { sm: "size-7 text-xs", md: "size-9 text-sm" } as const;

export function Avatar({ name, size = "sm" }: { name: string; size?: keyof typeof SIZES }) {
	return (
		<span
			aria-hidden
			className={`flex shrink-0 items-center justify-center rounded-full bg-accent-soft font-semibold text-amber-800 ${SIZES[size]}`}
		>
			{name.trim().charAt(0).toUpperCase()}
		</span>
	);
}
