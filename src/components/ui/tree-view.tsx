import { Button } from "./button";

export type TreeNode = {
  id: string;
  label: string;
  children?: TreeNode[];
  onSelect?: () => void;
};

export function TreeView({
  items,
  label = "Cấu trúc",
}: {
  items: TreeNode[];
  label?: string;
}) {
  return (
    <nav aria-label={label}>
      <TreeBranch items={items} />
    </nav>
  );
}

function TreeBranch({ items }: { items: TreeNode[] }) {
  return (
    <ul className="grid gap-[0.4rem]">
      {items.map((item) => (
        <li key={item.id}>
          {item.children?.length ? (
            <details>
              <summary className="focus-visible:outline-3 focus-visible:outline-[#2d92ad] focus-visible:outline-offset-2">
                {item.label}
              </summary>
              <TreeBranch items={item.children} />
            </details>
          ) : item.onSelect ? (
            <Button type="button" variant="secondary" onClick={item.onSelect}>
              {item.label}
            </Button>
          ) : (
            item.label
          )}
        </li>
      ))}
    </ul>
  );
}
