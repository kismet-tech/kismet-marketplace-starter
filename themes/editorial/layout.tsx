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
  feature,
}: ResultsLayoutProps) {
  return (
    <>
      {feature && (
        <a className="editorial-cover" href={feature.href}>
          <img src={feature.photo} alt="" />
          <span>{feature.name}</span>
        </a>
      )}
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
