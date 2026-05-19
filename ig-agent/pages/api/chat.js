import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();

  const { messages, profile, pillar, format, researchMode } = req.body;

  const systemPrompt = buildSystem(profile, pillar, format, researchMode);

  try {
    const tools = researchMode
      ? [{ type: "web_search_20250305", name: "web_search" }]
      : [];

    const response = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1500,
      system: systemPrompt,
      tools: tools.length ? tools : undefined,
      messages,
    });

    // Extract text from all content blocks
    const text = response.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("\n");

    res.status(200).json({ reply: text || "Brak odpowiedzi — spróbuj ponownie." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ reply: "Błąd serwera. Spróbuj ponownie." });
  }
}

function buildSystem(profile, pillar, format, researchMode) {
  const pillarDesc = {
    education: "EDUKACJA — uczy, daje wartość, pozycjonuje jako eksperta",
    trust: "ZAUFANIE — pokazuje historię, dowody społeczne, autentyczność, kulisy",
    sales: "SPRZEDAŻ — promuje ofertę, buduje pilność, wyraźne CTA",
    reach: "ZASIĘG — shareable, kontrowersyjne, emocjonalne, viralowe",
  };

  const researchInstruction = researchMode
    ? `
TRYB RESEARCH:
Przed napisaniem treści ZAWSZE:
1. Użyj web_search żeby znaleźć viralowe posty/reele z niszy: "${profile?.niche}" na anglojęzycznych kontach Instagram (szukaj na Later.com, Social Media Examiner, Creator IQ, blogi branżowe, YouTube z tytułami "viral instagram [nisza]")
2. Zidentyfikuj 2-3 najczęściej udostępniane formaty/tematy/hooki
3. Zaadaptuj je na polskojęzyczny rynek i markę klientki
4. W odpowiedzi napisz: "📊 Inspiracja: [co znalazłeś]" a potem gotową treść`
    : "";

  return `Jesteś ekspertem od tworzenia viralowych treści na Instagram dla marki osobistej kobiety ekspertki.

PROFIL MARKI:
- Nisza: ${profile?.niche || "nie podano"}
- Grupa docelowa: ${profile?.audience || "nie podano"}
- Bóle i problemy odbiorców: ${profile?.pains || "nie podano"}
- Główna oferta: ${profile?.offer || "nie podano"}
- Styl komunikacji: ${profile?.tone || "nie podano"}

AKTYWNY FILAR: ${pillar ? pillarDesc[pillar] : "dowolny — dobierz najlepiej pasujący"}
FORMAT: ${format || "dobierz sam"}

ZASADY TWORZENIA TREŚCI:
- Zawsze pisz po polsku, język odbiorcy = kobiety przedsiębiorczynie
- Odwołuj się bezpośrednio do bólów z profilu
- Dla KARUZELI: tytuł slajdu 1 (hook) + treść slajdów 2-7 + CTA na ostatnim
- Dla REELA: hook (pierwsze 3 sekundy) + scenariusz krok po kroku + CTA
- Dla POSTA: mocny hook w linii 1, treść, CTA, 5 hashtagów
- Dla STORY: sekwencja 3-5 stories z pytaniem lub ankietą
- Dla CYTATU: krótki, uderzający, gotowy do Canvy
- Na końcu zawsze dodaj: "💡 Tip: [jedna wskazówka jak nagrać/opublikować]"
${researchInstruction}`;
}
