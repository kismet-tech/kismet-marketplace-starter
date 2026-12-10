import { useLayoutEffect, useRef, useState, type FormEvent } from "react";
import type { VacationRentalCalendar } from "@kismet-tech/sdk/entities";
import { dateLabel } from "./calendar";
import type { Home } from "./model";

export function stayRates(
  calendar: VacationRentalCalendar,
  checkIn: string,
  checkOut: string,
) {
  const nights = calendar.data.filter(
    (n) => n.date >= checkIn && n.date < checkOut,
  );
  const totalMinor = nights.reduce(
    (sum, n) => sum + (n.nightlyRate?.amountMinor ?? 0),
    0,
  );
  return { nights, totalMinor };
}

interface CheckoutProps {
  home: Home;
  checkIn: string;
  checkOut: string;
  guests: number;
  rates: ReturnType<typeof stayRates>;
  currency: string | null;
  close: () => void;
}

export function DemoCheckout({
  home,
  checkIn,
  checkOut,
  guests,
  rates: { nights, totalMinor },
  currency,
  close,
}: CheckoutProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [step, setStep] = useState<"guest" | "review" | "complete">("guest");
  const [name, setName] = useState("Alex Morgan");
  const [email, setEmail] = useState("alex@example.com");
  const [reference, setReference] = useState("");
  useLayoutEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  useLayoutEffect(() => {
    heading.current?.focus({ preventScroll: true });
    dialog.current?.scrollTo(0, 0);
  }, [step]);
  function money(amount: number) {
    return currency
      ? new Intl.NumberFormat(undefined, {
          style: "currency",
          currency,
        }).format(amount / 100)
      : "Rate unavailable";
  }
  function review(e: FormEvent) {
    e.preventDefault();
    setStep("review");
  }
  return (
    <dialog
      className="checkout-sheet"
      ref={dialog}
      aria-labelledby="checkout-heading"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <div className="checkout-top">
        <strong>Demo checkout</strong>
        <button type="button" onClick={close} aria-label="Close checkout">
          ×
        </button>
      </div>
      <div className="checkout-content">
        <h2 id="checkout-heading" ref={heading} tabIndex={-1}>
          {step === "guest"
            ? "Guest details"
            : step === "review"
              ? "Review your stay"
              : "Demo booking complete"}
        </h2>
        <p className="muted">
          Simulation only. No reservation or charge will be made.
        </p>
        <div className="checkout-home">
          {home.hero && <img src={home.hero.url} alt="" />}
          <div>
            <strong>{home.name}</strong>
            <p>
              {dateLabel(checkIn)} – {dateLabel(checkOut)} · {nights.length}{" "}
              {nights.length === 1 ? "night" : "nights"}
            </p>
            <p>
              {guests} {guests === 1 ? "guest" : "guests"}
            </p>
          </div>
        </div>
        {step === "guest" && (
          <form onSubmit={review} className="checkout-form" autoComplete="off">
            <label>
              Guest name
              <input
                required
                maxLength={120}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label>
              Email
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <button className="primary" disabled={!name.trim()}>
              Review demo booking
            </button>
          </form>
        )}
        {step === "review" && (
          <>
            <p>
              {name} · {email}{" "}
              <button
                type="button"
                className="checkout-edit"
                onClick={() => setStep("guest")}
              >
                Edit
              </button>
            </p>
            <details className="checkout-nightly">
              <summary>Nightly rates</summary>
              {nights.map((n) => (
                <div key={n.date}>
                  <span>{dateLabel(n.date)}</span>
                  <span>
                    {n.nightlyRate && currency
                      ? money(n.nightlyRate.amountMinor)
                      : "Rate unavailable"}
                  </span>
                </div>
              ))}
            </details>
            <dl className="checkout-totals">
              <div>
                <dt>Nightly subtotal</dt>
                <dd>{money(totalMinor)}</dd>
              </div>
              <div>
                <dt>Demo taxes and fees</dt>
                <dd>{currency ? money(0) : "Waived"}</dd>
              </div>
              <div>
                <dt>Estimated demo total</dt>
                <dd>{money(totalMinor)}</dd>
              </div>
            </dl>
            <h3>Kismet Pay</h3>
            <div className="pc-payment-slot" data-kismet-pay-slot="" />
            <button
              type="button"
              className="primary"
              onClick={() => {
                setReference(
                  "DEMO-" + crypto.randomUUID().slice(0, 8).toUpperCase(),
                );
                setStep("complete");
              }}
            >
              Confirm demo booking
            </button>
          </>
        )}
        {step === "complete" && (
          <>
            <p>
              Demo reference <strong>{reference}</strong>
            </p>
            <button type="button" className="primary" onClick={close}>
              Back to the home
            </button>
          </>
        )}
      </div>
    </dialog>
  );
}
