import { request } from "./api";

export type Peer = { id: string; name: string; email: string; image: string | null };
export type Conversation = { id: string; createdAt: string; lastMessageAt: string | null; peer: Peer };
export type ChatMessage = { id: number; userId: string; content: string; createdAt: number };
export type MessagesPage = { data: ChatMessage[]; nextCursor: number | null };
export type Presence = { online: string[]; lastSeen: Record<string, number> };
export type ServerEvent =
	| { type: "message"; message: ChatMessage }
	| { type: "typing"; userId: string }
	| ({ type: "presence" } & Presence)
	| { type: "error"; error: string };
export type ClientEvent = { type: "message"; content: string } | { type: "typing" };

export const MAX_MESSAGE_LENGTH = 4000;
const BASE = "/api/chats";

const post = (body: unknown): RequestInit => ({ method: "POST", body: JSON.stringify(body) });

export const listConversations = () => request<{ data: Conversation[] }>(BASE).then((r) => r.data);

export const openConversation = (email: string) => request<Conversation>(BASE, post({ email }));

export const listMessages = (conversationId: string, cursor?: number | null) => {
	const params = new URLSearchParams({ limit: "50" });
	if (cursor) params.set("cursor", String(cursor));
	return request<MessagesPage>(`${BASE}/${conversationId}/messages?${params}`);
};

export const sendMessage = (conversationId: string, content: string) =>
	request<ChatMessage>(`${BASE}/${conversationId}/messages`, post({ content }));

export const chatSocketUrl = (conversationId: string) =>
	`${location.protocol === "https:" ? "wss:" : "ws:"}//${location.host}${BASE}/${conversationId}/ws`;

export const lastActivity = (c: Conversation) => Date.parse(c.lastMessageAt ?? c.createdAt);
