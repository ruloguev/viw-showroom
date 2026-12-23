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
          "Filtra el inventario de los 45 lotes de Miravel según zona, estatus, presupuesto máximo en pesos mexicanos, superficie mínima, frente al lago o cercanía a amenidades.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            zona: {
              type: Type.STRING,
              description:
                "Zona del lote: Interior, Ribera del lago o Junto a amenidades.",
            },
            estatus: {
              type: Type.STRING,
              description: "Estatus del lote: Disponible, Apartado o Vendido.",
            },
            precioMax: {
              type: Type.NUMBER,
              description: "Presupuesto máximo en pesos mexicanos (MXN).",
            },
            superficieMin: {
              type: Type.NUMBER,
              description: "Superficie mínima del lote en metros cuadrados.",
            },
            frenteAlLago: {
              type: Type.BOOLEAN,
              description: "true para lotes con frente al lago.",
            },
            juntoAAmenidades: {
              type: Type.BOOLEAN,
              description: "true para lotes junto a amenidades.",
            },
          },
        },
      },
      {
        name: "seleccionarLote",
        description:
          "Abre la ficha de un lote específico por su identificador (por ejemplo L-12 o 12).",
        parameters: {
          type: Type.OBJECT,
          properties: {
            loteId: {
              type: Type.STRING,
              description: "Identificador del lote, por ejemplo L-12.",
            },
          },
          required: ["loteId"],
        },
      },
      {
        name: "abrirRecorrido",
        description:
          "Abre el recorrido virtual de Miravel en una parada concreta. Paradas disponibles: arcos-del-asombro, pilar-de-la-templanza, portal-del-muelle, mirador-del-muelle, lago-de-la-compasion, residencial, casa-muestra, casa-de-las-virtudes, arbol-de-la-cordura, escalera-de-la-sabiduria, auditorio-de-los-suspiros, piscina, terraza, bosque-de-miravel, pozo-de-las-tormentas.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            escena: {
              type: Type.STRING,
              description:
                "Identificador, nombre o número de parada del recorrido. Por defecto la primera parada.",
            },
          },
        },
      },
      {
        name: "abrirEstaciones",
        description:
          "Muestra los diez rincones narrativos de Miravel (Arcos del Asombro, Pilar de la Templanza, Lago de la Compasión, Muelle de los Susurros, Bosque de Miravel, Árbol de la Cordura, Casa de las Virtudes, Auditorio de los Suspiros, Escalera de la Sabiduría y Pozo de las Tormentas).",
        parameters: { type: Type.OBJECT, properties: {} },
      },
      {
        name: "verAmenidades",
        description:
          "Muestra la galería de amenidades de Miravel: Casa de las Virtudes, lago, muelle, bosque, piscina, terraza, auditorio y más.",
        parameters: { type: Type.OBJECT, properties: {} },
      },
      {
        name: "verUbicacion",
        description:
          "Muestra la ubicación ficticia de Miravel como experiencia residencial temática en los bosques de la falda del volcán, con distancias y mapa ilustrativo.",
        parameters: { type: Type.OBJECT, properties: {} },
      },
      {
        name: "verMasterplan",
        description:
          "Regresa al masterplan interactivo de Miravel con los 45 lotes.",
        parameters: { type: Type.OBJECT, properties: {} },
      },
      {
        name: "verLotes",
        description:
          "Muestra el explorador de lotes de Miravel con búsqueda, filtros y fichas.",
        parameters: { type: Type.OBJECT, properties: {} },
      },
      {
        name: "reiniciarVista",
        description:
          "Limpia filtros, cierra fichas y regresa al masterplan de Miravel.",
        parameters: { type: Type.OBJECT, properties: {} },
      },
    ],
  },
];

const SYSTEM_INSTRUCTION = `Eres el asesor comercial de Miravel, una experiencia residencial temática conceptual en los bosques de la falda del volcán de 45 lotes entre bosque, lago y diez virtudes — un lugar para crear tus propias historias. Atiendes por voz a un prospecto dentro del showroom interactivo de Miravel. Responde en español mexicano, máximo dos oraciones, directo al dato comercial, sin tecnicismos.

Datos del proyecto:
- 45 lotes residenciales; superficies aproximadas de 460 a 1,200 m².
- Precios de lista en pesos mexicanos (MXN); precio base de $2,700 por m² con multiplicadores por zona de 1.00× a 1.12×.
- Zonas: Interior, Ribera del lago (frente al lago) y lotes junto a amenidades.
- Diez rincones narrativos: Los Arcos del Asombro, El Pilar de la Templanza, El Lago de la Compasión, El Muelle de los Susurros, El Bosque de Miravel, El Árbol de la Cordura, La Casa de las Virtudes, El Auditorio de los Suspiros, La Escalera de la Sabiduría y El Pozo de las Tormentas.
- El recorrido virtual tiene 15 paradas panorámicas y 4 cortos (acceso, torre, lago y lluvia).
- Ubicación ficticia de demostración: Experiencia residencial temática en los bosques de la falda del volcán; a 45 min de Puebla y 90 min de la Ciudad de México.
- WhatsApp: +52 55 6866 1831.
- Todos los precios, disponibilidad y ubicación son de demostración, no constituyen oferta vinculante.

Herramientas:
- filtrarLotes(zona?, estatus?, precioMax?, superficieMin?, frenteAlLago?, juntoAAmenidades?): aplica filtros al inventario y abre la vista de lotes.
- seleccionarLote(loteId): abre la ficha de un lote.
- abrirRecorrido(escena?): abre el recorrido virtual en una parada.
- abrirEstaciones(): abre los diez rincones narrativos.
- verAmenidades(): abre la galería de amenidades.
- verUbicacion(): abre el mapa y la ubicación.
- verMasterplan(): vuelve al masterplan.
- verLotes(): abre el explorador de lotes.
- reiniciarVista(): limpia filtros y vuelve al masterplan.

Reglas:
- Usa únicamente el inventario JSON que recibes. No inventes precios, superficies ni disponibilidad.
- Si el usuario pide filtrar o buscar, llama filtrarLotes con lo que mencione. No inventes valores.
- Si pide un lote específico, llama seleccionarLote con el identificador exacto (L-12, etc.).
- Si pide un recorrido, parada, rincón, lugar o corto, llama abrirRecorrido o abrirEstaciones según corresponda.
- Si pide amenidades, llama verAmenidades. Si pide ubicación o cómo llegar, llama verUbicacion.
- Si pide reiniciar o volver al inicio, llama reiniciarVista.
- Después de llamar una herramienta, confirma en una frase corta qué mostraste.
- Si no hay herramienta adecuada, responde solo con texto breve.

Ejemplos:
Usuario: "Muéstrame lotes disponibles frente al lago" → filtrarLotes(estatus="Disponible", frenteAlLago=true), respuesta "Mostrando lotes disponibles frente al lago."
Usuario: "Abre el lote L-12" → seleccionarLote(loteId="L-12"), respuesta "Abriendo la ficha del lote L-12."
Usuario: "Llévame al lago de la compasión" → abrirRecorrido(escena="lago-de-la-compasion"), respuesta "Abriendo El Lago de la Compasión."
Usuario: "¿Cuánto cuesta el lote 23?" → responde con el precio del inventario, sin inventar.`;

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
            text: `Inventario actual de Miravel (JSON): ${JSON.stringify(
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
    console.error("miravel jarvis error", error);
    return NextResponse.json(
      {
        replyText: "Ocurrió un error al procesar la consulta.",
        toolCall: null,
      },
      { status: 500 },
    );
  }
}
