const paths: Record<string, string> = {
  "/dashboard": "M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z",
  "/users":
    "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m18 0v-2a4 4 0 0 0-3-4M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm7 0a4 4 0 0 1 0 8",
  "/groups":
    "M3 21h18M5 21V8h14v13M9 8V3h6v5M9 12h.01M15 12h.01M9 16h.01M15 16h.01",
  "/jobs": "M3 7h18v13H3zM8 7V4h8v3M3 12h18m-11 0v3h4v-3",
  "/applications": "M6 3h9l4 4v14H6zM15 3v5h4M9 12h7m-7 4h7",
  "/interviews": "M3 6h18v15H3zM7 3v6m10-6v6M3 11h18m-13 5h2m4 0h2",
  "/talent-pool":
    "m12 3 2.8 5.8 6.4.9-4.6 4.5 1.1 6.4-5.7-3-5.7 3 1.1-6.4-4.6-4.5 6.4-.9z",
  "/reports": "M3 3v18h18M8 16v-4m5 4V8m5 8V5",
  "/forms": "M6 3h12v18H6zM9 8h6m-6 4h6m-6 4h4",
  "/inbox": "M3 5h18v14H3zM3 6l9 7 9-7",
  "/system-config":
    "M4 7h7m4 0h5M4 12h3m4 0h9M4 17h11m4 0h1M11 5h4v4h-4zM7 10h4v4H7zM15 15h4v4h-4z",
  "/profile":
    "M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z",
  save: "M5 3h12l4 4v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm2 0v6h9V3M7 21v-8h10v8",
  add: "M12 5v14M5 12h14",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v6m4-6v6",
  undo: "M9 5 4 10l5 5m-5-5h10a5 5 0 0 1 0 10h-3",
  close: "m6 6 12 12M18 6 6 18",
  more: "M5 12h.5m6.25 0h.5m6.25 0h.5",
  menu: "M4 5h16v14H4zM9 5v14",
  logout: "M10 4H4v16h6m4-13 5 5-5 5m-5-5h10",
};
paths["/team"] = paths["/users"];

export function WorkspaceIcon({ name }: { name: string }) {
  return (
    <svg
      aria-hidden="true"
      className="size-4.5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
