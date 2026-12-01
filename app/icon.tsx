import { ImageResponse } from "next/og";

export const size = { width: 512, height: 512 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#05070a",
        }}
      >
        <div
          style={{
            width: "72%",
            height: "72%",
            borderRadius: "50%",
            background: "#2fd27a",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 260,
            fontWeight: 800,
            color: "#05070a",
            fontFamily: "sans-serif",
          }}
        >
          B
        </div>
      </div>
    ),
    { ...size }
  );
}
