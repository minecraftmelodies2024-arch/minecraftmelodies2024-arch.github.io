import { GoogleGenAI, Type } from "@google/genai";
import { EssayParams, EssaySection } from "../types";

// Fallback to window.process if process is undefined (for browser environments)
const getApiKey = () => {
  if (typeof process !== 'undefined' && process.env && process.env.API_KEY) {
    return process.env.API_KEY;
  }
  // @ts-ignore
  if (typeof window !== 'undefined' && window.process && window.process.env && window.process.env.API_KEY) {
    // @ts-ignore
    return window.process.env.API_KEY;
  }
  return '';
};

const ai = new GoogleGenAI({ apiKey: getApiKey() });

// Helper to clean JSON string if model adds markdown blocks or conversational text
const cleanJsonString = (text: string) => {
  // Try to find JSON content within markdown code blocks first
  const match = text.match(/```json([\s\S]*?)```/);
  if (match) {
    return match[1].trim();
  }
  // Fallback: try finding any code block
  const matchGeneric = text.match(/```([\s\S]*?)```/);
  if (matchGeneric) {
    return matchGeneric[1].trim();
  }
  
  // If no code blocks, assume the whole text is JSON but trim whitespace
  return text.trim();
};

// Essay Generation
export const generateEssayContent = async (params: EssayParams): Promise<EssaySection[]> => {
  const { topic, outline, length, language } = params;

  // Define JSON schema to ensure structured output corresponding to outline
  const schema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        heading: { 
          type: Type.STRING, 
          description: "Tiêu đề của phần này BẮT BUỘC PHẢI KHỚP VỚI MỘT MỤC TRONG DÀN Ý. (Ví dụ: Mở bài, Luận điểm 1...)" 
        },
        content: { 
          type: Type.STRING, 
          description: "Nội dung chi tiết. Viết thành văn xuôi, KHÔNG dùng Markdown như **bold** hay ## header." 
        }
      },
      required: ["heading", "content"]
    }
  };

  const systemInstruction = `
    Bạn là một chuyên gia viết văn. Nhiệm vụ: Viết bài văn hoàn chỉnh từ dàn ý.
    
    QUY TẮC BẮT BUỘC:
    1. ĐẦU RA JSON: Trả về đúng định dạng JSON Array.
    2. KHỚP DÀN Ý: Mỗi mục trong JSON phải tương ứng chính xác với một phần trong dàn ý người dùng nhập.
    3. KHÔNG BỎ SÓT: Dàn ý có bao nhiêu ý chính, bài văn phải có bấy nhiêu phần.
    4. VĂN PHONG: ${language}. Văn phong tự nhiên, trôi chảy.
    5. ĐỘ DÀI: ${length}.
    6. ĐỊNH DẠNG CHỮ: Chỉ viết văn bản thuần túy (plain text). TUYỆT ĐỐI KHÔNG dùng ký tự Markdown như **, ##, __ trong nội dung.
  `;

  const userPrompt = `
    Chủ đề: ${topic}
    
    Dàn ý chi tiết (Hãy bám sát cấu trúc này):
    ${outline}
    
    Yêu cầu: Viết chi tiết từng phần, ghép lại thành bài hoàn chỉnh.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: userPrompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: schema,
        temperature: 0.7,
      },
    });

    if (response.text) {
      const cleanedText = cleanJsonString(response.text);
      const sections = JSON.parse(cleanedText) as EssaySection[];
      return sections;
    } else {
      throw new Error("Không nhận được phản hồi từ AI.");
    }
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Đã có lỗi xảy ra khi tạo bài văn. Hãy kiểm tra API Key hoặc thử lại.");
  }
};

// Chat Functionality
export const createChatSession = () => {
  return ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: 'Bạn là trợ lý AI thông minh của EssayGen Pro (Powered by KaceDev). Bạn giúp người dùng viết văn, sửa lỗi và gợi ý ý tưởng. Trả lời ngắn gọn, thân thiện.',
    },
  });
};