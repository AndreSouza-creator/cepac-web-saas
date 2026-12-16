const alts: Record<string, string> = {
  culto: "Comunidade em oração durante o culto",
  oracao: "Duas jovens orando juntas",
  casa: "Camiseta com a frase Juntos somos Sua casa, na celebração",
  infantil: "Professora e crianças na Escola Bíblica Dominical",
  louvor: "Igreja de pé durante o louvor",
  templo: "Entrada da CEPAC na Rua Itata",
  comunidade: "Famílias reunidas no templo",
  casal: "Casal de pastores diante da igreja",
  intercessao: "Dois homens orando juntos no templo",
};
export function Photo({
  id,
  hero = false,
  priority = false,
  sizes = "(max-width: 720px) 100vw, 40vw",
}: {
  id: string;
  hero?: boolean;
  priority?: boolean;
  sizes?: string;
}) {
  const src = (w: number) => "/fotos/" + id + w + ".webp";
  const set = (widths: number[]) =>
    widths.map((w) => src(w) + " " + w + "w").join(", ");
  return (
    <picture className={id}>
      {hero && ["culto", "casa", "intercessao"].includes(id) && (
        <source
          media="(min-width: 950px)"
          srcSet={set([1280, 1920, 2560])}
          sizes="100vw"
        />
      )}
      <img
        alt={alts[id] || ""}
        src={src(800)}
        srcSet={set([400, 800, 1200])}
        sizes={hero ? "100vw" : sizes}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
      />
    </picture>
  );
}
