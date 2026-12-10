import { useEffect, useState, type FormEvent } from "react";
import {
  createKismetGuestAuthBrowserClient,
  readKismetKidSid,
  useGuestSaves,
} from "@kismet-tech/sdk/react";
import { GuestLoginPanel } from "./GuestLoginPanel";
import { branding } from "../branding";
import { brand, collection } from "../site";

export const savesConfig = {
  collectionSlug: collection || "starter",
  signedOutHearts: "keep-on-device" as const,
};
const auth = createKismetGuestAuthBrowserClient();

function message(error: unknown) {
  switch ((error as { code?: string })?.code) {
    case "CANONICAL_SESSION_REQUIRED":
      return "Your secure session is starting. Try again in a moment.";
    case "RATE_LIMITED":
      return "Please wait a moment before requesting another code.";
    case "GUEST_AUTH_UNCONFIGURED":
      return "Guest sign-in is being set up for this site. Please try again later.";
    default:
      return "We couldn’t complete that request. Please try again.";
  }
}

const returnKey = "marketplace.google.return";

export function GoogleReturn({ fragment }: { fragment: URLSearchParams }) {
  const [error, setError] = useState("");
  useEffect(() => {
    const previous = sessionStorage.getItem(returnKey);
    sessionStorage.removeItem(returnKey);
    const destination = new URL(previous || "/", location.origin);
    const code = fragment.get("kismet_auth_code");
    const state = fragment.get("state");
    if (!code || !state) {
      setError(fragment.get("kismet_auth_error") === "cancelled"
        ? "Google sign-in was cancelled." : "Google sign-in could not be completed.");
      return;
    }
    auth.completeGoogle({ code, state }).then(() => {
      location.replace(destination.origin === location.origin ? destination.href : "/");
    }).catch((cause) => setError(message(cause)));
  }, [fragment]);
  return <main>
    <h1>Guest sign-in</h1>
    <p role="status">{error || "Completing Google sign-in…"}</p>
    {error && <a href="/">Return to {brand}</a>}
  </main>;
}

function AccountPanel({
  signedIn,
  close,
}: {
  signedIn: boolean;
  close: () => void;
}) {
  const [email, setEmail] = useState(""),
    [code, setCode] = useState("");
  const [challenge, setChallenge] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function googleSignIn() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const result = await auth.startGoogle();
      sessionStorage.setItem(returnKey, location.pathname + location.search);
      location.assign(result.authorizationUrl);
    } catch (cause) {
      setError(message(cause));
      setBusy(false);
    }
  }
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      if (signedIn) {
        await auth.logout();
        close();
        return;
      }
      const kidSid = readKismetKidSid();
      if (!kidSid) throw { code: "CANONICAL_SESSION_REQUIRED" };
      if (challenge) {
        await auth.verify(challenge, { kidSid, code });
        close();
      } else {
        const result = await auth.challenge({ email: email.trim(), kidSid });
        setChallenge(result.challengeId);
      }
    } catch (cause) {
      setError(
        challenge
          ? "We couldn’t verify that code. Try again or request a new one."
          : message(cause),
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <GuestLoginPanel
      open
      brandName={brand}
      brandLogoUrl={branding.logo}
      onClose={close}
    >
      <form onSubmit={submit}>
        <h3>
          {signedIn
            ? "Your account"
            : challenge
              ? "Check your email"
              : "Guest sign-in"}
        </h3>
        {!signedIn && !challenge && process.env.NEXT_PUBLIC_GOOGLE_SIGN_IN === "true" && (
          <button className="google-sign-in" type="button" onClick={googleSignIn} disabled={busy}>
            Continue with Google
          </button>
        )}
        {signedIn ? (
          <a href="/search?saved=1">View saved homes</a>
        ) : challenge ? (
          <>
            <p>Enter the six-digit code sent to {email}.</p>
            <label>
              Verification code
              <input
                key="code"
                autoFocus
                required
                autoComplete="one-time-code"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </label>
          </>
        ) : (
          <label>
            Email address
            <input
              key="email"
              autoFocus
              required
              autoComplete="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
        )}
        {error && <p role="alert">{error}</p>}
        <button type="submit" disabled={busy}>
          {busy
            ? "Please wait…"
            : signedIn
              ? "Sign out"
              : challenge
                ? "Verify and sign in"
                : "Email me a code"}
        </button>
        {challenge && !signedIn && (
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setChallenge("");
              setCode("");
              setError("");
            }}
          >
            Use another email or request a new code
          </button>
        )}
      </form>
    </GuestLoginPanel>
  );
}

export function GuestAccountButton() {
  const [open, setOpen] = useState(false);
  const { guestSavesSnapshot } = useGuestSaves(savesConfig);
  return (
    <>
      <button
        type="button"
        className="account-trigger"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        {guestSavesSnapshot.signedIn ? "Account" : "Sign in"}
      </button>
      {open && (
        <AccountPanel
          signedIn={guestSavesSnapshot.signedIn}
          close={() => setOpen(false)}
        />
      )}
    </>
  );
}
