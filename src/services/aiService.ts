import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function refinePrompt(mood: string): Promise<string> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `사용자가 원하는 배경화면의 분위기는 다음과 같습니다: "${mood}". 
이 분위기를 바탕으로 고화질 9:16 세로 비율의 모바일 배경화면을 위한 매우 상세하고 예술적인 영어 프롬프트를 작성해주세요. 
프롬프트는 스타일(예: photorealistic, digital art, oil painting), 조명, 구도, 질감 등을 포함해야 하며 반드시 영어로만 출력하세요.`,
  });

  return response.text || mood;
}

export async function generateWallpaper(prompt: string): Promise<string> {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-image",
    contents: [{ text: prompt }],
    config: {
      imageConfig: {
        aspectRatio: "9:16",
      },
    },
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  
  throw new Error("이미지 생성에 실패했습니다.");
}

export async function generateFourWallpapers(mood: string): Promise<string[]> {
  const basePrompt = await refinePrompt(mood);
  
  // 생성 시 약간씩 변주를 주기 위해 다른 수식어를 붙여 4번 호출합니다.
  const variations = [
    "cinematic lighting, high detail",
    "soft atmosphere, ethereal vibe",
    "vibrant colors, sharp focus",
    "abstract interpretation, artistic angle"
  ];

  const generationTasks = variations.map(variation => 
    generateWallpaper(`${basePrompt}, ${variation}`)
  );

  return Promise.all(generationTasks);
}
