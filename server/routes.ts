import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { GoogleGenAI } from "@google/genai";
import multer from "multer";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

const ai = new GoogleGenAI({
  apiKey: process.env.AI_INTEGRATIONS_GEMINI_API_KEY,
  httpOptions: {
    apiVersion: "",
    baseUrl: process.env.AI_INTEGRATIONS_GEMINI_BASE_URL,
  },
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.post("/api/destinations/search", async (req: Request, res: Response) => {
    try {
      const { query } = req.body;
      
      if (!query) {
        return res.status(400).json({ error: "Query is required" });
      }

      const existingDestinations = await storage.searchDestinations(query);
      if (existingDestinations.length > 0) {
        return res.json(existingDestinations[0]);
      }

      const prompt = `Você é um especialista em viagens para brasileiros. Analise o destino "${query}" e forneça informações detalhadas no formato JSON.

IMPORTANTE: Retorne APENAS o JSON, sem markdown, sem \`\`\`, sem explicações adicionais.

{
  "name": "Nome da cidade",
  "country": "Nome do país",
  "perrengueVendedores": <número de 1-10, onde 1=nenhum assédio, 10=assédio extremo de vendedores ambulantes>,
  "perrengueSeguranca": <número de 1-10, onde 1=muito perigoso, 10=extremamente seguro>,
  "clima": "<descrição breve do clima típico, ex: Tropical, Temperado, Frio>",
  "receptividade": "<como a população local trata turistas brasileiros, ex: Muito Acolhedor, Acolhedor, Neutro, Reservado>",
  "custoLow": <custo diário em BRL para viajante econômico, hostel, comida de rua>,
  "custoMedium": <custo diário em BRL para viajante médio, hotel 3*, restaurantes>,
  "custoHigh": <custo diário em BRL para viajante premium, hotel 5*, experiências exclusivas>,
  "transporteRecomendado": "<Transporte Público / Uber e Táxi / Aluguel de Carro>",
  "transporteDescricao": "<explicação curta de por que essa opção é melhor>"
}

Considere a taxa de câmbio atual e custos reais para brasileiros viajando para esse destino.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      const text = response.text || "";
      
      let jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        return res.status(500).json({ error: "Failed to parse AI response" });
      }

      const destinationData = JSON.parse(jsonMatch[0]);
      
      const newDestination = await storage.createDestination({
        name: destinationData.name || query,
        country: destinationData.country || "Desconhecido",
        perrengueVendedores: destinationData.perrengueVendedores || 5,
        perrengueSeguranca: destinationData.perrengueSeguranca || 5,
        clima: destinationData.clima || "Variado",
        receptividade: destinationData.receptividade || "Neutro",
        custoLow: destinationData.custoLow || 200,
        custoMedium: destinationData.custoMedium || 400,
        custoHigh: destinationData.custoHigh || 800,
        transporteRecomendado: destinationData.transporteRecomendado || "Transporte Público",
        transporteDescricao: destinationData.transporteDescricao || null,
      });

      res.json(newDestination);
    } catch (error) {
      console.error("Error searching destination:", error);
      res.status(500).json({ error: "Failed to analyze destination" });
    }
  });

  app.get("/api/destinations", async (req: Request, res: Response) => {
    try {
      const destinations = await storage.getAllDestinations();
      res.json(destinations);
    } catch (error) {
      console.error("Error fetching destinations:", error);
      res.status(500).json({ error: "Failed to fetch destinations" });
    }
  });

  app.post("/api/planner", async (req: Request, res: Response) => {
    try {
      const { context } = req.body;
      
      if (!context) {
        return res.status(400).json({ error: "Context is required" });
      }

      const prompt = `Você é um guia de viagem especializado em experiências "lado B" - lugares autênticos, fora do circuito turístico tradicional, perfeitos para brasileiros que querem vivenciar o destino como um local.

O viajante disse: "${context}"

Sugira exatamente 3 atividades que se encaixem perfeitamente no contexto e humor do viajante. Foque em experiências:
- Relaxantes se a pessoa está cansada
- Cobertas se está chovendo
- Autênticas e locais (não turísticas)
- Acessíveis para brasileiros

IMPORTANTE: Retorne APENAS o JSON, sem markdown, sem \`\`\`, sem explicações.

{
  "destination": "<cidade extraída do contexto ou null>",
  "suggestions": [
    {
      "title": "<nome curto da atividade>",
      "description": "<descrição de 2-3 frases explicando o local e por que é especial>",
      "type": "<Relaxamento | Cultura | Gastronomia | Música | Natureza | Compras>"
    },
    {
      "title": "<nome curto da atividade>",
      "description": "<descrição de 2-3 frases>",
      "type": "<tipo>"
    },
    {
      "title": "<nome curto da atividade>",
      "description": "<descrição de 2-3 frases>",
      "type": "<tipo>"
    }
  ]
}`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      const text = response.text || "";
      
      let jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        return res.status(500).json({ error: "Failed to parse AI response" });
      }

      const plannerData = JSON.parse(jsonMatch[0]);
      
      await storage.createAiQuery({
        userContext: context,
        destination: plannerData.destination || null,
        suggestions: plannerData.suggestions?.map((s: any) => s.title) || [],
      });

      res.json({
        destination: plannerData.destination,
        suggestions: plannerData.suggestions || [],
      });
    } catch (error) {
      console.error("Error in planner:", error);
      res.status(500).json({ error: "Failed to generate suggestions" });
    }
  });

  app.get("/api/ai-queries", async (req: Request, res: Response) => {
    try {
      const queries = await storage.getAiQueries();
      res.json(queries);
    } catch (error) {
      console.error("Error fetching AI queries:", error);
      res.status(500).json({ error: "Failed to fetch queries" });
    }
  });

  app.get("/api/documents", async (req: Request, res: Response) => {
    try {
      const documents = await storage.getDocuments();
      res.json(documents);
    } catch (error) {
      console.error("Error fetching documents:", error);
      res.status(500).json({ error: "Failed to fetch documents" });
    }
  });

  app.post("/api/documents", upload.single("file"), async (req: Request, res: Response) => {
    try {
      const file = req.file;
      const { type } = req.body;

      if (!file) {
        return res.status(400).json({ error: "File is required" });
      }

      const base64Data = `data:${file.mimetype};base64,${file.buffer.toString("base64")}`;

      const document = await storage.createDocument({
        name: file.originalname,
        type: type || "other",
        fileData: base64Data,
        mimeType: file.mimetype,
        size: file.size,
      });

      res.status(201).json(document);
    } catch (error) {
      console.error("Error uploading document:", error);
      res.status(500).json({ error: "Failed to upload document" });
    }
  });

  app.get("/api/documents/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const document = await storage.getDocument(id);
      
      if (!document) {
        return res.status(404).json({ error: "Document not found" });
      }

      res.json(document);
    } catch (error) {
      console.error("Error fetching document:", error);
      res.status(500).json({ error: "Failed to fetch document" });
    }
  });

  app.delete("/api/documents/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteDocument(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting document:", error);
      res.status(500).json({ error: "Failed to delete document" });
    }
  });

  return httpServer;
}
