import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import type { LinkT } from "@/data/types";
import { isCountry } from "@/data";

/** Renders a link taken from the source archive: outside sources open in a new tab, archive links stay in the app and keep the language. */
export function SmartLink({
  l,
  id,
  className,
  children,
}: {
  l: LinkT | null | undefined;
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  const cls = { ...(id ? { id } : {}), ...(className ? { className } : {}) };
  if (!l) return <span {...cls}>{children}</span>;
  if (l.url) {
    return (
      <a href={l.url} target="_blank" rel="noreferrer noopener" {...cls}>
        {children}
        <span aria-hidden="true">&nbsp;↗</span>
      </a>
    );
  }
  if (l.file) {
    return (
      <a href={l.file} download {...cls}>
        {children}
      </a>
    );
  }
  const hash = l.hash ? { hash: l.hash } : {};
  switch (l.to) {
    case "country":
      if (l.slug && isCountry(l.slug)) {
        return (
          <Link to="/paises/$slug" params={{ slug: l.slug }} {...hash} {...cls}>
            {children}
          </Link>
        );
      }
      return <span {...cls}>{children}</span>;
    case "home":
      return (
        <Link to="/" {...hash} {...cls}>
          {children}
        </Link>
      );
    case "ciencia":
      return (
        <Link to="/ciencia" {...hash} {...cls}>
          {children}
        </Link>
      );
    case "paises":
      return (
        <Link to="/paises" {...hash} {...cls}>
          {children}
        </Link>
      );
    case "siglo":
      return (
        <Link to="/siglo-xxi" {...hash} {...cls}>
          {children}
        </Link>
      );
    default:
      return (
        <Link to="." {...hash} {...cls}>
          {children}
        </Link>
      );
  }
}
