import { useCallback, useEffect, useState } from "react";
import { searchNotes, type Note, type SearchResult } from "../api";
import { errorMessage } from "../format";

const DEBOUNCE_MS = 300;

type State = { query: string; results?: SearchResult[]; error?: string };

export function useNoteSearch(input: string) {
	const query = input.trim();
	const [state, setState] = useState<State>({ query: "" });

	useEffect(() => {
		if (!query) return;
		const controller = new AbortController();
		const timer = setTimeout(async () => {
			try {
				setState({ query, results: await searchNotes(query, controller.signal) });
			} catch (e) {
				if (!controller.signal.aborted) setState({ query, error: errorMessage(e) });
			}
		}, DEBOUNCE_MS);
		return () => {
			clearTimeout(timer);
			controller.abort();
		};
	}, [query]);

	const update = useCallback(
		(id: number, patch: (note: Note) => Note) =>
			setState((s) => ({ ...s, results: s.results?.map((r) => (r.id === id ? { ...patch(r), score: r.score } : r)) })),
		[],
	);
	const remove = useCallback(
		(id: number) => setState((s) => ({ ...s, results: s.results?.filter((r) => r.id !== id) })),
		[],
	);

	const fresh = state.query === query;
	return {
		active: query.length > 0,
		query,
		results: fresh ? state.results : undefined,
		error: fresh ? state.error : undefined,
		update,
		remove,
	};
}
