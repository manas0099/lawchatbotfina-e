# AI Legal Assistant Integration

This document explains how to set up and use the AI Legal Assistant feature integrated into your application.

## Overview

The AI Legal Assistant uses the Together AI API directly from the frontend to provide legal information and lawyer recommendations. The integration consists of:

1. Frontend API client that connects to Together AI
2. A React component for the Legal Assistant UI
3. Environment variables for API keys

## Setup Instructions

### 1. Set up Together AI API key:

1. Sign up for an account at [Together AI](https://together.ai/)
2. Generate an API key in your Together AI dashboard
3. Add your API key to the `.env` file:

```
VITE_TOGETHER_AI_API_KEY=your_together_ai_api_key_here
```

### 2. Start your React app:

```bash
npm run dev
```

## How it Works

1. The frontend API client (`src/api/legalAssistantApi.ts`) handles:
   - Direct connections to Together AI for legal queries
   - Local processing for lawyer recommendations
   - Status checking

2. The Legal Assistant UI is available at the `/legal-assistant` route and provides a chat interface for users to ask legal questions.

## Features

- **Legal Information**: Users can ask questions about Indian law, and Together AI will provide relevant information.
- **Lawyer Recommendations**: When users ask for a lawyer, the system will recommend one from the dummy data.
- **Beautiful UI**: The interface uses your existing design system with cards, avatars, and consistent styling.
- **No Backend Required**: Everything runs directly in the browser, eliminating the need for a Python backend.

## Customization

- To update the Together AI model or parameters, modify the API request in `src/api/legalAssistantApi.ts`.
- To customize the UI, edit the `src/pages/LegalAssistant.tsx` component.
- To change the lawyer recommendations, update the `DUMMY_LAWYERS` array in the API file.

## Troubleshooting

- If you see API-related errors, check that your Together AI API key is correctly set in the `.env` file.
- If the API responses are not as expected, try adjusting the prompt template or model parameters.
- For security reasons, consider implementing a proxy server for production to avoid exposing your API key in frontend code. 