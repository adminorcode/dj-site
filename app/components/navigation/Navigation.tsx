'use client';

import { useRef, useState } from 'react';

export function Navigation({ artist }: { artist: string }) {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  return <nav className="cosmicNav wrap" aria-label="Navegação principal" onKeyDown={(event) => { if (event.key === 'Escape' && open) { setOpen(false); toggle.current?.focus(); } }}>
    <a className="cosmicNavLogo" href="#top" onClick={() => setOpen(false)}>{artist}</a>
    <button ref={toggle} className="navToggle" type="button" aria-expanded={open} aria-controls="cosmic-menu" onClick={() => setOpen(!open)}>{open ? 'Fechar' : 'Menu'}</button>
    <div id="cosmic-menu" className={'cosmicNavLinks' + (open ? ' isOpen' : '')}>
      <a onClick={() => setOpen(false)} href="#music">Music</a><a onClick={() => setOpen(false)} href="#about">About</a><a onClick={() => setOpen(false)} href="#gallery">Gallery</a><a onClick={() => setOpen(false)} href="#contact">Contact</a><a onClick={() => setOpen(false)} href="/presskit">Press kit ↗</a>
    </div>
  </nav>;
}
