interface LegalAssistantResponse {
  response: string;
  suggestions?: string[];
  typing_duration?: number;
  lawyer?: {
    name: string;
    specialization: string;
    number: string;
  };
}

// Backend API URL - configurable via environment variable
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export const checkLegalAssistantStatus = async (): Promise<boolean> => {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);
    if (!response.ok) return false;
    const data = await response.json();
    return data.status === "ok";
  } catch (error) {
    console.error("Error checking Legal Assistant status:", error);
    return false;
  }
};

export const sendLegalQuery = async (query: string): Promise<LegalAssistantResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_input: query }),
    });

    if (!response.ok) {
      throw new Error(`API request failed with status ${response.status}`);
    }

    const data = await response.json();

    // Check if it's a lawyer recommendation
    const isLawyerRecommendation = data.response?.includes("recommend") && data.response?.includes("contact");

    if (isLawyerRecommendation) {
      // Parse lawyer info from the response text
      const nameMatch = data.response.match(/recommend (.+?),/);
      const specMatch = data.response.match(/a (.+?) expert/);
      const numberMatch = data.response.match(/at (\+91[\d\s]+)/);

      return {
        response: data.response,
        suggestions: data.suggestions,
        typing_duration: data.typing_duration,
        lawyer: nameMatch ? {
          name: nameMatch[1],
          specialization: specMatch ? specMatch[1] : "Law",
          number: numberMatch ? numberMatch[1] : "",
        } : undefined,
      };
    }

    return {
      response: data.response,
      suggestions: data.suggestions,
      typing_duration: data.typing_duration,
    };
  } catch (error) {
    console.error("Error sending legal query:", error);
    return {
      response: "I'm sorry, I couldn't connect to the server. Please make sure the backend is running (uvicorn api.app:app --reload).",
    };
  }
};