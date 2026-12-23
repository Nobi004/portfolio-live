import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: "#101014",
          color: "#f2f2f0",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 30, letterSpacing: 2 }}>MD. MAHMUDUN NOBI / AI ENGINEER</div>
          <div style={{ fontSize: 68, lineHeight: 1.15, marginTop: 28 }}>
            I build AI systems and get them working for real clients.
          </div>
        </div>
        <div style={{ fontSize: 30, color: "#b9b9b4" }}>Agents · RAG · Document AI · Evals</div>
      </div>
    ),
    { ...size },
  );
}
