"use client";

import { useEffect, useState } from "react";
import { navigation } from "../lib/content";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 8);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <header className="site-header" data-scrolled={scrolled ? "true" : "false"}>
      <div className="header-bar">
        <div className="shell header-inner">
          <a className="brand" href="/" aria-label="MCPcop home">
            <img
              className="brand-mark"
              src="/mcpcop-logo.png"
              alt=""
              width={28}
              height={28}
              decoding="async"
            />
            <span className="brand-word">
              <span>MCP</span>
              <span className="brand-cop">cop</span>
            </span>
          </a>
          <nav className="section-nav" aria-label="Sections">
            {navigation.map(([id, text]) => (
              <a key={id} href={`/#${id}`}>
                {text}
              </a>
            ))}
          </nav>
          <a className="button button-ink header-action" href="/tester">
            Open tester
          </a>
        </div>
      </div>
    </header>
  );
}
