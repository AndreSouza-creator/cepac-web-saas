export function Logo() {
  return (
    <a className="logo" href="/" aria-label="CEPAC Church, início">
      <picture>
        <source media="(max-width: 480px)" srcSet="/mobile.webp" />
        <img alt="CEPAC Church" src="/logo.webp" />
      </picture>
    </a>
  );
}
