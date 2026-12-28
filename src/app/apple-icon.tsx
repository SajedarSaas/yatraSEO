import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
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
          background: "linear-gradient(135deg, #4f46e5 0%, #3730a3 100%)",
          borderRadius: 36,
          color: "#ffffff",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 96,
            fontWeight: 800,
            lineHeight: 1,
            letterSpacing: "-0.05em",
          }}
        >
          Y
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 6,
            fontSize: 20,
            fontWeight: 700,
            letterSpacing: "0.12em",
            color: "#c7d2fe",
          }}
        >
          SEO
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
