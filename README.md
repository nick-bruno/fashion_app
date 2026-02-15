# Used Clothing Valuator

Upload a photo of a clothing item, get an AI-powered identification (type, brand, condition) and a price range estimate based on comparable online listings.

## Architecture

```
Photo → React Frontend → FastAPI Backend
                            ├─ Claude Vision API (image analysis)
                            ├─ eBay Browse API (comparables)
                            └─ SerpApi/Google Shopping (comparables)
                         → Valuation Engine (IQR pricing) → Results
```

## Setup

### 1. API Keys

Copy `.env.example` to `backend/.env` and fill in your keys:

```bash
cp .env.example backend/.env
```

Required:
- `ANTHROPIC_API_KEY` — from [console.anthropic.com](https://console.anthropic.com)

Optional (app works without, but won't return comparables/pricing):
- `EBAY_CLIENT_ID` + `EBAY_CLIENT_SECRET` — from [developer.ebay.com](https://developer.ebay.com)
- `SERPAPI_API_KEY` — from [serpapi.com](https://serpapi.com)

### 2. Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 — the Vite dev server proxies `/api` requests to the backend.

## API

### `POST /api/v1/valuate`

Multipart form data:
- `image` (file, required) — JPEG/PNG/WebP, max 5MB
- `category` (string, optional) — tops/bottoms/outerwear/footwear/accessories/undergarments
- `brand` (string, optional) — free text
- `condition` (string, optional) — new/excellent/very_good/good/fair/acceptable

Returns JSON with `analysis`, `user_inputs_reconciled`, `valuation` (low/mid/high price), and `comparables`.

### `GET /api/v1/health`

Returns `{"status": "ok"}`.

## Tests

```bash
cd backend
pytest tests/ -v
```

## How Valuation Works

1. Claude Vision analyzes the image for category, brand, condition, color, material
2. User inputs are reconciled with AI detections (AI corrects category/brand; user's condition is preferred unless contradictory)
3. eBay + Google Shopping are searched for comparable listings
4. Outliers are removed via IQR method
5. Price range is computed (25th/50th/75th percentiles) with condition multipliers applied
6. Confidence is scored based on number of comparables found
