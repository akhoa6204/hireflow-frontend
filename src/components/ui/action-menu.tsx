import {
  useRef
} from "react";
import { Button } from "./button";

export type MenuAction = {
  label: string;
  onSelect: () => void;
  disabled?: boolean;
};

export function Menu({
  label,
  actions,
}: {
  label: string;
  actions: MenuAction[];
}) {
  const disclosure = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);
  return (
    <details
      ref={disclosure}
      className="ui-menu [&_>_summary]:cursor-pointer [&_>_summary]:py-[0.65rem] [&_>_summary]:px-[0.85rem] [&_>_summary]:font-[650] relative [&_>_summary]:bg-surface [&_>_summary]:border [&_>_summary]:border-line [&_>_summary]:rounded-[0.55rem] [&_>_ul]:absolute [&_>_ul]:z-5 [&_>_ul]:w-max [&_>_ul]:min-w-full [&_>_ul]:max-w-[min(18rem,65vw)] [&_>_ul]:list-none [&_>_ul]:[margin:0.3rem_0_0] [&_>_ul]:p-[0.35rem] [&_>_ul]:bg-surface [&_>_ul]:border [&_>_ul]:border-line [&_>_ul]:rounded-[0.65rem] [&_>_ul]:shadow-panel [&_button]:w-full [&_button]:text-left"
      onKeyDown={(event) => {
        if (event.key === "Escape" && disclosure.current?.open) {
          event.stopPropagation();
          disclosure.current.open = false;
          trigger.current?.focus();
        }
      }}
    >
      <summary ref={trigger} className="focus-visible:outline-3 focus-visible:outline-[#2d92ad] focus-visible:outline-offset-2">{label}</summary>
      <ul>
        {actions.map((action, index) => (
          <li key={index}>
            <Button
              type="button"
              variant="secondary"
              disabled={action.disabled}
              onClick={() => {
                if (disclosure.current) disclosure.current.open = false;
                trigger.current?.focus();
                action.onSelect();
              }}
            >
              {action.label}
            </Button>
          </li>
        ))}
      </ul>
    </details>
  );
}

export function Menubar({
  menus,
  label = "Thanh thao tác",
}: {
  menus: { label: string; actions: MenuAction[] }[];
  label?: string;
}) {
  return (
    <div className="flex items-center gap-2 flex-wrap" role="group" aria-label={label}>
      {menus.map((menu) => (
        <Menu key={menu.label} {...menu} />
      ))}
    </div>
  );
}

export function SpeedDial(props: { label: string; actions: MenuAction[] }) {
  return (
    <div className="fixed z-4 [inset:auto_1rem_1rem_auto] [&_.ui-menu_>_ul]:[bottom:calc(100%_+_0.35rem)] [&_.ui-menu_>_ul]:end-0">
      <Menu {...props} />
    </div>
  );
}
