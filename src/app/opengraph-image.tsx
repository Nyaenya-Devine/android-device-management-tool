import { ImageResponse } from "next/og";

// Rendered at build time. The layout previously advertised /adm-logo.png as
// the share preview: a 512x512 square icon served against a
// summary_large_image card, which every scraper crops to 1.91:1 and therefore
// sliced the logo in half.
export const runtime = "edge";
export const alt = "Android Enterprise Fleet — secure device management console";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(180deg, #050507 0%, #0E0E11 55%, #050507 100%)",
          padding: "72px",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        {/* the same 16px integrity grid the console background uses */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "linear-gradient(to right, rgba(61,220,132,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(61,220,132,0.05) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: -140,
            left: "28%",
            width: 660,
            height: 380,
            borderRadius: "9999px",
            background: "radial-gradient(closest-side, rgba(61,220,132,0.22), transparent)",
          }}
        />

        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 18,
              height: 18,
              borderRadius: 9999,
              background: "#3DDC84",
              boxShadow: "0 0 24px rgba(61,220,132,0.9)",
            }}
          />
          <div
            style={{
              color: "#A8A6A1",
              fontFamily: "monospace",
              fontSize: 26,
              letterSpacing: 6,
              textTransform: "uppercase",
            }}
          >
            Android Enterprise · Fleet console
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ color: "#FFFDFA", fontSize: 84, fontWeight: 800, lineHeight: 1.02, letterSpacing: "-0.02em" }}>
            Android Enterprise Fleet
          </div>
          <div style={{ color: "#3DDC84", fontSize: 38, fontWeight: 600, lineHeight: 1.2 }}>
            Secure device management console
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ color: "#A8A6A1", fontSize: 26, maxWidth: 720, lineHeight: 1.4 }}>
            Explainable compliance posture, policy enforcement and remote
            operations with full audit logging.
          </div>
          <div
            style={{
              color: "#050507",
              background: "#3DDC84",
              borderRadius: 12,
              padding: "14px 26px",
              fontSize: 26,
              fontWeight: 700,
            }}
          >
            Open console
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
