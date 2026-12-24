/** The mouse pointers of the game. They are real pointers of the browser, so they never lag behind the hand.
 *  32 px is the largest size that browsers also show at the edge of the window. */
const SIZE = 32, INK = "#2a1a12", CREAM = "#fff1cc";
type Draw = (c: CanvasRenderingContext2D) => void;
/** A dark line with a light one around it: one of the two stands out on any ground. */
const edged = (c: CanvasRenderingContext2D, path: Path2D, fill: string) => { c.lineJoin = c.lineCap = "round"; c.strokeStyle = CREAM; c.lineWidth = 7; c.stroke(path); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(path); c.fillStyle = fill; c.fill(path); };
const arrow = (fill: string, shade: string): Draw => c => { edged(c, new Path2D("M4 4L28 14L17.500 17.500L14 28Z"), fill); c.fillStyle = shade; c.fill(new Path2D("M4 4L17.500 17.500L14 28Z")); };
const lined = (c: CanvasRenderingContext2D, path: Path2D, color: string, rim: string) => { c.lineCap = "round"; for (const [style, width] of [[rim, 7.5], [INK, 5.5], [color, 2.6]] as const) { c.strokeStyle = style; c.lineWidth = width; c.stroke(path); } };
const sight = (color: string, rim: string, r: number, from: number, to: number): Draw => c => { const p = new Path2D(); p.arc(16, 16, r, 0, 7); for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) { p.moveTo(16 + x * from, 16 + y * from); p.lineTo(16 + x * to, 16 + y * to); } lined(c, p, color, rim); const dot = new Path2D(); dot.arc(16, 16, 1.8, 0, 7); c.fillStyle = INK; c.beginPath(); c.arc(16, 16, 3.2, 0, 7); c.fill(); c.fillStyle = color; c.fill(dot); };
/** The name in main.css, the picture, the point that counts, and what a browser shows that cannot do this. */
export const POINTERS: readonly { name: string; draw: Draw; at: number; or: string }[] = [
  { name: "point", draw: arrow("#ffd35c", "#f08a24"), at: 4, or: "default" }, { name: "press", draw: arrow("#8ff08a", "#5a9a3c"), at: 4, or: "pointer" },
  { name: "sight", draw: sight("#ffd35c", CREAM, 8, 8, 12), at: 16, or: "crosshair" }, { name: "target", draw: sight("#ffffff", "#d5352a", 8.5, 8.5, 12.2), at: 16, or: "crosshair" },
];
export function picture(draw: Draw, scale: number) { const e = document.createElement("canvas"); e.width = e.height = SIZE * scale; const c = e.getContext("2d")!; c.scale(scale, scale); draw(c); return e.toDataURL(); }
export function setPointers() {
  if (!matchMedia("(any-pointer: fine)").matches) return;
  for (const p of POINTERS) {
    const one = `url("${picture(p.draw, 1)}")`, sharp = `image-set(${one} 1x, url("${picture(p.draw, 2)}") 2x) ${p.at} ${p.at}, ${p.or}`;
    document.documentElement.style.setProperty(`--${p.name}`, CSS.supports("cursor", sharp) ? sharp : `${one} ${p.at} ${p.at}, ${p.or}`);
  }
}
