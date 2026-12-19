'use client';

import * as React from 'react';

/** Coordinates must come from the public projection. Never pass addresses or private stays. */
export type MapPoint = {
  kind: 'place' | 'home';
  name: string;
  lat: number;
  lng: number;
  /** Public price or unit label only. Never send a private rate. */
  label?: string;
  googlePlaceId?: string;
  /** Displayed by the site only. Use a decorative thumbnail sized to fill its container. */
  preview?: {
    image?: React.ReactNode;
    area?: string | undefined;
    detail?: string | undefined;
  };
};
export type MapAppearance = { look?: 'silver' | 'subtle' };
const channel = 'kismet-map/v1';
const host = 'https://maps.kismet.travel';

export function isMapPoint(point: MapPoint) {
  return (
    Number.isFinite(point.lat) &&
    Math.abs(point.lat) <= 85 &&
    Number.isFinite(point.lng) &&
    Math.abs(point.lng) <= 180
  );
}

export function placeDirections(point: MapPoint) {
  if (point.kind !== 'place' || !isMapPoint(point)) return;
  const coords = point.lat + ',' + point.lng;
  const google = new URLSearchParams({ api: '1', query: coords });
  if (point.googlePlaceId && /^[a-zA-Z0-9_-]+$/.test(point.googlePlaceId)) {
    google.set('query', point.name);
    google.set('query_place_id', point.googlePlaceId);
  }
  return {
    google: 'https://www.google.com/maps/search/?' + google,
    apple:
      'https://maps.apple.com/?' +
      new URLSearchParams({ ll: coords, q: point.name }),
  };
}

/** Only approximate coordinates and presentation labels cross the frame boundary. */
export function mapPayload(points: readonly MapPoint[]) {
  if (!points.length || points.length > 500 || !points.every(isMapPoint))
    return;
  return points.map((p) => ({
    kind: p.kind,
    lat: Number(p.lat.toFixed(p.kind === 'home' ? 3 : 4)),
    lng: Number(p.lng.toFixed(p.kind === 'home' ? 3 : 4)),
    ...(p.kind === 'home' && p.label ? { label: p.label.slice(0, 18) } : {}),
  }));
}

type PinPreview = {
  x: number;
  y: number;
  indices: number[];
  next: number;
  expandable: boolean;
};

function validPreview(data: PinPreview, count: number) {
  return (
    [data.x, data.y].every((n) => Number.isFinite(n) && n >= 0 && n <= 1) &&
    typeof data.expandable === 'boolean' &&
    Array.isArray(data.indices) &&
    data.indices.length > 0 &&
    data.indices.length <= count &&
    data.indices.every((i) => Number.isInteger(i) && i >= 0 && i < count) &&
    new Set(data.indices).size === data.indices.length &&
    data.indices.includes(data.next)
  );
}

const clipped: React.CSSProperties = {
  overflow: 'hidden',
  display: '-webkit-box',
  WebkitBoxOrient: 'vertical',
  WebkitLineClamp: 2,
  overflowWrap: 'anywhere',
  lineHeight: 1.25,
};

function MapHoverCard({
  anchor,
  points,
}: {
  anchor: PinPreview;
  points: readonly MapPoint[];
}) {
  if (!validPreview(anchor, points.length)) return null;
  const pins = anchor.indices.map((i) => points[i]!);
  const point = points[anchor.next]!;
  const homes = pins.filter((p) => p.kind === 'home');
  const places = pins.filter((p) => p.kind === 'place');
  const areas = [...new Set(homes.map((h) => h.preview?.area).filter(Boolean))];
  const counts = [
    homes.length &&
      homes.length + ' ' + (homes.length === 1 ? 'home' : 'homes'),
    places.length &&
      places.length + ' ' + (places.length === 1 ? 'place' : 'places'),
  ]
    .filter(Boolean)
    .join(' · ');
  const group = anchor.expandable;
  const heading = group ? (areas.length === 1 ? areas[0] : counts) : point.name;
  const line = group
    ? areas.length === 1
      ? counts
      : areas.join(', ') || places.map((p) => p.name).join(' · ')
    : [point.preview?.area, point.preview?.detail || point.label]
        .filter(Boolean)
        .join(' · ');
  const image = group
    ? pins.find((p) => p.preview?.image)?.preview?.image
    : point.preview?.image;
  const below = anchor.y < 0.5;
  const hint = group
    ? 'Zoom in to explore'
    : pins.length > 1
      ? (homes.length === pins.length
          ? 'Home '
          : places.length === pins.length
            ? 'Place '
            : 'Item ') +
        (anchor.indices.indexOf(anchor.next) + 1) +
        ' of ' +
        pins.length
      : point.kind === 'home'
        ? 'Home'
        : 'Local place';
  return (
    <div
      data-kismet-map-preview=""
      role="status"
      style={{
        pointerEvents: 'none',
        position: 'absolute',
        zIndex: 4,
        width: 'min(286px, calc(100% - 20px))',
        maxHeight: 'calc(50% - 32px)',
        left:
          'clamp(10px, calc(' + anchor.x * 100 + '% - 143px), 100% - 296px)',
        [below ? 'top' : 'bottom']:
          'calc(' + (below ? anchor.y : 1 - anchor.y) * 100 + '% + 27px)',
        boxSizing: 'border-box',
        background: '#fff',
        color: '#161616',
        padding: 10,
        display: 'flex',
        gap: 12,
        alignItems: 'center',
        borderRadius: 16,
        boxShadow: '0 4px 18px #0002, 0 0 0 1px #0001',
        textAlign: 'left',
        overflow: 'hidden',
        fontFamily: 'inherit',
      }}
    >
      {image && (
        <span
          style={{
            width: 76,
            height: 78,
            flexShrink: 0,
            overflow: 'hidden',
            borderRadius: 10,
            background: '#eee',
            display: 'block',
          }}
        >
          {image}
        </span>
      )}
      <div style={{ minWidth: 0, padding: '2px 3px' }}>
        <div
          style={{
            ...clipped,
            fontSize: 11,
            fontWeight: 500,
            color: '#606060',
            marginBottom: 4,
            WebkitLineClamp: 1,
          }}
        >
          {hint}
        </div>
        <div style={{ ...clipped, fontWeight: 650, fontSize: 15 }}>
          {heading}
        </div>
        {line && (
          <div
            style={{
              ...clipped,
              fontSize: 12,
              color: '#545454',
              marginTop: 4,
              WebkitLineClamp: 1,
            }}
          >
            {line}
          </div>
        )}
      </div>
    </div>
  );
}

export function KismetMapFrame({
  points,
  active = -1,
  expanded = false,
  propertySection = false,
  onSelect,
  onClose,
  fallback,
  look = 'silver',
  testOrigin,
}: {
  points: readonly MapPoint[];
  active?: number;
  expanded?: boolean;
  propertySection?: boolean;
  onSelect: (index: number) => void;
  onClose?: () => void;
  fallback: React.ReactNode;
  look?: 'silver' | 'subtle' | undefined;
  /** Local loopback preview only, ignored on deployed hosts. */
  testOrigin?: string | undefined;
}) {
  const [preview, setPreview] = React.useState<PinPreview>();
  const ref = React.useRef<HTMLIFrameElement>(null);
  const [phase, setPhase] = React.useState<'loading' | 'ready' | 'failed'>(
    'loading'
  );
  const [src, setSrc] = React.useState('');
  const handlers = React.useRef({ onSelect, onClose, active });
  React.useEffect(() => {
    handlers.current = { onSelect, onClose, active };
  });
  const payload = JSON.stringify(mapPayload(points));
  React.useEffect(() => {
    setPreview(undefined);
    if (!payload) {
      setPhase('failed');
      return;
    }
    const local =
      location.hostname === '127.0.0.1' || location.hostname === 'localhost';
    const origin =
      local && testOrigin && /^http:\/\/127\.0\.0\.1:\d{2,5}$/.test(testOrigin)
        ? testOrigin
        : host;
    const pins = JSON.parse(payload) as MapPoint[];
    let alive = true;
    let ready = false;
    const fail = () => {
      if (alive) {
        alive = false;
        setPhase('failed');
        setSrc('');
      }
    };
    const timer = window.setTimeout(fail, 10500);
    const receive = (e: MessageEvent) => {
      if (
        !alive ||
        e.origin !== origin ||
        !ref.current ||
        e.source !== ref.current.contentWindow ||
        e.data?.channel !== channel
      )
        return;
      const { event, index } = e.data;
      if (event === 'ready') {
        ready = true;
        window.clearTimeout(timer);
        setPhase('ready');
      }
      if (event === 'failed') fail();
      if (ready && event === 'preview' && validPreview(e.data, pins.length)) {
        const { x, y, indices, next, expandable } = e.data;
        setPreview({ x, y, indices, next, expandable });
      }
      if (event === 'previewEnd' || event === 'close' || event === 'select')
        setPreview(undefined);
      if (ready && event === 'close') handlers.current.onClose?.();
      if (
        ready &&
        event === 'select' &&
        Number.isInteger(index) &&
        index >= 0 &&
        index < pins.length
      )
        handlers.current.onSelect(index);
    };
    window.addEventListener('message', receive);
    setPhase('loading');
    setSrc(
      origin + '/v1/explore?parent=' + encodeURIComponent(location.origin)
    );
    return () => {
      alive = false;
      window.clearTimeout(timer);
      window.removeEventListener('message', receive);
    };
  }, [payload, look, expanded, testOrigin]);
  React.useEffect(() => {
    if (phase === 'ready' && src)
      ref.current?.contentWindow?.postMessage(
        { channel, event: 'focus', index: active },
        new URL(src).origin
      );
  }, [active, phase, src]);
  if (phase === 'failed') return <>{fallback}</>;
  return (
    <div
      data-section={propertySection ? 'map' : undefined}
      data-kismet-map-frame={phase}
      style={{
        position: 'relative',
        height: '100%',
        width: '100%',
        minHeight: 200,
      }}
    >
      {phase === 'loading' && (
        <span
          role="status"
          style={{ position: 'absolute', top: '45%', left: '40%' }}
        >
          Loading map…
        </span>
      )}
      {src && (
        <iframe
          ref={ref}
          key={JSON.stringify([payload, look, expanded, src])}
          title="Explore nearby places and homes"
          src={src}
          sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
          referrerPolicy="no-referrer"
          style={{
            border: 0,
            display: 'block',
            height: '100%',
            width: '100%',
            visibility: phase === 'ready' ? 'visible' : 'hidden',
          }}
          onLoad={(e) =>
            e.currentTarget.contentWindow?.postMessage(
              {
                channel,
                event: 'init',
                previews: true,
                pins: JSON.parse(payload!),
                look,
                expanded,
                active: handlers.current.active,
              },
              new URL(src).origin
            )
          }
        />
      )}
      {phase === 'ready' && preview && (
        <MapHoverCard anchor={preview} points={points} />
      )}
    </div>
  );
}

const reset: React.CSSProperties = {
  font: 'inherit',
  color: 'inherit',
  border: 0,
  padding: 0,
  margin: 0,
  background: 'transparent',
  cursor: 'pointer',
  textAlign: 'left',
};
const heading: React.CSSProperties = {
  fontWeight: 650,
  fontSize: 18,
  letterSpacing: '-.02em',
  lineHeight: 1.2,
};
const dialogBase: React.CSSProperties = {
  color: 'var(--ink,#171717)',
  background: 'var(--paper,white)',
  border: '1px solid var(--border,#ddd)',
  margin: 'auto',
  padding: 0,
  boxShadow: '0 10px 65px #0003',
};
const row: React.CSSProperties = {
  ...reset,
  display: 'flex',
  gap: 14,
  alignItems: 'center',
  textDecoration: 'none',
  padding: '15px 20px',
  width: '100%',
  boxSizing: 'border-box',
  borderTop: '1px solid var(--border,#ddd)',
};

function MapLogo({ brand }: { brand: 'google' | 'apple' | 'kismet' }) {
  if (brand === 'google')
    return (
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24">
        <path
          fill="#4285F4"
          d="M22.56 12.25c0-.73-.06-1.42-.19-2.09H12v3.96h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.75 3.27-7.96Z"
        />
        <path
          fill="#34A853"
          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z"
        />
        <path
          fill="#FBBC05"
          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84Z"
        />
        <path
          fill="#EA4335"
          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53Z"
        />
      </svg>
    );
  if (brand === 'apple')
    return (
      <svg
        aria-hidden="true"
        width="22"
        height="22"
        fill="currentColor"
        viewBox="0 0 24 24"
      >
        <path d="M17.05 12.54c.03 3.27 2.87 4.36 2.9 4.37-.03.08-.45 1.54-1.5 3.05-.9 1.31-1.84 2.61-3.31 2.64-1.45.03-1.92-.86-3.57-.86-1.66 0-2.17.83-3.54.89-1.42.05-2.5-1.42-3.41-2.72C2.76 17.24 1.35 12.37 3.25 9.08 4.19 7.44 5.87 6.4 7.7 6.37c1.4-.03 2.72.94 3.57.94.85 0 2.44-1.16 4.12-.99.71.03 2.68.29 3.95 2.15-.1.06-2.36 1.37-2.29 4.07zM14.33 4.56c.76-.92 1.27-2.2 1.13-3.47-1.09.04-2.41.73-3.2 1.65-.7.81-1.31 2.1-1.15 3.34 1.22.1 2.46-.62 3.22-1.52z" />
      </svg>
    );
  return (
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 627.43 627.43">
      <g transform="translate(-232.254,-226.285)" fill="#3C3B39">
        <path d="M 534.089844 420.179688 L 523.972656 413.472656 L 494.164063 283.933594 L 511.347656 279.980469 L 539.359375 401.726563 C 543.503906 401.375 547.488281 401.34375 551.296875 401.625 L 579.285156 279.980469 L 596.46875 283.933594 L 566.660156 413.472656 L 556.148438 420.097656 C 549.839844 418.6875 542.421875 418.714844 534.089844 420.179688 " />
        <path d="M 475.769531 442.171875 L 463.65625 441.425781 L 373.070313 344.144531 L 385.976563 332.128906 L 471.105469 423.554688 C 474.523438 421.179688 477.957031 419.15625 481.398438 417.496094 L 444.816406 298.15625 L 461.667969 292.992188 L 500.628906 420.078125 L 494.835938 431.074219 C 488.664063 433.003906 482.25 436.738281 475.769531 442.171875 " />
        <path d="M 425.394531 495.785156 L 298.308594 456.828125 L 303.472656 439.976563 L 422.914063 476.589844 C 424.683594 472.820313 426.648438 469.351563 428.800781 466.195313 L 337.445313 381.136719 L 349.460938 368.234375 L 446.738281 458.816406 L 447.222656 471.234375 C 442.84375 475.992188 439.15625 482.433594 436.257813 490.378906 " />
        <path d="M 289.90625 591.804688 L 285.949219 574.621094 L 407.691406 546.613281 C 407.34375 542.464844 407.3125 538.476563 407.59375 534.671875 L 285.949219 506.679688 L 289.90625 489.503906 L 419.441406 519.308594 L 426.066406 529.820313 C 424.65625 536.128906 424.683594 543.550781 426.148438 551.882813 L 419.441406 561.996094 " />
        <path d="M 350.109375 712.894531 L 338.097656 699.992188 L 429.523438 614.863281 C 427.144531 611.445313 425.125 608.011719 423.46875 604.570313 L 304.128906 641.152344 L 298.964844 624.300781 L 426.046875 585.34375 L 437.042969 591.132813 C 438.972656 597.304688 442.710938 603.71875 448.140625 610.199219 L 447.390625 622.3125 " />
        <path d="M 462.800781 787.660156 L 445.945313 782.492188 L 482.558594 663.054688 C 478.789063 661.285156 475.320313 659.320313 472.164063 657.171875 L 387.105469 748.523438 L 374.203125 736.511719 L 464.785156 639.226563 L 477.203125 638.746094 C 481.960938 643.125 488.402344 646.8125 496.347656 649.710938 L 501.753906 660.574219 " />
        <path d="M 580.59375 800.019531 L 552.582031 678.285156 C 548.414063 678.644531 544.449219 678.683594 540.632813 678.390625 L 512.648438 800.019531 L 495.46875 796.066406 L 525.273438 666.527344 L 535.789063 659.902344 C 542.097656 661.3125 549.515625 661.285156 557.847656 659.820313 L 567.964844 666.527344 L 597.773438 796.066406 " />
        <path d="M 630.269531 787.007813 L 591.3125 659.921875 L 597.105469 648.925781 C 603.269531 646.992188 609.6875 643.261719 616.167969 637.828125 L 628.28125 638.574219 L 718.863281 735.855469 L 705.960938 747.871094 L 620.832031 656.445313 C 617.414063 658.820313 613.980469 660.84375 610.542969 662.5 L 647.121094 781.84375 " />
        <path d="M 742.476563 711.765625 L 645.195313 621.183594 L 644.714844 608.765625 C 649.09375 604.007813 652.78125 597.566406 655.679688 589.621094 L 666.539063 584.214844 L 793.628906 623.171875 L 788.464844 640.023438 L 669.023438 603.410156 C 667.253906 607.179688 665.289063 610.648438 663.136719 613.804688 L 754.492188 698.863281 " />
        <path d="M 802.035156 590.5 L 672.496094 560.691406 L 665.871094 550.179688 C 667.28125 543.871094 667.253906 536.449219 665.789063 528.117188 L 672.496094 518.003906 L 802.035156 488.199219 L 805.988281 505.378906 L 684.242188 533.390625 C 684.59375 537.535156 684.625 541.523438 684.34375 545.328125 L 805.988281 573.320313 " />
        <path d="M 665.890625 494.65625 L 654.894531 488.863281 C 652.964844 482.695313 649.226563 476.28125 643.796875 469.800781 L 644.546875 457.6875 L 741.824219 367.105469 L 753.839844 380.007813 L 662.410156 465.136719 C 664.789063 468.554688 666.808594 471.988281 668.46875 475.429688 L 787.8125 438.847656 L 792.976563 455.699219 " />
        <path d="M 614.734375 441.253906 C 609.980469 436.878906 603.539063 433.1875 595.589844 430.292969 L 590.183594 419.425781 L 629.136719 292.339844 L 645.992188 297.507813 L 609.378906 416.945313 C 613.148438 418.714844 616.617188 420.679688 619.773438 422.828125 L 704.835938 331.476563 L 717.738281 343.492188 L 627.152344 440.773438 " />
      </g>
    </svg>
  );
}

export function PlaceMapActions({
  point,
  onExplore,
  children = 'Open in maps',
  className,
}: {
  point: MapPoint;
  onExplore?: () => void;
  children?: React.ReactNode;
  className?: string | undefined;
}) {
  const picker = React.useRef<HTMLDialogElement>(null);
  const destinations = placeDirections(point);
  if (!destinations) return null;
  return (
    <>
      <button
        type="button"
        className={className}
        style={
          className ? undefined : { ...reset, textDecoration: 'underline' }
        }
        aria-haspopup="dialog"
        onClick={() => picker.current?.showModal()}
      >
        {children}
      </button>
      <dialog
        aria-label={'Open ' + point.name + ' in maps'}
        ref={picker}
        style={{ ...dialogBase, borderRadius: 18, width: 'min(365px,92vw)' }}
      >
        <header
          style={{
            ...row,
            border: 0,
            cursor: 'default',
            justifyContent: 'space-between',
          }}
        >
          <strong style={heading}>{point.name}</strong>
          <button
            type="button"
            style={{ ...reset, fontSize: 24 }}
            aria-label="Close map options"
            onClick={() => picker.current?.close()}
          >
            ×
          </button>
        </header>
        {onExplore && (
          <button
            type="button"
            style={row}
            onClick={() => {
              picker.current?.close();
              onExplore();
            }}
          >
            <MapLogo brand="kismet" />
            Explore on Kismet
          </button>
        )}
        {(['google', 'apple'] as const).map((key) => (
          <a
            style={row}
            key={key}
            href={destinations[key]}
            target="_blank"
            rel="noreferrer"
            onClick={() => picker.current?.close()}
          >
            <MapLogo brand={key} />
            {key === 'google' ? 'Google Maps' : 'Apple Maps'}
          </a>
        ))}
      </dialog>
    </>
  );
}

/** The site retains its own heading, links and guest session. The map never navigates the parent. */
export function MapExplorer({
  points,
  title,
  initial = -1,
  onClose,
  action,
  fallback,
  testOrigin,
  look,
}: {
  points: readonly MapPoint[];
  title: string;
  initial?: number;
  onClose: () => void;
  action?: (point: MapPoint, index: number) => React.ReactNode;
  fallback?: React.ReactNode;
  testOrigin?: string | undefined;
  look?: 'silver' | 'subtle' | undefined;
}) {
  const [selected, setSelected] = React.useState(initial);
  const [filter, setFilter] = React.useState<'all' | 'place' | 'home'>('all');
  const [mobile, setMobile] = React.useState(false);
  const modal = React.useRef<HTMLDialogElement>(null);
  const list = React.useRef<HTMLDivElement>(null);
  const matches = points
    .map((p, i) => ({ p, i }))
    .filter(({ p }) => filter === 'all' || p.kind === filter);
  React.useEffect(() => {
    const dialog = modal.current!;
    const overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    const query = window.matchMedia('(max-width: 760px)');
    const size = () => setMobile(query.matches);
    size();
    query.addEventListener('change', size);
    dialog.showModal();
    return () => {
      query.removeEventListener('change', size);
      dialog.close();
      document.documentElement.style.overflow = overflow;
    };
  }, []);
  // Scroll after rendering the expanded card so its action is visible on mobile.
  React.useEffect(() => {
    if (selected < 0) return;
    list.current
      ?.querySelector('[data-row="' + selected + '"]')
      ?.scrollIntoView({ block: 'nearest' });
  }, [selected, mobile]);
  const pick = setSelected;
  return (
    <dialog
      ref={modal}
      aria-label={title + ' map'}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      style={{
        ...dialogBase,
        maxWidth: 'none',
        maxHeight: 'none',
        width: '100vw',
        height: '100dvh',
        border: 0,
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <header
          style={{
            ...row,
            cursor: 'default',
            justifyContent: 'space-between',
            border: 0,
            padding: '16px 20px',
          }}
        >
          <strong style={heading}>{title}</strong>
          <button
            type="button"
            style={{ ...reset, fontWeight: 600, minHeight: 36 }}
            onClick={onClose}
          >
            Close ×
          </button>
        </header>
        <div
          style={{
            display: 'flex',
            flexDirection: mobile ? 'column' : 'row',
            minHeight: 0,
            flex: 1,
            borderTop: '1px solid var(--border,#ddd)',
          }}
        >
          <div
            style={{
              position: 'relative',
              flex: mobile ? '1 1 52%' : '1 1 0',
              minWidth: 0,
              minHeight: 0,
              maxHeight: '100%',
              overflow: 'hidden',
            }}
            className="kismet-explorer-map"
          >
            <KismetMapFrame
              points={matches.map((m) => m.p)}
              testOrigin={testOrigin}
              active={matches.findIndex((m) => m.i === selected)}
              expanded
              look={look}
              onSelect={(index) => {
                const match = matches[index];
                if (match) pick(match.i);
              }}
              onClose={onClose}
              fallback={
                fallback ?? (
                  <p style={{ padding: 24 }}>
                    Map unavailable. You can still explore the list.
                  </p>
                )
              }
            />
          </div>
          <section
            style={{
              display: 'flex',
              flexDirection: 'column',
              flex: mobile ? '1 1 48%' : '0 0 min(400px,40vw)',
              maxWidth: '100%',
              minWidth: 0,
              minHeight: 0,
              overflow: 'hidden',
            }}
            className="kismet-explorer-list"
          >
            <div
              style={{
                display: 'flex',
                gap: 8,
                padding: '14px 16px',
                borderBottom: '1px solid var(--border,#ddd)',
              }}
            >
              {(['all', 'place', 'home'] as const).map((k) => {
                const count = points.filter(
                  (p) => k === 'all' || p.kind === k
                ).length;
                return count ? (
                  <button
                    type="button"
                    key={k}
                    style={{
                      ...reset,
                      borderRadius: 30,
                      padding: '9px 13px',
                      fontSize: 14,
                      background:
                        filter === k
                          ? 'var(--ink,#171717)'
                          : 'var(--secondary,#f2f2f2)',
                      color: filter === k ? 'var(--paper,#fff)' : 'inherit',
                    }}
                    aria-pressed={filter === k}
                    onClick={() => {
                      setFilter(k);
                      setSelected(-1);
                      list.current?.scrollTo(0, 0);
                    }}
                  >
                    {k === 'all' ? 'All' : k === 'place' ? 'Places' : 'Homes'}{' '}
                    {count}
                  </button>
                ) : null;
              })}
            </div>
            <div
              ref={list}
              style={{
                overflowY: 'auto',
                overscrollBehavior: 'contain',
                flex: 1,
                minHeight: 0,
              }}
            >
              {matches.map(({ p, i }, index) => (
                <div
                  key={i}
                  data-row={i}
                  style={{
                    borderBottom: '1px solid var(--border,#ddd)',
                    padding: '16px 20px',
                    background:
                      selected === i ? 'var(--secondary,#f3f3f3)' : undefined,
                  }}
                >
                  <button
                    type="button"
                    aria-pressed={selected === i}
                    style={{
                      ...reset,
                      fontWeight: 600,
                      display: 'flex',
                      width: '100%',
                      alignItems: 'center',
                      gap: 12,
                      lineHeight: 1.35,
                    }}
                    onClick={() => pick(i)}
                  >
                    <span
                      aria-hidden
                      style={{
                        borderRadius: '50%',
                        background: 'var(--ink,#171717)',
                        color: 'var(--paper,#fff)',
                        width: 28,
                        height: 28,
                        flexShrink: 0,
                        textAlign: 'center',
                        lineHeight: '28px',
                        fontSize: 14,
                      }}
                    >
                      {p.kind === 'home' ? '⌂' : index + 1}
                    </span>
                    {p.name}
                  </button>
                  {selected === i && (
                    <div
                      style={{
                        padding: '10px 0 0 40px',
                        fontSize: 15,
                        lineHeight: 1.45,
                      }}
                    >
                      {action?.(p, i)}
                      {p.kind === 'place' && (
                        <div style={{ marginTop: 8 }}>
                          <PlaceMapActions point={p} />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
              {matches.some(({ p }) => p.kind === 'home') && (
                <p style={{ padding: 20, opacity: 0.75, fontSize: 13 }}>
                  Home locations are approximate.
                </p>
              )}
            </div>
          </section>
        </div>
      </div>
    </dialog>
  );
}

type PublicGeo = { latitude: number; longitude: number };
/** Detail-page adapter. The listing's approximate pin is never a directions target. */
export function ManagedLocationMap({
  product,
  children,
  onAttractionSelect,
  testOrigin,
}: {
  product: {
    location?: { geo?: PublicGeo | null } | null | undefined;
    nearbyAttractions?:
      | readonly {
          name: string;
          geo?: PublicGeo | null | undefined;
          placeId?: string | null | undefined;
        }[]
      | undefined;
  };
  children: React.ReactNode;
  onAttractionSelect?: ((index: number) => void) | undefined;
  testOrigin?: string | undefined;
}) {
  const [selected, pick] = React.useState<number>();
  const home = product.location?.geo;
  if (!home) return <>{children}</>;
  const mapped = (product.nearbyAttractions ?? []).flatMap((p, index) => {
    if (!p.geo) return [];
    const point: MapPoint = {
      kind: 'place',
      name: p.name,
      lat: p.geo.latitude,
      lng: p.geo.longitude,
      ...(p.placeId ? { googlePlaceId: p.placeId } : {}),
    };
    return isMapPoint(point) ? [{ point, index }] : [];
  });
  const points: MapPoint[] = [
    ...mapped.map((m) => m.point),
    {
      kind: 'home',
      name: 'Approximate home location',
      lat: home.latitude,
      lng: home.longitude,
    },
  ];
  function open(i: number) {
    pick(i);
    const match = mapped[i];
    if (match) onAttractionSelect?.(match.index);
  }
  return (
    <div style={{ position: 'relative', height: 'clamp(340px,42vw,520px)' }}>
      <KismetMapFrame
        points={points}
        propertySection
        onSelect={open}
        testOrigin={testOrigin}
        fallback={
          <div style={{ height: '100%', overflow: 'auto' }}>{children}</div>
        }
      />
      <button
        type="button"
        style={{
          ...reset,
          position: 'absolute',
          left: 12,
          top: 12,
          padding: '11px 16px',
          background: '#fff',
          color: '#171717',
          borderRadius: 30,
          fontWeight: 600,
          boxShadow: '0 2px 10px #0002',
        }}
        onClick={() => open(-1)}
      >
        Explore map
      </button>
      {selected !== undefined && (
        <MapExplorer
          points={points}
          initial={selected}
          title="What’s nearby"
          onClose={() => pick(undefined)}
          testOrigin={testOrigin}
        />
      )}
    </div>
  );
}
