import { ChevronRight, MoreHorizontal } from "lucide-react";
import { useWorkspace } from "@/lib/workspace";
import { useIde } from "@/lib/ide";
import { breadcrumbFor } from "@/lib/files";
import FileIcon from "./FileIcon";

const CRUMB = "flex min-w-0 items-center gap-1 rounded-[3px] px-[2px] hover:text-vs-text";

export default function Breadcrumb() {
  const { activeFile } = useWorkspace();
  const ide = useIde();
  if (!activeFile) return <div className="h-full bg-vs-editor" />;

  const segments = breadcrumbFor(activeFile);

  return (
    <nav
      aria-label="Breadcrumbs"
      className="flex h-full select-none items-center gap-1 overflow-hidden bg-vs-editor px-5 text-[12px] text-vs-breadcrumb max-md:invisible"
    >
      {segments.map((seg, i) => {
        const isFile = i === segments.length - 1;
        return (
          <span key={`${seg}-${i}`} className="flex flex-none items-center gap-1">
            {i > 0 ? <ChevronRight aria-hidden="true" className="h-[13px] w-[13px] opacity-70" /> : null}
            <button
              type="button"
              className={CRUMB}
              title={isFile ? "Go to file" : "Reveal in Explorer"}
              onClick={() => (isFile ? ide.openPalette("") : ide.revealView("explorer"))}
            >
              {isFile ? <FileIcon ext={activeFile.ext} className="h-[13px] w-[13px]" /> : null}
              <span className="truncate">{seg}</span>
            </button>
          </span>
        );
      })}
      <span className="flex flex-none items-center gap-1">
        <ChevronRight aria-hidden="true" className="h-[13px] w-[13px] opacity-70" />
        <button
          type="button"
          className={CRUMB}
          aria-label="Go to symbol"
          title="Go to symbol"
          onClick={() => ide.openPalette("@")}
        >
          <MoreHorizontal className="h-[13px] w-[13px]" />
        </button>
      </span>
    </nav>
  );
}
