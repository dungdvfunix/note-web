import { useCallback, useEffect, useRef, useState } from "react";
import {
	chatSocketUrl,
	listMessages,
	sendMessage,
	type ChatMessage,
	type ClientEvent,
	type Presence,
	type ServerEvent,
} from "../chat-api";
import { errorMessage } from "../format";

export type ConnectionStatus = "connecting" | "live" | "offline";

const PING_MS = 25_000;
const MAX_BACKOFF_MS = 15_000;
const TYPING_THROTTLE_MS = 2_500;
const TYPING_TIMEOUT_MS = 4_000;
const NO_PRESENCE: Presence = { online: [], lastSeen: {} };

function mergeMessages(prev: ChatMessage[] | undefined, incoming: ChatMessage[]) {
	const byId = new Map((prev ?? []).map((m) => [m.id, m]));
	for (const m of incoming) byId.set(m.id, m);
	return [...byId.values()].sort((a, b) => a.id - b.id);
}

export function useChatRoom(conversationId: string, onActivity: (at: number) => void) {
	const [messages, setMessages] = useState<ChatMessage[]>();
	const [nextCursor, setNextCursor] = useState<number | null>(null);
	const [loadingOlder, setLoadingOlder] = useState(false);
	const [status, setStatus] = useState<ConnectionStatus>("connecting");
	const [error, setError] = useState<string>();
	const [presence, setPresence] = useState(NO_PRESENCE);
	const [typingUserId, setTypingUserId] = useState<string>();
	const socket = useRef<WebSocket>(undefined);
	const typingTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
	const lastTypingSent = useRef(0);
	const loaded = useRef(false);
	const activity = useRef(onActivity);

	useEffect(() => {
		activity.current = onActivity;
	});

	const showTyping = useCallback((userId: string) => {
		clearTimeout(typingTimer.current);
		setTypingUserId(userId);
		typingTimer.current = setTimeout(() => setTypingUserId(undefined), TYPING_TIMEOUT_MS);
	}, []);

	const receive = useCallback((incoming: ChatMessage[]) => {
		setMessages((prev) => mergeMessages(prev, incoming));
		setTypingUserId((current) => (incoming.some((m) => m.userId === current) ? undefined : current));
		if (incoming.length) activity.current(Math.max(...incoming.map((m) => m.createdAt)));
	}, []);

	const syncLatest = useCallback(async () => {
		try {
			const page = await listMessages(conversationId);
			receive(page.data);
			if (!loaded.current) setNextCursor(page.nextCursor);
			loaded.current = true;
			setError(undefined);
		} catch (e) {
			setError(errorMessage(e));
		}
	}, [conversationId, receive]);

	useEffect(() => {
		let ws: WebSocket | undefined;
		let attempt = 0;
		let reconnectTimer: ReturnType<typeof setTimeout>;
		let pingTimer: ReturnType<typeof setInterval>;
		let disposed = false;

		const connect = () => {
			setStatus("connecting");
			ws = new WebSocket(chatSocketUrl(conversationId));
			socket.current = ws;
			ws.onopen = () => {
				attempt = 0;
				setStatus("live");
				void syncLatest();
				pingTimer = setInterval(() => ws?.send("ping"), PING_MS);
			};
			ws.onmessage = ({ data }) => {
				if (data === "pong") return;
				const event = JSON.parse(data) as ServerEvent;
				switch (event.type) {
					case "message":
						return receive([event.message]);
					case "typing":
						return showTyping(event.userId);
					case "presence":
						return setPresence({ online: event.online, lastSeen: event.lastSeen });
					case "error":
						return setError(event.error);
				}
			};
			ws.onclose = () => {
				clearInterval(pingTimer);
				socket.current = undefined;
				if (disposed) return;
				setStatus("offline");
				if (!loaded.current) void syncLatest();
				reconnectTimer = setTimeout(connect, Math.min(1000 * 2 ** attempt++, MAX_BACKOFF_MS));
			};
		};

		connect();
		return () => {
			disposed = true;
			clearTimeout(reconnectTimer);
			clearInterval(pingTimer);
			clearTimeout(typingTimer.current);
			ws?.close();
		};
	}, [conversationId, receive, showTyping, syncLatest]);

	const emit = (event: ClientEvent) => {
		const ws = socket.current;
		if (ws?.readyState !== WebSocket.OPEN) return false;
		ws.send(JSON.stringify(event));
		return true;
	};

	const send = async (content: string) => {
		lastTypingSent.current = 0;
		if (!emit({ type: "message", content })) receive([await sendMessage(conversationId, content)]);
	};

	const notifyTyping = () => {
		const now = Date.now();
		if (now - lastTypingSent.current >= TYPING_THROTTLE_MS && emit({ type: "typing" })) lastTypingSent.current = now;
	};

	const loadOlder = useCallback(async () => {
		if (!nextCursor || loadingOlder) return;
		setLoadingOlder(true);
		try {
			const page = await listMessages(conversationId, nextCursor);
			setMessages((prev) => mergeMessages(prev, page.data));
			setNextCursor(page.nextCursor);
		} catch (e) {
			setError(errorMessage(e));
		} finally {
			setLoadingOlder(false);
		}
	}, [conversationId, nextCursor, loadingOlder]);

	return {
		messages,
		status,
		error,
		presence,
		typingUserId,
		hasOlder: nextCursor !== null,
		loadingOlder,
		loadOlder,
		send,
		notifyTyping,
	};
}
