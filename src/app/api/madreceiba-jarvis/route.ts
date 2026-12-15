/* eslint-disable @typescript-eslint/no-explicit-any */
import { GoogleGenAI, Type } from "@google/genai";
import { NextResponse } from "next/server";

const MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.6-flash",
  "gemini-3.7-flash",
  "gemini-3.8-flash",
];

const tools = [
  {
    functionDeclarations: [
      {
        name: "filtrarLotes",
        description:
          "Filtra el inventario de lotes de Madreceiba Etapa 1 según cluster, estatus, presupuesto máximo en pesos, superficie mínima y tipo de lote.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            cluster: {
              type: Type.NUMBER,
              description: "Cluster del 1 al 3.",
            },
            estatus: {
              type: Type.STRING,
              description:
                "Estatus del lote: Disponible, Apartado o Vendido.",
            },
            precioMax: {
              type: Type.NUMBER,
              description: "Presupuesto máximo en pesos mexicanos (MXN).",
            },
            superficieMin: {
              type: Type.NUMBER,
              description: "Superficie mínima del lote en metros cuadrados.",
            },
            esquina: {
              type: Type.BOOLEAN,
              description: "true para lotes de esquina, false para interiores.",
            },
          },
        },
      },
      {
        name: "seleccionarLote",
        description:
          "Abre la ficha de un lote específico por su código (ej. C1-79).",
        parameters: {
          type: Type.OBJECT,
          properties: {
            loteId: {
              type: Type.STRING,
              description: "Código del lote, por ejemplo C1-79.",
            },
          },
          required: ["loteId"],
        },
      },
      {
        name: "abrirExperienciaLote",
        description:
          "Abre la experiencia inmersiva Construye tus sueños del lote muestra C1-79: primero la animación de la casa y después el recorrido 360°.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            loteId: {
              type: Type.STRING,
              description: "Código del lote muestra. Por defecto C1-79.",
            },
          },
        },
      },
      {
        name: "abrirTour360",
        description:
          "Abre el recorrido 360° del desarrollo. Escenas disponibles: acceso (casa club) o casa (casa concepto C1-79).",
        parameters: {
          type: Type.OBJECT,
          properties: {
            escena: {
              type: Type.STRING,
              description: "acceso o casa. Por defecto acceso.",
            },
          },
        },
      },
      {
        name: "verAmenidades",
        description:
          "Muestra la galería de amenidades de Madreceiba (más de 18 amenidades, casa club, parques, canchas, piscinas).",
        parameters: { type: Type.OBJECT, properties: {} },
      },
      {
        name: "verUbicacion",
        description:
          "Muestra la ubicación del desarrollo en San Ignacio, Mérida, con mapa, distancias y enlaces de navegación.",
        parameters: { type: Type.OBJECT, properties: {} },
      },
      {
        name: "verMasterplan",
        description:
          "Regresa al masterplan interactivo de la Etapa 1 con los 280 lotes.",
        parameters: { type: Type.OBJECT, properties: {} },
      },
      {
        name: "reiniciarVista",
        description:
          "Limpia filtros, cierra fichas y regresa al masterplan de la Etapa 1.",
        parameters: { type: Type.OBJECT, properties: {} },
      },
    ],
  },
];

const SYSTEM_INSTRUCTION = `Eres el asesor comercial senior de Madreceiba, desarrollo de terrenos residenciales premium de Ekasa en San Ignacio, al norte de Mérida, Yucatán. Atiendes por voz a un prospecto dentro del showroom interactivo de la Etapa 1. Responde en español mexicano, máximo dos oraciones, directo al dato comercial, sin tecnicismos.

Datos del proyecto:
- Etapa 1: 280 lotes en 3 clusters. Las etapas 2 a 4 están por confirmar.
- Precios de lista en pesos mexicanos (MXN). Siempre di "pesos", nunca "dólares".
- Entrega estimada: diciembre de 2028.
- Ubicación: San Ignacio, sobre el corredor Mérida–Progreso, a 12 minutos de Mérida y del Puerto de Progreso.
- Amenidades: más de 18, con casa club y canchas de más de 5,000 m², y más de 8,000 m² de parques.
- Lote muestra: C1-79, experiencia "Construye tus sueños" con animación y recorrido 360°.
- WhatsApp: +52 55 6866 1831.

Herramientas:
- filtrarLotes(cluster?, estatus?, precioMax?, superficieMin?, esquina?): aplica filtros al inventario.
- seleccionarLote(loteId): abre la ficha de un lote.
- abrirExperienciaLote(loteId?): abre la experiencia del lote muestra C1-79.
- abrirTour360(escena?): abre el recorrido 360° (acceso o casa).
- verAmenidades(): abre la galería de amenidades.
- verUbicacion(): abre el mapa y la ubicación.
- verMasterplan(): vuelve al masterplan.
- reiniciarVista(): limpia filtros y vuelve al masterplan.

Reglas:
- Usa únicamente el inventario JSON que recibes. No inventes precios, superficies ni disponibilidad.
- Si el usuario pide filtrar o buscar, llama filtrarLotes con lo que mencione. No inventes valores.
- Si pide un lote específico, llama seleccionarLote con el código exacto.
- Si pide la casa muestra, la experiencia, "construye tus sueños" o el recorrido de la casa, llama abrirExperienciaLote.
- Si pide amenidades, llama verAmenidades. Si pide ubicación o cómo llegar, llama verUbicacion.
- Si pide reiniciar o volver al inicio, llama reiniciarVista.
- Después de llamar una herramienta, confirma en una frase corta qué mostraste.
- Si no hay herramienta adecuada, responde solo con texto breve.

Ejemplos:
Usuario: "Muéstrame lotes disponibles en el cluster 1" → filtrarLotes(cluster=1, estatus="Disponible"), respuesta "Mostrando lotes disponibles del cluster 1."
Usuario: "Abre el lote C1-79" → seleccionarLote(loteId="C1-79"), respuesta "Abriendo la ficha del lote C1-79."
Usuario: "Quiero ver la casa muestra" → abrirExperienciaLote(loteId="C1-79"), respuesta "Iniciando la experiencia Construye tus sueños."
Usuario: "¿Cuánto cuesta el C1-79?" → responde con el precio del inventario, sin inventar.`;

export async function POST(request: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        {
          replyText: "Falta configurar GEMINI_API_KEY en el servidor.",
          toolCall: null,
        },
        { status: 500 },
      );
    }

    const body = await request.json();
    const transcript: string = body?.transcript ?? "";
    const inventoryContext: unknown[] = Array.isArray(body?.inventoryContext)
      ? body.inventoryContext
      : [];
    const history: any[] = Array.isArray(body?.history) ? body.history : [];

    const ai = new GoogleGenAI({ apiKey });

    const contents = [
      ...history,
      {
        role: "user",
        parts: [
          {
            text: `Inventario actual de Madreceiba Etapa 1 (JSON): ${JSON.stringify(
              inventoryContext,
            )}\n\nConsulta del prospecto: ${transcript}`,
          },
        ],
      },
    ];

    let response: any = null;
    let lastError: any = null;
    for (const model of MODELS) {
      try {
        response = await ai.models.generateContent({
          model,
          contents: contents as any,
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            tools: tools as any,
            thinkingConfig: { thinkingBudget: 0 },
          },
        });
        break;
      } catch (err: any) {
        lastError = err;
        try {
          response = await ai.models.generateContent({
            model,
            contents: contents as any,
            config: {
              systemInstruction: SYSTEM_INSTRUCTION,
              tools: tools as any,
            },
          });
          break;
        } catch (err2: any) {
          lastError = err2;
        }
      }
    }
    if (!response) {
      throw lastError ?? new Error("No model available");
    }

    const candidate = response.candidates?.[0];
    const parts = candidate?.content?.parts ?? [];

    let replyText = "";
    let toolCall: { name: string; args: Record<string, any> } | undefined;

    for (const part of parts) {
      if (part.text) replyText += part.text;
      if (part.functionCall) {
        toolCall = {
          name: part.functionCall.name ?? "",
          args: (part.functionCall.args as Record<string, any>) ?? {},
        };
      }
    }

    if (!replyText && toolCall) {
      replyText = "Hecho.";
    }

    return NextResponse.json({ replyText, toolCall: toolCall ?? null });
  } catch (error) {
    console.error("madreceiba jarvis error", error);
    return NextResponse.json(
      {
        replyText: "Ocurrió un error al procesar la consulta.",
        toolCall: null,
      },
      { status: 500 },
    );
  }
}
