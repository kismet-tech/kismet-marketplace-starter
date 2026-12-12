"use client";
import React, { type ComponentProps } from "react";
import { AgentEntryRow } from "@kismet-tech/sdk/react";

const socialPaths = {
  Facebook:
    "M14 22v-8h2.7l.4-3H14V9.1c0-.9.3-1.5 1.6-1.5H17V5a19 19 0 0 0-2.3-.1c-2.4 0-4 1.5-4 4.1v2H8v3h2.7v8A10 10 0 1 1 14 22Z",
  LinkedIn:
    "M20.5 2h-17A1.5 1.5 0 0 0 2 3.5v17A1.5 1.5 0 0 0 3.5 22h17a1.5 1.5 0 0 0 1.5-1.5v-17A1.5 1.5 0 0 0 20.5 2ZM8 19H5V9h3ZM6.5 7.8a1.7 1.7 0 1 1 0-3.4 1.7 1.7 0 0 1 0 3.4ZM19 19h-3v-5c0-1.2-.4-2-1.5-2s-1.8.9-1.8 2v5h-3V9h2.9v1.4c.6-1 1.5-1.6 2.9-1.6 2.4 0 3.5 1.6 3.5 4.4Z",
  YouTube:
    "M22 7.3a2.8 2.8 0 0 0-2-2C18.2 4.8 12 4.8 12 4.8s-6.2 0-8 .5a2.8 2.8 0 0 0-2 2 29 29 0 0 0 0 9.4 2.8 2.8 0 0 0 2 2c1.8.5 8 .5 8 .5s6.2 0 8-.5a2.8 2.8 0 0 0 2-2 29 29 0 0 0 0-9.4ZM10 15.3V8.7l5.7 3.3Z",
  Pinterest:
    "M12 2a10 10 0 0 0-3.6 19.3c-.1-.8-.1-1.9.1-2.7l1.3-5.5s-.3-.7-.3-1.7c0-1.6.9-2.8 2-2.8.9 0 1.4.7 1.4 1.6 0 1-.7 2.5-1.1 4-.3 1.2.6 2.1 1.8 2.1 2.1 0 3.7-2.2 3.7-5.4 0-2.8-2-4.7-4.9-4.7-3.3 0-5.2 2.5-5.2 5 0 1 .4 2.1.9 2.7.1.1.1.3.1.4l-.4 1.4c0 .3-.2.4-.5.3-1.6-.8-2.5-2.9-2.5-4.8 0-3.9 2.9-7.4 8.2-7.4 4.3 0 7.6 3.1 7.6 7.1 0 4.3-2.7 7.8-6.5 7.8-1.3 0-2.5-.7-2.9-1.5l-.8 2.9c-.2.9-.8 1.9-1.2 2.6A10 10 0 1 0 12 2Z",
};
type Link = { label: string; href: string };
export interface FooterSettings {
  social?: { platform: keyof typeof socialPaths; href: string }[];
  contact?: Link[];
  legal?: Link[];
}
export interface FooterProps {
  name: string;
  region: string;
  year: number;
  logo?: string;
  settings?: FooterSettings;
  entry: ComponentProps<typeof AgentEntryRow>["entry"] | null;
}

export function Footer({
  name,
  region,
  year,
  logo,
  settings = {},
  entry,
}: FooterProps) {
  return (
    <footer className="market-footer">
      <div className="footer-columns">
        <div className="footer-identity">
          <a className="brand" href="/">
            {logo ? <img src={logo} alt={name} /> : name}
          </a>
          <p>{region}</p>
          {!!settings.social?.length && (
            <nav aria-label="Social profiles" className="footer-social">
              {settings.social.map(({ platform, href }) => (
                <a
                  key={platform}
                  href={href}
                  title={platform}
                  aria-label={platform}
                  rel="me noopener noreferrer"
                  target="_blank"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    width="19"
                    height="19"
                    fill="currentColor"
                  >
                    <path fillRule="evenodd" d={socialPaths[platform]} />
                  </svg>
                </a>
              ))}
            </nav>
          )}
        </div>
        <nav aria-label="Explore" className="footer-links">
          <h2>Explore</h2>
          <a href="/search">Find a home</a>
          <a href="/search?saved=1">Saved homes</a>
          <a href="/blog">Local guidebook</a>
        </nav>
        {!!settings.contact?.length && (
          <nav aria-label="Guest services" className="footer-links">
            <h2>Guest services</h2>
            {settings.contact.map((link) => (
              <a key={link.href} href={link.href}>
                {link.label}
              </a>
            ))}
          </nav>
        )}
        {entry && (
          <section className="footer-agents" aria-label="Agent storefronts">
            <h2><a href="/for-agents">Plan with an AI agent</a></h2>
            <AgentEntryRow entry={entry} markClassName="footer-agent" />
          </section>
        )}
      </div>
      <div className="footer-base">
        <span>
          © {year} {name}
        </span>
        {settings.legal?.map((link) => (
          <a key={link.href} href={link.href}>
            {link.label}
          </a>
        ))}
        <a className="footer-credit" href="https://kismet.travel/">
          Powered by Kismet
        </a>
      </div>
    </footer>
  );
}
