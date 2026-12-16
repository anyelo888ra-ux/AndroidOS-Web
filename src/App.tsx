import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";

type AppId = "settings" | "messages" | "phone" | "browser" | "photos" | "files" | "store" | "calendar" | "clock" | "calculator";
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
    store: <><path d="M9 20h30l-2 19H11Z" {...common} /><path d="m13 20 3-10h16l3 10M19 20v-3a5 5 0 0 1 10 0v3" {...common} /></>,
    calendar: <><rect x="8" y="11" width="32" height="29" rx="4" {...common} /><path d="M8 19h32M17 7v8M31 7v8M16 26h5M27 26h5M16 33h5" {...common} /></>,
    clock: <><circle cx="24" cy="24" r="16" {...common} /><path d="M24 14v11l8 5" {...common} /></>,
    calculator: <><rect x="10" y="7" width="28" height="34" rx="4" {...common} /><path d="M16 14h16v7H16zM17 28h2M25 28h2M33 28h.1M17 35h2M25 35h2M33 35h.1" {...common} /></>,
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
  { id: "store", name: "Tienda", icon: "🛍️", color: "#4388e8", description: "Catálogo de demostración" },
  { id: "calendar", name: "Calendario", icon: "🗓️", color: "#e16c62", description: "Organiza tus días" },
  { id: "clock", name: "Reloj", icon: "🕒", color: "#64748b", description: "Hora y temporizador" },
  { id: "calculator", name: "Calculadora", icon: "🧮", color: "#64748b", description: "Operaciones básicas" },
];

function App() {
  const [now, setNow] = useState(new Date());
  const [activeApp, setActiveApp] = useState<AppId | null>(null);
  const [openApps, setOpenApps] = useState<AppId[]>([]);
  const [recentsOpen, setRecentsOpen] = useState(false);
  const [minimizingApp, setMinimizingApp] = useState<AppId | null>(null);
  const [closingApps, setClosingApps] = useState<AppId[]>([]);
  const [closingVisibleApp, setClosingVisibleApp] = useState<AppId | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [shadeOpen, setShadeOpen] = useState(false);
  const [locked, setLocked] = useState(false);
  const [wifi, setWifi] = useState(true);
  const [bluetooth, setBluetooth] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [brightness, setBrightness] = useState(82);
  const [query, setQuery] = useState("");
  const [calc, setCalc] = useState("");
  const [browserQuery, setBrowserQuery] = useState("");
  const [browserUrl, setBrowserUrl] = useState("https://www.bing.com/search?q=");
  const [browserHistory, setBrowserHistory] = useState<string[]>(["https://www.bing.com/search?q="]);
  const [browserHistoryIndex, setBrowserHistoryIndex] = useState(0);
  const [browserReload, setBrowserReload] = useState(0);
  const [notice, setNotice] = useState("AndroidOS Web está listo para explorar.");

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const time = now.toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" });
  const date = now.toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long" });
  const visibleApps = useMemo(() => apps.filter((app) => app.name.toLowerCase().includes(query.toLowerCase())), [query]);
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
  };
  const browserBack = () => {
    if (browserHistoryIndex > 0) {
      const next = browserHistoryIndex - 1;
      setBrowserHistoryIndex(next);
      setBrowserUrl(browserHistory[next]);
      setBrowserQuery(browserHistory[next]);
    }
  };
  const browserForward = () => {
    if (browserHistoryIndex < browserHistory.length - 1) {
      const next = browserHistoryIndex + 1;
      setBrowserHistoryIndex(next);
      setBrowserUrl(browserHistory[next]);
      setBrowserQuery(browserHistory[next]);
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
        </div>;
      case "messages":
        return <div className="conversation-list">
          {["Alex · ¿Qué tal va el proyecto?", "Mamá · Acuérdate de revisar el calendario", "Grupo de amigos · ¡Nos vemos luego!"].map((line, i) => <button className="conversation" key={line} onClick={() => setNotice("Conversación de demostración seleccionada")}><span className="avatar">{["A", "M", "G"][i]}</span><div><b>{line.split(" · ")[0]}</b><small>{line.split(" · ")[1]}</small></div><time>{["12:42", "Ayer", "Lun"][i]}</time></button>)}
          <button className="primary-action" onClick={() => setNotice("Nuevo mensaje: función de demostración")}>＋ Nuevo mensaje</button>
        </div>;
      case "phone":
        return <div className="dialer"><div className="dial-display">••• ••• ••••</div><div className="dial-grid">{["1","2","3","4","5","6","7","8","9","*","0","#"].map((n) => <button key={n} onClick={() => setNotice("Marcador: " + n)}>{n}</button>)}</div><button className="call-button" onClick={() => setNotice("Las llamadas reales no están disponibles en esta simulación.")}>📞</button><small className="muted">Marcador visual · No realiza llamadas</small></div>;
      case "browser":
        return <div className="browser-demo browser-full">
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
      case "photos":
        return <div className="photo-grid">{["🌅","🌊","🌲","🏔️","🌆","🌸","🌌","🌻","🏝️"].map((emoji, i) => <div className={"photo-tile tile-" + i} key={i}>{emoji}</div>)}</div>;
      case "files":
        return <div className="file-list">{[["📁","Descargas"],["🖼️","Imágenes"],["🎵","Audio"],["📄","Documentos"],["📦","Archivos recientes"]].map(([icon, name]) => <button className="setting-row" key={name} onClick={() => setNotice(name + " está vacío en esta demo")}><span>{icon}</span><div><b>{name}</b><small>Carpeta local de ejemplo</small></div><i>›</i></button>)}</div>;
      case "store":
        return <div className="store-content"><h2>Descubre aplicaciones</h2><p className="muted">Catálogo ficticio para la demostración.</p>{[["🎨","Studio creativo","Personaliza tu espacio"],["🌤️","Clima","Consulta el tiempo"],["🎧","Música","Tu sonido favorito"]].map(([icon, name, desc]) => <div className="store-row" key={name}><span>{icon}</span><div><b>{name}</b><small>{desc}</small></div><button onClick={() => setNotice(name + " — próximamente")}>Ver</button></div>)}</div>;
      case "calendar":
        return <div className="calendar-demo"><h2>{now.toLocaleDateString("es", { month: "long", year: "numeric" })}</h2><div className="calendar-grid">{["L","M","X","J","V","S","D"].map((d) => <b key={d}>{d}</b>)}{Array.from({length: 35}, (_, i) => <span className={i + 1 === now.getDate() ? "today" : ""} key={i}>{i < 31 ? i + 1 : ""}</span>)}</div></div>;
      case "clock":
        return <div className="clock-demo"><div className="big-clock">{time}</div><p>{date}</p><div className="clock-card">⏱️ <b>Temporizador</b><span>Próximamente</span></div></div>;
      case "calculator":
        return <div className="calculator"><div className="calc-screen">{calc || "0"}</div><div className="calc-grid">{["7","8","9","÷","4","5","6","×","1","2","3","−","C","0",".","+","="].map((key) => <button className={["÷","×","−","+","="].includes(key) ? "calc-accent" : ""} key={key} onClick={() => { if (key === "C") setCalc(""); else if (key === "=") { try { const safe = calc.replaceAll("×","*").replaceAll("÷","/").replaceAll("−","-"); if (/^[0-9+*/.() -]+$/.test(safe)) setCalc(String(Function('"use strict";return (' + safe + ')')())); } catch { setCalc("Error"); } } else setCalc((v) => v + key); }}>{key}</button>)}</div></div>;
    }
  };

  return (
    <main className={darkMode ? "device-shell dark" : "device-shell light"}>
      <div className="device-frame" style={{ filter: `brightness(${0.65 + brightness / 285})` }}>
        <div className="wallpaper">
          <div className="status-bar"><span onClick={() => setShadeOpen(!shadeOpen)}>{time}</span><span onClick={() => setShadeOpen(!shadeOpen)}>◈ ᯤ ▰</span></div>
          {locked ? <div className="lock-screen"><div className="lock-time">{time}</div><div className="lock-date">{date}</div><div className="lock-hint">Desliza o pulsa para desbloquear</div><button className="unlock-button" onClick={() => setLocked(false)}>⌃</button></div> : <>
            <div className="home-content">
              <div className="weather-widget"><div><span className="weather-icon">☀️</span><b>24°</b><small>Clima despejado</small></div><span className="weather-place">Tu ubicación</span></div>
              <div className="home-clock"><strong>{time}</strong><span>{date}</span></div>
              <div className="home-icons">{apps.slice(0, 4).map((app) => <button className="home-app" key={app.id} onClick={() => open(app.id)}><AppGlyph app={app} /><small>{app.name}</small></button>)}</div>
              <button className="search-widget" onClick={() => open("browser")}><span>G</span> Buscar en Internet <span className="search-mic">🎙️</span></button>
              <div className="dock">{apps.slice(4, 8).map((app) => <button key={app.id} aria-label={app.name} onClick={() => open(app.id)}><AppGlyph app={app} size={42} /></button>)}</div>
            </div>
            <button className="drawer-handle" onClick={() => setDrawerOpen(!drawerOpen)} aria-label="Abrir aplicaciones"><span /></button>
          </>}
          {drawerOpen && !locked && <div className="drawer-panel"><div className="drawer-title">Todas las aplicaciones</div><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar aplicaciones" autoFocus /><div className="drawer-grid">{visibleApps.map((app) => <button className="home-app" key={app.id} onClick={() => open(app.id)}><AppGlyph app={app} size={46} /><small>{app.name}</small></button>)}</div></div>}
          {shadeOpen && <div className="shade-panel"><div className="shade-top"><span>{time}</span><button onClick={() => setShadeOpen(false)}>⌄</button></div><div className="quick-grid"><button className={wifi ? "quick-on" : ""} onClick={() => setWifi(!wifi)}>ᯤ<small>Internet</small></button><button className={bluetooth ? "quick-on" : ""} onClick={() => setBluetooth(!bluetooth)}>ᛒ<small>Bluetooth</small></button><button onClick={() => setDarkMode(!darkMode)}>◐<small>Tema</small></button><button onClick={() => setNotice("Modo avión: demostración")}>✈<small>Avión</small></button></div><div className="brightness-control">☀ <input aria-label="Brillo de pantalla" type="range" min="20" max="100" value={brightness} onChange={(e) => setBrightness(Number(e.target.value))} /></div><h3>Notificaciones</h3><div className="notification"><b>AndroidOS Web</b><p>{notice}</p><small>Ahora</small></div><button className="shade-settings" onClick={() => open("settings")}>⚙ Abrir ajustes</button></div>}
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
          <div className="system-nav"><button onClick={() => { minimizeActiveApp(); setRecentsOpen(false); setDrawerOpen(false); setShadeOpen(false); }} aria-label="Inicio">●</button><button onClick={showRecents} aria-label="Aplicaciones recientes" aria-expanded={recentsOpen}>▢</button><button onClick={() => setLocked(!locked)} aria-label="Bloquear dispositivo">‹</button></div>
        </div>
      </div>
      <div className="outside-caption"><span className="online-dot" /> ANDROIDOS WEB <span>PREVIEW 0.1</span></div>
    </main>
  );
}

export default App;