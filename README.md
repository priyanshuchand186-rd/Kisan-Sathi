# Kisan Vyapar Saathi AI

A voice-first farming and agricultural marketplace prototype for the hackathon.

## Features in this prototype

- Hindi and English voice input where supported by the browser
- Text-to-speech responses
- Farming season, crop care, rainfall and pesticide safety guidance
- Sample mandi prices and transparent Sell or Hold decision guidance
- Farmer crop listing form and demo buyer inquiries
- Node.js backend and Docker Compose setup
- Starts without API keys

## Important demo limitations

- Market prices are fictional sample data, not live mandi prices.
- Weather is general guidance, not a live forecast.
- Crop problem responses are rule-based examples, not a confirmed AI diagnosis.
- Marketplace inquiries are demo interactions; no real buyer messages are sent.
- Browser voice recognition support varies. Microphone permission and a compatible browser are required.

## Run locally with Node.js

Install Node.js 20 or newer, then run:

```bash
npm start
```

Open http://localhost:3000

## Run with Docker

Install Docker Desktop and start it. In this project folder run:

```bash
docker compose up --build
```

Open http://localhost:3000

Stop the app with:

```bash
docker compose down
```

## GitHub checklist

1. Create a public GitHub repository.
2. Upload the project files.
3. Do not upload `.env` files or secret API keys.
4. Keep `docker-compose.yml`, `Dockerfile`, `.env.example` and this README in the repository root.

## Suggested 3-minute demo

1. Show the dashboard and explain the farmer problem.
2. Open Voice Assistant and ask a question about yellow leaves.
3. Change language and show a second question.
4. Generate a sample crop plan.
5. Show mandi sample prices and explain that they are demo values.
6. Publish a crop listing and show it in the marketplace.
