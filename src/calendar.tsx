import { useState } from "react";
import { evaluateVacationRentalStaySelection } from "@kismet-tech/sdk/react";
import type { VacationRentalCalendar } from "@kismet-tech/sdk/contracts";

export function dateKey(d: Date) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export function dateLabel(day?: string) {
  return day
    ? new Date(day + "T12:00:00").toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
      })
    : "";
}
export type Dates = { checkIn?: string; checkOut?: string };
export function Calendar({
  dates,
  change,
  calendar,
  months = 1,
}: {
  dates: Dates;
  change: (value: Dates) => void;
  calendar?: VacationRentalCalendar;
  months?: number;
}) {
  const today = dateKey(new Date());
  const start =
    calendar?.meta.start && calendar.meta.start > today
      ? calendar.meta.start
      : today;
  const [anchor, setAnchor] = useState(
    () =>
      new Date(
        ((dates.checkIn &&
        dates.checkIn >= start &&
        (!calendar || dates.checkIn <= calendar.meta.end)
          ? dates.checkIn
          : undefined) ||
          calendar?.data.find(
            (n) => n.available && n.checkInAllowed && n.date >= start,
          )?.date ||
          start) + "T12:00:00",
      ),
  );
  const first = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  const byDay = new Map(calendar?.data.map((n) => [n.date, n]));
  const choosingEnd = Boolean(dates.checkIn && !dates.checkOut);
  function disabled(key: string) {
    if (key < start || (calendar && !byDay.has(key))) return true;
    if (!calendar) return false;
    if (choosingEnd && key > dates.checkIn!) {
      return !evaluateVacationRentalStaySelection(calendar, {
        checkIn: dates.checkIn!,
        checkOut: key,
        guests: 1,
      }).valid;
    }
    return (
      !byDay.get(key)?.available || byDay.get(key)?.checkInAllowed === false
    );
  }
  return (
    <section className="calendar" aria-label="Stay dates">
      <div className="cal-nav">
        <button
          type="button"
          aria-label="Previous month"
          disabled={dateKey(first).slice(0, 7) <= start.slice(0, 7)}
          onClick={() =>
            setAnchor(new Date(first.getFullYear(), first.getMonth() - 1, 1))
          }
        >
          ‹
        </button>
        <b>{choosingEnd ? "Choose checkout" : "Choose check-in"}</b>
        <button
          type="button"
          aria-label="Next month"
          disabled={Boolean(
            calendar &&
            dateKey(first).slice(0, 7) >= calendar.meta.end.slice(0, 7),
          )}
          onClick={() =>
            setAnchor(new Date(first.getFullYear(), first.getMonth() + 1, 1))
          }
        >
          ›
        </button>
      </div>
      <div className="months">
        {Array.from({ length: months }, (_, i) => {
          const month = new Date(first.getFullYear(), first.getMonth() + i, 1);
          return (
            <div key={month.toISOString()}>
              <h3>
                {month.toLocaleDateString(undefined, {
                  month: "long",
                  year: "numeric",
                })}
              </h3>
              <div className="days">
                {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((w) => (
                  <small key={w}>{w}</small>
                ))}
                {Array.from({ length: month.getDay() }, (_, j) => (
                  <i key={"gap" + j} />
                ))}
                {Array.from(
                  {
                    length: new Date(
                      month.getFullYear(),
                      month.getMonth() + 1,
                      0,
                    ).getDate(),
                  },
                  (_, j) => {
                    const key = dateKey(
                        new Date(month.getFullYear(), month.getMonth(), j + 1),
                      ),
                      rate = byDay.get(key)?.nightlyRate;
                    return (
                      <button
                        type="button"
                        key={key}
                        aria-label={key}
                        disabled={disabled(key)}
                        aria-pressed={
                          key === dates.checkIn || key === dates.checkOut
                        }
                        className={
                          dates.checkIn &&
                          dates.checkOut &&
                          key > dates.checkIn &&
                          key < dates.checkOut
                            ? "in-range"
                            : ""
                        }
                        onClick={() =>
                          change(
                            choosingEnd && key > dates.checkIn!
                              ? { checkIn: dates.checkIn, checkOut: key }
                              : { checkIn: key, checkOut: undefined },
                          )
                        }
                      >
                        {j + 1}
                        {rate && (
                          <small>
                            {new Intl.NumberFormat(undefined, {
                              style: "currency",
                              currency: rate.currency,
                              maximumFractionDigits: 0,
                            }).format(rate.amountMinor / 100)}
                          </small>
                        )}
                      </button>
                    );
                  },
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div className="cal-foot">
        <span>
          {dateLabel(dates.checkIn)}
          {dates.checkIn && " – "}
          {dateLabel(dates.checkOut)}
        </span>
        <button
          type="button"
          onClick={() => change({ checkIn: undefined, checkOut: undefined })}
        >
          Clear dates
        </button>
      </div>
    </section>
  );
}
