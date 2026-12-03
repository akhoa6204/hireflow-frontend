import {
  useId,
  useRef,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import { Button } from "./button";
import { ButtonGroup, type Choice } from "./selection";

export function Link(props: ComponentPropsWithoutRef<"a">) {
  return <a {...props} className={["text-accent-hover [text-underline-offset:0.2em] not-hover:no-underline focus-visible:outline-3 focus-visible:outline-[#2d92ad] focus-visible:outline-offset-2", props.className].filter(Boolean).join(" ")} />;
}

export function Breadcrumbs({
  items,
  label = "Đường dẫn",
}: {
  items: { label: ReactNode; href?: string }[];
  label?: string;
}) {
  return (
    <nav aria-label={label}>
      <ol className="flex flex-wrap items-center gap-[0.6rem] list-none m-0 p-0">
        {items.map((item, index) => {
          const current = index === items.length - 1;
          return (
            <li key={index} aria-current={current ? "page" : undefined}
              className="not-first:before:content-['/'] not-first:before:me-[0.6rem] not-first:before:text-muted">
              {item.href && !current ? (
                <Link href={item.href}>{item.label}</Link>
              ) : (
                item.label
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function Pagination({
  page,
  pages,
  onChange,
}: {
  page: number;
  pages: number;
  onChange: (page: number) => void;
}) {
  if (pages < 1) return null;
  const visible = [
    ...new Set(
      [1, page - 1, page, page + 1, pages].filter(
        (value) => value >= 1 && value <= pages,
      ),
    ),
  ].sort((a, b) => a - b);
  return (
    <nav aria-label="Phân trang">
      <ButtonGroup>
        <Button
          type="button"
          variant="secondary"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
        >
          Trước
        </Button>
        {visible.map((value, index) => (
          <span className="flex items-center gap-2 flex-wrap" key={value}>
            {index > 0 && value - visible[index - 1] > 1 && (
              <span aria-hidden="true">…</span>
            )}
            <Button
              type="button"
              variant={page === value ? "primary" : "secondary"}
              aria-current={page === value ? "page" : undefined}
              aria-label={`Trang ${value}`}
              onClick={() => onChange(value)}
            >
              {value}
            </Button>
          </span>
        ))}
        <Button
          type="button"
          variant="secondary"
          disabled={page >= pages}
          onClick={() => onChange(page + 1)}
        >
          Sau
        </Button>
      </ButtonGroup>
    </nav>
  );
}

export function BottomNavigation({
  options,
  value,
  onChange,
  label,
}: {
  options: Choice[];
  value: string;
  label: string;
  onChange: (value: string) => void;
}) {
  return (
    <nav className="flex items-center gap-2 flex-wrap" aria-label={label}>
      {options.map((option) => (
        <Button
          key={option.value}
          type="button"
          variant={value === option.value ? "primary" : "secondary"}
          disabled={option.disabled}
          aria-current={value === option.value ? "page" : undefined}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </Button>
      ))}
    </nav>
  );
}

export function Stepper({
  steps,
  active,
  label = "Tiến độ",
}: {
  steps: string[];
  active: number;
  label?: string;
}) {
  return (
    <ol className="flex flex-wrap items-center gap-[0.6rem] list-none m-0 p-0 [&_li]:flex [&_li]:items-center [&_li]:gap-[0.4rem] [&_li_span]:grid [&_li_span]:place-items-center [&_li_span]:w-[1.6rem] [&_li_span]:h-[1.6rem] [&_li_span]:rounded-full [&_li_span]:bg-line [&_li:is([aria-current],_[data-complete=true])_span]:bg-accent [&_li:is([aria-current],_[data-complete=true])_span]:text-white" aria-label={label}>
      {steps.map((step, index) => (
        <li
          key={index}
          data-complete={index < active}
          aria-current={active === index ? "step" : undefined}
        >
          <span aria-hidden="true">{index < active ? "✓" : index + 1}</span>
          {step}
        </li>
      ))}
    </ol>
  );
}

export function Tabs({
  options,
  value,
  onChange,
  label,
}: {
  options: (Choice & { content: ReactNode })[];
  value: string;
  onChange: (value: string) => void;
  label: string;
}) {
  const id = useId();
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const enabled = options
    .map((option, index) => (option.disabled ? -1 : index))
    .filter((index) => index >= 0);
  const selected = options.findIndex(
    (option) => option.value === value && !option.disabled,
  );
  return (
    <>
      <div className="flex overflow-auto gap-1 border-b border-line [&_button]:flex-none [&_button]:bg-transparent [&_button]:text-muted [&_button]:[border-radius:0.55rem_0.55rem_0_0] [&_button]:[border-bottom:3px_solid_transparent] [&_button[aria-selected=true]]:text-accent-hover [&_button[aria-selected=true]]:[border-bottom-color:var(--color-accent)] [&_button[aria-selected=true]]:bg-accent-soft" role="tablist" aria-label={label}>
        {options.map((option, index) => (
          <button
            type="button"
            role="tab"
            key={option.value}
            id={`${id}-tab-${index}`}
            ref={(element) => {
              buttons.current[index] = element;
            }}
            aria-selected={selected === index}
            aria-controls={`${id}-panel-${index}`}
            disabled={option.disabled}
            tabIndex={index === (selected < 0 ? enabled[0] : selected) ? 0 : -1}
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => {
              const current = enabled.indexOf(index);
              const next =
                event.key === "Home"
                  ? enabled[0]
                  : event.key === "End"
                    ? enabled.at(-1)
                    : event.key === "ArrowRight"
                      ? enabled[(current + 1) % enabled.length]
                      : event.key === "ArrowLeft"
                        ? enabled[
                            (current - 1 + enabled.length) % enabled.length
                          ]
                        : undefined;
              if (next === undefined) return;
              event.preventDefault();
              buttons.current[next]?.focus();
              onChange(options[next].value);
            }} className="font-[inherit] min-h-10 py-2 px-[0.9rem] border border-transparent rounded-[0.55rem] bg-accent text-white text-[0.875rem] font-[650] cursor-pointer enabled:hover:brightness-93 disabled:opacity-55 disabled:cursor-not-allowed focus-visible:outline-3 focus-visible:outline-[#2d92ad] focus-visible:outline-offset-2"
          >
            {option.label}
          </button>
        ))}
      </div>
      {options.map((option, index) => (
        <div
          key={option.value}
          className="py-[0.85rem]"
          role="tabpanel"
          id={`${id}-panel-${index}`}
          aria-labelledby={`${id}-tab-${index}`}
          hidden={selected !== index}
          tabIndex={0}
        >
          {option.content}
        </div>
      ))}
    </>
  );
}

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
      className="ui-menu [&_>_summary]:cursor-pointer [&_>_summary]:py-[0.65rem] [&_>_summary]:px-[0.85rem] [&_>_summary]:font-[650] relative [&_>_summary]:bg-surface [&_>_summary]:border [&_>_summary]:border-line [&_>_summary]:rounded-[0.55rem] [&_>_ul]:absolute [&_>_ul]:z-5 [&_>_ul]:w-max [&_>_ul]:min-w-full [&_>_ul]:[max-width:min(18rem,_65vw)] [&_>_ul]:list-none [&_>_ul]:[margin:0.3rem_0_0] [&_>_ul]:p-[0.35rem] [&_>_ul]:bg-surface [&_>_ul]:border [&_>_ul]:border-line [&_>_ul]:rounded-[0.65rem] [&_>_ul]:shadow-panel [&_button]:w-full [&_button]:text-left"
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
