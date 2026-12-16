import sharp from "sharp";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const dir = mkdtempSync(join(tmpdir(), "cepac-"));
const src = "img-siteinstitucional/";
const photos = {
  culto: "Igreja orando.HEIC",
  oracao: "meninasorando.HEIC",
  casa: "somossuacasa-camiseta.jpg",
  infantil: "EBD infantil.jpeg",
  louvor: "igrejaadorando.jpg",
  templo: "Fachada novo templo.jpeg",
  comunidade: "Igrejacheia.jpg",
  casal: "Pastorespresidentes-casal.HEIC",
  intercessao: "roneyorandoelias.jpg",
};
try {
  for (const [id, name] of Object.entries(photos)) {
    let file = src + name;
    if (name.endsWith("HEIC")) {
      file = join(dir, id + ".png");
      execFileSync("heif-convert", [src + name, file]);
    }
    const photo = sharp(file).autoOrient();
    for (const width of [400, 800, 1200])
      await photo
        .clone()
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: 80 })
        .toFile("public/fotos/" + id + width + ".webp");
    const top = { culto: 0.365, casa: 0.54, intercessao: 0.23 }[id];
    if (top) {
      const { width, height } = await photo.metadata();
      for (const w of [1280, 1920, 2560])
        await photo
          .clone()
          .extract({
            left: 0,
            top: Math.round(height * top),
            width,
            height: Math.round(width * 0.52),
          })
          .resize(w)
          .webp({ quality: 81 })
          .toFile("public/fotos/" + id + w + ".webp");
    }
  }
  for (const [file, id, width] of [
    ["LogotipoHorizontal", "logo", 600],
    ["Logo - Mobile", "mobile", 160],
  ])
    await sharp(src + "Logos/" + file + ".png")
      .resize(width)
      .webp({ lossless: true })
      .toFile("public/" + id + ".webp");
} finally {
  rmSync(dir, { recursive: true });
}
