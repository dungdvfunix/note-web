import { useState, type FormEvent, type KeyboardEvent } from "react";
import { MAX_MESSAGE_LENGTH } from "../../chat-api";
import { errorMessage } from "../../format";
import { SendIcon } from "../icons";

type Props = { onSend: (content: string) => Promise<void>; onTyping: () => void };

export function MessageComposer({ onSend, onTyping }: Props) {
	const [content, setContent] = useState("");
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState<string>();
	const trimmed = content.trim();

	const submit = async (e?: FormEvent) => {
		e?.preventDefault();
		if (!trimmed || busy) return;
		setBusy(true);
		setError(undefined);
		try {
			await onSend(trimmed);
			setContent("");
		} catch (err) {
			setError(errorMessage(err));
		} finally {
			setBusy(false);
		}
	};

	const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
		if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
		e.preventDefault();
		void submit();
	};

	return (
		<form onSubmit={submit} className="border-t border-stone-200/70 bg-white/70 p-3">
			{error && (
				<p role="alert" className="mb-2 text-xs text-red-600">
					{error}
				</p>
			)}
			<div className="flex items-end gap-2">
				<textarea
					value={content}
					onChange={(e) => {
						setContent(e.target.value);
						if (e.target.value.trim()) onTyping();
					}}
					onKeyDown={onKeyDown}
					rows={1}
					maxLength={MAX_MESSAGE_LENGTH}
					placeholder="Write a message…"
					aria-label="Message"
					className="field-sizing-content max-h-40 min-h-10 flex-1 resize-none rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm shadow-card transition outline-none placeholder:text-stone-400 focus:border-stone-300"
				/>
				<button
					type="submit"
					disabled={!trimmed || busy}
					aria-label="Send"
					className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-ink text-white transition hover:bg-stone-800 active:scale-95 disabled:bg-stone-200 disabled:text-stone-400"
				>
					<SendIcon />
				</button>
			</div>
		</form>
	);
}
