import { useState, createContext, useContext, type ReactNode } from "react";
import {
  safeLink,
  type MinistryData,
  type Permission,
} from "../../../lib/louvor";
export type Run = (
  op: string,
  payload: Record<string, unknown>,
  done?: (value: string) => void,
) => Promise<void>;
export const Context = createContext<{
  d: MinistryData;
  can: (p: Permission) => boolean;
  run: Run;
  notice: (message: string) => void;
}>(null!);
export const useMinistry = () => useContext(Context);
export function Field({
  name,
  label,
  value,
  type = "text",
  required = false,
  options,
  selected,
  onSelect,
}: {
  name: string;
  label: string;
  value?: string;
  type?: string;
  required?: boolean;
  options?: string[];
  selected?: string;
  onSelect?: (value: string) => void;
}) {
  const props = {
    name,
    defaultValue: selected === undefined ? value || "" : undefined,
    required,
  };
  return (
    <label>
      {label}
      {options ? (
        <select
          {...props}
          value={selected}
          onChange={onSelect ? (e) => onSelect(e.target.value) : undefined}
        >
          <option value="">Selecionar</option>
          {options.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      ) : type === "area" ? (
        <textarea {...props} rows={4} />
      ) : (
        <input {...props} type={type} maxLength={type === "url" ? 1500 : 140} />
      )}
    </label>
  );
}
export function Form({
  children,
  save,
  label = "Salvar",
}: {
  children: ReactNode;
  save: (values: Record<string, string>, data: FormData) => void;
  label?: string;
}) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        save(Object.fromEntries(f) as Record<string, string>, f);
      }}
    >
      {children}
      <button className="primary">{label}</button>
    </form>
  );
}
export function Avatar({
  person,
}: {
  person?: { name?: string; photo?: string };
}) {
  const src = imageSource(person?.photo);
  return src ? (
    <img className="avatar" referrerPolicy="no-referrer" src={src} alt="" />
  ) : (
    <span className="avatar">
      {person?.name
        ?.split(" ")
        .slice(0, 2)
        .map((x) => x[0])
        .join("")
        .toUpperCase() || "♫"}
    </span>
  );
}
export function Delete({
  kind,
  id,
  done,
}: {
  kind: string;
  id: string;
  done?: () => void;
}) {
  const { run } = useMinistry();
  return (
    <button
      type="button"
      onClick={() => {
        if (confirm("Mover para a lixeira?"))
          void run("delete", { kind, id }, done);
      }}
    >
      Mover para a lixeira
    </button>
  );
}
export const lines = (value: string) => [
  ...new Set(
    value
      .split(/[\n,]/)
      .map((x) => x.trim())
      .filter(Boolean),
  ),
];
export const localDate = (day: string) =>
  new Date(day + "T12:00").toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

export function imageSource(value?: string) {
  return value?.startsWith("data:image/jpeg;base64,") ? value : safeLink(value);
}
export function ImageField({
  name,
  label,
  value,
}: {
  name: string;
  label: string;
  value?: string;
}) {
  const [src, setSrc] = useState(value || "");
  const { notice } = useMinistry();
  return (
    <div>
      {imageSource(src) && (
        <img
          className={name === "cover" ? "cover" : "avatar"}
          src={imageSource(src)}
          referrerPolicy="no-referrer"
          alt="Prévia"
        />
      )}
      <input name={name} type="hidden" value={src} />
      <label>
        {label}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            try {
              if (file.size > 12000000) throw new Error();
              const image = await createImageBitmap(file);
              const canvas = document.createElement("canvas");
              const ratio = Math.min(
                1,
                (name === "cover" ? 850 : 240) /
                  Math.max(image.width, image.height),
              );
              canvas.width = Math.round(image.width * ratio);
              canvas.height = Math.round(image.height * ratio);
              canvas
                .getContext("2d")!
                .drawImage(image, 0, 0, canvas.width, canvas.height);
              image.close();
              setSrc(canvas.toDataURL("image/jpeg", 0.78));
            } catch {
              notice("Use uma imagem JPG, PNG ou WebP de até 12 MB.");
            }
          }}
        />
      </label>
      {src && (
        <button type="button" onClick={() => setSrc("")}>
          Remover imagem
        </button>
      )}
    </div>
  );
}
