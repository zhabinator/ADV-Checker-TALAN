import { GoogleGenAI, Type } from "@google/genai";
import type { AnalysisResponse } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const responseSchema = {
    type: Type.OBJECT,
    properties: {
        verdict: {
            type: Type.STRING,
            enum: ['Compliant', 'Potential Issues', 'Violation'],
            description: "Общий вердикт. 'Compliant' - нарушений не найдено. 'Potential Issues' - есть сомнительные моменты. 'Violation' - есть явные нарушения.",
        },
        findings: {
            type: Type.ARRAY,
            description: "Список найденных потенциальных нарушений.",
            items: {
                type: Type.OBJECT,
                properties: {
                    law: {
                        type: Type.STRING,
                        description: "Название федерального закона или нормативного акта, который может быть нарушен (например, 'ФЗ «О рекламе»').",
                    },
                    article: {
                        type: Type.STRING,
                        description: "Номер статьи закона, которая может быть нарушена (например, 'Статья 5').",
                    },
                    issue: {
                        type: Type.STRING,
                        description: "Краткое описание потенциального нарушения на русском языке.",
                    },
                    recommendation: {
                        type: Type.STRING,
                        description: "Рекомендация по устранению нарушения на русском языке.",
                    },
                },
                required: ["law", "article", "issue", "recommendation"],
            },
        },
        summary: {
            type: Type.STRING,
            description: "Общий вывод и заключение по анализу на русском языке.",
        },
    },
    required: ["verdict", "findings", "summary"],
};

export async function analyzeImageWithGemini(
  base64Image: string,
  mimeType: string
): Promise<AnalysisResponse> {
  try {
    const prompt = `
      Вы — эксперт-юрист, специализирующийся на российском законодательстве о рекламе, в частности на Федеральном законе "О рекламе" от 13.03.2006 N 38-ФЗ и других релевантных нормативных актах.
      Ваша задача — проанализировать предоставленное изображение (которое может быть страницей из документа) на предмет потенциальных нарушений этого законодательства.

      Проанализируйте следующие аспекты (но не ограничивайтесь ими):
      - Наличие недостоверной информации (Статья 5 ФЗ «О рекламе»).
      - Призывы к насилию, незаконным действиям (Статья 5 ФЗ «О рекламе»).
      - Оскорбительные или непристойные образы, сравнения (Статья 5 ФЗ «О рекламе»).
      - Использование образов детей в рекламе товаров, не предназначенных для них (Статья 6 ФЗ «О рекламе»).
      - Реклама алкоголя, табака, азартных игр с нарушениями (Статьи 21, 22, 24, 27 ФЗ «О рекламе»).
      - Некорректные сравнения с конкурентами (Статья 5 ФЗ «О рекламе»).
      - Отсутствие обязательной информации (возрастные маркировки, предупреждения и т.д.).
      - Скрытая реклама.

      Предоставьте ответ в виде JSON, соответствующего предоставленной схеме.
      В поле 'law' укажите название закона (например, 'ФЗ «О рекламе»').
      В поле 'article' укажите номер статьи (например, 'Статья 5').
      Все текстовые поля должны быть на русском языке.
      Если нарушений не найдено, 'findings' должен быть пустым массивом, а 'verdict' - 'Compliant'.
    `;
    
    const imagePart = {
      inlineData: {
        data: base64Image,
        mimeType: mimeType,
      },
    };

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: { parts: [imagePart, { text: prompt }] },
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      },
    });

    const jsonText = response.text.trim();
    return JSON.parse(jsonText) as AnalysisResponse;

  } catch (error) {
    console.error("Error analyzing image with Gemini:", error);
    if (error instanceof Error && error.message.includes("SAFETY")) {
        throw new Error("Анализ невозможен. Изображение нарушает политику безопасности.");
    }
    throw new Error("Не удалось получить анализ от Gemini. Пожалуйста, попробуйте еще раз.");
  }
}