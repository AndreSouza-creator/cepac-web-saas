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
        <button onClick={() => setEdit(undefined)}>← Repertório</button>
        <h2>{edit.id ? "Editar" : "Adicionar"} música</h2>
        <Form
          save={(body) =>
            run("save", { kind: "songs", id: edit.id, body }, () =>
              setEdit(undefined),
            )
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
  return (
    <>
      <input
        aria-label="Filtrar repertório"
        placeholder="Título ou artista"
        value={term}
        onChange={(e) => setTerm(e.target.value)}
      />
      {can("music") && (
        <details className="card">
          <summary>＋ Adicionar música</summary>
          <Form
            label={loading ? "Buscando…" : "Buscar no Deezer"}
            save={async (v) => {
              setLoading(true);
              try {
                const r = await searchMusic(d.id, v.term);
                setResults(r || []);
                if (!r) notice("Busca indisponível. Use o cadastro manual.");
              } finally {
                setLoading(false);
              }
            }}
          >
            <Field name="term" label="Título ou artista" required />
          </Form>
          <h3>Sugestões</h3>
          {!results.length && <p>Nenhuma sugestão disponível.</p>}
          {results.map((song, i) => (
            <button className="row" key={i} onClick={() => setEdit({ song })}>
              <Avatar person={song} />
              {song.title} · {song.artist} ＋
            </button>
          ))}
          <button
            className="primary"
            onClick={() => setEdit({ song: { title: "" } })}
          >
            Cadastrar manualmente
          </button>
          <details>
            <summary>Importar músicas</summary>
            <p>
              Até 200 linhas em TXT ou CSV, separadas por ponto e vírgula ou
              tabulação. Use título, artista, tom, vídeo e classificação, nessa
              ordem.
            </p>
            <Form
              label="Importar"
              save={async (_, f) => {
                const file = f.get("file") as File;
                const body =
                  file.size <= 300000 && parseSongs(await file.text());
                if (!body)
                  return notice(
                    "Confira as colunas e o tamanho do arquivo (até 300 KB).",
                  );
                run("import", { kind: "songs", body });
              }}
            >
              <input required type="file" name="file" accept=".csv,.txt,.tsv" />
            </Form>
          </details>
        </details>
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
