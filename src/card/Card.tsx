import { type ElementType, type HTMLAttributes, type MouseEventHandler, type ReactNode } from "react";
import "../tokens.css";
import "./card.css";

export type CardProps = Omit<HTMLAttributes<HTMLElement>, "title" | "onClick"> & {
  /** Names what's on it. */
  title?: ReactNode;
  /** The title's level on the page. */
  level?: 2 | 3 | 4;
  /** A sentence or two under the title. */
  description?: ReactNode;
  /** At the end of the title: a Badge, or a Menu. */
  extra?: ReactNode;
  /** A picture or a preview at the top. */
  media?: ReactNode;
  /** Buttons at the bottom, with the main one last. */
  actions?: ReactNode;
  /** 16 on every side, or 24 for a table or a list of plain text. */
  padding?: "default" | "wide";
  /** Makes the whole card open this address. Needs a title. */
  href?: string;
  /** Your router's link component. Its props go in `linkProps`. */
  linkAs?: ElementType;
  linkProps?: Record<string, unknown>;
  /** Makes the whole card a button. Needs a title. */
  onClick?: MouseEventHandler<HTMLElement>;
  /** The element it's drawn as. */
  as?: "div" | "article" | "section" | "li";
  children?: ReactNode;
};

export function Card({ title, level = 3, description, extra, media, actions, padding = "default", href, linkAs, linkProps, onClick, as: Tag = "div", className, children, ...rest }: CardProps) {
  const Title = `h${level}` as "h3", Press = linkAs ?? (href !== undefined ? "a" : "button"), pressed = href !== undefined || linkAs || onClick;
  return (
    <Tag {...(rest as object)} className={className ? `crumb-card ${className}` : "crumb-card"} data-padding={padding === "wide" ? "wide" : undefined}>
      {media && <div className="crumb-card-media">{media}</div>}
      {(title || description || extra) && (
        <div className="crumb-card-head">
          <div className="crumb-card-words">
            {title && <Title className="crumb-card-title">{pressed ? <Press {...(Press === "button" ? { type: "button" } : { href })} {...linkProps} className="crumb-card-link" onClick={onClick}>{title}</Press> : title}</Title>}
            {description && <p className="crumb-card-text">{description}</p>}
          </div>
          {extra && <div className="crumb-card-extra">{extra}</div>}
        </div>
      )}
      {children && <div className="crumb-card-content">{children}</div>}
      {actions && <div className="crumb-card-actions">{actions}</div>}
    </Tag>
  );
}
