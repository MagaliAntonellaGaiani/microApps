"use client";

import { useEffect, useState } from "react";

export function CategoryTabs({ categories, color }: { categories: { id: string; name: string }[]; color: string }) {
  const [active, setActive] = useState(categories[0]?.id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id.replace("cat-", ""));
      },
      { rootMargin: "-80px 0px -60% 0px" },
    );
    categories.forEach((c) => {
      const el = document.getElementById(`cat-${c.id}`);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [categories]);

  useEffect(() => {
    document.getElementById(`tab-${active}`)?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [active]);

  return (
    <nav className="sticky top-0 z-20 -mx-4 border-b border-ink/5 bg-cream/90 px-4 backdrop-blur">
      <div className="no-scrollbar flex gap-2 overflow-x-auto py-3">
        {categories.map((c) => {
          const isActive = c.id === active;
          return (
            <a
              key={c.id}
              id={`tab-${c.id}`}
              href={`#cat-${c.id}`}
              className="shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium whitespace-nowrap transition"
              style={isActive ? { background: color, borderColor: color, color: "white" } : { borderColor: "rgba(31,26,23,.1)", background: "white" }}
            >
              {c.name}
            </a>
          );
        })}
      </div>
    </nav>
  );
}
