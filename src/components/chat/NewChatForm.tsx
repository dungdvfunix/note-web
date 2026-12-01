import { useState, type FormEvent } from "react";
import { openConversation, type Conversation } from "../../chat-api";
import { errorMessage } from "../../format";
import { PlusIcon } from "../icons";

export function NewChatForm({ onOpened }: { onOpened: (conversation: Conversation) => void }) {
	const [email, setEmail] = useState("");
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState<string>();

	const submit = async (e: FormEvent) => {
		e.preventDefault();
		const trimmed = email.trim();
		if (!trimmed || busy) return;
		setBusy(true);
		setError(undefined);
		try {
			onOpened(await openConversation(trimmed));
			setEmail("");
		} catch (err) {
			setError(errorMessage(err));
		} finally {
			setBusy(false);
		}
	};

	return (
		<form onSubmit={submit} className="flex flex-col gap-1.5">
			<div className="flex gap-2">
				<input
					type="email"
					value={email}
					onChange={(e) => setEmail(e.target.value)}
					placeholder="Start a chat by email"
					aria-label="Email of the person to chat with"
					className="min-w-0 flex-1 rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm shadow-card transition outline-none placeholder:text-stone-400 focus:border-stone-300"
				/>
				<button
					type="submit"
					disabled={!email.trim() || busy}
					aria-label="Start chat"
					className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-ink text-white transition hover:bg-stone-800 disabled:bg-stone-200 disabled:text-stone-400"
				>
					<PlusIcon />
				</button>
			</div>
			{error && (
				<p role="alert" className="text-xs text-red-600">
					{error}
				</p>
			)}
		</form>
	);
}
