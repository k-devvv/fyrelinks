"use client";

import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";
import Brand from "./Brand";

// Only the logo and the light/dark switch for now. Add a menu here once there are several games.
export default function Navbar() {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  useEffect(() => {
    // The script in app/layout.tsx has already picked the theme.
    setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
  }, []);
  const next = theme === "dark" ? "light" : "dark";
  const toggleTheme = () => {
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("fyrelinkz-theme", next); } catch { /* storage blocked */ }
  };
  return <header className="site-header"><div className="masthead wrap"><Brand /><div className="header-actions"><button onClick={toggleTheme} className="theme-toggle" aria-label={`Switch to ${next} mode`} title={`Switch to ${next} mode`}>{theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}<span>{theme === "dark" ? "Light" : "Dark"}</span></button></div></div></header>;
}
