import type { Note } from "../api";
import type { useNoteSearch } from "../hooks/useNoteSearch";
import { masonry } from "../ui";
import { SearchIcon } from "./icons";
import { NoteItem } from "./NoteItem";
import { Spinner } from "./Spinner";

type Props = Pick<ReturnType<typeof useNoteSearch>, "query" | "results" | "error"> & {
	onChange: (id: number, patch: (note: Note) => Note) => void;
	onDeleted: (id: number) => void;
};

export function SearchResults({ query, results, error, onChange, onDeleted }: Props) {
	return (
		<section aria-live="polite">
			<div className="mb-4 flex items-baseline justify-between gap-4">
				<h2 className="truncate text-sm font-semibold tracking-wider text-stone-500 uppercase">
					Results for “{query}”
				</h2>
				{results && <span className="text-xs text-stone-400 tabular-nums">{results.length} found</span>}
			</div>
			{renderBody()}
		</section>
	);

	function renderBody() {
		if (error)
			return (
				<div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
					{error}
				</div>
			);
		if (!results)
			return (
				<div className="flex justify-center py-16">
					<Spinner />
				</div>
			);
		if (results.length === 0) return <NoResults />;
		return (
			<ul className={masonry}>
				{results.map((note) => (
					<NoteItem key={note.id} note={note} onChange={onChange} onDeleted={onDeleted} />
				))}
			</ul>
		);
	}
}

function NoResults() {
	return (
		<div className="flex flex-col items-center rounded-2xl border border-dashed border-stone-300 bg-white/50 px-6 py-16 text-center">
			<span className="flex size-12 items-center justify-center rounded-full bg-accent-soft text-amber-700">
				<SearchIcon width={20} height={20} />
			</span>
			<p className="mt-4 font-medium">No matching notes</p>
			<p className="mt-1 text-sm text-stone-500">Try describing it differently — search matches meaning, not words.</p>
		</div>
	);
}
