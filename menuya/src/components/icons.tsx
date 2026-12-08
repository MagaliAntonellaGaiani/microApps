type P = { className?: string };
const base = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, viewBox: "0 0 24 24" };

export const IconPlus = ({ className = "size-4" }: P) => (<svg {...base} className={className}><path d="M12 5v14M5 12h14" /></svg>);
export const IconEdit = ({ className = "size-4" }: P) => (<svg {...base} className={className}><path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4" /></svg>);
export const IconTrash = ({ className = "size-4" }: P) => (<svg {...base} className={className}><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>);
export const IconUp = ({ className = "size-4" }: P) => (<svg {...base} className={className}><path d="M6 15l6-6 6 6" /></svg>);
export const IconDown = ({ className = "size-4" }: P) => (<svg {...base} className={className}><path d="M6 9l6 6 6-6" /></svg>);
export const IconX = ({ className = "size-4" }: P) => (<svg {...base} className={className}><path d="M6 6l12 12M18 6L6 18" /></svg>);
export const IconExternal = ({ className = "size-4" }: P) => (<svg {...base} className={className}><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></svg>);
export const IconImage = ({ className = "size-4" }: P) => (<svg {...base} className={className}><rect x="3" y="4" width="18" height="16" rx="3" /><circle cx="9" cy="10" r="2" /><path d="M21 16l-5-5-9 9" /></svg>);
export const IconPin = ({ className = "size-4" }: P) => (<svg {...base} className={className}><path d="M12 21s7-6.1 7-12a7 7 0 1 0-14 0c0 5.9 7 12 7 12z" /><circle cx="12" cy="9" r="2.5" /></svg>);
export const IconWhatsapp = ({ className = "size-4" }: P) => (<svg {...base} className={className}><path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z" /><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8c-1-.4-1.9-1.3-2.3-2.3l.8-1-1-2L9 9.5z" /></svg>);
export const IconInstagram = ({ className = "size-4" }: P) => (<svg {...base} className={className}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".8" fill="currentColor" /></svg>);
export const IconCheck = ({ className = "size-4" }: P) => (<svg {...base} className={className}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>);
export const IconDownload = ({ className = "size-4" }: P) => (<svg {...base} className={className}><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></svg>);
export const IconPrint = ({ className = "size-4" }: P) => (<svg {...base} className={className}><path d="M7 9V3h10v6M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2" /><path d="M7 14h10v7H7z" /></svg>);
export const IconSearch = ({ className = "size-4" }: P) => (<svg {...base} className={className}><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>);
