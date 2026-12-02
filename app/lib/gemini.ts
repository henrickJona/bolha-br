const GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta";
const GEMINI_MODEL = process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite";

/** Keep in sync with TYC in app/components/bolha/data.ts. */
export const NEWS_TYPES = [
  "Ao vivo",
  "Anúncio",
  "Polêmica",
  "Trend",
  "Viral",
  "Collab",
  "Lançamento",
  "Desafio",
  "Alerta",
  "Notícia",
] as const;

export interface NewsArticleInput {
  title: string;
  source: string;
}

export interface NewsGroup {
  title: string;
  body: string;
  type: (typeof NEWS_TYPES)[number];
  articleIndexes: number[];
  mentionedNames: string[];
}

function requireApiKey(): string {
  const key = process.env.GOOGLE_API_KEY;
  if (!key) throw new Error("GOOGLE_API_KEY is not set");
  return key;
}

/**
 * Groups headlines about the same real-world story together and summarizes
 * each confirmed group. Only a story backed by 2+ distinct sources may be
 * published (house rule from CLAUDE.md) — enforced here in code, not just
 * requested in the prompt, since the model's own count can't be trusted.
 */
export async function groupAndSummarizeNews(
  subjectName: string,
  articles: NewsArticleInput[]
): Promise<NewsGroup[]> {
  if (articles.length < 2) return [];

  const list = articles.map((a, i) => `${i}. [${a.source || "fonte desconhecida"}] ${a.title}`).join("\n");
  const prompt = `Você é um editor que organiza notícias brasileiras sobre influenciadores digitais para um app que mostra "o que está rolando" em cada nicho.

Pessoa em foco: ${subjectName} (influenciador(a) digital brasileiro(a))

Manchetes encontradas (índice. [fonte] título) — vieram de uma busca por "${subjectName}" no Google Notícias, que é uma busca por palavra e pode trazer manchetes completamente SEM RELAÇÃO com essa pessoa: sobre um personagem fictício, um time, um animal, um termo genérico (ex: fase da lua), outra pessoa de mesmo nome, etc. — sempre que o nome aparecer por coincidência:
${list}

Tarefa:
1. Primeiro, descarte mentalmente qualquer manchete que não seja genuinamente sobre ${subjectName}, a pessoa/influenciador(a) — mesmo que contenha a mesma palavra do nome dela(e). Na dúvida se é a mesma pessoa ou uma coincidência de nome/palavra, descarte.
2. Nas manchetes que sobraram, agrupe as que contam a MESMA história real (o mesmo fato) sobre ${subjectName}, mesmo com redações diferentes entre si.
3. Descarte qualquer grupo confirmado por manchetes de uma única fonte — só mantenha grupos com 2 ou mais fontes diferentes contando a mesma história.
4. Para cada grupo que sobrar, escreva em português do Brasil: um título curto (até 70 caracteres) e um resumo neutro de uma frase (até 140 caracteres) contando o que aconteceu, usando só o que está nas manchetes — nunca invente detalhes que não estejam ali.
5. Classifique o tipo escolhendo exatamente um destes valores: ${NEWS_TYPES.join(", ")}. Use "Notícia" quando nenhum dos outros se encaixar bem.
6. Em "mentionedNames", liste outras pessoas reais (além de ${subjectName}) citadas nas manchetes do grupo, se houver. Não inclua organizações, marcas ou veículos de imprensa.

Responda só com o JSON pedido pelo schema, nada mais.`;

  const requestBody = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: {
        type: "OBJECT",
        properties: {
          groups: {
            type: "ARRAY",
            items: {
              type: "OBJECT",
              properties: {
                title: { type: "STRING" },
                body: { type: "STRING" },
                type: { type: "STRING", enum: NEWS_TYPES as unknown as string[] },
                articleIndexes: { type: "ARRAY", items: { type: "INTEGER" } },
                mentionedNames: { type: "ARRAY", items: { type: "STRING" } },
              },
              required: ["title", "body", "type", "articleIndexes", "mentionedNames"],
            },
          },
        },
        required: ["groups"],
      },
    },
  };

  const res = await fetch(`${GEMINI_API_BASE}/models/${GEMINI_MODEL}:generateContent?key=${requireApiKey()}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(requestBody),
  });
  if (!res.ok) throw new Error(`Gemini request failed (${res.status}): ${await res.text()}`);

  const data = await res.json();
  const text: string | undefined = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) return [];

  let groups: NewsGroup[];
  try {
    groups = (JSON.parse(text).groups ?? []) as NewsGroup[];
  } catch {
    return [];
  }

  return groups.filter((g) => {
    const sources = new Set(
      (g.articleIndexes ?? []).map((i) => articles[i]?.source).filter((s): s is string => Boolean(s))
    );
    return sources.size >= 2;
  });
}
