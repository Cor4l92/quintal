import "@fontsource-variable/grandstander/wght.css";
import "./estilo.css";
import { createRoot } from "react-dom/client";
import { App } from "./App";

createRoot(document.getElementById("raiz")!).render(<App />);
if (import.meta.env.PROD && "serviceWorker" in navigator) addEventListener("load", () => void navigator.serviceWorker.register("/sw.js").catch(() => {}));
// Pinça e toque longo não fazem nada: evita zoom e menus sem querer.
for (const ev of ["gesturestart", "contextmenu", "dblclick"]) document.addEventListener(ev, (e) => { if (!(e.target as HTMLElement).closest?.("input")) e.preventDefault(); });
