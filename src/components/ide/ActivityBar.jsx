import { Files, Search, GitBranch, Bug, Blocks, FlaskConical, Bot, Settings } from "lucide-react";
import { useIde, TAB_SIZES } from "@/lib/ide";
import { contactLinks } from "@/data/portfolio-data";
import { DropMenu } from "./Menu";

const BUTTON =
  "relative flex h-11 w-12 flex-none items-center justify-center transition-colors hover:text-vs-text lg:h-12";

const VIEWS = [
  { id: "explorer", label: "Explorer", icon: Files },
  { id: "search", label: "Search", icon: Search },
  { id: "scm", label: "Source Control", icon: GitBranch },
  { id: "debug", label: "Run and Debug", icon: Bug },
  { id: "extensions", label: "Extensions", icon: Blocks },
  { id: "testing", label: "Testing", icon: FlaskConical },
  { id: "chat", label: "Copilot", icon: Bot },
];

export default function ActivityBar() {
  const ide = useIde();
  const { commands } = ide;

  const gear = [
    commands.palette,
    commands["help.shortcuts"],
    "-",
    commands["view.minimap"],
    ...TAB_SIZES.map((size) => ({
      title: `Tab Size: ${size}`,
      checked: ide.tabSize === size,
      run: () => ide.setTabSize(size),
    })),
    "-",
    commands["view.zoomIn"],
    commands["view.zoomOut"],
    commands["view.zoomReset"],
    commands["view.reset"],
  ];

  return (
    <nav
      aria-label="Activity Bar"
      className="flex h-full min-h-0 flex-col items-center justify-between gap-1 overflow-y-auto overflow-x-hidden border-r border-vs-border bg-vs-chrome py-1 [scrollbar-width:none]"
    >
      <div className="flex flex-col items-center">
        {VIEWS.map(({ id, label, icon: Icon }) => {
          const isSearch = id === "search";
          const active =
            id === "chat" ? ide.chatOpen : !isSearch && ide.sidebarVisible && ide.view === id;
          const onClick = isSearch
            ? () => ide.openPalette("")
            : id === "chat"
              ? commands["view.chat"].run
              : () => ide.showView(id);
          return (
            <button
              key={id}
              type="button"
              onClick={onClick}
              aria-label={label}
              aria-pressed={isSearch ? undefined : active}
              title={label}
              className={`${BUTTON} ${active ? "text-vs-text" : "text-vs-descr"}`}
            >
              {active ? (
                <span className="absolute left-0 top-0 h-full w-[2px] bg-vs-text" aria-hidden="true" />
              ) : null}
              <Icon className="h-6 w-6" strokeWidth={1.3} />
            </button>
          );
        })}
      </div>

      <div className="flex flex-col items-center">
        {contactLinks.slice(0, 3).map(({ icon: Icon, label, href }) => (
          <a
            key={label}
            href={href}
            target={href.startsWith("http") ? "_blank" : undefined}
            rel="noopener noreferrer"
            title={label}
            aria-label={label}
            className="flex h-10 w-12 flex-none items-center justify-center text-vs-descr transition-colors hover:text-vs-text"
          >
            <Icon className="h-[19px] w-[19px]" strokeWidth={1.4} />
          </a>
        ))}
        <DropMenu
          side="right"
          items={gear}
          trigger={
            <button type="button" aria-label="Manage" title="Manage" className={`${BUTTON} text-vs-descr`}>
              <Settings className="h-6 w-6" strokeWidth={1.3} />
            </button>
          }
        />
      </div>
    </nav>
  );
}
