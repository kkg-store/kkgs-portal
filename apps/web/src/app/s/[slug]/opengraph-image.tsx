import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Dukaan Storefront";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function StorefrontOgImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px",
          backgroundColor: "#F6F7F6",
          color: "#2C423F",
          fontFamily: "sans-serif",
          border: "12px solid #2C423F",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span
            style={{
              fontSize: 24,
              fontWeight: 700,
              padding: "8px 18px",
              borderRadius: 999,
              backgroundColor: "#E3E9E7",
              color: "#2C423F",
            }}
          >
            OPEN NOW · MOHALLA DELIVERY
          </span>
          <span style={{ fontSize: 22, color: "#4C5B61" }}>/{slug}</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ fontSize: 64, fontWeight: 800, lineHeight: 1.1 }}>
            Al-Noor Karyana &amp; General Store
          </div>
          <div style={{ fontSize: 28, color: "#4C5B61" }}>
            Fresh Rashan Packs · Wholesale &amp; Loose Weight · COD &amp; Khata
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 24,
            fontWeight: 700,
            borderTop: "2px solid #C8D3D0",
            paddingTop: 20,
          }}
        >
          <span>Basmati Rs 340/kg · Atta 10kg Rs 1,450</span>
          <span style={{ color: "#2F7A5C" }}>Order via WhatsApp Parchi</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
