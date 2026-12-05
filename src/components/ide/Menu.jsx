import * as Dropdown from "@radix-ui/react-dropdown-menu";
import * as Menubar from "@radix-ui/react-menubar";
import { Check } from "lucide-react";

const CONTENT =
  "z-[90] max-h-[70vh] min-w-[220px] max-w-[min(340px,92vw)] overflow-y-auto rounded-[5px] border border-vs-contrast bg-vs-widget p-1 text-[13px] text-vs-text shadow-[0_8px_24px_rgba(0,0,0,0.5)]";

const ITEM =
  "flex min-h-[26px] cursor-pointer select-none items-center gap-2 rounded-[3px] py-[3px] pl-2 pr-3 outline-none data-[disabled]:cursor-default data-[highlighted]:bg-vs-list-active data-[disabled]:opacity-45";

const later = (fn) => () => setTimeout(fn, 20);

function Items({ items, Primitive }) {
  return items.map((item, i) => {
    if (item === "-") return <Primitive.Separator key={`sep-${i}`} className="my-1 h-px bg-vs-contrast" />;
    const body = (
      <>
        <span className="flex w-4 flex-none justify-center">
          {item.checked ? <Check className="h-[13px] w-[13px]" /> : null}
        </span>
        <span className="min-w-0 flex-1 truncate">{item.title}</span>
        {item.keys ? <span className="flex-none pl-6 text-[12px] text-vs-descr">{item.keys}</span> : null}
      </>
    );
    if (item.href) {
      return (
        <Primitive.Item key={`${item.title}-${i}`} className={ITEM} asChild>
          <a
            href={item.href}
            target={item.href.startsWith("http") ? "_blank" : undefined}
            rel="noopener noreferrer"
          >
            {body}
          </a>
        </Primitive.Item>
      );
    }
    return (
      <Primitive.Item
        key={`${item.title}-${i}`}
        className={ITEM}
        disabled={item.disabled}
        onSelect={later(item.run)}
      >
        {body}
      </Primitive.Item>
    );
  });
}

export function DropMenu({ trigger, items, align = "end", side = "bottom", onOpenChange }) {
  return (
    <Dropdown.Root modal={false} onOpenChange={onOpenChange}>
      <Dropdown.Trigger asChild>{trigger}</Dropdown.Trigger>
      <Dropdown.Portal>
        <Dropdown.Content align={align} side={side} sideOffset={2} collisionPadding={6} className={CONTENT}>
          <Items items={items} Primitive={Dropdown} />
        </Dropdown.Content>
      </Dropdown.Portal>
    </Dropdown.Root>
  );
}

export function MenuBar({ menus, className }) {
  return (
    <Menubar.Root aria-label="Application Menu" className={className}>
      {menus.map(({ label, items }) => (
        <Menubar.Menu key={label}>
          <Menubar.Trigger className="cursor-pointer rounded-[3px] px-[7px] py-[3px] text-[13px] text-vs-text/90 outline-none hover:bg-white/10 focus-visible:bg-white/10 data-[state=open]:bg-white/10">
            {label}
          </Menubar.Trigger>
          <Menubar.Portal>
            <Menubar.Content sideOffset={4} collisionPadding={6} className={CONTENT}>
              <Items items={items} Primitive={Menubar} />
            </Menubar.Content>
          </Menubar.Portal>
        </Menubar.Menu>
      ))}
    </Menubar.Root>
  );
}
