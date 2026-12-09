export default function Logo() {
  return (
    <div style={{ display: "grid", gap: 6, justifyItems: "center", color: "#111" }}>
      <div
        style={{
          width: 54,
          height: 54,
          background: "#c8ff00",
          border: "2px solid #111",
          boxShadow: "4px 4px 0 #111",
          display: "grid",
          placeItems: "center",
          fontWeight: 900,
          fontSize: 22,
        }}
      >
        پ
      </div>
      <div style={{ fontWeight: 900, fontSize: 28, letterSpacing: "-0.04em" }}>پازل</div>
      <div style={{ fontFamily: "ui-monospace, monospace", fontSize: 11, letterSpacing: "0.18em" }}>
        ADMIN
      </div>
    </div>
  );
}
