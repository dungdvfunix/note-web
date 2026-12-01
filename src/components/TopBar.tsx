import { signOut } from "../auth";
import { btnGhost } from "../ui";
import { Avatar } from "./Avatar";
import { ChatIcon, Logo, LogOutIcon, PenIcon } from "./icons";

export type View = "notes" | "chat";

const TABS = [
	{ view: "notes", label: "Notes", Icon: PenIcon },
	{ view: "chat", label: "Chat", Icon: ChatIcon },
] as const;

type Props = { name: string; email: string; view: View; onNavigate: (view: View) => void };

export function TopBar({ name, email, view, onNavigate }: Props) {
	return (
		<header className="sticky top-0 z-10 border-b border-stone-200/70 bg-paper/80 backdrop-blur">
			<div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
				<div className="flex items-center gap-4">
					<div className="flex items-center gap-2.5">
						<Logo size={28} />
						<span className="hidden font-semibold tracking-tight sm:inline">Notes</span>
					</div>
					<nav aria-label="Sections" className="flex gap-1 rounded-lg bg-stone-100 p-0.5">
						{TABS.map(({ view: tab, label, Icon }) => (
							<button
								key={tab}
								onClick={() => onNavigate(tab)}
								aria-current={view === tab ? "page" : undefined}
								className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-sm text-stone-500 transition hover:text-ink aria-[current=page]:bg-white aria-[current=page]:font-medium aria-[current=page]:text-ink aria-[current=page]:shadow-card"
							>
								<Icon width={14} height={14} />
								{label}
							</button>
						))}
					</nav>
				</div>
				<div className="flex items-center gap-1">
					<div className="flex items-center gap-2.5 rounded-lg px-2 py-1" title={email}>
						<Avatar name={name} />
						<span className="hidden max-w-40 truncate text-sm font-medium text-stone-700 sm:block">{name}</span>
					</div>
					<button onClick={() => signOut()} className={btnGhost}>
						<LogOutIcon width={14} height={14} />
						<span className="hidden sm:inline">Sign out</span>
					</button>
				</div>
			</div>
		</header>
	);
}
