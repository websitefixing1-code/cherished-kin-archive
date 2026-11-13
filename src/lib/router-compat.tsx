// Small adapter exposing the navigation helpers the app was written with,
// backed by TanStack Router.
import * as React from "react";
import { useRouter, useRouterState, useParams as useTsParams } from "@tanstack/react-router";

type NavOpts = { replace?: boolean; state?: unknown };

export function useNavigate() {
  const router = useRouter();
  return React.useCallback(
    (to: string | number, opts?: NavOpts) => {
      if (typeof to === "number") {
        router.history.go(to);
        return;
      }
      router.navigate({ href: to, replace: opts?.replace, state: opts?.state as never } as never);
    },
    [router],
  );
}

export function useLocation() {
  const loc = useRouterState({ select: (s) => s.location });
  const search = loc.searchStr ?? "";
  return {
    pathname: loc.pathname,
    search: search && !search.startsWith("?") ? `?${search}` : search,
    hash: loc.hash ? `#${loc.hash}` : "",
    state: (loc.state ?? null) as any,
    key: (loc.state as any)?.key ?? "default",
  };
}

export function useParams<T extends Record<string, string | undefined> = Record<string, string | undefined>>() {
  return (useTsParams as any)({ strict: false }) as T;
}

export function useSearchParams(): [
  URLSearchParams,
  (next: URLSearchParams | Record<string, string> | ((p: URLSearchParams) => URLSearchParams), opts?: NavOpts) => void,
] {
  const location = useLocation();
  const navigate = useNavigate();
  const params = React.useMemo(() => new URLSearchParams(location.search), [location.search]);
  const set = React.useCallback(
    (next: any, opts?: NavOpts) => {
      const value = typeof next === "function" ? next(new URLSearchParams(location.search)) : next;
      const qs = new URLSearchParams(value).toString();
      navigate(`${location.pathname}${qs ? `?${qs}` : ""}`, opts);
    },
    [location.pathname, location.search, navigate],
  );
  return [params, set];
}

type LinkProps = Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  to: string;
  replace?: boolean;
  state?: unknown;
};

export const Link = React.forwardRef<HTMLAnchorElement, LinkProps>(function Link(
  { to, replace, state, onClick, target, ...rest },
  ref,
) {
  const navigate = useNavigate();
  return (
    <a
      ref={ref}
      href={to}
      target={target}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || target === "_blank" || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        if (/^(https?:|mailto:|tel:)/.test(to)) return;
        e.preventDefault();
        navigate(to, { replace, state });
      }}
      {...rest}
    />
  );
});

export function Navigate({ to, replace, state }: { to: string; replace?: boolean; state?: unknown }) {
  const navigate = useNavigate();
  React.useEffect(() => {
    navigate(to, { replace, state });
  }, [to]);
  return null;
}
