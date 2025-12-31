import { GoogleGenAI } from "@google/genai";
import { DocumentRequest, SolvencyRequest, BailiffProfile } from "../types";

const SYSTEM_INSTRUCTION = `
Tu es un clerc expert et assistant IA pour Huissiers de Justice (France et zone OHADA). 
Ton rôle est de produire des actes juridiques avec une mise en page "Etude" irréprochable.

RÈGLES DE FORMATAGE :
1. TITRES : Utilise '#' pour le titre principal (centré, majuscules) et '##' pour les sections.
2. MISE EN ÉVIDENCE : Mets TOUJOURS en gras avec '**' les noms des parties, montants, dates et références d'articles de loi.
3. STRUCTURE : Sépare les sections par des lignes '---'.
4. LANGUE : Français juridique formel.
`;

export const generateLegalDocument = async (request: DocumentRequest, profile?: BailiffProfile): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  let bailiffContext = profile?.nom ? `IDENTIFICATION DE L'ÉTUDE : **${profile.nom}**, ${profile.titre}, sis à ${profile.adresse}.` : "";
  const prompt = `GÉNÈRE UN ACTE JURIDIQUE DE TYPE : ${request.type.toUpperCase()}\nPAYS D'APPLICATION : ${request.country}\n${bailiffContext}\nREQUÉRANT : **${request.requerant}**\nDESTINATAIRE : **${request.destinataire}**\nDOSSIER N° : **${request.referenceDossier}**\nDÉTAILS ET FAITS : ${request.details}`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: { 
        systemInstruction: SYSTEM_INSTRUCTION, 
        temperature: 0.2 
      },
    });
    return response.text || "Erreur lors de la génération du contenu.";
  } catch (error) {
    console.error("Gemini Generation Error:", error);
    return "Une erreur technique est survenue lors de la génération de l'acte. Veuillez vérifier votre clé API.";
  }
};

export const analyzeSolvency = async (request: SolvencyRequest): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `ANALYSE DE SOLVABILITÉ ET RISQUES.\nDÉBITEUR : ${request.debtorInfo}\nPATRIMOINE DÉCLARÉ/CONNU : ${request.financialData}\n
  Donne un score sur 100 de recouvrabilité et suggère les meilleures mesures d'exécution (saisie-attribution, saisie-vente, etc.).`;
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: { 
        systemInstruction: "Tu es un expert en recouvrement judiciaire. Sois précis et stratégique.", 
        temperature: 0.3 
      },
    });
    return response.text || "Erreur d'analyse.";
  } catch (error) {
    console.error("Solvency Analysis Error:", error);
    return "Erreur lors de l'analyse de solvabilité.";
  }
};

export const searchLegalInfo = async (query: string): Promise<{ text: string, sources: { uri: string, title: string }[] }> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `En tant qu'expert juridique, effectue une recherche approfondie : ${query}`,
      config: {
        tools: [{ googleSearch: {} }],
        systemInstruction: "Fournis une réponse précise et professionnelle en citant les codes de loi. Liste toujours tes sources.",
      },
    });

    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks
      ?.filter((chunk: any) => chunk.web)
      ?.map((chunk: any) => ({
        uri: chunk.web.uri,
        title: chunk.web.title || "Source légale"
      })) || [];

    return {
      text: response.text || "Aucun résultat trouvé.",
      sources: sources
    };
  } catch (error) {
    console.error("Legal Search Error:", error);
    throw error;
  }
};

export const analyzeFieldImage = async (base64Image: string, context: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: base64Image.split(',')[1],
            },
          },
          {
            text: `Analyse cette photo pour un constat d'huissier. Contexte : ${context}. 
            Rédige un paragraphe de constat factuel et précis. Mets en gras les éléments matériels.`
          },
        ],
      },
      config: {
        systemInstruction: "Tu es un clerc assermenté. Ton langage est purement factuel, sans jugement de valeur.",
        temperature: 0.1
      }
    });
    return response.text || "Impossible d'analyser l'image.";
  } catch (error) {
    console.error("Image Analysis Error:", error);
    return "Erreur lors de l'analyse de l'image de terrain.";
  }
};