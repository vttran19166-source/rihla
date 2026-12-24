import { heroById } from "../content/heroes";
import { heroOf, type Profile } from "../core/profile";
import { NAME_MIN, nameFault, PASSWORD_MIN, passwordFault, type Fault } from "../net/account";
import { NAME_MAX } from "../net/protocol";
import { account, type Answer } from "../platform/account";
import { play } from "../platform/sound";
import { artUrl } from "../render/art";
import { $, esc } from "./dom";

type Mode = "create" | "enter" | "recover";
const WHY: Record<Fault | "net", string> = {
  taken: "This name is taken. Choose another one, or sign in if it is yours.", wrong: "The name or the password is not right.", wait: "Too many tries. Wait a while and try again.",
  bad: "Something in here is not right. Check the name and the password.", out: "You are signed out. Load the page again.", gone: "This account does not exist any more.", net: "The server did not answer. Check your internet and try again.",
};
const say = (p: Profile) => (p.hero ? `${heroById(p.hero).name}, level ${heroOf(p).level}, ${p.gold.toLocaleString("en")} gold, ${Object.keys(p.cleared).length} maps cleared` : "A new journey");
const field = (id: string, label: string, attrs: string) => `<label class="field"><span>${label}</span><input id="${id}" ${attrs}></label>`;
const secret = (label: string, fresh: boolean) => `${field("apass", label, `type="password" autocomplete="${fresh ? "new" : "current"}-password" required`)}<label class="tick"><input type="checkbox" id="ashow"> Show password</label>`;
const wireShow = (root: HTMLElement) => { $<HTMLInputElement>("#ashow", root).onchange = e => { $<HTMLInputElement>("#apass", root).type = (e.target as HTMLInputElement).checked ? "text" : "password"; }; };

/** Stands before the game until somebody is signed in. */
export async function passGate(screen: HTMLElement): Promise<void> {
  const frame = (html: string) => { screen.innerHTML = `<section class="title gate" style="background-image:url('${artUrl("sky0")}')"><div class="name"><h1>Rihla</h1><p lang="ar">رِحْلَة</p></div><div class="card2">${html}</div></section>`; };
  for (let fresh = false; ; ) {
    const o = await account.open(fresh);
    if (o.state === "in") { if (o.ask) await choose(frame, screen, o.ask); screen.innerHTML = ""; return; }
    if (o.state === "net") { frame(`<h2>No answer</h2><p>${WHY.net}</p><button class="main" id="again">Try again</button>`); await new Promise<void>(r => ($("#again", screen).onclick = () => r())); continue; }
    const code = await signIn(frame, screen); if (code) await showCode(frame, screen, code); fresh = true;
  }
}
type Frame = (html: string) => void;
/** Gives the code for a forgotten password, when there is a new one. */
function signIn(frame: Frame, screen: HTMLElement): Promise<string | undefined> {
  return new Promise(resolve => {
    let mode: Mode = account.known ? "enter" : "create", name = ""; const old = account.loose;
    const paint = () => {
      const fresh = mode !== "enter";
      frame(`<div class="tabs"><button type="button" data-mode="create" ${mode === "create" ? "aria-current=true" : ""}>New account</button><button type="button" data-mode="enter" ${mode !== "create" ? "aria-current=true" : ""}>Sign in</button></div>
        <p>${mode === "create" ? (old ? `You need an account to play now. Your journey on this device comes along: ${say(old)}.` : "You need an account to play. It keeps your journey safe, on every device.") : mode === "enter" ? "Welcome back, traveler." : "Use the recovery code you wrote down when you made your account."}</p>
        <form novalidate>${field("aname", mode === "create" ? "Name, as friends see it" : "Name", `maxlength="${NAME_MAX}" autocomplete="username" autocapitalize="none" spellcheck="false" value="${esc(name)}" required`)}${mode === "recover" ? field("acode", "Recovery code", 'maxlength="30" autocomplete="off" autocapitalize="characters" spellcheck="false" required') : ""}${secret(fresh ? `${mode === "recover" ? "New password" : "Password"}, at least ${PASSWORD_MIN} characters` : "Password", fresh)}
        <p class="fault" role="alert"></p><button class="main">${mode === "create" ? "Make account" : mode === "enter" ? "Sign in" : "Set new password"}</button></form>${mode === "create" ? `<p class="small">${NAME_MIN} to ${NAME_MAX} letters. A nickname is better than your full name. No email needed.</p>` : `<button type="button" class="plain" data-mode="${mode === "enter" ? "recover" : "enter"}">${mode === "enter" ? "Forgot your password?" : "Back to sign in"}</button>`}`);
      const f = $<HTMLFormElement>("form", screen), n = $<HTMLInputElement>("#aname", screen), p = $<HTMLInputElement>("#apass", screen), button = $<HTMLButtonElement>("form .main", screen), wrong = (text: string) => { $(".fault", screen).textContent = text; if (text) play("no"); }; wireShow(screen);
      screen.querySelectorAll<HTMLElement>("[data-mode]").forEach(b => (b.onclick = () => { name = n.value; mode = b.dataset.mode as Mode; paint(); }));
      f.onsubmit = async e => {
        e.preventDefault(); if (button.disabled) return; const bad = (mode === "create" ? nameFault(n.value) : null) ?? (fresh ? passwordFault(p.value) : null); if (bad) return wrong(bad);
        wrong(""); button.disabled = true; let a: Answer;
        if (mode === "create") a = await account.create(n.value, p.value); else if (mode === "enter") a = await account.enter(n.value, p.value); else a = await account.recover(n.value, $<HTMLInputElement>("#acode", screen).value, p.value);
        button.disabled = false; if (a.ok) { play("click"); resolve(a.code); return; } wrong(mode === "recover" && a.why === "wrong" ? "The name or the code is not right." : WHY[a.why]);
      };
    };
    paint();
  });
}
function showCode(frame: Frame, screen: HTMLElement, code: string): Promise<void> {
  frame(`<h2>Write this down</h2><p>This recovery code is the only way back when you forget your password. It is shown once.</p><p class="code recovery">${esc(code)}</p><div class="row"><button id="copy">Copy</button><button class="main" id="kept">I have kept it</button></div>`);
  $("#copy", screen).onclick = () => { const done = (ok: boolean) => { $("#copy", screen).textContent = ok ? "Copied" : "Select it above"; }; navigator.clipboard ? navigator.clipboard.writeText(code).then(() => done(true), () => done(false)) : done(false); };
  return new Promise(r => ($("#kept", screen).onclick = () => { play("click"); r(); }));
}
function choose(frame: Frame, screen: HTMLElement, ask: { from: "cache" | "loose"; here: Profile; cloud: Profile }): Promise<void> {
  frame(`<h2>Two journeys</h2><p>${ask.from === "loose" ? "This device has a journey from before you had this account." : "You played on another device, and this one has progress that was not sent."} Which one do you want to go on with?</p>
    <div class="stack"><button data-pick="cloud"><b>From your account</b><span>${say(ask.cloud)}</span></button><button data-pick="here"><b>From this device</b><span>${say(ask.here)}</span></button></div><p class="small">${ask.from === "loose" ? "Take the one of this device, and it replaces the one in your account. Take the one of your account, and the other stays on this device." : "The other one is replaced. For 29 days you can bring it back under Account in the menu."}</p>`);
  return new Promise(r => screen.querySelectorAll<HTMLElement>("[data-pick]").forEach(b => (b.onclick = () => { play("click"); account.choose(b.dataset.pick === "here"); r(); })));
}

/** The window behind "Account" in the menu. */
export function accountWindow(screen: HTMLElement, close: () => void) {
  screen.innerHTML = `<section class="modal gate"><h2>${esc(account.name)}</h2><p>Your journey is kept in your account. Sign in with the same name on another device to go on there.</p><p class="fault" role="alert"></p><div class="stack"><button class="main" id="aclose">Back</button><button id="aback2">Go back to an earlier journey</button><button id="aout">Sign out</button><button class="danger" id="adel">Delete account</button></div></section>`;
  const wrong = (text: string) => { $(".fault", screen).textContent = text; }; $("#aclose", screen).onclick = close; $("#aclose", screen).focus();
  $("#aout", screen).onclick = async e => { const b = e.currentTarget as HTMLButtonElement; b.disabled = true; if (await account.leave()) location.reload(); else { b.disabled = false; wrong(WHY.net); } };
  $("#aback2", screen).onclick = () => rewindWindow(screen, () => accountWindow(screen, close));
  $("#adel", screen).onclick = () => {
    screen.innerHTML = `<section class="modal gate"><h2>Delete account</h2><p>Your account and your whole journey are deleted for good.</p><form novalidate><input hidden autocomplete="username" value="${esc(account.name)}">${secret("Your password", false)}<p class="fault" role="alert"></p><div class="stack"><button class="danger">Delete everything</button><button type="button" id="aback">Back</button></div></form></section>`;
    wireShow(screen); $("#aback", screen).onclick = () => accountWindow(screen, close); const b = $<HTMLButtonElement>("form .danger", screen);
    $<HTMLFormElement>("form", screen).onsubmit = async e => { e.preventDefault(); if (b.disabled) return; b.disabled = true; const a = await account.remove($<HTMLInputElement>("#apass", screen).value); if (a.ok) { location.reload(); return; } b.disabled = false; $(".fault", screen).textContent = a.why === "wrong" ? "The password is not right." : WHY[a.why]; };
  };
}
/** For a journey that got lost: the whole account goes back to a time. The game looks for the highest level itself, or the player chooses a time. What was there is shown first, and the player can still return. */
function rewindWindow(screen: HTMLElement, back: () => void, at = Date.now() - 3_600_000) {
  const local = (t: number) => new Date(t - new Date(t).getTimezoneOffset() * 60_000).toISOString().slice(0, 16), now = Date.now(), when = (t: number) => new Date(t).toLocaleString("en-GB", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
  screen.innerHTML = `<section class="modal gate"><h2>An earlier journey</h2><p>Close the game on your other devices first. Then Rihla looks for your highest level in the past 29 days. Nothing changes until you say so.</p><form novalidate><input hidden autocomplete="username" value="${esc(account.name)}">${secret("Your password", false)}<p class="fault" role="alert"></p><div class="stack"><button class="main" id="afind">Find my highest level</button></div>
    <details><summary>Choose a time yourself</summary>${field("atime", "Day and time", `type="datetime-local" value="${local(at)}" max="${local(now)}" required`)}<div class="stack"><button type="button" id="alook">Look at that time</button></div></details><div class="stack"><button type="button" id="aback">Back</button></div></form></section>`;
  wireShow(screen); const b = $<HTMLButtonElement>("#afind", screen), look = $<HTMLButtonElement>("#alook", screen), leave = $<HTMLButtonElement>("#aback", screen), password = () => $<HTMLInputElement>("#apass", screen).value;
  const busy = (on: boolean) => { b.disabled = look.disabled = leave.disabled = on; }, wrong = (t: string) => { busy(false); b.textContent = "Find my highest level"; $(".fault", screen).textContent = t; }; leave.onclick = back;
  const open = async (to: number | string, time: number) => {
    const pass = password(), a = await account.rewind(to, pass);
    if (!a.ok && a.undo === undefined) return wrong(a.why === "wrong" ? "The password is not right." : a.why === "bad" ? "Your account cannot go back to that time. Choose a later one." : WHY[a.why]);
    screen.innerHTML = `<section class="modal gate"><h2>Your account at that time</h2><p>${a.ok ? say(a.save) : "It went back, but this device could not sign in. Load the game and sign in with the password you had then."}</p><p class="fault" role="alert"></p><div class="stack"><button class="main" id="akeep">Go on with this one</button>${a.ok ? `<button id="aundo">No, look at another time</button>` : ""}</div></section>`;
    $("#akeep", screen).onclick = () => location.reload(); if (!a.ok) return;
    $("#aundo", screen).onclick = async e => { const u = e.currentTarget as HTMLButtonElement; u.disabled = true; const x = await account.rewind(a.undo, pass); if (x.ok) rewindWindow(screen, () => location.reload(), time); else if (x.undo) location.reload(); else { u.disabled = false; $(".fault", screen).textContent = WHY[x.why]; } };
  };
  look.onclick = () => { const to = new Date($<HTMLInputElement>("#atime", screen).value).getTime(); if (!(to < Date.now())) return wrong("Choose a time that has passed."); busy(true); $(".fault", screen).textContent = ""; void open(to, to); };
  $<HTMLFormElement>("form", screen).onsubmit = async e => {
    e.preventDefault(); if (b.disabled) return; busy(true); $(".fault", screen).textContent = ""; b.textContent = "Looking…"; const m = await account.search(password(), n => { b.textContent = `Looking… ${n} moments`; });
    if (m === null) return wrong("There is no earlier journey in the history of this account."); if (typeof m === "string") return wrong(m === "wrong" ? "The password is not right." : m === "bad" ? "The search did not work. Try again, or choose a time yourself." : WHY[m]);
    b.textContent = "Find my highest level"; busy(false); $("#afound", screen)?.remove(); const box = document.createElement("div"); box.id = "afound"; box.className = "stack"; const name = heroById(m.hero as Parameters<typeof heroById>[0])?.name ?? "Hero";
    box.innerHTML = `<p><b>${esc(name)}, level ${m.level}</b>${m.best > m.level ? `, best hero level ${m.best}` : ""}, ${m.gold.toLocaleString("en")} gold, ${m.maps} maps cleared<br>${when(m.at)}</p><button type="button" class="main">Look at this one</button>`; b.parentElement!.after(box); b.classList.remove("main");
    const go = $<HTMLButtonElement>("button", box); go.onclick = () => { go.disabled = true; busy(true); void open(m.mark, m.at); }; go.focus();
  };
}
/** Covers the whole game when it cannot go on. */
export function stopScreen(root: HTMLElement, why: "newer" | "out") {
  const e = document.createElement("div"); e.className = "stopped"; e.innerHTML = `<section class="modal"><h2>${why === "newer" ? "You played elsewhere" : "Signed out"}</h2><p>${why === "newer" ? "Your journey went on in another window or on another device. Load it again to go on here." : "Sign in again to go on. Your progress on this device is kept."}</p><button class="main">${why === "newer" ? "Load again" : "Sign in"}</button></section>`;
  root.append(e); const b = $("button", e); b.onclick = () => location.reload(); b.focus();
}
