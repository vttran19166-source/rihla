export const esc = (s: string) => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const $ = <T extends HTMLElement = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel)!;
export const ICONS: Record<string, string> = {
  bag: '<path d="M8 10V7a4 4 0 0 1 8 0v3M5 10h14l1 11H4z"/>', skills: '<path d="M12 3l2.7 5.8 6.3.8-4.6 4.3 1.2 6.3-5.6-3.1-5.6 3.1 1.2-6.3L3 9.6l6.3-.8z"/>', map: '<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>',
  looks: '<path d="M9 3c0 4 6 4 6 0l6 4-3 5-2-1v10H8V11l-2 1-3-5z"/>',
  dodge: '<path d="M4 16c4-9 10-10 15-6M19 4v6h-6M4 20h7"/>', hand: '<path d="M8 12V6a1.6 1.6 0 0 1 3.2 0v4-6a1.6 1.6 0 0 1 3.2 0v6-4.500a1.6 1.6 0 0 1 3.200 0V15a6 6 0 0 1-11 3.400L4 14a1.700 1.700 0 0 1 2.600-2z"/>', sound: '<path d="M4 10v4h4l5 4V6L8 10zM16 9a4 4 0 0 1 0 6"/>',
  cut: '<path d="M4 20C6 10 12 5 21 3c0 9-6 14-13 14M4 20l4-3"/>', crescent: '<path d="M6 3c10 1 14 8 11 18-1-7-4-11-13-13M3 14l5 1M5 19l5 0"/>', dash: '<path d="M12 5l8 7-8 7M4 5l8 7-8 7"/>', whirl: '<path d="M4 6c6-3 14-2 16 1-3 3-13 3-13 6s9 2 9 4-6 2-6 4"/>', hundred: '<path d="M3 3l18 18M21 3L3 21M12 2v20M2 12h20"/>',
  arrow: '<path d="M4 20L20 4M12 4h8v8M4 15v5h5"/>', fan: '<path d="M12 21V4M9 7l3-3 3 3M10 20L4 8M4 12V8h4M14 20l6-12M20 12V8h-4"/>', pierce: '<path d="M2 12h18M14 6l6 6-6 6M7 7v10M11 8v8"/>', rain: '<path d="M7 3v9M4 9l3 3 3-3M17 3v9M14 9l3 3 3-3M12 9v9M9 15l3 3 3-3M4 21h16"/>', bolt: '<path d="M13 2L5 13h6l-1 9 9-13h-6z"/>',
  smash: '<path d="M5 3h12l2 7H7zM12 10L9 22"/>', slam: '<path d="M12 2v9M8 8l4 4 4-4M4 17c4-3 12-3 16 0M2 21c5-4 15-4 20 0"/>', leap: '<path d="M4 18C6 6 14 4 19 12M20 6v7h-7M8 21h13"/>', ward: '<path d="M12 2l8 3v7c0 5-4 8-8 10-4-2-8-5-8-10V5z"/>', crack: '<path d="M3 12h4l3-6 3 12 3-8 2 2h3"/>',
};
export const icon = (id: string) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[id] ?? ICONS.skills}</svg>`;
