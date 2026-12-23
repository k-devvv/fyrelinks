"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search, Menu, X, ArrowUpRight, Sun, Moon } from "lucide-react";
import Brand from "./Brand";
export interface SearchRecord {
  title: string;
  href: string;
  topic: string;
  description: string;
}
const links = [["Games", "/"], ["Buying guides", "/buy"], ["AI guides", "/workflow"], ["News", "/news"], ["About", "/about"]];
export default function Navbar({
  records
}: {
  records: SearchRecord[];
}) {
  const path = usePathname();
  const [mobile, setMobile] = useState(false);
  const [query, setQuery] = useState("");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const mobileTrigger = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const close = () => {
    dialog.current?.close();
    trigger.current?.focus();
  };
  const open = () => {
    setQuery("");
    dialog.current?.showModal();
    input.current?.focus();
  };
  useEffect(() => {
    setMobile(false);
    dialog.current?.close();
  }, [path]);
  useEffect(() => {
    const saved = localStorage.getItem("fyrelinkz-theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const next = saved === "light" || saved === "dark" ? saved : prefersDark ? "dark" : "light";
    setTheme(next);
    document.documentElement.dataset.theme = next;
  }, []);
  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    localStorage.setItem("fyrelinkz-theme", next);
  };
  useEffect(() => {
    const handle = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (dialog.current?.open) {
          e.preventDefault();
          dialog.current.close();
        } else if (mobileTrigger.current?.getAttribute("aria-expanded") === "true") {
          mobileTrigger.current.click();
          mobileTrigger.current.focus();
        }
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (dialog.current?.open) dialog.current.close(); else {
          setQuery("");
          dialog.current?.showModal();
          requestAnimationFrame(() => input.current?.focus());
        }
      }
    };
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, []);
  const q = query.trim().toLowerCase();
  const results = (q ? records.filter(r => (r.title + " " + r.topic + " " + r.description).toLowerCase().includes(q)) : records.slice(0, 5)).slice(0, 8);
  return <header className="site-header"><div className="masthead wrap"><Brand /><div className="header-actions"><button onClick={toggleTheme} className="theme-toggle" aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`} title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}>{theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}<span>{theme === "dark" ? "Light" : "Dark"}</span></button><button ref={trigger} onClick={open} className="search-button" aria-label="Search FyreLinkz"><Search size={18} /><span>Search</span><kbd>Ctrl K</kbd></button><button ref={mobileTrigger} className="mobile-toggle" aria-label={mobile ? "Close menu" : "Open menu"} aria-expanded={mobile} aria-controls="main-navigation" onClick={() => setMobile(!mobile)}>{mobile ? <X /> : <Menu />}</button></div></div><div className="nav-border"><nav id="main-navigation" aria-label="Main navigation" className={`main-nav wrap ${mobile ? "is-open" : ""}`}>{links.map(([label, href]) => <Link key={href} href={href} aria-current={(href === "/" ? path === "/" : path.startsWith(href)) ? "page" : undefined}>{label}</Link>)}</nav></div>
 <dialog ref={dialog} className="search-dialog" aria-labelledby="search-title" onClick={e => {
      if (e.target === e.currentTarget) close();
    }} onClose={() => trigger.current?.focus()}><div className="search-dialog-top"><h2 id="search-title">Search</h2><button onClick={close} aria-label="Close search"><X /></button></div><label className="search-input"><Search size={20} /><input ref={input} autoFocus type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search games and guides" aria-label="Search games and guides" /></label><p className="eyebrow search-count" role="status">{q ? `${results.length} results` : "Good places to start"}</p><div className="search-results">{results.map(r => { const inside = <><span className="eyebrow">{r.topic}</span><strong>{r.title}</strong><ArrowUpRight size={20} /></>; return r.href.startsWith("/games/") ? <a key={r.href} href={r.href}>{inside}</a> : <Link key={r.href} href={r.href} onClick={close}>{inside}</Link>; })}{!results.length && <p className="empty-search">Nothing found. Try “tuk tuk”, “laptop” or “video”.</p>}</div><div className="search-hint">Esc to close · Tab to move between results</div></dialog></header>;
}
