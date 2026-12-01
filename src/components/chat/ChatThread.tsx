import { useLayoutEffect, useRef } from "react";
import type { ChatMessage, Conversation } from "../../chat-api";
import { fullDate, relativeTime } from "../../format";
import { useChatRoom, type ConnectionStatus } from "../../hooks/useChatRoom";
import { iconBtnMd } from "../../ui";
import { Avatar } from "../Avatar";
import { ArrowLeftIcon } from "../icons";
import { Spinner } from "../Spinner";
import { MessageComposer } from "./MessageComposer";

const STICK_THRESHOLD_PX = 80;
const GROUP_GAP_MS = 5 * 60_000;

type Status = { label: string; dot: string };

const CONNECTION: Record<Exclude<ConnectionStatus, "live">, Status> = {
	connecting: { label: "Connecting…", dot: "bg-amber-400 animate-pulse" },
	offline: { label: "Disconnected — reconnecting", dot: "bg-red-400" },
};

const timeFormat = new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" });

type Props = {
	conversation: Conversation;
	me: string;
	onActivity: (at: number) => void;
	onBack: () => void;
};

export function ChatThread({ conversation, me, onActivity, onBack }: Props) {
	const room = useChatRoom(conversation.id, onActivity);
	const scroller = useRef<HTMLDivElement>(null);
	const stickToBottom = useRef(true);
	const anchor = useRef<{ height: number; top: number }>(undefined);
	const { peer } = conversation;
	const peerTyping = room.typingUserId === peer.id;
	const status = peerStatus();

	useLayoutEffect(() => {
		const el = scroller.current;
		if (!el) return;
		if (anchor.current) {
			el.scrollTop = el.scrollHeight - anchor.current.height + anchor.current.top;
			anchor.current = undefined;
		} else if (stickToBottom.current) {
			el.scrollTop = el.scrollHeight;
		}
	}, [room.messages, peerTyping]);

	const onScroll = () => {
		const el = scroller.current!;
		stickToBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < STICK_THRESHOLD_PX;
	};

	const loadOlder = () => {
		const el = scroller.current!;
		anchor.current = { height: el.scrollHeight, top: el.scrollTop };
		void room.loadOlder();
	};

	const send = (content: string) => {
		stickToBottom.current = true;
		return room.send(content);
	};

	return (
		<section className="flex h-full min-h-0 flex-col">
			<header className="flex items-center gap-3 border-b border-stone-200/70 px-4 py-3">
				<button onClick={onBack} aria-label="Back to conversations" className={`inline-flex md:hidden ${iconBtnMd}`}>
					<ArrowLeftIcon />
				</button>
				<Avatar name={peer.name || peer.email} size="md" />
				<div className="min-w-0 flex-1">
					<p className="truncate text-sm font-semibold">{peer.name || peer.email}</p>
					<p aria-live="polite" className="flex items-center gap-1.5 text-xs text-stone-500">
						<span className={`size-1.5 rounded-full ${status.dot}`} />
						{status.label}
					</p>
				</div>
			</header>

			<div ref={scroller} onScroll={onScroll} className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
				{room.hasOlder && (
					<div className="mb-4 flex justify-center">
						<button
							onClick={loadOlder}
							disabled={room.loadingOlder}
							className="rounded-full border border-stone-200 bg-white px-3 py-1 text-xs font-medium text-stone-600 shadow-card transition hover:text-ink disabled:opacity-50"
						>
							{room.loadingOlder ? "Loading…" : "Load older messages"}
						</button>
					</div>
				)}
				{renderMessages()}
			</div>

			{room.error && (
				<p role="alert" className="border-t border-red-100 bg-red-50 px-4 py-2 text-xs text-red-700">
					{room.error}
				</p>
			)}
			<MessageComposer onSend={send} onTyping={room.notifyTyping} />
		</section>
	);

	function peerStatus(): Status {
		if (room.status !== "live") return CONNECTION[room.status];
		if (peerTyping) return { label: "typing…", dot: "bg-emerald-500" };
		if (room.presence.online.includes(peer.id)) return { label: "Online", dot: "bg-emerald-500" };
		const seen = room.presence.lastSeen[peer.id];
		return { label: seen ? `Last seen ${relativeTime(new Date(seen))}` : "Offline", dot: "bg-stone-300" };
	}

	function renderMessages() {
		if (!room.messages)
			return (
				<div className="flex h-full items-center justify-center">
					<Spinner />
				</div>
			);
		if (room.messages.length === 0 && !peerTyping)
			return (
				<p className="flex h-full items-center justify-center text-sm text-stone-500">
					Say hi to {peer.name || peer.email} 👋
				</p>
			);
		return (
			<ol className="flex flex-col">
				{room.messages.map((m, i, all) => (
					<MessageBubble
						key={m.id}
						message={m}
						mine={m.userId === me}
						grouped={isGrouped(all[i - 1], m)}
						showTime={!isGrouped(m, all[i + 1])}
					/>
				))}
				{peerTyping && <TypingBubble name={peer.name || peer.email} />}
			</ol>
		);
	}
}

const isGrouped = (a: ChatMessage | undefined, b: ChatMessage | undefined) =>
	!!a && !!b && a.userId === b.userId && b.createdAt - a.createdAt < GROUP_GAP_MS;

type BubbleProps = { message: ChatMessage; mine: boolean; grouped: boolean; showTime: boolean };

function MessageBubble({ message, mine, grouped, showTime }: BubbleProps) {
	const date = new Date(message.createdAt);
	return (
		<li className={`flex flex-col ${mine ? "items-end" : "items-start"} ${grouped ? "mt-1" : "mt-4 first:mt-0"}`}>
			<p
				title={fullDate(date)}
				className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-sm wrap-break-word whitespace-pre-wrap ${
					mine ? "rounded-br-md bg-ink text-white" : "rounded-bl-md border border-stone-200 bg-white shadow-card"
				}`}
			>
				{message.content}
			</p>
			{showTime && (
				<time dateTime={date.toISOString()} className="mt-1 px-1 text-[11px] text-stone-400">
					{timeFormat.format(date)}
				</time>
			)}
		</li>
	);
}

function TypingBubble({ name }: { name: string }) {
	return (
		<li aria-label={`${name} is typing`} className="mt-4 flex first:mt-0">
			<span className="flex items-center gap-1 rounded-2xl rounded-bl-md border border-stone-200 bg-white px-3.5 py-3 shadow-card">
				{[0, 150, 300].map((delay) => (
					<span
						key={delay}
						className="size-1.5 animate-bounce rounded-full bg-stone-400"
						style={{ animationDelay: `${delay}ms` }}
					/>
				))}
			</span>
		</li>
	);
}
