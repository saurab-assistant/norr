import Link from "next/link";
export default function NotFound() {
  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "#0e0d0b", color: "#f2ede4", textAlign: "center", padding: "2rem" }}>
      <div>
        <p style={{ letterSpacing: ".3em", textTransform: "uppercase", color: "#c9a86a", fontSize: ".8rem", fontWeight: 700 }}>404</p>
        <h1 style={{ fontFamily: "var(--f-fraunces), serif", fontSize: "clamp(2.6rem,7vw,4.5rem)", fontWeight: 500, margin: "1rem 0" }}>This page wandered off.</h1>
        <p style={{ color: "#b7ad9c", marginBottom: "2rem" }}>The ten stores, however, are all exactly where they should be.</p>
        <Link href="/" style={{ background: "#c9a86a", color: "#171310", padding: "1rem 2rem", borderRadius: "99px", fontWeight: 700 }}>Browse all 10 stores →</Link>
      </div>
    </div>
  );
}
