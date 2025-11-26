
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, RewriteResult, ComparisonResult, GroundingSource, CitationResult, SummaryResult, ToneAnalysisResult } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_FAST = 'gemini-2.5-flash';

// --- Helper to parse JSON from Markdown code blocks if necessary ---
const parseJsonFromMarkdown = (text: string): any => {
  try {
    const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/) || text.match(/```([\s\S]*?)```/);
    const jsonString = jsonMatch ? jsonMatch[1] : text;
    return JSON.parse(jsonString);
  } catch (e) {
    console.error("Error parsing JSON response", e);
    throw new Error("Invalid response format from AI");
  }
};

export const analyzeTextWithGrounding = async (text: string): Promise<AnalysisResult> => {
  // NOTE: responseSchema is NOT compatible with googleSearch tool in some configurations.
  // We will prompt for JSON structure within the text and parse it manually.
  
  const prompt = `
    Actúa como un Analizador Avanzado de Originalidad estilo Turnitin.
    Analiza el siguiente texto académico en busca de similitudes, plagio, clichés y falta de originalidad.
    Usa la herramienta de búsqueda para encontrar coincidencias en la web.

    TEXTO A ANALIZAR:
    "${text}"

    Responde ESTRICTAMENTE con un objeto JSON (sin texto adicional fuera del JSON) con la siguiente estructura:
    {
      "similarityScore": number, (0-100, donde 100 es plagio total),
      "riskLevel": "ALTO" | "MEDIO" | "BAJO",
      "summary": "Breve resumen del análisis (max 50 palabras)",
      "fragments": [
        {
          "fragment": "texto sospechoso exacto",
          "reason": "explicación breve",
          "type": "cliche" | "exact_match" | "paraphrase" | "structure",
          "severity": "high" | "medium" | "low"
        }
      ],
      "recommendations": ["recomendación 1", "recomendación 2"]
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_FAST,
      contents: prompt,
      config: {
        temperature: 0.1, // Low temperature for factual/analytical output
        tools: [{ googleSearch: {} }],
      },
    });

    // 1. Extract Grounding Metadata
    const groundingSources: GroundingSource[] = [];
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    
    if (chunks) {
      chunks.forEach((chunk: any) => {
        if (chunk.web?.uri) {
          groundingSources.push({
            url: chunk.web.uri,
            title: chunk.web.title || new URL(chunk.web.uri).hostname
          });
        }
      });
    }

    // 2. Parse the JSON text content
    const responseText = response.text || "{}";
    const data = parseJsonFromMarkdown(responseText);

    return {
      similarityScore: data.similarityScore || 0,
      originalityScore: 100 - (data.similarityScore || 0),
      riskLevel: data.riskLevel || 'BAJO',
      fragments: data.fragments || [],
      recommendations: data.recommendations || [],
      summary: data.summary || "Análisis completado.",
      groundingSources: groundingSources // Remove duplicates if needed
        .filter((v, i, a) => a.findIndex(t => (t.url === v.url)) === i)
    };

  } catch (error) {
    console.error("Analysis Failed:", error);
    throw error;
  }
};

export const rewriteTextAcademic = async (text: string, tone: string = 'Académico Estándar'): Promise<RewriteResult> => {
  const prompt = `
    Eres un editor experto en redacción académica y profesional.
    Reescribe el siguiente texto para mejorar su originalidad y fluidez, adaptándolo al tono solicitado.
    
    Instrucciones:
    - Tono objetivo: ${tone}.
    - Elimina redundancias.
    - Cambia la estructura de las oraciones para reducir el índice de similitud.
    - Mantén rigurosamente el significado original.
    - Evita patrones robóticos o muletillas típicas de IA (ej. "En conclusión", "Cabe destacar" en exceso).

    TEXTO ORIGINAL:
    "${text}"

    Responde con un JSON:
    {
      "rewrittenText": "...",
      "changesNote": "Breve explicación de los cambios principales"
    }
  `;

  const response = await ai.models.generateContent({
    model: MODEL_FAST,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          rewrittenText: { type: Type.STRING },
          changesNote: { type: Type.STRING }
        }
      }
    }
  });

  const json = JSON.parse(response.text);
  
  return {
    originalText: text,
    rewrittenText: json.rewrittenText,
    changesNote: json.changesNote
  };
};

export const compareTexts = async (textA: string, textB: string): Promise<ComparisonResult> => {
  const prompt = `
    Compara los siguientes dos textos y analiza su similitud.

    Texto A: "${textA}"
    Texto B: "${textB}"

    Devuelve un JSON con:
    - similarityPercentage (número 0-100)
    - analysis (explicación textual de la comparación)
    - commonPhrases (array de strings con frases idénticas o muy similares encontradas)
  `;

  const response = await ai.models.generateContent({
    model: MODEL_FAST,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          similarityPercentage: { type: Type.NUMBER },
          analysis: { type: Type.STRING },
          commonPhrases: { 
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        }
      }
    }
  });

  return JSON.parse(response.text) as ComparisonResult;
};

export const generateCitation = async (sourceInput: string, style: string): Promise<CitationResult> => {
  const prompt = `
    Actúa como un Bibliotecario Experto.
    Busca información sobre la siguiente fuente y genera una cita bibliográfica perfecta y rigurosa.
    
    Fuente a buscar/citar: "${sourceInput}"
    Estilo requerido: ${style}
    
    1. Usa Google Search para encontrar los metadatos correctos (Autor, Fecha, Título, Editorial/Sitio, URL/DOI) si la entrada es un enlace o un título incompleto.
    2. Formatea la cita exactamente como lo exige la normativa ${style}.
    
    Responde ÚNICAMENTE con este objeto JSON (sin markdown):
    {
       "formattedCitation": "La cita completa formateada...",
       "sourceType": "Libro" | "Sitio Web" | "Artículo" | "Video" | "Otro",
       "metadata": {
          "title": "...",
          "author": "...",
          "year": "..."
       }
    }
  `;

  const response = await ai.models.generateContent({
    model: MODEL_FAST, // Use simple model or pro if complex search needed, sticking to fast for speed
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }], // Enable search to find metadata from URLs or titles
      // responseMimeType: "application/json" is unsupported with tools
    },
  });

  const json = parseJsonFromMarkdown(response.text);

  return {
    formattedCitation: json.formattedCitation,
    sourceType: json.sourceType || 'Desconocido',
    style: style,
    metadata: json.metadata || {}
  };
};

export const summarizeText = async (text: string, format: string = 'Ejecutivo'): Promise<SummaryResult> => {
  const prompt = `
    Eres un analista académico experto. Tu tarea es leer el texto proporcionado y generar un resumen estructurado de alta calidad.
    
    Formato solicitado: ${format}
    Texto a resumir: "${text}"

    Responde con un JSON estructurado así:
    {
      "executiveSummary": "Un párrafo denso y claro que capture la esencia total del texto.",
      "keyPoints": ["Punto clave 1", "Punto clave 2", "Punto clave 3 (máximo 5)"],
      "conclusion": "La conclusión final o hallazgo principal del texto.",
      "keywords": ["palabra1", "palabra2", "palabra3"]
    }
  `;

  const response = await ai.models.generateContent({
    model: MODEL_FAST,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          executiveSummary: { type: Type.STRING },
          keyPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
          conclusion: { type: Type.STRING },
          keywords: { type: Type.ARRAY, items: { type: Type.STRING } }
        }
      }
    }
  });

  return JSON.parse(response.text) as SummaryResult;
};

export const analyzeTone = async (text: string): Promise<ToneAnalysisResult> => {
  const prompt = `
    Analiza el tono y sentimiento del siguiente texto desde una perspectiva académica y profesional.
    Evalúa las siguientes métricas de 0 a 100:
    1. Formalidad (¿Es el lenguaje apropiado para un contexto académico?)
    2. Objetividad (¿Es neutral o sesgado?)
    3. Confianza (¿Suena seguro y contundente?)
    4. Claridad (¿Es fácil de entender?)
    5. Empatía/Humanidad (¿Suena natural o robótico?)

    Texto: "${text}"

    Responde con un JSON:
    {
      "overallTone": "ej. Formal y Persuasivo",
      "summary": "Breve descripción cualitativa del tono.",
      "metrics": [
        { "name": "Formalidad", "score": 85, "description": "Uso correcto de vocabulario técnico..." },
        { "name": "Objetividad", "score": 70, "description": "..." },
        { "name": "Confianza", "score": 90, "description": "..." },
        { "name": "Claridad", "score": 60, "description": "..." },
        { "name": "Naturalidad", "score": 50, "description": "..." }
      ],
      "suggestions": ["Sugerencia 1", "Sugerencia 2"]
    }
  `;

  const response = await ai.models.generateContent({
    model: MODEL_FAST,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          overallTone: { type: Type.STRING },
          summary: { type: Type.STRING },
          metrics: { 
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                score: { type: Type.NUMBER },
                description: { type: Type.STRING }
              }
            }
          },
          suggestions: { type: Type.ARRAY, items: { type: Type.STRING } }
        }
      }
    }
  });

  return JSON.parse(response.text) as ToneAnalysisResult;
};
