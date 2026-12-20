import {
  FiPlus,
  FiChevronRight,
  FiSearch,
  FiUpload,
  FiX,
} from "react-icons/fi";
import { SiDeezer } from "react-icons/si";
import { useState } from "react";
import { parseSongs, safeLink, type Song } from "../../../lib/louvor";
import { Avatar, Delete, Field, Form, useMinistry } from "./shared";
import { searchMusic } from "./actions";
export function SongRow({ song, index }: { song: Song; index?: number }) {
  const { can, notice } = useMinistry();
  async function send() {
    try {
      const response = await fetch(
        "http://localhost:8091/api/popup-createsong",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: song.title,
            artist: song.artist,
            lyrics: song.lyrics,
            key: song.key,
          }),
          signal: AbortSignal.timeout(5000),
        },
      );
      if (!response.ok) throw new Error();
      notice("Solicitação enviada. Confira a janela do Holyrics.");
    } catch {
      notice(
        "Confira o API Server do Holyrics neste computador e a permissão de rede local.",
      );
    }
  }
  return (
    <details>
      <summary>
        {index && index + ". "}
        <Avatar person={song} /> <strong>{song.title}</strong>{" "}
        {song.key && <b>{song.key}</b>}
        <small>
          {[song.artist, song.category].filter(Boolean).join(" · ")}
        </small>
      </summary>
      {song.lyrics && (
        <>
          <h3>Letra</h3>
          <pre>{song.lyrics}</pre>
        </>
      )}
      {song.chords && (
        <>
          <h3>Cifra</h3>
          <pre>{song.chords}</pre>
        </>
      )}
      <div className="actions">
        {safeLink(song.audio) && (
          <a target="_blank" rel="noreferrer" href={safeLink(song.audio)}>
            Ouvir ↗
          </a>
        )}
        <a
          target="_blank"
          rel="noreferrer"
          href={
            safeLink(song.video) ||
            "https://www.youtube.com/results?search_query=" +
              encodeURIComponent(song.title + " " + (song.artist || ""))
          }
        >
          YouTube ↗
        </a>
        {can("integrations") && song.lyrics && (
          <button onClick={send}>Enviar ao Holyrics</button>
        )}
      </div>
    </details>
  );
}
export function Repertoire() {
  const { d, can, run, notice } = useMinistry();
  const [edit, setEdit] = useState<{ id?: string; song: Song }>();
  const [adding, add] = useState(false);
  const [term, setTerm] = useState("");
  const [results, setResults] = useState<Song[]>([
    { title: "Bondade de Deus", artist: "Isaías Saad" },
    { title: "Jeová Jireh", artist: "Aline Barros" },
  ]);
  const [loading, setLoading] = useState(false);
  const songs = Object.entries(d.songs || {})
    .filter(
      ([, x]) =>
        !x.deleted &&
        (x.title + " " + (x.artist || ""))
          .toLowerCase()
          .includes(term.toLowerCase()),
    )
    .sort((a, b) => a[1].title.localeCompare(b[1].title));
  if (edit && can("music")) {
    const s = edit.song;
    return (
      <div className="card">
        <button onClick={() => setEdit(undefined)}>← Voltar</button>
        <h2>{edit.id ? "Editar" : "Adicionar"} música</h2>
        <Form
          save={(body) =>
            run("save", { kind: "songs", id: edit.id, body }, () => {
              setEdit(undefined);
              add(false);
            })
          }
        >
          <Field name="title" label="Título" required value={s.title} />
          <Field name="artist" label="Artista" value={s.artist} />
          <Field name="key" label="Tom" value={s.key} />
          <Field
            name="category"
            label="Classificação"
            value={s.category}
            options={
              d.settings.categories.length ? d.settings.categories : undefined
            }
          />
          <Field name="lyrics" label="Letra" type="area" value={s.lyrics} />
          <Field name="chords" label="Cifra" type="area" value={s.chords} />
          <Field
            name="video"
            label="Vídeo ou YouTube (HTTPS)"
            type="url"
            value={s.video}
          />
          <Field
            name="audio"
            label="Áudio (HTTPS)"
            type="url"
            value={s.audio}
          />
          <Field name="photo" label="Capa (HTTPS)" type="url" value={s.photo} />
        </Form>
        {edit.id && (
          <Delete kind="songs" id={edit.id} done={() => setEdit(undefined)} />
        )}
      </div>
    );
  }
  if (adding && can("music"))
    return (
      <div className="song-add compact">
        <div className="page-heading">
          <button aria-label="Fechar" onClick={() => add(false)}>
            <FiX />
          </button>
          <h2>Adicionar música</h2>
        </div>
        <h3>Buscar</h3>
        <div className="card">
          <div className="music-brand">
            <SiDeezer /> Deezer <FiPlus />
            <img width="24" height="24" src="/mobile.webp" alt="CEPAC" />
          </div>
          <p>
            Pesquise pelo título ou artista para encontrar a música desejada e
            acelerar o cadastro.
          </p>
          <form
            className="composer"
            onSubmit={async (e) => {
              e.preventDefault();
              if (loading) return;
              const term = String(new FormData(e.currentTarget).get("term"));
              setLoading(true);
              try {
                const r = await searchMusic(d.id, term);
                setResults(r ?? []);
                if (!r) notice("Busca indisponível. Use o cadastro manual.");
              } catch {
                notice("Falha na busca. Tente novamente.");
              } finally {
                setLoading(false);
              }
            }}
          >
            <input
              type="search"
              name="term"
              aria-label="Título ou artista"
              required
              minLength={2}
              maxLength={120}
              placeholder="Pesquisar"
            />
            <button
              className="primary"
              aria-label="Buscar no Deezer"
              disabled={loading}
            >
              <FiSearch />
            </button>
          </form>
        </div>
        <h3>{loading ? "Buscando…" : "Sugestões"}</h3>
        {!results.length && <p>Nenhuma sugestão disponível.</p>}
        <div className="song-rail">
          {results.map((song, i) => (
            <button key={i} onClick={() => setEdit({ song })}>
              <span>
                <Avatar person={song} />
                <span>
                  {song.title}
                  <small>{song.artist}</small>
                </span>
              </span>
              <span>
                Adicionar ao repertório <FiChevronRight />
              </span>
            </button>
          ))}
        </div>
        <button
          className="menu-row"
          onClick={() => setEdit({ song: { title: "" } })}
        >
          <FiPlus />
          <span>Cadastrar manualmente</span>
          <FiChevronRight />
        </button>
        <details className="import-songs">
          <summary className="menu-row">
            <FiUpload />
            <span>Importar músicas</span>
            <FiChevronRight />
          </summary>
          <p>
            Até 200 linhas em TXT ou CSV, separadas por ponto e vírgula ou
            tabulação. Use título, artista, tom, vídeo e classificação, nessa
            ordem.
          </p>
          <Form
            label="Importar"
            save={async (_, f) => {
              const file = f.get("file") as File;
              const body = file.size <= 300000 && parseSongs(await file.text());
              if (!body)
                return notice(
                  "Confira as colunas e o tamanho do arquivo (até 300 KB).",
                );
              run("import", { kind: "songs", body }, () => add(false));
            }}
          >
            <input required type="file" name="file" accept=".csv,.txt,.tsv" />
          </Form>
        </details>
      </div>
    );
  return (
    <>
      <input
        aria-label="Filtrar repertório"
        placeholder="Título ou artista"
        value={term}
        onChange={(e) => setTerm(e.target.value)}
      />
      {can("music") && (
        <button className="menu-row" onClick={() => add(true)}>
          <FiPlus />
          <span>Adicionar música</span>
          <FiChevronRight />
        </button>
      )}
      <h2>Músicas · {songs.length}</h2>
      {songs.map(([id, song]) => (
        <div className="card" key={id}>
          <SongRow song={song} />
          {can("music") && (
            <button onClick={() => setEdit({ id, song })}>Editar</button>
          )}
        </div>
      ))}
    </>
  );
}
