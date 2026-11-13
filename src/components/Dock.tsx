import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogShortcut,
  DialogTitle,
  DialogTrigger,
} from '@ui-sdk/react/dialog';
import { Menu, Search, X } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { navItems } from '../data/portfolio';
import { menuDialog, paletteDialog } from '../lib/overlays';
import { goTo } from '../lib/motion';

const Dock = () => {
  const [activeSection, setActiveSection] = useState('home');
  const linksRef = useRef<HTMLElement>(null);
  const pendingHash = useRef<string | null>(null);

  useEffect(() => {
    const sections = navItems
      .map((item) => document.querySelector(item.href))
      .filter((section): section is Element => Boolean(section));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: '-15% 0px -65% 0px', threshold: 0 },
    );
    sections.forEach((section) => observer.observe(section));

    const desktop = window.matchMedia('(min-width: 1024px)');
    const onBreakpoint = () => {
      if (desktop.matches) menuDialog.close();
    };
    desktop.addEventListener('change', onBreakpoint);
    return () => {
      observer.disconnect();
      desktop.removeEventListener('change', onBreakpoint);
    };
  }, []);

  // The indicator slides to the active link and follows layout changes.
  useLayoutEffect(() => {
    const links = linksRef.current;
    if (!links) return;
    const place = () => {
      const active = links.querySelector<HTMLElement>('[aria-current]');
      links.style.setProperty('--x', `${active?.offsetLeft ?? 0}px`);
      links.style.setProperty('--w', `${active?.offsetWidth ?? 0}px`);
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(links);
    return () => observer.disconnect();
  }, [activeSection]);

  return (
    <>
      <header className="dock">
        <div className="dock-bar">
          <a href="#home" className="dock-brand" aria-label="Dylan Boyza home">
            <svg viewBox="8 14 48 36" aria-hidden="true">
              <path d="M13 45V19C33 18 33 46 13 45ZM35 45V19C53 18 53 32.5 35 32C55 31.5 55 46 35 45Z" />
            </svg>
            dylan boyza
          </a>
          <nav
            ref={linksRef}
            className="dock-links"
            aria-label="Primary navigation"
          >
            <span className="dock-indicator" aria-hidden="true" />
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                aria-current={
                  activeSection === item.href.slice(1) ? 'location' : undefined
                }
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="dock-actions">
            <DialogTrigger
              controller={paletteDialog}
              shortcut="mod+k"
              className="dock-command"
              aria-label="Open command palette"
            >
              <Search size={15} aria-hidden="true" />
              <DialogShortcut className="dock-kbd" aria-hidden="true" />
            </DialogTrigger>
            <DialogTrigger
              controller={menuDialog}
              className="dock-menu"
              aria-label="Toggle navigation"
            >
              <Menu size={20} aria-hidden="true" />
            </DialogTrigger>
          </div>
        </div>
      </header>
      <Dialog
        controller={menuDialog}
        onOpenChangeComplete={(open) => {
          if (open || !pendingHash.current) return;
          goTo(pendingHash.current);
          pendingHash.current = null;
        }}
      >
        <DialogBackdrop className="overlay-backdrop" />
        <DialogContent className="menu-sheet">
          <div className="menu-head">
            <DialogTitle className="hud-label">Navigation</DialogTitle>
            <DialogClose className="icon-button" aria-label="Close navigation">
              <X size={20} aria-hidden="true" />
            </DialogClose>
          </div>
          <nav className="menu-links" aria-label="Mobile navigation">
            {navItems.map((item, index) => (
              <a
                key={item.href}
                href={item.href}
                aria-current={
                  activeSection === item.href.slice(1) ? 'location' : undefined
                }
                onClick={(event) => {
                  event.preventDefault();
                  pendingHash.current = item.href;
                  menuDialog.close();
                }}
              >
                <span aria-hidden="true">0{index + 1}</span>
                {item.label}
              </a>
            ))}
          </nav>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default Dock;
