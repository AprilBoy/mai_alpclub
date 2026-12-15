import ClubVkLink from "./ClubVkLink";

export default function Footer() {
  return (
    <footer
      style={{
        backgroundColor: "var(--c-navy-dark)",
        borderTop: "1px solid rgba(117,181,208,0.1)",
        padding: "32px var(--gutter) calc(32px + env(safe-area-inset-bottom))",
      }}
    >
      <div
        style={{
          maxWidth: "1320px",
          margin: "0 auto",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "16px",
        }}
      >
        <span
          style={{
            fontFamily: "var(--font-main)",
            fontWeight: 700,
            fontSize: "14px",
            color: "#fff",
            textTransform: "uppercase",
            letterSpacing: "0.14em",
          }}
        >
          Альпклуб МАИ
        </span>

        <span
          style={{
            fontFamily: "var(--font-main)",
            fontSize: "12px",
            color: "rgba(117,181,208,0.35)",
          }}
        >
          © {new Date().getFullYear()} Альпинистская секция МАИ
        </span>

        <ClubVkLink />
      </div>
    </footer>
  );
}
