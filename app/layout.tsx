import "./site.css";
import c from "../lib/content.json";
import { resolve, maps, ig } from "../lib/links";
import { Menu, ThemeToggle } from "./controls";
import { FiArrowUp, FiArrowUpRight } from "react-icons/fi";
export const metadata = {
  icons: { icon: "/mobile.webp" },
  robots: { index: false, follow: false },
};
function Logo() {
  return (
    <a className="logo" href="/" aria-label="CEPAC Church, início">
      <picture>
        <source media="(max-width: 480px)" srcSet="/mobile.webp" />
        <img alt="CEPAC Church" src="/logo.webp" />
      </picture>
    </a>
  );
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try {
              const theme = localStorage.getItem("cepac-theme");
              if (theme === "dark" || theme === "light") document.documentElement.dataset.theme = theme;
            } catch {}`,
          }}
        />
      </head>
      <body id="topo">
        <a className="skip" href="#conteudo">
          Ir para o conteúdo
        </a>
        <header>
          <div className="wrap">
            <Logo />
            <Menu links={c.nav.map((n) => [n, resolve(n)])} />
            <ThemeToggle />
          </div>
        </header>
        <main id="conteudo" tabIndex={-1}>
          {children}
        </main>
        <footer className="wrap">
          <div className="columns">
            <div>
              <Logo />
              <p>{c.name}</p>
              <p>{c.address}</p>
              <a href={maps}>
                Como chegar <FiArrowUpRight />
              </a>
            </div>
            <div>
              <strong>Conheça a CEPAC</strong>
              {c.more.map((n) => (
                <a key={n} href={resolve(n)}>
                  {n}
                </a>
              ))}
            </div>
            <div>
              <strong>Fique por perto</strong>
              <a href="/conta">Minha conta</a>
              {c.stay.map((n) => (
                <a key={n} href={resolve(n)}>
                  {n}
                </a>
              ))}
              <a href={ig}>Instagram @cepacchurch ↗</a>
              <a href={c.links.YouTube}>YouTube CEPAC Church ↗</a>
            </div>
          </div>
          <div className="bottom">
            ©{" "}
            {new Date().toLocaleDateString("pt-BR", {
              year: "numeric",
              timeZone: "America/Sao_Paulo",
            })}{" "}
            CEPAC Church
            <a href="#topo">
              Voltar ao topo <FiArrowUp />
            </a>
          </div>
        </footer>
      </body>
    </html>
  );
}
