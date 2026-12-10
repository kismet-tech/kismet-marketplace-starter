import React, { useId } from "react";
import { GuestOverlay } from "./GuestOverlay";

/** First-party sign-in content backed by the host's same-origin BFF. */
export function GuestLoginPanel({
  open,
  brandName,
  brandLogoUrl,
  onClose,
  children,
}: {
  open: boolean;
  brandName: string;
  brandLogoUrl?: string | null;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const titleId = useId();
  return (
    <GuestOverlay
      open={open}
      onClose={onClose}
      labelledBy={titleId}
      className="kismet-guest-login"
    >
      <div className="kismet-guest-heading">
        <h2 id={titleId}>
          {brandLogoUrl ? (
            <img src={brandLogoUrl} alt={brandName} />
          ) : (
            brandName
          )}
        </h2>
        <button
          type="button"
          className="kismet-guest-close"
          aria-label="Close sign in"
          onClick={onClose}
        >
          ×
        </button>
      </div>
      {children}
    </GuestOverlay>
  );
}
