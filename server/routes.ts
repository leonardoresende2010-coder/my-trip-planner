import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { GoogleGenAI } from "@google/genai";
import multer from "multer";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";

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
  
  // Setup Replit Auth (BEFORE other routes)
  await setupAuth(app);
  registerAuthRoutes(app);
  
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

      const profile = await storage.getLatestProfile();
      const profileContext = profile 
        ? `\n\nPerfil do viajante: Estilo=${profile.estilo}, Ritmo=${profile.ritmo}, Interesses=${profile.interesses.join(",")}, Sensibilidades=${profile.sensibilidades.join(",")}`
        : "";

      const prompt = `Voce e um especialista em viagens para brasileiros. Analise o destino "${query}" e forneca informacoes detalhadas no formato JSON.${profileContext}

IMPORTANTE: Retorne APENAS o JSON, sem markdown, sem \`\`\`, sem explicacoes adicionais.

{
  "name": "Nome da cidade",
  "country": "Nome do pais",
  "perrengueVendedores": <numero de 1-10, onde 1=nenhum assedio, 10=assedio extremo de vendedores ambulantes>,
  "perrengueSeguranca": <numero de 1-10, onde 1=muito perigoso, 10=extremamente seguro>,
  "clima": "<descricao breve do clima tipico, ex: Tropical, Temperado, Frio>",
  "receptividade": "<como a populacao local trata turistas brasileiros, ex: Muito Acolhedor, Acolhedor, Neutro, Reservado>",
  "custoLow": <custo diario em BRL para viajante economico, hostel, comida de rua>,
  "custoMedium": <custo diario em BRL para viajante medio, hotel 3*, restaurantes>,
  "custoHigh": <custo diario em BRL para viajante premium, hotel 5*, experiencias exclusivas>,
  "transporteRecomendado": "<Transporte Publico / Uber e Taxi / Aluguel de Carro>",
  "transporteDescricao": "<explicacao curta de por que essa opcao e melhor>",
  "assistenciaMedica": <numero de 0-10, onde 0=sem infraestrutura medica, 10=excelente: hospitais modernos, farmacias 24h, ambulancias rapidas>
}

Considere a taxa de cambio atual e custos reais para brasileiros viajando para esse destino. Para assistencia medica, avalie a disponibilidade de hospitais, postos de saude, farmacias e tempo de resposta de emergencias na regiao.`;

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
        transporteRecomendado: destinationData.transporteRecomendado || "Transporte Publico",
        transporteDescricao: destinationData.transporteDescricao || null,
        assistenciaMedica: destinationData.assistenciaMedica || 5,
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

      const profile = await storage.getLatestProfile();
      const profileContext = profile 
        ? `\n\nPerfil do viajante: Estilo=${profile.estilo}, Ritmo=${profile.ritmo}, Interesses=${profile.interesses.join(",")}, Sensibilidades=${profile.sensibilidades.join(",")}`
        : "";

      const prompt = `Você é um guia de viagem especializado em experiências "lado B" - lugares autênticos, fora do circuito turístico tradicional, perfeitos para brasileiros que querem vivenciar o destino como um local.

O viajante disse: "${context}"${profileContext}

Sugira exatamente 3 atividades que se encaixem perfeitamente no contexto e humor do viajante. Foque em experiências:
- Relaxantes se a pessoa está cansada
- Cobertas se está chovendo
- Autênticas e locais (não turísticas)
- Acessíveis para brasileiros
- Alinhadas com o perfil e interesses do viajante

IMPORTANTE: Retorne APENAS o JSON, sem markdown, sem \`\`\`, sem explicações.

{
  "destination": "<cidade extraída do contexto ou null>",
  "suggestions": [
    {
      "title": "<nome curto da atividade>",
      "description": "<descrição de 2-3 frases explicando o local e por que é especial>",
      "type": "<Relaxamento | Cultura | Gastronomia | Música | Natureza | Compras>",
      "lat": <latitude do local se conhecida, ou null>,
      "lng": <longitude do local se conhecida, ou null>
    },
    {
      "title": "<nome curto da atividade>",
      "description": "<descrição de 2-3 frases>",
      "type": "<tipo>",
      "lat": <latitude ou null>,
      "lng": <longitude ou null>
    },
    {
      "title": "<nome curto da atividade>",
      "description": "<descrição de 2-3 frases>",
      "type": "<tipo>",
      "lat": <latitude ou null>,
      "lng": <longitude ou null>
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
        suggestions: (plannerData.suggestions || []).map((s: any) => ({
          title: s.title,
          description: s.description,
          type: s.type,
          lat: s.lat || null,
          lng: s.lng || null,
        })),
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

  // Traveler Profile endpoints (protected)
  app.get("/api/profile", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }
      const profile = await storage.getProfileByUserId(userId);
      res.json(profile || null);
    } catch (error) {
      console.error("Error fetching profile:", error);
      res.status(500).json({ error: "Failed to fetch profile" });
    }
  });

  app.post("/api/profile", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }
      
      const existingProfile = await storage.getProfileByUserId(userId);
      if (existingProfile) {
        return res.status(400).json({ error: "Profile already exists. Use PATCH to update." });
      }
      
      const profileData = {
        userId,
        numAdultos: req.body.numAdultos || 1,
        numCriancas: req.body.numCriancas || 0,
        numHomens: req.body.numHomens || 0,
        numMulheres: req.body.numMulheres || 0,
        idadeMedia: req.body.idadeMedia || "adulto",
        duracaoDias: req.body.duracaoDias || 7,
        estilo: req.body.estilo || "medium",
        ritmo: req.body.ritmo || "normal",
        preferenciasClima: req.body.preferenciasClima || [],
        interesses: req.body.interesses || [],
        sensibilidades: req.body.sensibilidades || [],
        orcamentoDisponivel: req.body.orcamentoDisponivel,
        tipoViagem: req.body.tipoViagem || "medium",
        perfilCompleto: req.body.perfilCompleto || 0,
      };
      
      const profile = await storage.createTravelerProfile(profileData);
      res.status(201).json(profile);
    } catch (error) {
      console.error("Error creating profile:", error);
      res.status(500).json({ error: "Failed to create profile" });
    }
  });

  app.patch("/api/profile/:id", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user?.claims?.sub;
      const id = parseInt(req.params.id);
      
      const existingProfile = await storage.getTravelerProfile(id);
      if (!existingProfile || existingProfile.userId !== userId) {
        return res.status(404).json({ error: "Profile not found" });
      }
      
      const updates = req.body;
      const profile = await storage.updateTravelerProfile(id, updates);
      if (!profile) {
        return res.status(404).json({ error: "Profile not found" });
      }
      res.json(profile);
    } catch (error) {
      console.error("Error updating profile:", error);
      res.status(500).json({ error: "Failed to update profile" });
    }
  });

  // Destination suggestions based on profile
  app.get("/api/destinations/suggestions", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }

      const profile = await storage.getProfileByUserId(userId);
      if (!profile) {
        return res.status(400).json({ error: "Profile not found. Complete your profile first." });
      }

      const budgetLabel = profile.estilo === "low" ? "economico" : profile.estilo === "high" ? "premium" : "moderado";
      const climaPrefs = profile.preferenciasClima?.length > 0 ? profile.preferenciasClima.join(", ") : "qualquer clima";
      const interesses = profile.interesses?.length > 0 ? profile.interesses.join(", ") : "cultura, gastronomia";
      const sensibilidades = profile.sensibilidades?.length > 0 ? profile.sensibilidades.join(", ") : "nenhuma";
      const groupInfo = `${profile.numAdultos} adultos${profile.numCriancas > 0 ? ` e ${profile.numCriancas} criancas` : ""}, faixa etaria ${profile.idadeMedia}`;

      const prompt = `Voce e um especialista em viagens internacionais para brasileiros. Com base no perfil abaixo, sugira 4 destinos internacionais ideais.

PERFIL DO VIAJANTE:
- Orcamento: ${budgetLabel}
- Grupo: ${groupInfo}
- Duracao da viagem: ${profile.duracaoDias} dias
- Clima preferido: ${climaPrefs}
- Interesses: ${interesses}
- Sensibilidades (evitar): ${sensibilidades}
- Ritmo: ${profile.ritmo}

IMPORTANTE: Retorne APENAS o JSON, sem markdown, sem \`\`\`, sem explicacoes.

{
  "suggestions": [
    {
      "city": "<nome da cidade>",
      "country": "<pais>",
      "reasoning": "<explicacao curta de 1-2 frases de por que combina com o perfil>",
      "matchScore": <numero de 1-100 indicando compatibilidade>,
      "highlights": ["<destaque 1>", "<destaque 2>", "<destaque 3>"],
      "estimatedDailyCost": <custo diario estimado em BRL>
    }
  ]
}

Considere destinos variados (Europa, Asia, Americas) que combinem com o perfil. Priorize seguranca, custo-beneficio e facilidade para brasileiros.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      const text = response.text || "";
      const jsonMatch = text.match(/\{[\s\S]*\}/);

      if (!jsonMatch) {
        return res.status(500).json({ error: "Failed to parse AI response" });
      }

      const data = JSON.parse(jsonMatch[0]);
      res.json({
        suggestions: data.suggestions || [],
        profile: {
          estilo: profile.estilo,
          ritmo: profile.ritmo,
          interesses: profile.interesses,
        },
      });
    } catch (error) {
      console.error("Error generating destination suggestions:", error);
      res.status(500).json({ error: "Failed to generate suggestions" });
    }
  });

  // Budget evaluation endpoint
  app.post("/api/budget/evaluate", isAuthenticated, async (req: any, res: Response) => {
    try {
      const { orcamento, duracao, numPessoas, estilo } = req.body;

      if (!orcamento || !duracao || !numPessoas) {
        return res.status(400).json({ error: "Orcamento, duracao, and numPessoas are required" });
      }

      const dailyBudget = orcamento / duracao / numPessoas;
      
      const thresholds = {
        low: 150,
        medium: 400,
        high: 800,
      };

      let perfilRecomendado: string;
      let fits: boolean;
      let avaliacaoOrcamento: string;

      if (dailyBudget >= thresholds.high) {
        perfilRecomendado = "high";
        fits = estilo === "high" || estilo === "mixed";
        avaliacaoOrcamento = "Orcamento excelente! Voce pode aproveitar experiencias premium.";
      } else if (dailyBudget >= thresholds.medium) {
        perfilRecomendado = "medium";
        fits = estilo === "medium" || estilo === "mixed" || estilo === "high";
        avaliacaoOrcamento = estilo === "high" 
          ? "Orcamento moderado. Considere reduzir para estilo moderado ou misto."
          : "Orcamento adequado para viagem moderada com boas experiencias.";
      } else if (dailyBudget >= thresholds.low) {
        perfilRecomendado = "low";
        fits = estilo === "low" || estilo === "mixed";
        avaliacaoOrcamento = estilo === "low"
          ? "Orcamento economico. Perfeito para viajantes que querem explorar com economia."
          : "Orcamento apertado para o estilo selecionado. Considere opcoes mais economicas.";
      } else {
        perfilRecomendado = "low";
        fits = false;
        avaliacaoOrcamento = "Orcamento muito limitado. Considere reduzir duracao ou numero de pessoas.";
      }

      res.json({
        avaliacaoOrcamento,
        perfilRecomendado,
        dailyBudget: Math.round(dailyBudget * 100) / 100,
        fits,
        thresholds,
      });
    } catch (error) {
      console.error("Error evaluating budget:", error);
      res.status(500).json({ error: "Failed to evaluate budget" });
    }
  });

  // POI endpoints
  app.post("/api/poi/nearby", async (req: Request, res: Response) => {
    try {
      const { lat, lng, radius = 10 } = req.body;
      
      if (!lat || !lng) {
        return res.status(400).json({ error: "Latitude and longitude are required" });
      }

      const existingPois = await storage.getPoisNearby(lat, lng, radius);
      if (existingPois.length > 0) {
        return res.json(existingPois);
      }

      const profile = await storage.getLatestProfile();
      const profileContext = profile 
        ? `Perfil do viajante: Estilo=${profile.estilo}, Ritmo=${profile.ritmo}, Interesses=${profile.interesses.join(",")}, Sensibilidades=${profile.sensibilidades.join(",")}`
        : "Perfil padrão: viajante moderado";

      const prompt = `Voce e um especialista em viagens para brasileiros. Gere 6 pontos de interesse proximos as coordenadas (${lat}, ${lng}).

${profileContext}

IMPORTANTE: Retorne APENAS o JSON, sem markdown, sem \`\`\`.

{
  "pois": [
    {
      "name": "<nome do local>",
      "type": "<restaurante | atracao | natureza | cultural | compras>",
      "description": "<descricao curta de 1-2 frases>",
      "lat": <latitude proxima>,
      "lng": <longitude proxima>,
      "rating": <nota de 1-5>,
      "estimatedCost": <custo estimado em BRL>,
      "perrengueScore": <1-10, onde 1=muito tranquilo, 10=muito desconfortavel para brasileiros>,
      "climaResumo": "<resumo do clima no local: Quente, Ameno, Frio>",
      "receptividadeResumo": "<como tratam turistas brasileiros: Muito Acolhedor, Acolhedor, Neutro, Reservado>"
    }
  ]
}`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      const text = response.text || "";
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      
      if (!jsonMatch) {
        return res.status(500).json({ error: "Failed to parse AI response" });
      }

      const data = JSON.parse(jsonMatch[0]);
      const pois = await storage.createManyPois(
        (data.pois || []).map((p: any) => ({
          name: p.name,
          type: p.type,
          description: p.description,
          lat: p.lat || lat + (Math.random() - 0.5) * 0.02,
          lng: p.lng || lng + (Math.random() - 0.5) * 0.02,
          rating: p.rating,
          estimatedCost: p.estimatedCost,
          perrengueScore: p.perrengueScore || 5,
          climaResumo: p.climaResumo || null,
          receptividadeResumo: p.receptividadeResumo || null,
        }))
      );

      res.json(pois);
    } catch (error) {
      console.error("Error fetching nearby POIs:", error);
      res.status(500).json({ error: "Failed to fetch nearby POIs" });
    }
  });

  app.post("/api/poi/destination", async (req: Request, res: Response) => {
    try {
      const { city, country } = req.body;
      
      if (!city) {
        return res.status(400).json({ error: "City is required" });
      }

      const existingPois = await storage.getPoisByCity(city);
      if (existingPois.length > 0) {
        return res.json(existingPois);
      }

      const profile = await storage.getLatestProfile();
      const profileContext = profile 
        ? `Perfil do viajante: Estilo=${profile.estilo}, Ritmo=${profile.ritmo}, Interesses=${profile.interesses.join(",")}, Sensibilidades=${profile.sensibilidades.join(",")}`
        : "Perfil padrão: viajante moderado";

      const prompt = `Voce e um especialista em viagens para brasileiros em ${city}${country ? ", " + country : ""}. Gere 8 pontos de interesse imperdiveis na cidade.

${profileContext}

IMPORTANTE: Retorne APENAS o JSON, sem markdown, sem \`\`\`.

{
  "pois": [
    {
      "name": "<nome do local>",
      "type": "<restaurante | atracao | natureza | cultural | compras>",
      "description": "<descricao curta de 1-2 frases>",
      "lat": <latitude real do local>,
      "lng": <longitude real do local>,
      "city": "${city}",
      "country": "${country || ""}",
      "rating": <nota de 1-5>,
      "estimatedCost": <custo estimado em BRL>,
      "perrengueScore": <1-10, onde 1=muito tranquilo sem assedio, 10=muito desconfortavel com vendedores insistentes>,
      "climaResumo": "<clima tipico do local: Tropical, Quente, Ameno, Frio, Muito Frio>",
      "receptividadeResumo": "<como tratam turistas brasileiros: Muito Acolhedor, Acolhedor, Neutro, Reservado>"
    }
  ]
}`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      const text = response.text || "";
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      
      if (!jsonMatch) {
        return res.status(500).json({ error: "Failed to parse AI response" });
      }

      const data = JSON.parse(jsonMatch[0]);
      const pois = await storage.createManyPois(
        (data.pois || []).map((p: any) => ({
          name: p.name,
          type: p.type,
          description: p.description,
          lat: p.lat,
          lng: p.lng,
          city: p.city || city,
          country: p.country || country,
          rating: p.rating,
          estimatedCost: p.estimatedCost,
          perrengueScore: p.perrengueScore || 5,
          climaResumo: p.climaResumo || null,
          receptividadeResumo: p.receptividadeResumo || null,
        }))
      );

      res.json(pois);
    } catch (error) {
      console.error("Error fetching destination POIs:", error);
      res.status(500).json({ error: "Failed to fetch destination POIs" });
    }
  });

  // Route optimization endpoint
  app.post("/api/routes/optimize", async (req: Request, res: Response) => {
    try {
      const { poiIds, startLat, startLng } = req.body;

      if (!poiIds || poiIds.length === 0) {
        return res.status(400).json({ error: "POI IDs are required" });
      }

      const pois = await Promise.all(
        poiIds.map((id: number) => storage.getPoi(id))
      );
      
      const validPois = pois.filter(Boolean) as any[];
      
      if (validPois.length === 0) {
        return res.status(404).json({ error: "No valid POIs found" });
      }

      // Nearest neighbor algorithm for route optimization
      const optimizedRoute: any[] = [];
      const remaining = [...validPois];
      let currentLat = startLat || remaining[0].lat;
      let currentLng = startLng || remaining[0].lng;

      while (remaining.length > 0) {
        let nearestIdx = 0;
        let nearestDist = Infinity;

        remaining.forEach((poi, idx) => {
          const dist = haversineDistance(currentLat, currentLng, poi.lat, poi.lng);
          if (dist < nearestDist) {
            nearestDist = dist;
            nearestIdx = idx;
          }
        });

        const nearest = remaining.splice(nearestIdx, 1)[0];
        optimizedRoute.push({
          ...nearest,
          distanceFromPrevious: nearestDist,
        });
        currentLat = nearest.lat;
        currentLng = nearest.lng;
      }

      // Calculate total distance
      let totalDistance = 0;
      optimizedRoute.forEach(poi => {
        totalDistance += poi.distanceFromPrevious || 0;
      });

      // Generate Google Maps multi-stop URL
      const waypoints = optimizedRoute.map(p => `${p.lat},${p.lng}`).join("/");
      const mapsUrl = startLat && startLng
        ? `https://www.google.com/maps/dir/${startLat},${startLng}/${waypoints}`
        : `https://www.google.com/maps/dir/${waypoints}`;

      res.json({
        route: optimizedRoute,
        totalDistanceKm: Math.round(totalDistance * 10) / 10,
        mapsUrl,
      });
    } catch (error) {
      console.error("Error optimizing route:", error);
      res.status(500).json({ error: "Failed to optimize route" });
    }
  });

  // Brazilian reviews search endpoint
  app.post("/api/reviews/brazilian", async (req: Request, res: Response) => {
    try {
      const { destination, poiName } = req.body;
      
      if (!destination) {
        return res.status(400).json({ error: "Destination is required" });
      }

      const searchContext = poiName 
        ? `${poiName} em ${destination}` 
        : destination;

      const prompt = `Voce e um especialista em viagens e conhece bem as experiencias de viajantes brasileiros.

Busque e resuma avaliacoes e experiencias de viajantes BRASILEIROS sobre: "${searchContext}"

Considere fontes como blogs de viagem brasileiros, TripAdvisor (comentarios em portugues), grupos de viagem no Facebook, Reddit r/brasil, Melhores Destinos, Viajantes Nao Viajo Sozinha, etc.

IMPORTANTE: Retorne APENAS o JSON, sem markdown, sem \`\`\`.

{
  "destination": "${destination}",
  "poiName": ${poiName ? `"${poiName}"` : "null"},
  "reviews": [
    {
      "source": "<fonte: blog, forum, TripAdvisor BR, etc>",
      "summary": "<resumo de 2-3 frases da experiencia relatada>",
      "sentiment": "<positivo | neutro | negativo>",
      "highlights": ["<ponto destacado 1>", "<ponto destacado 2>"],
      "warnings": ["<alerta ou problema mencionado, se houver>"],
      "date": "<mes/ano aproximado se disponivel, ou null>"
    }
  ],
  "overallSentiment": "<positivo | misto | negativo>",
  "keyTakeaways": ["<conclusao 1>", "<conclusao 2>", "<conclusao 3>"],
  "brazilianSpecificTips": ["<dica especifica para brasileiros>", "<outra dica>"]
}

Gere entre 3 e 5 avaliacoes representativas. Foque em experiencias reais e praticas para brasileiros.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      const text = response.text || "";
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      
      if (!jsonMatch) {
        return res.status(500).json({ error: "Failed to parse AI response" });
      }

      const data = JSON.parse(jsonMatch[0]);
      res.json(data);
    } catch (error) {
      console.error("Error searching Brazilian reviews:", error);
      res.status(500).json({ error: "Failed to search reviews" });
    }
  });

  // YouTube videos search endpoint
  app.post("/api/videos/search", async (req: Request, res: Response) => {
    try {
      const { destination, topic } = req.body;
      
      if (!destination) {
        return res.status(400).json({ error: "Destination is required" });
      }

      const searchQuery = topic 
        ? `${destination} ${topic}` 
        : destination;

      const prompt = `Voce e um especialista em conteudo de viagens no YouTube, focado em criadores brasileiros.

Sugira videos do YouTube relevantes para viajantes brasileiros interessados em: "${searchQuery}"

Considere canais brasileiros populares como Estevam Pelo Mundo, Viaje Comigo, Canal Viagens, Mala Pronta, e outros criadores de conteudo de viagem em portugues.

IMPORTANTE: Retorne APENAS o JSON, sem markdown, sem \`\`\`.

{
  "searchQuery": "${searchQuery}",
  "videos": [
    {
      "title": "<titulo sugerido do video>",
      "channel": "<nome do canal brasileiro>",
      "description": "<descricao de 1-2 frases do que o video aborda>",
      "relevance": "<por que e util para o viajante>",
      "searchUrl": "<URL de busca no YouTube: https://www.youtube.com/results?search_query=...>",
      "topics": ["<topico 1>", "<topico 2>"],
      "thumbnailKeywords": "<palavras-chave para descrever a thumbnail ideal, ex: aurora boreal noruega paisagem>"
    }
  ],
  "recommendedChannels": [
    {
      "name": "<nome do canal>",
      "specialty": "<especialidade: viagens economicas, luxo, aventura, familia, etc>",
      "channelUrl": "<URL do canal no YouTube>"
    }
  ]
}

Sugira entre 4 e 6 videos relevantes e 3 canais recomendados. Gere URLs de busca validas no YouTube usando termos em portugues.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      const text = response.text || "";
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      
      if (!jsonMatch) {
        return res.status(500).json({ error: "Failed to parse AI response" });
      }

      const data = JSON.parse(jsonMatch[0]);
      
      // Add thumbnail URLs to videos based on keywords
      if (data.videos && Array.isArray(data.videos)) {
        data.videos = data.videos.map((video: any, index: number) => {
          const keywords = video.thumbnailKeywords || searchQuery;
          const encodedKeywords = encodeURIComponent(keywords);
          return {
            ...video,
            thumbnailUrl: `https://source.unsplash.com/400x225/?${encodedKeywords},travel&sig=${index}`,
          };
        });
      }
      
      res.json(data);
    } catch (error) {
      console.error("Error searching YouTube videos:", error);
      res.status(500).json({ error: "Failed to search videos" });
    }
  });

  // Budget plan endpoint
  app.post("/api/budget/plan", async (req: Request, res: Response) => {
    try {
      const { orcamentoTotal, diasViagem, numViajantes, destino } = req.body;
      
      if (!orcamentoTotal || !diasViagem || !numViajantes || !destino) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      const diariaTotal = orcamentoTotal / diasViagem;
      const diariaPorPessoa = diariaTotal / numViajantes;
      
      // Classify traveler
      let perfil = "medium";
      let classificacao = "Viajante Confortavel";
      let diariaRecomendada = diariaTotal;
      
      if (diariaPorPessoa < 200) {
        perfil = "low_cost";
        classificacao = "Viajante Low Cost";
        diariaRecomendada = 200 * numViajantes;
      } else if (diariaPorPessoa < 500) {
        perfil = "medium";
        classificacao = "Viajante Confortavel";
        diariaRecomendada = 400 * numViajantes;
      } else if (diariaPorPessoa < 800) {
        perfil = "high_cost";
        classificacao = "Viajante Premium";
        diariaRecomendada = 650 * numViajantes;
      } else {
        perfil = "high_cost";
        classificacao = "Viajante Ultra Premium";
        diariaRecomendada = orcamentoTotal / diasViagem;
      }

      const prompt = `Voce e um especialista em viagens e hospedagem.

Gere um plano detalhado para ${numViajantes} viajante(s) em ${destino} por ${diasViagem} dias, classificados como "${classificacao}".

IMPORTANTE: Retorne APENAS o JSON, sem markdown, sem \`\`\`.

{
  "hoteis": [
    {
      "nome": "<nome do hotel>",
      "tipo": "<tipo: 5 estrelas, 3 estrelas, pousada, hostel, airbnb>",
      "priceRange": "<range de preco>",
      "descricao": "<descricao curta>"
    }
  ],
  "atracoesDiarias": [
    {
      "dia": 1,
      "atracao": "<nome da atracao>",
      "descricao": "<descricao da atracao>",
      "tipo": "<tipo: culturalmente, natureza, gastronomia, compras, vida noturna>"
    }
  ]
}

Gere 3 hoteis adaptados ao perfil e ${diasViagem} atracoes (uma por dia) para ${destino}.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      const text = response.text();
      let jsonMatch = text.match(/\{[\s\S]*\}/);
      
      if (!jsonMatch) {
        return res.status(500).json({ error: "Failed to parse AI response" });
      }

      const data = JSON.parse(jsonMatch[0]);
      
      res.json({
        perfil,
        classificacao,
        diariaRecomendada,
        hoteis: data.hoteis || [],
        atracoesDiarias: data.atracoesDiarias || [],
      });
    } catch (error) {
      console.error("Error planning budget:", error);
      res.status(500).json({ error: "Failed to generate plan" });
    }
  });

  return httpServer;
}

function haversineDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLng/2) * Math.sin(dLng/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}
