import {
  FiCalendar,
  FiCheck,
  FiChevronRight,
  FiMusic,
  FiPlus,
  FiTrendingUp,
  FiUsers,
} from "react-icons/fi";
import { MdAutoAwesome, MdOutlineCampaign } from "react-icons/md";
import { report, type Group } from "../../../lib/louvor";
import { Avatar, imageSource, useMinistry } from "./shared";
import { Schedules } from "./schedules";

export function GroupImage({ group }: { group: Group & { cover?: string } }) {
  return (
    <img
      width={44}
      height={44}
      alt=""
      referrerPolicy="no-referrer"
      src={imageSource(group.cover) || "/mobile.webp"}
    />
  );
}

export function Dashboard({
  groups,
  today,
  tab,
  go,
}: {
  groups: Group[];
  today: string;
  tab: string;
  go: (tab: string) => void;
}) {
  const { d, can } = useMinistry();
  const scales = Object.values(d.scales ?? {}).filter((s) => !s.deleted);
  const mine = scales.filter((s) => Object.hasOwn(s.people, d.uid));
  const songs = Object.values(d.songs ?? {}).filter((s) => !s.deleted);
  const latest = Object.values(d.chat ?? {})
    .filter((m) => !m.scale)
    .sort((a, b) => b.created.localeCompare(a.created))[0];
  const year = today.slice(0, 4);
  const annual = can("reports") && can("scales");
  const ranking = can("songs") && can("scales");
  if (tab === "Minhas escalas") return <Schedules today={today} mine />;
  if (tab === "Panorama de escalas" || tab === "Retrospectiva") {
    const past = tab === "Retrospectiva";
    const list = mine
      .filter((s) => !past || (s.date.startsWith(year) && s.date <= today))
      .sort((a, b) => b.date.localeCompare(a.date));
    const stats = report(list, d.uid);
    return (
      <div className="card">
        <h2>
          {past ? year : d.name} · {stats.total} escalas
        </h2>
        {can("reports") && (
          <p>
            {stats.confirmed}% de confirmação · {stats.absent} faltas
          </p>
        )}
        {list.map((s, i) => (
          <p key={i}>
            {s.date.split("-").reverse().join("/")} · {s.title} ·{" "}
            {s.people[d.uid]} · {s.answers[d.uid] || "Pendente"}
          </p>
        ))}
      </div>
    );
  }
  if (tab === "Mais tocadas") {
    const counts = new Map<string, number>();
    for (const scale of scales)
      if (scale.date <= today)
        for (const id of scale.songs)
          if (d.songs?.[id] && !d.songs[id].deleted)
            counts.set(id, (counts.get(id) ?? 0) + 1);
    return (
      <div className="card">
        <h2>{d.name}</h2>
        {!counts.size && <p>Nenhuma música nas escalas até hoje.</p>}
        {Array.from(counts)
          .sort((a, b) => b[1] - a[1])
          .map(([id, count]) => (
            <div className="row" key={id}>
              <span>{d.songs?.[id].title}</span>
              <strong>{count}×</strong>
            </div>
          ))}
      </div>
    );
  }
  if (tab === "Aniversariantes") return <Birthdays today={today} go={go} all />;
  return (
    <>
      <div className="dash-heading">
        <h2>
          Ministérios <span>{groups.length}</span>
        </h2>
        <a href="/conta/louvor?id=">
          <FiPlus /> Adicionar
        </a>
      </div>
      <div className="groups">
        {groups.map((g) => {
          const active = g.id === d.id;
          return (
            <a
              className="group"
              key={g.id}
              aria-current={active}
              href={"/conta/louvor?id=" + g.id}
            >
              <span className="emblem">
                <GroupImage group={active ? d : g} />
                {active && <FiCheck />}
              </span>
              <span>
                {g.name}
                {active && (
                  <small>
                    {can("scales") && (
                      <span title="Minhas escalas futuras / total do ministério">
                        <FiCalendar />{" "}
                        {mine.filter((s) => s.date >= today).length}/
                        {scales.length}
                      </span>
                    )}
                    {can("songs") && (
                      <span title="Músicas">
                        <FiMusic /> {songs.length}
                      </span>
                    )}
                    {can("directory") && (
                      <span title="Membros">
                        <FiUsers /> {Object.keys(d.members ?? {}).length}
                      </span>
                    )}
                  </small>
                )}
              </span>
            </a>
          );
        })}
      </div>
      {annual && (
        <button className="strip recap" onClick={() => go("Retrospectiva")}>
          <MdAutoAwesome />
          Retrospectiva {year}
          <FiChevronRight />
        </button>
      )}
      {can("chat") && (
        <>
          <div className="dash-heading">
            <h2>Avisos</h2>
            <button onClick={() => go("Mensagens")}>Ver todos</button>
          </div>
          <button className="strip bulletin" onClick={() => go("Mensagens")}>
            <MdOutlineCampaign />
            <span>{latest?.text || "Nenhum aviso em destaque."}</span>
          </button>
        </>
      )}
      {can("scales") && (
        <Schedules today={today} mine seeAll={() => go("Minhas escalas")} />
      )}
      {can("directory") && <Birthdays today={today} go={go} />}
      {ranking && (
        <button className="strip ranking" onClick={() => go("Mais tocadas")}>
          <FiTrendingUp />
          <span>
            Mais tocadas
            <small>
              Confira as músicas mais usadas nas escalas do ministério.
            </small>
          </span>
          <FiChevronRight />
        </button>
      )}
    </>
  );
}

function Birthdays({
  today,
  go,
  all = false,
}: {
  today: string;
  go: (tab: string) => void;
  all?: boolean;
}) {
  const { d } = useMinistry();
  const birthdays = Object.entries(d.members ?? {})
    .flatMap(([id, m]) => {
      const match = m.birthday?.trim().match(/^(\d{1,2})\/(\d{1,2})$/);
      if (!match) return [];
      const day = Number(match[1]),
        month = Number(match[2]);
      if (
        !day ||
        !month ||
        month > 12 ||
        day > new Date(2000, month, 0).getDate() ||
        (!all && month !== Number(today.slice(5, 7)))
      )
        return [];
      return [{ id, m, day, month }];
    })
    .sort((a, b) => a.month - b.month || a.day - b.day);
  return (
    <>
      {!all && (
        <>
          <div className="dash-heading">
            <h2>
              Aniversariantes <span>{birthdays.length}</span>
            </h2>
            <button onClick={() => go("Aniversariantes")}>Ver todos</button>
          </div>
          <p className="subtitle">
            {new Date(today + "T12:00").toLocaleString("pt-BR", {
              month: "long",
            })}
          </p>
        </>
      )}
      <div className="birthdays">
        {birthdays.map(({ id, m, day, month }) => (
          <div key={id} title={m.name}>
            <Avatar person={m} />
            {all ? m.name : m.name.split(" ")[0]}
            <small>{all ? day + "/" + month : "dia " + day}</small>
          </div>
        ))}
        {!birthdays.length && (
          <p>
            {all
              ? "Nenhum aniversário cadastrado."
              : "Nenhum aniversariante neste mês."}
          </p>
        )}
      </div>
    </>
  );
}
