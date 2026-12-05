import { forwardRef } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";

export function SidePane({ title, label, actions, children }) {
  return (
    <aside
      aria-label={label ?? title}
      className="flex h-full min-h-0 flex-col overflow-hidden border-r border-vs-border bg-vs-chrome"
    >
      <div className="flex h-[35px] flex-none items-center justify-between pl-5 pr-2">
        <span className="t-chrome">{title}</span>
        <span className="flex items-center gap-1">{actions}</span>
      </div>
      {children}
    </aside>
  );
}

export function Twisty({ open }) {
  const Icon = open ? ChevronDown : ChevronRight;
  return <Icon className="h-4 w-4 flex-none text-vs-descr" strokeWidth={1.6} />;
}

export function SectionHeader({ title, open, onToggle, count }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      className="vs-row flex-none text-[11px] font-semibold uppercase"
      style={{ paddingLeft: "4px", fontSize: "11px" }}
    >
      <Twisty open={open} />
      <span className="truncate">{title}</span>
      {count !== undefined ? (
        <span className="ml-auto rounded-full bg-vs-badge px-[6px] text-[11px] font-normal leading-[16px] text-white">
          {count}
        </span>
      ) : null}
    </button>
  );
}

export const IconButton = forwardRef(function IconButton({ label, icon: Icon, className = "", ...props }, ref) {
  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      title={label}
      className={`flex h-6 w-6 flex-none items-center justify-center rounded-[3px] text-vs-descr hover:bg-white/10 hover:text-vs-text disabled:cursor-default disabled:opacity-40 ${className}`}
      {...props}
    >
      <Icon className="h-[15px] w-[15px]" strokeWidth={1.6} />
    </button>
  );
});
