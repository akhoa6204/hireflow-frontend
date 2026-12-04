import {
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

export function useMediaQuery(query: string, serverValue = false) {
  return useSyncExternalStore(
    (listener) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", listener);
      return () => media.removeEventListener("change", listener);
    },
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}

export function NoSsr({
  children,
  fallback = null,
}: {
  children: ReactNode;
  fallback?: ReactNode;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  return mounted ? children : fallback;
}

export function Transition({
  show,
  kind = "fade",
  children,
}: {
  show: boolean;
  kind?: "fade" | "slide";
  children: ReactNode;
}) {
  return show ? (
    <div
      className={
        kind === "slide"
          ? "motion-safe:animate-ui-slide"
          : "motion-safe:animate-ui-fade"
      }
    >
      {children}
    </div>
  ) : null;
}
