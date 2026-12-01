import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#05070a",
          color: "#f3f5f7",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", gap: 24, marginBottom: 28 }}>
          {["#ffb020", "#ff4d8d", "#b07cff", "#2fd27a", "#3db8ff"].map((c) => (
            <div key={c} style={{ width: 54, height: 54, borderRadius: "50%", background: c }} />
          ))}
        </div>
        <div style={{ display: "flex", fontSize: 88, fontWeight: 800 }}>
          <span>Bolha&nbsp;</span>
          <span style={{ color: "#2fd27a" }}>BR</span>
        </div>
        <div style={{ fontSize: 30, color: "#9aa3ad", marginTop: 16 }}>
          O mapa dos influencers brasileiros, por nicho
        </div>
      </div>
    ),
    { ...size }
  );
}
