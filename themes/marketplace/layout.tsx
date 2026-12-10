import type { ReactNode } from "react";
export interface ResultsLayoutProps {
  title: string;
  detail: ReactNode;
  controls: ReactNode;
  children: ReactNode;
  feature?: { photo: string; name: string; href: string };
}
export function ResultsLayout({
  title,
  detail,
  controls,
  children,
}: ResultsLayoutProps) {
  return (
    <>
      <div className="results-head">
        <div>
          <h1>{title}</h1>
          {detail}
        </div>
        {controls}
      </div>
      {children}
    </>
  );
}
