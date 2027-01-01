import { CSSProperties, JSX } from "react";

interface ProjectProps {
  image?: string;
  title: string;
  description: string;
  badges: string[];
  status: string;
  link?: string;
  /** Several destinations: the card stays plain and lists these links instead (links can't nest). */
  links?: { label: string; href: string }[];
  tint?: string;
  /** Set when the cover also exists as "<name>-640.webp", so small cards get the smaller file. */
  hasSmallImage?: boolean;
}

const statusColor = (s: string) =>
  s === "Published" || s === "Personal use"
    ? "var(--ok)"
    : s === "In Progress"
      ? "var(--warn)"
      : "var(--note)";

const Project = ({
  image,
  title,
  description,
  badges,
  status,
  link,
  links,
  tint = "#a8b0a0",
  hasSmallImage = false,
}: ProjectProps): JSX.Element => {
  const cardStyle: CSSProperties = {
    textDecoration: "none",
    border: "1px solid var(--line)",
    borderRadius: 16,
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
    background: "var(--bg)",
    transition: "transform .18s, box-shadow .18s, border-color .18s",
  };

  const content = (
    <>
      <div
        aria-hidden="true"
        style={{
          position: "relative",
          aspectRatio: "16/9",
          backgroundColor: tint,
          display: "flex",
          alignItems: "flex-end",
          padding: 14,
        }}
      >
        {image && (
          // A real <img> (not a CSS background) so offscreen covers load lazily.
          <img
            src={`/images/${image}`}
            srcSet={
              hasSmallImage
                ? `/images/${image.replace(/\.webp$/, "-640.webp")} 640w, /images/${image} 1280w`
                : undefined
            }
            sizes={hasSmallImage ? "(max-width: 640px) calc(100vw - 48px), 500px" : undefined}
            alt=""
            loading="lazy"
            decoding="async"
            width={1280}
            height={720}
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
          />
        )}
        <span
          style={{
            position: "relative",
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 11,
            color: "var(--on-lime)",
            background: "rgba(255,255,255,0.82)",
            padding: "3px 8px",
            borderRadius: 5,
          }}
        >
          {title}
        </span>
      </div>

      <div style={{ padding: "18px 18px 20px" }}>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "6px 10px",
          }}
        >
          <h3
            style={{
              fontFamily: "'Space Grotesk', system-ui, sans-serif",
              fontSize: 17,
              fontWeight: 600,
              letterSpacing: "-0.01em",
              margin: 0,
              minWidth: 0,
              color: "var(--ink)",
            }}
          >
            {title}
          </h3>
          <span
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 11,
              color: statusColor(status),
              border: `1px solid ${statusColor(status)}`,
              padding: "2px 7px",
              borderRadius: 20,
              whiteSpace: "nowrap",
              flexShrink: 0,
            }}
          >
            {status}
          </span>
        </div>

        <p style={{ fontSize: 14, lineHeight: 1.55, color: "var(--muted)", margin: "9px 0 0" }}>
          {description}
        </p>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 14 }}>
          {badges.map((b) => (
            <span
              key={b}
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 11,
                color: "var(--muted)",
                background: "var(--chip)",
                padding: "3px 8px",
                borderRadius: 5,
              }}
            >
              {b}
            </span>
          ))}
        </div>

        {links && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 20px", marginTop: 14 }}>
            {links.map(({ label, href }) => (
              <a
                key={href}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  minHeight: 24,
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 12,
                  color: "var(--ink)",
                  textDecoration: "none",
                }}
              >
                <span style={{ borderBottom: "2px solid var(--lime)", paddingBottom: 1 }}>
                  {label}
                  <span className="sr-only"> ({title})</span>
                  <span aria-hidden="true" style={{ fontSize: 10 }}> ↗</span>
                </span>
              </a>
            ))}
          </div>
        )}
      </div>
    </>
  );

  // Only cards with a single link are links; the rest are plain cards (no "#" link, no hover lift).
  if (!link || links) return <div style={cardStyle}>{content}</div>;

  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      style={cardStyle}
      onMouseEnter={(e) => {
        const el = e.currentTarget;
        el.style.transform = "translateY(-3px)";
        el.style.boxShadow = "0 14px 30px -16px var(--shadow)";
        el.style.borderColor = "var(--line-strong)";
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget;
        el.style.transform = "";
        el.style.boxShadow = "";
        el.style.borderColor = "var(--line)";
      }}
    >
      {content}
    </a>
  );
};

export default Project;
