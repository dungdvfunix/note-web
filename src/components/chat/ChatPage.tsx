import { useState } from "react";
import type { Conversation } from "../../chat-api";
import { useConversations } from "../../hooks/useConversations";
import { ChatIcon } from "../icons";
import { ChatThread } from "./ChatThread";
import { ConversationList } from "./ConversationList";
import { NewChatForm } from "./NewChatForm";

export function ChatPage({ me }: { me: string }) {
	const { conversations, error, reload, upsert, touch } = useConversations();
	const [selectedId, setSelectedId] = useState<string>();
	const selected = conversations?.find((c) => c.id === selectedId);

	const open = (conversation: Conversation) => {
		upsert(conversation);
		setSelectedId(conversation.id);
	};

	return (
		<main className="mx-auto h-[calc(100dvh-3.5rem)] max-w-5xl p-0 sm:px-6 sm:py-6">
			<div className="grid h-full overflow-hidden border-stone-200/70 bg-paper sm:rounded-2xl sm:border sm:shadow-lift md:grid-cols-[18rem_1fr]">
				<aside
					className={`min-h-0 flex-col gap-4 border-stone-200/70 bg-stone-50/60 p-3 md:flex md:border-r ${selected ? "hidden" : "flex"}`}
				>
					<h1 className="px-1 pt-1 text-sm font-semibold tracking-wider text-stone-500 uppercase">Messages</h1>
					<NewChatForm onOpened={open} />
					<nav aria-label="Conversations" className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1">
						<ConversationList
							conversations={conversations}
							error={error}
							selectedId={selectedId}
							onSelect={setSelectedId}
							onRetry={reload}
						/>
					</nav>
				</aside>

				{selected ? (
					<ChatThread
						key={selected.id}
						conversation={selected}
						me={me}
						onActivity={(at) => touch(selected.id, at)}
						onBack={() => setSelectedId(undefined)}
					/>
				) : (
					<div className="hidden flex-col items-center justify-center gap-2 text-sm text-stone-500 md:flex">
						<span className="flex size-12 items-center justify-center rounded-full bg-accent-soft text-amber-700">
							<ChatIcon width={20} height={20} />
						</span>
						Pick a conversation or start a new one.
					</div>
				)}
			</div>
		</main>
	);
}
