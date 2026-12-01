import { iconBtnSm } from "../ui";
import { SearchIcon, XIcon } from "./icons";

type Props = { value: string; onChange: (value: string) => void };

export function SearchBar({ value, onChange }: Props) {
	return (
		<div className="relative">
			<SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-stone-400" />
			<input
				type="search"
				value={value}
				onChange={(e) => onChange(e.target.value)}
				onKeyDown={(e) => e.key === "Escape" && onChange("")}
				placeholder="Search by meaning — e.g. “ideas for the trip”"
				aria-label="Search notes"
				maxLength={500}
				className="w-full rounded-xl border border-stone-200 bg-white py-2.5 pr-10 pl-10 text-sm shadow-card transition outline-none placeholder:text-stone-400 focus:border-stone-300 focus:shadow-lift [&::-webkit-search-cancel-button]:hidden"
			/>
			{value && (
				<button
					type="button"
					onClick={() => onChange("")}
					aria-label="Clear search"
					className={`absolute top-1/2 right-2 -translate-y-1/2 ${iconBtnSm}`}
				>
					<XIcon width={14} height={14} />
				</button>
			)}
		</div>
	);
}
