import type { ItemGender } from "@/types/domain";

export interface ParsedCsvItem {
  nome: string;
  genero: ItemGender;
  sigla: string;
  estado: string;
  cidade: string;
  zip: string;
  precoCentavos: number;
  observacaoAdmin: string;
}

const COLUMN_ALIASES: Record<keyof ParsedCsvItem, string[]> = {
  nome: ["nome", "name", "nome_da_vaga", "nome da vaga", "item"],
  genero: ["genero", "gênero", "sexo", "gender"],
  sigla: ["sigla", "uf", "state_code", "estado_sigla"],
  estado: ["estado", "state"],
  cidade: ["cidade", "city"],
  zip: ["zip", "cep", "zipcode", "zip_code"],
  precoCentavos: ["preco", "preço", "price", "valor"],
  observacaoAdmin: ["observacao", "observação", "obs", "notes", "nota"],
};

function splitCsvLine(line: string, delimiter: string): string[] {
  const cells: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      cells.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

function parsePriceToCents(raw: string): number {
  const cleaned = raw.replace(/[^0-9.,]/g, "").replace(",", ".");
  const parsed = Number.parseFloat(cleaned);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return 25000;
  }
  return Math.round(parsed * 100);
}

function normalizeGender(raw: string): ItemGender {
  const value = raw.trim().toLowerCase();
  if (value.startsWith("m")) return "masculino";
  return "feminino";
}

export function parseItemsCsv(rawText: string): {
  rows: ParsedCsvItem[];
  skipped: number;
} {
  const cleanedText = rawText.replace(/^\uFEFF/, "").trim();
  if (!cleanedText) return { rows: [], skipped: 0 };

  const lines = cleanedText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) return { rows: [], skipped: 0 };

  const headerLine = lines[0];
  const delimiter =
    headerLine.split(";").length > headerLine.split(",").length ? ";" : ",";
  const headers = splitCsvLine(headerLine, delimiter).map((h) =>
    h.toLowerCase().trim()
  );

  const indexOfField = (field: keyof ParsedCsvItem): number => {
    const aliases = COLUMN_ALIASES[field];
    return headers.findIndex((h) => aliases.includes(h));
  };

  const idx = {
    nome: indexOfField("nome"),
    genero: indexOfField("genero"),
    sigla: indexOfField("sigla"),
    estado: indexOfField("estado"),
    cidade: indexOfField("cidade"),
    zip: indexOfField("zip"),
    preco: indexOfField("precoCentavos"),
    obs: indexOfField("observacaoAdmin"),
  };

  const rows: ParsedCsvItem[] = [];
  let skipped = 0;

  for (let i = 1; i < lines.length; i += 1) {
    const cols = splitCsvLine(lines[i], delimiter);
    const get = (colIndex: number) =>
      colIndex >= 0 && colIndex < cols.length ? cols[colIndex].trim() : "";

    const nome = get(idx.nome);
    const estado = get(idx.estado);
    const cidade = get(idx.cidade);

    if (!nome || !estado || !cidade) {
      skipped += 1;
      continue;
    }

    const rawSigla = get(idx.sigla).toUpperCase();
    const sigla = rawSigla.slice(0, 4) || estado.slice(0, 2).toUpperCase();

    rows.push({
      nome,
      genero: normalizeGender(get(idx.genero)),
      sigla,
      estado,
      cidade,
      zip: get(idx.zip) || "00000",
      precoCentavos: parsePriceToCents(get(idx.preco)),
      observacaoAdmin: get(idx.obs),
    });
  }

  return { rows, skipped };
}
