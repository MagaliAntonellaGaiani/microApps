"use client";

import { useState } from "react";
import { IconCheck, IconDownload, IconPrint } from "./icons";

export function QrActions({ png, svg, url, slug }: { png: string; svg: string; url: string; slug: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex flex-wrap gap-2">
      <button className="btn-primary" onClick={() => window.print()}><IconPrint /> Imprimir cartel</button>
      <a className="btn-ghost" href={png} download={`qr-${slug}.png`}><IconDownload /> PNG</a>
      <a className="btn-ghost" href={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`} download={`qr-${slug}.svg`}><IconDownload /> SVG</a>
      <button
        className="btn-ghost"
        onClick={async () => {
          await navigator.clipboard.writeText(url);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }}
      >
        {copied ? <><IconCheck /> ¡Copiado!</> : "Copiar link"}
      </button>
    </div>
  );
}
