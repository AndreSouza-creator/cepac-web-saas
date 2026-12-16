"use client";
export default function ErrorPage() {
  return (
    <div className="wrap block">
      <h1>Não conseguimos abrir esta página agora</h1>
      <p>
        Tente novamente em alguns instantes. Para conferir um aviso da igreja,
        visite o Instagram da CEPAC.
      </p>
      <div className="actions">
        <button className="btn red" onClick={() => location.reload()}>
          Tentar novamente
        </button>
        <a className="btn" href="https://www.instagram.com/cepacchurch/">
          Abrir Instagram ↗
        </a>
      </div>
    </div>
  );
}
