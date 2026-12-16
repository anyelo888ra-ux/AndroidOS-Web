import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import PhoneApp from "./PhoneApp";

type AppId = "settings" | "messages" | "phone" | "browser" | "photos" | "files" | "store" | "calendar" | "clock" | "calculator" | "camera" | "notes" | "weather" | "youtube" | "gmail" | "github" | "maps" | "drive";
type StoredPhoto = { id: number; dataUrl: string; createdAt: string };
type VirtualFile = { id: number; name: string; content: string; updatedAt: string };

const PHOTO_DB = "androidos-web-media";
function openPhotoDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(PHOTO_DB, 1);
    request.onupgradeneeded = () => { if (!request.result.objectStoreNames.contains("photos")) request.result.createObjectStore("photos", { keyPath: "id" }); };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
async function readStoredPhotos(): Promise<StoredPhoto[]> {
  const db = await openPhotoDb();
  return new Promise((resolve, reject) => { const request = db.transaction("photos", "readonly").objectStore("photos").getAll(); request.onsuccess = () => { db.close(); resolve((request.result as StoredPhoto[]).sort((a,b) => b.id-a.id)); }; request.onerror = () => { db.close(); reject(request.error); }; });
}
async function writeStoredPhoto(photo: StoredPhoto): Promise<void> {
  const db = await openPhotoDb();
  return new Promise((resolve, reject) => { const request = db.transaction("photos", "readwrite").objectStore("photos").put(photo); request.onsuccess = () => { db.close(); resolve(); }; request.onerror = () => { db.close(); reject(request.error); }; });
}
async function deleteStoredPhoto(id: number): Promise<void> {
  const db = await openPhotoDb();
  return new Promise((resolve, reject) => { const request = db.transaction("photos", "readwrite").objectStore("photos").delete(id); request.onsuccess = () => { db.close(); resolve(); }; request.onerror = () => { db.close(); reject(request.error); }; });
}
function readJson<T>(key: string, fallback: T): T {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) as T : fallback; } catch { return fallback; }
}
type AppInfo = { id: AppId; name: string; icon: string; color: string; description: string };

function AppGlyph({ app, size = 48 }: { app: AppInfo; size?: number }) {
  const common = { fill: "none", stroke: "#fff", strokeWidth: 2.4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const artwork: Record<AppId, ReactNode> = {
    browser: <><circle cx="24" cy="24" r="14" {...common} /><path d="M10 24h28M24 10c5 5 7 9 7 14s-2 9-7 14c-5-5-7-9-7-14s2-9 7-14Z" {...common} /></>,
    messages: <><path d="M11 13.5A5.5 5.5 0 0 1 16.5 8h15a5.5 5.5 0 0 1 5.5 5.5v13a5.5 5.5 0 0 1-5.5 5.5H21l-9 6v-8.5a5.5 5.5 0 0 1-1-3.2Z" {...common} /><path d="M17 19h14M17 25h10" {...common} /></>,
    phone: <path d="M16 9 11 12c-1.5 1 1 8 7 14s13 8 14 6l3-5-8-5-3 3c-3-1-6-4-7-7l3-3Z" {...common} />,
    photos: <><rect x="8" y="9" width="32" height="30" rx="5" {...common} /><circle cx="29" cy="19" r="3" {...common} /><path d="m11 33 9-9 6 6 4-4 7 8" {...common} /></>,
    settings: <><circle cx="24" cy="24" r="7" {...common} /><path d="M20 6h8l1.2 4.5 3.5 2 4.3-1.3 4 7-3.3 3.2v4.2l3.3 3.2-4 7-4.3-1.3-3.5 2L28 42h-8l-1.2-4.5-3.5-2L11 36.8l-4-7 3.3-3.2v-4.2L7 19.2l4-7 4.3 1.3 3.5-2Z" {...common} /></>,
    files: <path d="M7 14a4 4 0 0 1 4-4h10l4 5h12a4 4 0 0 1 4 4v16a4 4 0 0 1-4 4H11a4 4 0 0 1-4-4Z" {...common} />,
    store: <><path d="M12 7 39 24 12 41Z" fill="#fff" stroke="none"/><path d="m12 7 15 17-15 17" fill="#34a853" stroke="none"/><path d="m12 7 19 12-4 5Z" fill="#4285f4" stroke="none"/><path d="m27 24 12 0-27 17Z" fill="#fbbc04" stroke="none"/></>,
    calendar: <><rect x="8" y="11" width="32" height="29" rx="4" {...common} /><path d="M8 19h32M17 7v8M31 7v8M16 26h5M27 26h5M16 33h5" {...common} /></>,
    clock: <><circle cx="24" cy="24" r="16" {...common} /><path d="M24 14v11l8 5" {...common} /></>,
    calculator: <><rect x="10" y="7" width="28" height="34" rx="4" {...common} /><path d="M16 14h16v7H16zM17 28h2M25 28h2M33 28h.1M17 35h2M25 35h2M33 35h.1" {...common} /></>,
    camera: <><path d="M8 17h7l3-5h12l3 5h7a3 3 0 0 1 3 3v17a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V20a3 3 0 0 1 3-3Z" {...common}/><circle cx="24" cy="27" r="8" {...common}/><circle cx="36" cy="22" r="1.5" fill="#fff"/></>,
    notes: <><rect x="10" y="7" width="28" height="34" rx="4" {...common}/><path d="M16 17h16M16 24h16M16 31h11" {...common}/></>,
    weather: <><circle cx="18" cy="17" r="6" {...common}/><path d="M18 5v3M18 26v3M6 17h3M27 17h3M9.5 8.5l2 2M24.5 23.5l2 2M26 30h9a5 5 0 0 0 0-10 8 8 0 0 0-15-2" {...common}/></>,
    youtube: <><rect x="6" y="11" width="36" height="26" rx="8" fill="#fff" stroke="none"/><path d="m21 17 12 7-12 7Z" fill="#e62117" stroke="none"/></>,
    gmail: <><path d="M8 35V14l16 12 16-12v21" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 15v20M40 15v20" stroke="#fff" strokeWidth="5" strokeLinecap="round"/></>,
    github: <><circle cx="24" cy="24" r="17" fill="#fff" stroke="none"/><path d="M16 20c0-5 3-8 8-8s8 3 8 8v7c0 4-3 7-8 7s-8-3-8-7Z" fill="#24292f" stroke="none"/><path d="m18 15-3-4 7 2m8 2 3-4-7 2M19 31l-4 2m14-2 4 2" stroke="#24292f" strokeWidth="2.4" strokeLinecap="round"/></>,
    maps: <><path d="M24 42S10 27 10 19a14 14 0 1 1 28 0c0 8-14 23-14 23Z" fill="#fff" stroke="none"/><circle cx="24" cy="19" r="5" fill="#4285f4" stroke="none"/></>,
    drive: <><path d="M18 8h9l15 26h-9Z" fill="#fff" stroke="none"/><path d="M18 8 5 32l5 8 14-24Z" fill="#fff" stroke="none"/><path d="M10 40h27l5-8H15Z" fill="#fff" stroke="none"/></>,
  };
  return <svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label={app.name} className="app-glyph"><rect x="1" y="1" width="46" height="46" rx="14" fill={app.color} /><g>{artwork[app.id]}</g></svg>;
}

const apps: AppInfo[] = [
  { id: "browser", name: "Internet", icon: "🌐", color: "#4388e8", description: "Explora la web" },
  { id: "messages", name: "Mensajes", icon: "💬", color: "#36a878", description: "Conversaciones de ejemplo" },
  { id: "phone", name: "Teléfono", icon: "📞", color: "#35a875", description: "Marcador simulado" },
  { id: "photos", name: "Fotos", icon: "🌄", color: "#bd72d8", description: "Tu galería de muestra" },
  { id: "settings", name: "Ajustes", icon: "⚙️", color: "#64748b", description: "Personaliza el dispositivo" },
  { id: "files", name: "Archivos", icon: "📁", color: "#e5a33b", description: "Explorador local de ejemplo" },
  { id: "store", name: "Play Store", icon: "▶", color: "#16865a", description: "Catálogo de aplicaciones de demostración" },
  { id: "calendar", name: "Calendario", icon: "🗓️", color: "#e16c62", description: "Organiza tus días" },
  { id: "clock", name: "Reloj", icon: "🕒", color: "#64748b", description: "Hora y temporizador" },
  { id: "calculator", name: "Calculadora", icon: "🧮", color: "#64748b", description: "Operaciones básicas" },
  { id: "camera", name: "Cámara", icon: "📷", color: "#536b82", description: "Captura fotos con tu cámara" },
  { id: "notes", name: "Notas", icon: "📝", color: "#d6a64d", description: "Notas guardadas en este dispositivo" },
  { id: "weather", name: "Clima", icon: "🌤️", color: "#4388e8", description: "Información meteorológica de ejemplo" },
  { id: "youtube", name: "YouTube", icon: "▶", color: "#e62117", description: "Feed de videos de demostración" },
  { id: "gmail", name: "Gmail", icon: "✉", color: "#d94b3d", description: "Bandeja de correo de ejemplo" },
  { id: "github", name: "GitHub", icon: "●", color: "#24292f", description: "Repositorios y perfil de demostración" },
  { id: "maps", name: "Maps", icon: "📍", color: "#34a853", description: "Mapa y lugares de demostración" },
  { id: "drive", name: "Drive", icon: "▲", color: "#16865a", description: "Archivos de ejemplo" },
];

type SessionSnapshot = { activeApp: AppId | null; openApps: AppId[]; homePage: number; locked: boolean; browserUrl: string; browserHistory: string[]; browserHistoryIndex: number; };

function App() {
  const restored = useRef<SessionSnapshot | null>(readJson("aow-session-restore", null));
  const [embedded] = useState(() => { try { return window.self !== window.top; } catch { return true; } });
  const [homePage, setHomePage] = useState(() => readJson("aow-home-page", 0));
  const [homeOrder, setHomeOrder] = useState<AppId[]>(() => readJson("aow-home-order", []));
  const [draggedApp, setDraggedApp] = useState<AppId | null>(null);
  const homeTouchStart = useRef<{x:number;y:number}|null>(null);
  const [now, setNow] = useState(new Date());
  const [activeApp, setActiveApp] = useState<AppId | null>(() => restored.current?.activeApp ?? null);
  const [openApps, setOpenApps] = useState<AppId[]>(() => restored.current?.openApps ?? []);
  const [recentsOpen, setRecentsOpen] = useState(false);
  const [minimizingApp, setMinimizingApp] = useState<AppId | null>(null);
  const [closingApps, setClosingApps] = useState<AppId[]>([]);
  const [closingVisibleApp, setClosingVisibleApp] = useState<AppId | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [shadeOpen, setShadeOpen] = useState(false);
  const [locked, setLocked] = useState(() => readJson("aow-lock-screen", false) || restored.current?.locked || false);
  const [wifi, setWifi] = useState(() => readJson("aow-wifi", true));
  const [bluetooth, setBluetooth] = useState(() => readJson("aow-bluetooth", false));
  const [darkMode, setDarkMode] = useState(() => readJson("aow-dark", true));
  const [brightness, setBrightness] = useState(() => readJson("aow-brightness", 82));
  const [installedApps, setInstalledApps] = useState<AppId[]>(() => {
    const saved = readJson<AppId[] | null>("aow-installed", null);
    const migrated = readJson("aow-apps-v2", false);
    const initial = saved ?? ["browser","messages","phone","photos","settings","files","store","calendar","clock","calculator","camera"] as AppId[];
    if (!migrated) { localStorage.setItem("aow-apps-v2", JSON.stringify(true)); return Array.from(new Set([...initial, "youtube", "gmail", "github", "maps", "drive"])); }
    return initial;
  });
  const [photos, setPhotos] = useState<StoredPhoto[]>([]);
  const [cameraError, setCameraError] = useState("");
  const [cameraReady, setCameraReady] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);
  const [noteText, setNoteText] = useState(() => readJson("aow-note-text", ""));
  const [files, setFiles] = useState<VirtualFile[]>(() => readJson("aow-files", []));
  const [newFileName, setNewFileName] = useState("");
  const [newFileContent, setNewFileContent] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [callHistory, setCallHistory] = useState<string[]>(() => readJson("aow-call-history", []));
  const [airplaneMode, setAirplaneMode] = useState(() => readJson("aow-airplane", false));
  const [flashlight, setFlashlight] = useState(false);
  const [wallpaperStyle, setWallpaperStyle] = useState(() => readJson("aow-wallpaper", "aurora"));
  const [pinCode, setPinCode] = useState(() => readJson("aow-pin", ""));
  const [pinDraft, setPinDraft] = useState("");
  const [pinInput, setPinInput] = useState("");
  const [showPinInput, setShowPinInput] = useState(false);
  const [batteryLevel, setBatteryLevel] = useState(100);
  const [showWeatherWidget, setShowWeatherWidget] = useState(() => readJson("aow-weather-widget", true));
  const [dockApps, setDockApps] = useState<AppId[]>(() => readJson("aow-dock", ["phone", "messages", "browser", "camera", "photos"]));
  const [dockEditing, setDockEditing] = useState(false);
  const [dockSlot, setDockSlot] = useState(0);
  const touchStartY = useRef<number | null>(null);
  const [query, setQuery] = useState("");
  const [calc, setCalc] = useState("");
  const [browserQuery, setBrowserQuery] = useState("");
  const [browserUrl, setBrowserUrl] = useState(() => restored.current?.browserUrl ?? "https://www.bing.com/search?q=");
  const [browserHistory, setBrowserHistory] = useState<string[]>(() => restored.current?.browserHistory ?? ["https://www.bing.com/search?q="]);
  const [browserHistoryIndex, setBrowserHistoryIndex] = useState(() => restored.current?.browserHistoryIndex ?? 0);
  const [browserReload, setBrowserReload] = useState(0);
  const [browserTabs, setBrowserTabs] = useState<string[]>(["https://www.bing.com/search?q="]);
  const [activeBrowserTab, setActiveBrowserTab] = useState(0);
  const [notice, setNotice] = useState("AndroidOS Web está listo para explorar.");
  const [virtualKeyboardEnabled, setVirtualKeyboardEnabled] = useState(() => readJson("aow-vkeyboard-enabled", true));
  const [keyboardTheme, setKeyboardTheme] = useState(() => readJson("aow-vkeyboard-theme", "midnight"));
  const [keyboardLayout, setKeyboardLayout] = useState(() => readJson("aow-vkeyboard-layout", "standard"));
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const keyboardTarget = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const keyboardPointer = useRef(false);

  useEffect(() => { localStorage.setItem("aow-vkeyboard-enabled", JSON.stringify(virtualKeyboardEnabled)); }, [virtualKeyboardEnabled]);
  useEffect(() => { localStorage.setItem("aow-vkeyboard-theme", JSON.stringify(keyboardTheme)); }, [keyboardTheme]);
  useEffect(() => { localStorage.setItem("aow-vkeyboard-layout", JSON.stringify(keyboardLayout)); }, [keyboardLayout]);
  useEffect(() => { localStorage.setItem("aow-home-page", JSON.stringify(homePage)); }, [homePage]);
  useEffect(() => { localStorage.setItem("aow-home-order", JSON.stringify(homeOrder)); }, [homeOrder]);
  useEffect(() => { localStorage.setItem("aow-lock-screen", JSON.stringify(locked)); }, [locked]);
  useEffect(() => {
    localStorage.setItem("aow-session-restore", JSON.stringify({ activeApp, openApps, homePage, locked, browserUrl, browserHistory, browserHistoryIndex } satisfies SessionSnapshot));
  }, [activeApp, openApps, homePage, locked, browserUrl, browserHistory, browserHistoryIndex]);
  useEffect(() => {
    const clearRestore = window.setTimeout(() => localStorage.removeItem("aow-session-restore"), 1800);
    return () => window.clearTimeout(clearRestore);
  }, []);
  useEffect(() => {
    let currentFingerprint = "";
    let checking = false;
    const fingerprint = async () => {
      try {
        const response = await fetch(`${import.meta.env.BASE_URL}index.html?update-check=${Date.now()}`, { cache: "no-store" });
        if (!response.ok) return "";
        const html = await response.text();
        return [...html.matchAll(/(?:src|href)="([^"]+\/assets\/[^"]+)"/g)].map((match) => match[1]).sort().join("|");
      } catch { return ""; }
    };
    const checkForUpdate = async () => {
      if (checking || document.visibilityState === "hidden") return;
      checking = true;
      const nextFingerprint = await fingerprint();
      if (!currentFingerprint) currentFingerprint = nextFingerprint;
      else if (nextFingerprint && nextFingerprint !== currentFingerprint) {
        localStorage.setItem("aow-session-restore", JSON.stringify({ activeApp, openApps, homePage, locked, browserUrl, browserHistory, browserHistoryIndex } satisfies SessionSnapshot));
        window.location.reload();
        return;
      }
      checking = false;
    };
    void checkForUpdate();
    const timer = window.setInterval(() => { void checkForUpdate(); }, 45000);
    return () => window.clearInterval(timer);
  }, [activeApp, openApps, homePage, locked, browserUrl, browserHistory, browserHistoryIndex]);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => { localStorage.setItem("aow-wifi", JSON.stringify(wifi)); }, [wifi]);
  useEffect(() => { localStorage.setItem("aow-bluetooth", JSON.stringify(bluetooth)); }, [bluetooth]);
  useEffect(() => { localStorage.setItem("aow-dark", JSON.stringify(darkMode)); }, [darkMode]);
  useEffect(() => { localStorage.setItem("aow-brightness", JSON.stringify(brightness)); }, [brightness]);
  useEffect(() => { localStorage.setItem("aow-installed", JSON.stringify(installedApps)); }, [installedApps]);
  useEffect(() => { localStorage.setItem("aow-note-text", JSON.stringify(noteText)); }, [noteText]);
  useEffect(() => { localStorage.setItem("aow-files", JSON.stringify(files)); }, [files]);
  useEffect(() => { localStorage.setItem("aow-call-history", JSON.stringify(callHistory)); }, [callHistory]);
  useEffect(() => { localStorage.setItem("aow-airplane", JSON.stringify(airplaneMode)); }, [airplaneMode]);
  useEffect(() => { localStorage.setItem("aow-wallpaper", JSON.stringify(wallpaperStyle)); }, [wallpaperStyle]);
  useEffect(() => { localStorage.setItem("aow-pin", JSON.stringify(pinCode)); }, [pinCode]);
  useEffect(() => { localStorage.setItem("aow-weather-widget", JSON.stringify(showWeatherWidget)); }, [showWeatherWidget]);
  useEffect(() => { localStorage.setItem("aow-dock", JSON.stringify(dockApps)); }, [dockApps]);
  useEffect(() => {
    type BatteryInfo = { level: number; addEventListener: (type: "levelchange", listener: () => void) => void; removeEventListener: (type: "levelchange", listener: () => void) => void };
    const batteryNavigator = navigator as Navigator & { getBattery?: () => Promise<BatteryInfo> };
    let battery: BatteryInfo | undefined;
    let cancelled = false;
    const update = () => { if (battery) setBatteryLevel(Math.round(battery.level * 100)); };
    batteryNavigator.getBattery?.().then((value) => { if (cancelled) return; battery = value; update(); battery.addEventListener("levelchange", update); }).catch(() => undefined);
    return () => { cancelled = true; battery?.removeEventListener("levelchange", update); };
  }, []);
  useEffect(() => { readStoredPhotos().then(setPhotos).catch(() => setNotice("No se pudo abrir el almacenamiento de Fotos.")); }, []);
  useEffect(() => {
    if (activeApp !== "camera") { cameraStreamRef.current?.getTracks().forEach((track) => track.stop()); cameraStreamRef.current = null; setCameraReady(false); return; }
    let cancelled = false;
    setCameraError("");
    if (!navigator.mediaDevices?.getUserMedia) { setCameraError("Este navegador no permite acceder a la cámara. Usa HTTPS y un navegador compatible."); return; }
    navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false }).then((stream) => {
      if (cancelled) { stream.getTracks().forEach((track) => track.stop()); return; }
      cameraStreamRef.current = stream;
      if (videoRef.current) { videoRef.current.srcObject = stream; void videoRef.current.play().catch(() => undefined); }
      setCameraReady(true);
    }).catch(() => setCameraError("No se pudo acceder a la cámara. Revisa los permisos del navegador."));
    return () => { cancelled = true; cameraStreamRef.current?.getTracks().forEach((track) => track.stop()); cameraStreamRef.current = null; };
  }, [activeApp]);

  const time = now.toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" });
  const date = now.toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long" });
  const installedAppList = useMemo(() => apps.filter((app) => installedApps.includes(app.id)), [installedApps]);
  const orderedHomeApps = useMemo(() => {
    const validOrder = homeOrder.filter((id) => installedApps.includes(id));
    const missing = installedApps.filter((id) => !validOrder.includes(id));
    return [...validOrder, ...missing].map((id) => apps.find((app) => app.id === id)).filter((app): app is AppInfo => Boolean(app));
  }, [homeOrder, installedApps]);
  const homePageCount = Math.max(1, Math.ceil(orderedHomeApps.length / 8));
  const visibleHomeApps = orderedHomeApps.slice(homePage * 8, homePage * 8 + 8);
  const moveHomePage = (direction: number) => setHomePage((page) => Math.min(homePageCount - 1, Math.max(0, page + direction)));
  const dropHomeApp = (targetId: AppId) => {
    if (!draggedApp || draggedApp === targetId) return;
    const order = orderedHomeApps.map((app) => app.id);
    const from = order.indexOf(draggedApp), to = order.indexOf(targetId);
    if (from < 0 || to < 0) return;
    order.splice(from, 1); order.splice(to, 0, draggedApp);
    setHomeOrder(order); setHomePage(Math.floor(to / 8)); setDraggedApp(null);
  };
  const visibleApps = useMemo(() => installedAppList.filter((app) => app.name.toLowerCase().includes(query.toLowerCase())), [installedAppList, query]);
  const dockAppList = useMemo(() => dockApps
    .map((id) => apps.find((app) => app.id === id))
    .filter((app): app is AppInfo => app !== undefined && installedApps.includes(app.id)), [dockApps, installedApps]);
  const open = (id: AppId) => {
    setOpenApps((current) => [id, ...current.filter((appId) => appId !== id)]);
    setClosingApps((current) => current.filter((appId) => appId !== id));
    setActiveApp(id);
    setMinimizingApp(activeApp !== id ? activeApp : null);
    setClosingVisibleApp(null);
    setRecentsOpen(false);
    setDrawerOpen(false);
    setShadeOpen(false);
  };

  const navigateBrowser = (raw: string) => {
    const value = raw.trim();
    if (!value) return;
    const url = value.startsWith("https://") || value.startsWith("http://")
      ? value
      : value.includes(".") && !value.includes(" ")
        ? "https://" + value
        : "https://www.bing.com/search?q=" + encodeURIComponent(value);
    setBrowserUrl(url);
    setBrowserHistory((current) => [...current.slice(0, browserHistoryIndex + 1), url]);
    setBrowserHistoryIndex((current) => current + 1);
    setBrowserQuery(url);
    setBrowserTabs((tabs) => tabs.map((tab, index) => index === activeBrowserTab ? url : tab));
  };
  const openBrowserTab = () => { const url = "https://www.bing.com/search?q="; setBrowserTabs((tabs) => [...tabs, url]); setActiveBrowserTab(browserTabs.length); setBrowserUrl(url); setBrowserQuery(""); setBrowserHistory((history) => [...history, url]); setBrowserHistoryIndex((index) => index + 1); };
  const selectBrowserTab = (index: number) => { const url = browserTabs[index]; if (!url) return; setActiveBrowserTab(index); setBrowserUrl(url); setBrowserQuery(url); };
  const closeBrowserTab = (index: number) => { if (browserTabs.length === 1) { setBrowserTabs(["https://www.bing.com/search?q="]); setActiveBrowserTab(0); setBrowserUrl("https://www.bing.com/search?q="); setBrowserQuery(""); return; } const nextTabs = browserTabs.filter((_, tabIndex) => tabIndex !== index); const nextActive = activeBrowserTab === index ? Math.max(0, index - 1) : activeBrowserTab > index ? activeBrowserTab - 1 : activeBrowserTab; setBrowserTabs(nextTabs); setActiveBrowserTab(nextActive); setBrowserUrl(nextTabs[nextActive]); setBrowserQuery(nextTabs[nextActive]); };
  const handlePhoneCall = (number: string) => {
    const dialedNumber = number.trim();
    let message: string;
    if (!dialedNumber) {
      message = "Introduce un número primero.";
    } else if (dialedNumber === "911") {
      message = "AndroidOS Web no puede llamar a emergencias. Si existe una emergencia, usa un teléfono real.";
    } else if (dialedNumber === "*#WEB#") {
      message = "Código ficticio de demostración: número web asignado. No consulta el dispositivo.";
    } else if (dialedNumber === "*#DEMO#") {
      message = "Código ficticio de demostración: estado visual del marcador. No accede al hardware.";
    } else {
      setCallHistory((items) => [dialedNumber + " · " + new Date().toLocaleString("es"), ...items].slice(0, 20));
      message = "Llamada simulada registrada; no se contactó ninguna red telefónica.";
    }
    setNotice(message);
    setPhoneNumber("");
    return message;
  };
  const browserBack = () => {
    if (browserHistoryIndex > 0) {
      const next = browserHistoryIndex - 1;
      setBrowserHistoryIndex(next);
      setBrowserUrl(browserHistory[next]);
      setBrowserQuery(browserHistory[next]);
      setBrowserTabs((tabs) => tabs.map((tab, index) => index === activeBrowserTab ? browserHistory[next] : tab));
    }
  };
  const browserForward = () => {
    if (browserHistoryIndex < browserHistory.length - 1) {
      const next = browserHistoryIndex + 1;
      setBrowserHistoryIndex(next);
      setBrowserUrl(browserHistory[next]);
      setBrowserQuery(browserHistory[next]);
      setBrowserTabs((tabs) => tabs.map((tab, index) => index === activeBrowserTab ? browserHistory[next] : tab));
    }
  };

  const minimizeActiveApp = () => {
    if (activeApp) setMinimizingApp(activeApp);
    setActiveApp(null);
  };

  const showRecents = () => {
    if (recentsOpen) {
      setRecentsOpen(false);
      return;
    }
    if (activeApp) setMinimizingApp(activeApp);
    setActiveApp(null);
    setDrawerOpen(false);
    setShadeOpen(false);
    setRecentsOpen(true);
  };

  const removeClosedApp = (id: AppId) => {
    setOpenApps((current) => current.filter((appId) => appId !== id));
    setClosingApps((current) => current.filter((appId) => appId !== id));
    setMinimizingApp((current) => current === id ? null : current);
    setClosingVisibleApp((current) => current === id ? null : current);
    setActiveApp((current) => current === id ? null : current);
  };

  const closeApp = (id: AppId) => {
    if (!openApps.includes(id) || closingApps.includes(id)) return;
    setClosingApps((current) => [...current, id]);
    if (activeApp === id) {
      setClosingVisibleApp(id);
      setActiveApp(null);
    }
  };

  const closeAllApps = () => {
    if (openApps.length === 0) return;
    setClosingApps(openApps);
    setClosingVisibleApp(activeApp);
    setActiveApp(null);
  };

  const handleAppAnimationEnd = (id: AppId, animationName: string) => {
    if (animationName === "app-minimize") {
      setMinimizingApp((current) => current === id ? null : current);
    } else if (animationName === "app-close") {
      removeClosedApp(id);
    }
  };

  const renderAppContent = (id: AppId) => {
    switch (id) {
      case "settings":
        return <div className="settings-list">
          <div className="settings-hero"><span>⚙️</span><div><b>Configuración</b><small>AndroidOS Web · Versión 0.1</small></div></div>
          {[
            ["🌐", "Red e Internet", wifi ? "Wi-Fi conectado" : "Wi-Fi desactivado"],
            ["🔵", "Dispositivos conectados", bluetooth ? "Bluetooth activado" : "Bluetooth desactivado"],
            ["🖥️", "Pantalla", "Tema, brillo y tamaño de texto"],
            ["🔔", "Notificaciones", "Historial y preferencias"],
            ["🔋", "Batería", "Estado de demostración"],
            ["🔒", "Privacidad", "Controles de privacidad"],
            ["ℹ️", "Acerca del dispositivo", "AndroidOS Web · Simulación"]
          ].map(([icon, title, subtitle]) => <button className="setting-row" key={title} onClick={() => setNotice(title + " — panel de demostración") }><span>{icon}</span><div><b>{title}</b><small>{subtitle}</small></div><i>›</i></button>)}
          <div className="setting-row"><span>☀️</span><div><b>Brillo</b><small>{brightness}%</small><input aria-label="Brillo" type="range" min="20" max="100" value={brightness} onChange={(e) => setBrightness(Number(e.target.value))} /></div></div>
          <button className="setting-row" onClick={() => setDarkMode(!darkMode)}><span>🌙</span><div><b>Tema oscuro</b><small>{darkMode ? "Activado" : "Desactivado"}</small></div><i>{darkMode ? "●" : "○"}</i></button>
          <button className="setting-row" onClick={() => setShowWeatherWidget(!showWeatherWidget)}><span>🌤️</span><div><b>Widget del clima</b><small>{showWeatherWidget ? "Visible en el inicio" : "Oculto en el inicio"}</small></div><i>{showWeatherWidget ? "●" : "○"}</i></button>
          <div className="settings-extra"><b>Fondo de pantalla</b><div className="wallpaper-choices">{[["aurora","Aurora"],["sunset","Atardecer"],["ocean","Océano"]].map(([id,label]) => <button className={wallpaperStyle === id ? "selected" : ""} key={id} onClick={() => setWallpaperStyle(id)}>{label}</button>)}</div></div>
          <div className="settings-extra"><b>Custom Key · Teclado virtual</b><small>Escribe con el teclado integrado de AndroidOS Web. No necesitas el teclado físico del PC.</small><div className="wallpaper-choices"><button className={virtualKeyboardEnabled ? "selected" : ""} onClick={() => setVirtualKeyboardEnabled(!virtualKeyboardEnabled)}>{virtualKeyboardEnabled ? "Activado" : "Desactivado"}</button></div><small>Aspecto del teclado</small><div className="wallpaper-choices">{[["midnight","Midnight"],["light","Claro"],["neon","Neón"]].map(([id,label]) => <button className={keyboardTheme === id ? "selected" : ""} key={id} onClick={() => setKeyboardTheme(id)}>{label}</button>)}</div><small>Distribución</small><div className="wallpaper-choices">{[["standard","Estándar"],["compact","Compacto"]].map(([id,label]) => <button className={keyboardLayout === id ? "selected" : ""} key={id} onClick={() => setKeyboardLayout(id)}>{label}</button>)}</div><button className="primary-action" onClick={() => setNotice("Custom Key está listo. Toca un campo de texto para abrir el teclado virtual.")}>Probar Custom Key</button></div>
          <div className="settings-extra"><b>PIN de bloqueo (opcional)</b><small>Configura un PIN de 4 dígitos para la pantalla de bloqueo.</small><div className="pin-config"><input inputMode="numeric" maxLength={4} value={pinDraft} onChange={(event) => setPinDraft(event.target.value.replace(/\D/g, "").slice(0,4))} placeholder="Nuevo PIN"/><button onClick={() => { if (pinDraft.length !== 4) { setNotice("El PIN debe tener 4 dígitos."); return; } setPinCode(pinDraft); setPinDraft(""); setNotice("PIN de bloqueo actualizado."); }}>Guardar</button><button onClick={() => { setPinCode(""); setPinDraft(""); setNotice("PIN desactivado."); }}>Quitar</button></div></div>
        </div>;
      case "messages":
        return <div className="conversation-list">
          {["Alex · ¿Qué tal va el proyecto?", "Mamá · Acuérdate de revisar el calendario", "Grupo de amigos · ¡Nos vemos luego!"].map((line, i) => <button className="conversation" key={line} onClick={() => setNotice("Conversación de demostración seleccionada")}><span className="avatar">{["A", "M", "G"][i]}</span><div><b>{line.split(" · ")[0]}</b><small>{line.split(" · ")[1]}</small></div><time>{["12:42", "Ayer", "Lun"][i]}</time></button>)}
          <button className="primary-action" onClick={() => setNotice("Nuevo mensaje: función de demostración")}>＋ Nuevo mensaje</button>
        </div>;
      case "phone":
        return <PhoneApp
          phoneNumber={phoneNumber}
          onPhoneNumberChange={setPhoneNumber}
          callHistory={callHistory}
          onCall={handlePhoneCall}
        />;
      case "browser":
        return <div className="browser-demo browser-full">
          <div className="browser-tabs">{browserTabs.map((tab, index) => <div className={activeBrowserTab === index ? "browser-tab active" : "browser-tab"} key={index}><button onClick={() => selectBrowserTab(index)}>{index + 1}. {tab.includes("bing.com") ? "Bing" : (() => { try { return new URL(tab).hostname; } catch { return "Pestaña"; } })()}</button><button aria-label="Cerrar pestaña" onClick={() => closeBrowserTab(index)}>×</button></div>)}<button className="new-browser-tab" onClick={openBrowserTab} aria-label="Nueva pestaña">＋</button></div>
          <div className="browser-toolbar">
            <button aria-label="Atrás" onClick={browserBack} disabled={browserHistoryIndex === 0}>‹</button>
            <button aria-label="Adelante" onClick={browserForward} disabled={browserHistoryIndex >= browserHistory.length - 1}>›</button>
            <button aria-label="Inicio" onClick={() => navigateBrowser("https://www.bing.com/search?q=")}>⌂</button>
            <form className="address-bar" onSubmit={(e) => { e.preventDefault(); navigateBrowser(browserQuery); }}>
              <span className="browser-lock">⌕</span>
              <input aria-label="Buscar en Bing o escribir una dirección" value={browserQuery} onChange={(e) => setBrowserQuery(e.target.value)} placeholder="Buscar en Bing o escribir una dirección" />
              <button aria-label="Ir" type="submit">➜</button>
            </form>
            <button aria-label="Recargar" onClick={() => setBrowserReload((count) => count + 1)}>⟳</button>
          </div>
          <iframe key={browserUrl + browserReload} className="browser-frame" title="Navegador web con Bing" src={browserUrl} referrerPolicy="strict-origin-when-cross-origin" />
        </div>;
      case "camera":
        return <div className="camera-app"><div className="camera-view">{cameraError ? <p>{cameraError}</p> : <video ref={videoRef} autoPlay muted playsInline />}{!cameraReady && !cameraError && <span>Solicitando permiso de cámara…</span>}</div><button className="camera-shutter" disabled={!cameraReady} onClick={() => { const video = videoRef.current; if (!video || !video.videoWidth) return; const canvas = document.createElement("canvas"); canvas.width = video.videoWidth; canvas.height = video.videoHeight; const context = canvas.getContext("2d"); if (!context) return; context.drawImage(video, 0, 0); const photo: StoredPhoto = { id: Date.now(), dataUrl: canvas.toDataURL("image/jpeg", 0.82), createdAt: new Date().toLocaleString("es") }; writeStoredPhoto(photo).then(() => { setPhotos((items) => [photo, ...items]); setNotice("Foto guardada en la Galería."); }).catch(() => setNotice("No se pudo guardar la foto.")); }}>Tomar foto</button><small className="muted">La cámara requiere permiso y conexión HTTPS.</small></div>;
      case "photos":
        return <div className="gallery-content"><div className="gallery-heading"><b>Fotos guardadas</b><small>{photos.length} elementos</small></div>{photos.length ? <div className="photo-grid">{photos.map((photo) => <article className="saved-photo" key={photo.id}><img src={photo.dataUrl} alt={"Foto " + photo.createdAt}/><button onClick={() => { deleteStoredPhoto(photo.id).then(() => setPhotos((items) => items.filter((item) => item.id !== photo.id))); }}>Eliminar</button></article>)}</div> : <div className="gallery-empty">Aún no hay fotos. Abre Cámara y toma una foto para verla aquí.</div>}</div>;
      case "files":
        return <div className="file-manager"><h3>Archivos de este dispositivo</h3><p className="muted">Tus documentos se guardan localmente en este navegador.</p><input value={newFileName} onChange={(e) => setNewFileName(e.target.value)} placeholder="Nombre del archivo (ej. ideas.txt)"/><textarea value={newFileContent} onChange={(e) => setNewFileContent(e.target.value)} placeholder="Contenido del archivo…"/><button className="primary-action" onClick={() => { if (!newFileName.trim()) { setNotice("Escribe un nombre para el archivo."); return; } setFiles((items) => [{ id: Date.now(), name: newFileName.trim(), content: newFileContent, updatedAt: new Date().toLocaleString("es") }, ...items]); setNewFileName(""); setNewFileContent(""); setNotice("Archivo guardado."); }}>Guardar archivo</button><div className="virtual-files">{files.map((file) => <article key={file.id}><div><b>📄 {file.name}</b><small>{file.updatedAt} · {file.content.length} caracteres</small></div><button onClick={() => { const blob = new Blob([file.content], { type: "text/plain;charset=utf-8" }); const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = file.name; anchor.click(); URL.revokeObjectURL(url); }}>Exportar</button><button onClick={() => setFiles((items) => items.filter((item) => item.id !== file.id))}>Eliminar</button></article>)}</div></div>;
      case "notes":
        return <div className="notes-app"><h3>Notas rápidas</h3><p className="muted">Se guardan automáticamente en este dispositivo.</p><textarea value={noteText} onChange={(event) => setNoteText(event.target.value)} placeholder="Escribe tus ideas aquí…"/><small>{noteText.length} caracteres guardados</small></div>;
      case "youtube":
        return <div className="service-app youtube-app"><div className="service-brand"><AppGlyph app={apps.find((item) => item.id === "youtube")!} size={34}/><b>YouTube</b></div><input aria-label="Buscar videos" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar videos"/><div className="video-feed">{[["AndroidOS Web: recorrido del sistema","Tecnología · 8:24","linear-gradient(135deg,#283c86,#45a247)"],["Diseñando una interfaz móvil con React","Desarrollo · 12:06","linear-gradient(135deg,#7b4397,#dc2430)"],["Novedades de aplicaciones web","Noticias · 5:42","linear-gradient(135deg,#134e5e,#71b280)"]].filter(([title]) => title.toLowerCase().includes(query.toLowerCase())).map(([title,meta,background]) => <button className="video-card" key={title} onClick={() => setNotice("Video de demostración seleccionado: " + title)}><span className="video-thumbnail" style={{background}}><b>▶</b></span><strong>{title}</strong><small>{meta}</small></button>)}</div><small className="muted">Contenido de muestra. No está conectado a YouTube ni reproduce videos reales.</small></div>;
      case "gmail":
        return <div className="service-app gmail-app"><div className="service-brand"><AppGlyph app={apps.find((item) => item.id === "gmail")!} size={34}/><b>Gmail</b></div><div className="mail-search">⌕ <span>Buscar en el correo</span></div>{[["Bienvenido a AndroidOS Web","Tu dispositivo está listo para explorar.","Ahora"],["GitHub","Hay novedades en tu proyecto.","Ayer"],["Google Play","Descubre aplicaciones de ejemplo.","Lun"]].map(([sender,subject,when]) => <button className="mail-row" key={sender} onClick={() => setNotice("Correo de demostración: " + sender + ". No es un buzón real.")}><span className="mail-avatar">{sender[0]}</span><span><b>{sender}</b><strong>{subject}</strong><small>Este mensaje es parte de la interfaz de ejemplo.</small></span><time>{when}</time></button>)}<button className="primary-action" onClick={() => setNotice("Redacción de correo: demostración local, no se envían mensajes.")}>＋ Redactar</button><small className="muted">Bandeja ficticia. No inicia sesión ni accede a cuentas de correo.</small></div>;
      case "github":
        return <div className="service-app github-app"><div className="github-profile"><AppGlyph app={apps.find((item) => item.id === "github")!} size={54}/><div><b>GitHub</b><small>Desarrollo · Repositorios</small></div></div><h3>Repositorios destacados</h3>{[["AndroidOS-Web","Simulación Android con React y TypeScript","anyelo888ra-ux/AndroidOS-Web"],["nexus.ai","Plataforma de inteligencia artificial","anyelo888ra-ux/nexus.ai"],["PadLauncher","Launcher Android para tablets","anyelo888ra-ux/PadLauncher"]].map(([name,description,path]) => <button className="repo-card" key={path} onClick={() => { setNotice("Abriendo " + path + " en GitHub."); window.open("https://github.com/" + path, "_blank", "noopener,noreferrer"); }}><b>◉ {name}</b><small>{description}</small><span>Public · TypeScript</span></button>)}<small className="muted">Vista de ejemplo. Los repositorios se abren en GitHub externo.</small></div>;
      case "maps":
        return <div className="service-app maps-app"><div className="maps-search">⌕ <span>Buscar lugares</span></div><div className="map-placeholder"><div className="map-road road-one"></div><div className="map-road road-two"></div><div className="map-road road-three"></div><span className="map-pin pin-one">●</span><span className="map-pin pin-two">●</span><span className="map-pin pin-three">●</span><b>Mapa de ejemplo</b></div><div className="map-places">{["Parque Central","Cafetería","Biblioteca"].map((place) => <button key={place} onClick={() => setNotice(place + " · lugar de demostración")}>📍 {place}<small>Ver ubicación de ejemplo</small></button>)}</div><small className="muted">No usa GPS ni muestra cartografía real.</small></div>;
      case "drive":
        return <div className="service-app drive-app"><div className="service-brand"><AppGlyph app={apps.find((item) => item.id === "drive")!} size={34}/><b>Drive</b></div><p className="muted">Archivos de demostración guardados localmente.</p>{files.length ? files.map((file) => <div className="drive-file" key={file.id}>📄 <span><b>{file.name}</b><small>{file.updatedAt}</small></span></div>) : <div className="gallery-empty">Todavía no hay archivos. Crea uno en Archivos para verlo aquí.</div>}<button className="primary-action" onClick={() => open("files")}>Abrir Archivos</button></div>;
      case "weather":
        return <div className="weather-app"><div className="weather-big">☀️ <strong>24°</strong></div><h3>Despejado</h3><p>Pronóstico de demostración</p><div className="weather-details"><span>Sensación térmica <b>25°</b></span><span>Humedad <b>48%</b></span><span>Viento <b>12 km/h</b></span></div><small>Datos ficticios; no representan el clima en tiempo real.</small></div>;
      case "store":
        return <div className="store-content"><div className="play-store-header"><AppGlyph app={apps.find((item) => item.id === "store")!} size={38}/><div><h2>Google Play</h2><p className="muted">Aplicaciones para AndroidOS Web</p></div></div><p className="muted">Instala o desinstala aplicaciones de demostración. No se descargan APKs ni se instalan apps reales.</p>{apps.filter((item) => !["settings","store"].includes(item.id)).map((item) => { const installed = installedApps.includes(item.id); return <div className="store-row" key={item.id}><AppGlyph app={item} size={38}/><div><b>{item.name}</b><small>{item.description}</small></div><button onClick={() => { setInstalledApps((current) => installed ? current.filter((id) => id !== item.id) : [...current, item.id]); setNotice(installed ? item.name + " desinstalada." : item.name + " instalada."); }}>{installed ? "Desinstalar" : "Instalar"}</button></div>; })}</div>;
      case "calendar":
        return <div className="calendar-demo"><h2>{now.toLocaleDateString("es", { month: "long", year: "numeric" })}</h2><div className="calendar-grid">{["L","M","X","J","V","S","D"].map((d) => <b key={d}>{d}</b>)}{Array.from({length: 35}, (_, i) => <span className={i + 1 === now.getDate() ? "today" : ""} key={i}>{i < 31 ? i + 1 : ""}</span>)}</div></div>;
      case "clock":
        return <div className="clock-demo"><div className="big-clock">{time}</div><p>{date}</p><div className="clock-card">⏱️ <b>Temporizador</b><span>Próximamente</span></div></div>;
      case "calculator":
        return <div className="calculator"><div className="calc-screen">{calc || "0"}</div><div className="calc-grid">{["7","8","9","÷","4","5","6","×","1","2","3","−","C","0",".","+","="].map((key) => <button className={["÷","×","−","+","="].includes(key) ? "calc-accent" : ""} key={key} onClick={() => { if (key === "C") setCalc(""); else if (key === "=") { try { const safe = calc.replaceAll("×","*").replaceAll("÷","/").replaceAll("−","-"); if (/^[0-9+*/.() -]+$/.test(safe)) setCalc(String(Function('"use strict";return (' + safe + ')')())); } catch { setCalc("Error"); } } else setCalc((v) => v + key); }}>{key}</button>)}</div></div>;
    }
  };

  return (
    <main className={`device-shell ${darkMode ? "dark" : "light"}${embedded ? " embedded" : ""}`} onFocusCapture={(event) => { const target=event.target; if(virtualKeyboardEnabled && target instanceof HTMLElement && (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) && target.type!=="range" && !target.readOnly && !target.disabled){ keyboardTarget.current=target; setKeyboardVisible(true); } }} onBlurCapture={(event) => { const next=event.relatedTarget; if(!(next instanceof HTMLElement && next.closest(".virtual-keyboard"))){ window.setTimeout(()=>{if(!keyboardPointer.current && !document.activeElement?.matches("input,textarea"))setKeyboardVisible(false);},100); } }}>
      <div className="device-frame" style={{ filter: `brightness(${0.65 + brightness / 285})` }}>
        <div className={`wallpaper wallpaper-${wallpaperStyle}`}>
          <div className="status-bar"><span onClick={() => setShadeOpen(!shadeOpen)}>{time}</span><span title={"Batería " + batteryLevel + "%"} onClick={() => setShadeOpen(!shadeOpen)}>◈ {wifi ? "ᯤ" : "⌁"} ▰ {batteryLevel}%</span></div>
          {locked ? <div className="lock-screen" onTouchStart={(event) => { touchStartY.current = event.touches[0]?.clientY ?? null; }} onTouchEnd={(event) => { const endY = event.changedTouches[0]?.clientY ?? 0; if (touchStartY.current !== null && touchStartY.current - endY > 35) { if (pinCode) setShowPinInput(true); else setLocked(false); } touchStartY.current = null; }}><div className="lock-time">{time}</div><div className="lock-date">{date}</div>{showPinInput && pinCode ? <form className="lock-pin-form" onSubmit={(event) => { event.preventDefault(); if (pinInput === pinCode) { setLocked(false); setShowPinInput(false); setPinInput(""); } else { setPinInput(""); setNotice("PIN incorrecto."); } }}><input aria-label="PIN de desbloqueo" type="password" inputMode="numeric" maxLength={4} value={pinInput} onChange={(event) => setPinInput(event.target.value.replace(/\D/g, "").slice(0,4))} placeholder="PIN de 4 dígitos"/><button type="submit">Desbloquear</button></form> : <div className="lock-hint">Desliza hacia arriba para desbloquear</div>}<button className="unlock-button" onClick={() => { if (pinCode) setShowPinInput(true); else setLocked(false); }}>⌃</button></div> : <>
            <div className="home-content" onTouchStart={(event) => { const touch = event.touches[0]; homeTouchStart.current = touch ? {x:touch.clientX,y:touch.clientY} : null; }} onTouchEnd={(event) => { const start = homeTouchStart.current; const touch = event.changedTouches[0]; homeTouchStart.current = null; if (!start || !touch) return; const dx = touch.clientX - start.x, dy = touch.clientY - start.y; if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.25) moveHomePage(dx < 0 ? 1 : -1); }}>
              <div className="home-greeting"><div><small>ANDROIDOS WEB</small><strong>Tu espacio</strong></div><button aria-label="Abrir ajustes" onClick={() => open("settings")}>⚙</button></div>
              <button className="launcher-clock-widget" onClick={() => open("clock")} aria-label="Abrir reloj">
                <strong>{time}</strong><span>{date}</span>
              </button>
              <div className="launcher-context-widgets">
                {showWeatherWidget && <button className="launcher-weather-widget" onClick={() => open("weather")} aria-label="Abrir clima">
                  <span className="launcher-weather-mark" aria-hidden="true">☀</span><span><strong>24°</strong><small>Clima despejado</small></span>
                </button>}
                <button className="launcher-calendar-widget" onClick={() => open("calendar")} aria-label="Abrir calendario">
                  <span>{now.toLocaleDateString("es", { weekday: "short" })}</span><strong>{now.getDate()}</strong><small>{now.toLocaleDateString("es", { month: "short" })}</small>
                </button>
              </div>
              <div className="home-icons">{visibleHomeApps.map((app) => <button className={`home-app${draggedApp === app.id ? " is-dragging" : ""}`} key={app.id} draggable onDragStart={(event) => { setDraggedApp(app.id); event.dataTransfer.effectAllowed = "move"; event.dataTransfer.setData("text/plain", app.id); }} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); dropHomeApp(app.id); }} onDragEnd={() => setDraggedApp(null)} onClick={() => open(app.id)}><AppGlyph app={app} /><small>{app.name}</small></button>)}</div>
              <div className="home-pagination" aria-label="Páginas de inicio"><button disabled={homePage === 0} onClick={() => moveHomePage(-1)} aria-label="Página anterior">‹</button><div>{Array.from({length:homePageCount},(_,index)=><button key={index} className={index===homePage?"active":""} onClick={()=>setHomePage(index)} aria-label={`Página ${index+1}`} />)}</div><small>{homePage+1} / {homePageCount}</small><button disabled={homePage >= homePageCount-1} onClick={() => moveHomePage(1)} aria-label="Página siguiente">›</button></div>
              <button className="search-widget" onClick={() => open("browser")}><span className="launcher-search-mark" aria-hidden="true">⌕</span><span>Buscar en Internet</span><span className="search-mic" aria-hidden="true">⌁</span></button>
              <div className={`dock${dockEditing ? " is-editing" : ""}`}>
                {dockAppList.map((app, index) => <button key={app.id} aria-label={dockEditing ? `Elegir aplicación para la posición ${index + 1}` : app.name} onClick={() => {
                  if (dockEditing) { setDockSlot(index); setDrawerOpen(true); return; }
                  open(app.id);
                }}><AppGlyph app={app} size={42} />{dockEditing && <span className="dock-edit-marker">+</span>}</button>)}
              </div>
              <button className="launcher-edit-button" onClick={() => { setDockEditing((editing) => !editing); setDrawerOpen(false); }} aria-pressed={dockEditing}>{dockEditing ? "Listo" : "Personalizar"}</button>
            </div>
            <button className="drawer-handle" onClick={() => setDrawerOpen(!drawerOpen)} aria-label="Abrir aplicaciones"><span /></button>
          </>}
          {drawerOpen && !locked && <div className="drawer-panel"><div className="drawer-title">{dockEditing ? `Posición ${dockSlot + 1} del dock` : "Todas las aplicaciones"}{dockEditing && <button className="drawer-dock-close" onClick={() => { setDockEditing(false); setDrawerOpen(false); }}>Listo</button>}</div><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar aplicaciones" autoFocus /><div className="drawer-grid">{visibleApps.map((app) => <button className="home-app" key={app.id} onClick={() => {
            if (dockEditing) {
              setDockApps((current) => {
                const next = [...current];
                next[dockSlot] = app.id;
                return next;
              });
              setDrawerOpen(false);
              setDockEditing(false);
              return;
            }
            open(app.id);
          }}><AppGlyph app={app} size={46} /><small>{app.name}</small></button>)}</div></div>}
          {shadeOpen && <div className="shade-panel"><div className="shade-top"><span>{time}</span><button onClick={() => setShadeOpen(false)}>⌄</button></div><div className="quick-grid"><button className={wifi ? "quick-on" : ""} onClick={() => setWifi(!wifi)}>ᯤ<small>Internet</small></button><button className={bluetooth ? "quick-on" : ""} onClick={() => setBluetooth(!bluetooth)}>ᛒ<small>Bluetooth</small></button><button onClick={() => setDarkMode(!darkMode)}>◐<small>Tema</small></button><button className={airplaneMode ? "quick-on" : ""} onClick={() => { setAirplaneMode(!airplaneMode); if (!airplaneMode) setWifi(false); }}>✈<small>Modo avión</small></button><button className={flashlight ? "quick-on" : ""} onClick={() => setFlashlight(!flashlight)}>🔦<small>Linterna demo</small></button></div><div className="brightness-control">☀ <input aria-label="Brillo de pantalla" type="range" min="20" max="100" value={brightness} onChange={(e) => setBrightness(Number(e.target.value))} /></div><h3>Notificaciones</h3><div className="notification"><b>AndroidOS Web</b><p>{notice}</p><small>Ahora</small></div><button className="shade-settings" onClick={() => open("settings")}>⚙ Abrir ajustes</button></div>}
          {openApps.map((id) => {
            const app = apps.find((item) => item.id === id)!;
            const isActive = activeApp === id;
            const isMinimizing = minimizingApp === id;
            const isVisible = isActive || isMinimizing || closingVisibleApp === id;
            return (
              <section
                className={`app-window${isActive ? " is-active" : ""}${isMinimizing ? " is-minimizing" : ""}${closingVisibleApp === id ? " is-closing" : ""}`}
                aria-label={app.name}
                aria-hidden={!isActive}
                hidden={!isVisible}
                key={id}
                onAnimationEnd={(event) => handleAppAnimationEnd(id, event.animationName)}
              >
                <header className="app-header">
                  <button className="back-button" onClick={minimizeActiveApp} aria-label="Volver al inicio">‹</button>
                  <div><strong>{app.name}</strong><small>{app.description}</small></div>
                  <button className="icon-button" onClick={() => closeApp(id)} aria-label={`Cerrar ${app.name}`}>✕</button>
                </header>
                <div className="app-content">{renderAppContent(id)}</div>
              </section>
            );
          })}
          {recentsOpen && !locked && <section className="recents-panel" aria-label="Aplicaciones recientes">
            <header className="recents-header"><div><strong>Aplicaciones recientes</strong><small>{openApps.length} {openApps.length === 1 ? "aplicación abierta" : "aplicaciones abiertas"}</small></div>{openApps.length > 0 && <button className="close-all-button" onClick={closeAllApps}>Cerrar todo</button>}</header>
            {openApps.length === 0 ? <div className="recents-empty"><span>▢</span><strong>No hay aplicaciones abiertas</strong><button className="primary-action" onClick={() => { setRecentsOpen(false); setDrawerOpen(true); }}>Explorar aplicaciones</button></div> :
              <div className="recents-list">{openApps.map((id) => {
                const app = apps.find((item) => item.id === id)!;
                return <article className={`recent-card${closingApps.includes(id) ? " is-closing" : ""}`} key={id} onAnimationEnd={(event) => { if (event.animationName === "recent-card-close") removeClosedApp(id); }}>
                  <button className="recent-open" onClick={() => open(id)} aria-label={`Volver a ${app.name}`}>
                    <span className="recent-preview" style={{ background: `linear-gradient(145deg, ${app.color}55, #172334)` }}><AppGlyph app={app} size={36} /><small>{app.name}</small></span>
                    <span className="recent-app-name">{app.name}</span>
                  </button>
                  <button className="recent-close" onClick={() => closeApp(id)} aria-label={`Cerrar ${app.name}`}>✕</button>
                </article>;
              })}</div>}
          </section>}
          {keyboardVisible && virtualKeyboardEnabled && !locked && <div className={`virtual-keyboard keyboard-${keyboardTheme} keyboard-${keyboardLayout}`} onMouseDown={(event) => { event.preventDefault(); keyboardPointer.current = true; }} onMouseUp={() => { keyboardPointer.current = false; }}><div className="virtual-keyboard-top"><span>Custom Key</span><button onClick={() => { setKeyboardVisible(false); keyboardTarget.current?.blur(); }}>⌄</button></div>{(keyboardLayout === "compact" ? ["1234567890","qwertyuiop","asdfghjkl","⇧zxcvbnm⌫"] : ["1234567890","qwertyuiop","asdfghjkl","⇧zxcvbnm⌫"]).map((row,index)=><div className="virtual-key-row" key={index}>{Array.from(row).map((key,i)=><button key={key+i} onClick={() => { const target=keyboardTarget.current; if(!target) return; const start=target.selectionStart ?? target.value.length; const end=target.selectionEnd ?? start; let next=target.value; let cursor=start; if(key==="⌫"){ if(start===end && start>0){next=next.slice(0,start-1)+next.slice(end);cursor=start-1;}else{next=next.slice(0,start)+next.slice(end);cursor=start;} }else if(key==="⇧"){setKeyboardLayout((v)=>v==="standard"?"compact":"standard");return;}else{next=next.slice(0,start)+key+next.slice(end);cursor=start+key.length;} const setter=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(target),"value")?.set; setter?.call(target,next); target.dispatchEvent(new Event("input",{bubbles:true})); target.setSelectionRange(cursor,cursor); target.focus(); }}>{key}</button>)}</div>)}<div className="virtual-key-row"><button className="keyboard-wide" onClick={()=>{const t=keyboardTarget.current;if(!t)return;const p=t.selectionStart??t.value.length;const setter=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(t),"value")?.set;setter?.call(t,t.value.slice(0,p)+" "+t.value.slice(t.selectionEnd??p));t.dispatchEvent(new Event("input",{bubbles:true}));t.focus();}}>Espacio</button><button onClick={()=>{const t=keyboardTarget.current;if(!t)return;const setter=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(t),"value")?.set;setter?.call(t,t.value+"\\n");t.dispatchEvent(new Event("input",{bubbles:true}));t.focus();}}>↵</button></div></div>}
          <div className="system-nav"><button onClick={() => { minimizeActiveApp(); setRecentsOpen(false); setDrawerOpen(false); setShadeOpen(false); }} aria-label="Inicio">●</button><button onClick={showRecents} aria-label="Aplicaciones recientes" aria-expanded={recentsOpen}>▢</button><button onClick={() => setLocked(!locked)} aria-label="Bloquear dispositivo">‹</button></div>
        </div>
      </div>
    </main>
  );
}

export default App;