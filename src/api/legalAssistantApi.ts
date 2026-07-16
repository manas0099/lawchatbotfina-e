interface ChatResponse {
  response: string;
  suggestions?: string[];
  typing_duration?: number;
}

const API_BASE_URL = import.meta.env.PROD ? "" : "http://127.0.0.1:8000";

export const checkLegalAssistantStatus = async (): Promise<boolean> => {
  try {
    console.log("Checking backend status at:", API_BASE_URL);
    const response = await fetch(`${API_BASE_URL}/health`);
    if (!response.ok) {
        console.error("Health check response not ok:", response.status);
        return false;
    }
    const data = await response.json();
    return data.status === "ok";
  } catch (error) {
    console.error("Health check fetch failed:", error);
    return false;
  }
};

export const sendLegalQuery = async (
  query: string,
  history: Array<{ role: string; content: string }> = []
): Promise<ChatResponse> => {
  const response = await fetch(`${API_BASE_URL}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message: query, history }),
  });

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  const data = await response.json();
  return {
    response: data.response,
    suggestions: data.suggestions ?? [],
    typing_duration: data.typing_duration ?? 0,
  };
};