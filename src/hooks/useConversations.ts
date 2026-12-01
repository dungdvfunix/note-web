import { useCallback, useEffect, useState } from "react";
import { lastActivity, listConversations, type Conversation } from "../chat-api";
import { errorMessage } from "../format";

const REFRESH_MS = 20_000;

const byActivity = (list: Conversation[]) => [...list].sort((a, b) => lastActivity(b) - lastActivity(a));

export function useConversations() {
	const [conversations, setConversations] = useState<Conversation[]>();
	const [error, setError] = useState<string>();

	const reload = useCallback(async () => {
		try {
			setConversations(byActivity(await listConversations()));
			setError(undefined);
		} catch (e) {
			setError(errorMessage(e));
		}
	}, []);

	useEffect(() => {
		// eslint-disable-next-line react-hooks/set-state-in-effect
		void reload();
		const timer = setInterval(() => document.visibilityState === "visible" && void reload(), REFRESH_MS);
		return () => clearInterval(timer);
	}, [reload]);

	const upsert = useCallback(
		(conversation: Conversation) =>
			setConversations((prev) => byActivity([conversation, ...(prev ?? []).filter((c) => c.id !== conversation.id)])),
		[],
	);

	const touch = useCallback(
		(id: string, at: number) =>
			setConversations((prev) => {
				const target = prev?.find((c) => c.id === id);
				if (!prev || !target || lastActivity(target) >= at) return prev;
				return byActivity(prev.map((c) => (c === target ? { ...c, lastMessageAt: new Date(at).toISOString() } : c)));
			}),
		[],
	);

	return { conversations, error, reload, upsert, touch };
}
