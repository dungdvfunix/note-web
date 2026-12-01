import { lastActivity, type Conversation } from "../../chat-api";
import { relativeTime } from "../../format";
import { Avatar } from "../Avatar";
import { ChatIcon } from "../icons";

type Props = {
	conversations: Conversation[] | undefined;
	error: string | undefined;
	selectedId: string | undefined;
	onSelect: (id: string) => void;
	onRetry: () => void;
};

export function ConversationList({ conversations, error, selectedId, onSelect, onRetry }: Props) {
	if (!conversations) {
		if (error)
			return (
				<p role="alert" className="px-1 text-sm text-red-600">
					{error}{" "}
					<button onClick={onRetry} className="font-medium underline-offset-2 hover:underline">
						Retry
					</button>
				</p>
			);
		return (
			<ul aria-label="Loading conversations" className="flex flex-col gap-1">
				{[0, 1, 2].map((i) => (
					<li key={i} className="h-14 animate-pulse rounded-lg bg-stone-100" />
				))}
			</ul>
		);
	}

	if (conversations.length === 0)
		return (
			<div className="flex flex-col items-center px-4 py-10 text-center text-sm text-stone-500">
				<ChatIcon width={20} height={20} className="mb-2 text-stone-400" />
				No conversations yet. Enter someone's email above to start chatting.
			</div>
		);

	return (
		<ul className="flex flex-col gap-0.5">
			{conversations.map((c) => (
				<li key={c.id}>
					<button
						onClick={() => onSelect(c.id)}
						aria-current={c.id === selectedId}
						className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition hover:bg-stone-100 aria-[current=true]:bg-white aria-[current=true]:shadow-card"
					>
						<Avatar name={c.peer.name || c.peer.email} size="md" />
						<span className="min-w-0 flex-1">
							<span className="flex items-baseline justify-between gap-2">
								<span className="truncate text-sm font-medium">{c.peer.name || c.peer.email}</span>
								<span className="shrink-0 text-[11px] text-stone-400">{relativeTime(new Date(lastActivity(c)))}</span>
							</span>
							<span className="block truncate text-xs text-stone-500">{c.peer.email}</span>
						</span>
					</button>
				</li>
			))}
		</ul>
	);
}
