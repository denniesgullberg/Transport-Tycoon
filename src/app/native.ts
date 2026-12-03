// Runs only in the iOS app (bundled into www/index.html by scripts/build-ios.mjs).
// It keeps saves in real files, adds haptics, and sets up the status bar and splash screen.
import { Capacitor } from "@capacitor/core";
import { Filesystem, Directory, Encoding } from "@capacitor/filesystem";
import { Haptics, ImpactStyle, NotificationType } from "@capacitor/haptics";
import { StatusBar, Style } from "@capacitor/status-bar";
import { SplashScreen } from "@capacitor/splash-screen";
import { App } from "@capacitor/app";

const native = Capacitor.isNativePlatform();
const KEEP = (k: string) => k.startsWith("tycoon-save") || k.startsWith("tt-");
const file = (k: string) => "saves/" + encodeURIComponent(k) + ".txt";

// iOS may clear a web view's storage when the phone is short of space, so every save and setting
// is also written to a file in the app's Documents folder and read back at start.
async function restore(): Promise<void> {
  try {
    const dir = await Filesystem.readdir({ path: "saves", directory: Directory.Documents });
    for (const f of dir.files) {
      const k = decodeURIComponent(f.name.replace(/\.txt$/, ""));
      if (!KEEP(k) || localStorage.getItem(k) !== null) continue;
      const r = await Filesystem.readFile({ path: "saves/" + f.name, directory: Directory.Documents, encoding: Encoding.UTF8 });
      localStorage.setItem(k, String(r.data));
    }
  } catch { /* first start: no folder yet */ }
}
function mirror(): void {
  const set = Storage.prototype.setItem, del = Storage.prototype.removeItem;
  const pending = new Map<string, string | null>(); let timer = 0;
  const flush = () => {
    timer = 0;
    for (const [k, v] of pending) {
      const p = v === null ? Filesystem.deleteFile({ path: file(k), directory: Directory.Documents })
        : Filesystem.writeFile({ path: file(k), data: v, directory: Directory.Documents, encoding: Encoding.UTF8, recursive: true });
      p.catch(() => { /* a failed backup must never break the game */ });
    }
    pending.clear();
  };
  const queue = (k: string, v: string | null) => { if (!KEEP(k)) return; pending.set(k, v); if (!timer) timer = window.setTimeout(flush, 400); };
  Storage.prototype.setItem = function (k: string, v: string) { set.call(this, k, v); if (this === localStorage) queue(k, String(v)); };
  Storage.prototype.removeItem = function (k: string) { del.call(this, k); if (this === localStorage) queue(k, null); };
  // write everything out when the app goes to the background
  App.addListener("appStateChange", s => { if (!s.isActive && timer) { clearTimeout(timer); flush(); } });
}

// Short taps of feedback for the sounds that matter.
function haptics(): void {
  const T = (window as any).TT; if (!T || !T.sound) return;
  const play = T.sound.play.bind(T.sound);
  T.sound.play = (name: string) => {
    play(name);
    if (name === "build") Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
    else if (name === "cash") Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {});
    else if (name === "error") Haptics.notification({ type: NotificationType.Warning }).catch(() => {});
    else if (name === "demolish") Haptics.impact({ style: ImpactStyle.Heavy }).catch(() => {});
    else if (name === "crash" || name === "breakdown") Haptics.notification({ type: NotificationType.Error }).catch(() => {});
  };
}

async function statusBar(): Promise<void> {
  try {
    await StatusBar.setOverlaysWebView({ overlay: true });
    const dark = matchMedia("(prefers-color-scheme: dark)");
    const apply = () => StatusBar.setStyle({ style: dark.matches ? Style.Dark : Style.Light }).catch(() => {});
    apply(); dark.addEventListener("change", apply);
  } catch { /* not available */ }
}

(window as any).__ttApp = native;
(window as any).__ttReady = native ? (async () => {
  document.documentElement.classList.add("in-app");
  await restore(); mirror(); haptics(); await statusBar();
  setTimeout(() => SplashScreen.hide({ fadeOutDuration: 250 }).catch(() => {}), 50);
})() : Promise.resolve();
