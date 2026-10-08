import type { AnchorHTMLAttributes } from "react";
import { type SiteGlobals, useSiteContext } from "./context";

const supportedGlobals = {
  theme: ["light", "dark"],
  primary: ["ink", "lime", "gray", "gold", "red", "blue"],
  neutral: ["gray", "sage", "slate"],
};

function storyHref(storyId: string, globals?: SiteGlobals) {
  const values = Object.entries(supportedGlobals).flatMap(([name, options]) => {
    const value = globals?.[name as keyof SiteGlobals];
    return typeof value === "string" && options.includes(value) ? [`${name}:${value}`] : [];
  });
  const href = `./?path=/story/${encodeURIComponent(storyId)}`;
  return values.length ? `${href}&globals=${encodeURIComponent(values.join(";"))}` : href;
}

export function StoryLink({ storyId, children, ...props }: Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "target" | "onClick"> & { storyId: string }) {
  const { navigate, globals } = useSiteContext() ?? {};

  return (
    <a
      {...props}
      href={storyHref(storyId, globals)}
      target="_top"
      onClick={(event) => {
        if (!navigate || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        navigate(storyId);
      }}
    >
      {children}
    </a>
  );
}
