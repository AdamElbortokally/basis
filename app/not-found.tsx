
export default function NotFound() {
  return (
    <section className="page-head section-shell">
      <p className="eyebrow">404</p>
      <h1>Not on Basis.</h1>
      <p className="lede">That page doesn&rsquo;t exist. Basis only lists phones it has researched.</p>
      <p style={{ marginTop: 24 }}>
        <a className="text-link" href="/phones/">
          Browse the phones <span>→</span>
        </a>
      </p>
    </section>
  );
}
