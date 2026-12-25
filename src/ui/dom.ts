export const esc = (s: string) => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const $ = <T extends HTMLElement = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel)!;
export const ICONS: Record<string, string> = {
  gold: '<path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7.500l4.500 4.500-4.500 4.500L7.500 12z"/>', scrap: '<path d="M12 2.500l8 4.700v9.600l-8 4.700-8-4.700V7.200zM12 8.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z"/>', herbs: '<path d="M12 21V9M12 13C6 13 4 9 4 5c5 0 8 3 8 8zM12 11c0-5 3-8 8-8 0 5-3 8-8 8z"/>',
  wood: '<path d="M4 13l12-6c3 0 5 3 4 6L9 19M4 13a3.500 3.500 0 1 0 5 6c1.500-2 0-6-5-6zM12 13l3-1.500"/>', seeds: '<path d="M8 11c3 2 3 7 0 9-3-2-3-7 0-9zM16 11c3 2 3 7 0 9-3-2-3-7 0-9zM12 2c3 2 3 7 0 9-3-2-3-7 0-9z"/>', water: '<path d="M12 3c4 5 6 8 6 11.500a6 6 0 0 1-12 0C6 11 8 8 12 3zM9 15a3 3 0 0 0 2.500 2.800"/>', oasis: '<path d="M12 14c0-4 .5-6 1.500-8M13.500 6C11 3 7 3 5 6c3-.5 6 0 8.500 0zM13.500 6c1-3 5-4 7.500-1.500C18 5 16 5 13.500 6zM13.500 6c3 0 5 2 5 5-2-1.500-3.500-3-5-5zM3 17c3-2.500 6-2.500 9 0s6 2.500 9 0M5 21c2.500-1.500 5-1.500 7 0s5 1.500 7 0"/>',
  play: '<path d="M7 4l12 8-12 8z"/>', lock: '<path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3M12 14.500v2.500"/>',
  party: '<path d="M7 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM17 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 21c0-3 2.500-5 6-5s6 2 6 5M1.500 17c0-2.500 1.500-4 4-4.500M22.500 17c0-2.500-1.500-4-4-4.500"/>',
  bag: '<path d="M8 10V7a4 4 0 0 1 8 0v3M5 10h14l1 11H4z"/>', skills: '<path d="M12 3l2.7 5.8 6.3.8-4.6 4.3 1.2 6.3-5.6-3.1-5.6 3.1 1.2-6.3L3 9.6l6.3-.8z"/>', map: '<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>',
  larger: '<path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/>',
  merge: '<path d="M4 4l8 8M20 4l-8 8M12 12v9M8 17l4 4 4-4"/>',
  thrust: '<path d="M3 21L17 7M14 3l7 0 0 7-4-3z"/>', 
  quickshot: '<path d="M8 3c8 4 8 14 0 18M8 3v18M3 12h18M17 8l4 4-4 4"/>', stab: '<path d="M4 20l5-5M7 12l5 5M10 13L20 3l-3 10-5 3M4 6l5 3"/>', 
  
  
  
  
  
  mic: '<path d="M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM6 11a6 6 0 0 0 12 0M12 17v4M9 21h6"/>', village: '<path d="M3 11l6-6 6 6v9H3zM15 12l3-3 3 3v8h-6M7 20v-5h4v5"/>', drop: '<path d="M12 3v11M7 10l5 5 5-5M4 20h16"/>', walk: '<path d="M5 3l14 8-6 2-3 6z"/>', globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 4 6 4 9s-1 6-4 9c-3-3-4-6-4-9s1-6 4-9"/>', keysicon: '<path d="M9 3h6v6H9zM2 11h6v6H2zM9 11h6v6H9zM16 11h6v6h-6z"/>', star: '<path d="M12 3l2.7 5.8 6.3.8-4.6 4.3 1.2 6.3-5.6-3.1-5.6 3.1 1.2-6.3L3 9.6l6.3-.8z"/>',
  herb: '<path d="M12 21V9M12 13C6 13 4 9 4 5c5 0 8 3 8 8zM12 11c0-5 3-8 8-8 0 5-3 8-8 8z"/>', tasks: '<path d="M5 4h14v17H5zM9 2h6v4H9zM8 11h8M8 15h5"/>',
  looks: '<path d="M9 3c0 4 6 4 6 0l6 4-3 5-2-1v10H8V11l-2 1-3-5z"/>',
  
  hand: '<path d="M8 12V6a1.6 1.6 0 0 1 3.2 0v4-6a1.6 1.6 0 0 1 3.2 0v6-4.500a1.6 1.6 0 0 1 3.200 0V15a6 6 0 0 1-11 3.400L4 14a1.700 1.700 0 0 1 2.600-2z"/>', sound: '<path d="M4 10v4h4l5 4V6L8 10zM16 9a4 4 0 0 1 0 6"/>',
  cut: '<path d="M4 20C6 10 12 5 21 3c0 9-6 14-13 14M4 20l4-3"/>', 
  arrow: '<path d="M4 20L20 4M12 4h8v8M4 15v5h5"/>', bolt: '<path d="M13 2L5 13h6l-1 9 9-13h-6z"/>',
  smash: '<path d="M5 3h12l2 7H7zM12 10L9 22"/>', 
};
export const icon = (id: string) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[id] ?? ICONS.skills}</svg>`;
