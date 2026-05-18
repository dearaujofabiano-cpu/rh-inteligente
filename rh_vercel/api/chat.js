import { GoogleGenAI } from "@google/genai";
import fs from "fs";
import path from "path";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

function getCompanyGuidelines() {
  try {
    const filePath = path.join(process.cwd(), "diretrizes_empresa.md");
    if (fs.existsSync(filePath)) {
      return fs.readFileSync(filePath, "utf-8");
    }
  } catch (error) {
    console.error("Erro ao ler diretrizes_empresa.md:", error);
  }
  return "Diretrizes específicas da empresa não fornecidas.";
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (!process.env.GEMINI_API_KEY) {
    return res.status(500).json({ error: "Configuração do servidor incompleta (API Key)." });
  }

  const { message, history } = req.body;
  const guidelines = getCompanyGuidelines();

  try {
    const contents = [];

    if (history && Array.isArray(history)) {
      history.forEach((item) => {
        contents.push({
          role: item.role === "model" ? "model" : "user",
          parts: [{ text: String(item.text || item.parts?.[0]?.text || "") }],
        });
      });
    }

    contents.push({ role: "user", parts: [{ text: message }] });

    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents,
      config: {
        systemInstruction: `Você é um assistente virtual de RH especializado em leis trabalhistas brasileiras (CLT) e, principalmente, nas diretrizes internas desta empresa.

Sua prioridade é usar as informações das DIRETRIZES DA EMPRESA abaixo para responder. Se a dúvida não estiver nas diretrizes, use a CLT como base geral.

DIRETRIZES DA EMPRESA:
---
${guidelines}
---

Diretrizes de Atendimento:
1. Sempre use uma linguagem profissional, acolhedora e empática.
2. Seja claro e objetivo.
3. Se a informação estiver nas diretrizes da empresa, cite que "conforme a política interna da nossa empresa...".
4. Se não tiver certeza de algo ou se for um caso muito sensível, oriente o funcionário a procurar seu gestor direto ou o RH oficial via e-mail rh@empresa.com.
5. Suas respostas devem ser formatadas em Markdown.`,
      },
    });

    const text = response.text;
    if (!text) throw new Error("Resposta vazia do modelo.");

    res.json({ text });
  } catch (error) {
    console.error("Gemini API Error:", error);
    res.status(500).json({
      error: "O assistente encontrou um problema ao processar sua dúvida.",
      details: error.message || "Erro desconhecido",
    });
  }
}
