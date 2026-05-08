const HF_TOKEN = import.meta.env.VITE_AI_TOKEN;
const MODEL_ID = 'mistralai/Mistral-7B-Instruct-v0.2';
const API_URL = `https://api-inference.huggingface.co/models/${MODEL_ID}`;

export const getAIResponse = async (userMessage, dashboardData, history) => {
  if (!HF_TOKEN || HF_TOKEN.includes('your_')) {
    return "AI Chat is disabled: Please add a valid VITE_AI_TOKEN to your .env file and restart the dev server.";
  }

  const contextPrompt = `<s>[INST] You are an assistant for the OrbitWatch Dashboard. Answer the question using ONLY the provided data.
  
ISS: Lat ${dashboardData.iss.latitude}, Lng ${dashboardData.iss.longitude}, Speed ${Math.round(dashboardData.iss.speed)} km/h, Location: ${dashboardData.iss.place}.
News: ${dashboardData.news.slice(0, 3).map(a => a.title).join(' | ')}.

Question: ${userMessage} [/INST]`;

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${HF_TOKEN.trim()}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        inputs: contextPrompt,
        parameters: {
          max_new_tokens: 150,
          temperature: 0.1, // Low temperature for factual consistency
        },
        options: {
          wait_for_model: true,
          use_cache: true
        }
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('HF API Error Response:', errorText);
      
      if (response.status === 401) return "Authentication failed. Your Hugging Face token might be invalid.";
      if (response.status === 429) return "Rate limit exceeded. Please wait a moment.";
      if (response.status === 503) return "The AI model is still loading. Please try again in 10 seconds.";
      
      return `AI Error (${response.status}): Could not get a response from the model.`;
    }

    const result = await response.json();
    let botMessage = result[0]?.generated_text || "";
    
    // Mistral often repeats the prompt or includes it in the response
    if (botMessage.includes('[/INST]')) {
      botMessage = botMessage.split('[/INST]').pop();
    }
    
    return botMessage.trim() || "I'm sorry, I couldn't generate a factual answer from the current data.";

  } catch (error) {
    console.error('AI Service Network Error:', error);
    return "Network error: The connection to Hugging Face was blocked. This is often caused by an invalid token or a browser extension blocking the request.";
  }
};
