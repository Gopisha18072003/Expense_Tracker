# Expense Tracker

A React + Vite personal expense tracker packaged for Android with Capacitor. AI chat and spending audits are routed through a small Node.js backend so the Gemini API key is never shipped in the frontend bundle.

## Requirements

- Node.js 20 or newer
- npm
- Android Studio and an Android device for native testing
- A Gemini API key from Google AI Studio

## Local development

### 1. Install dependencies

```bash
npm install
```

### 2. Configure the backend secret

Copy `.env.example` to `.env` in the project root and set your Gemini API key:

```env
GEMINI_API_KEY=your_real_gemini_api_key
PORT=3001
CORS_ORIGIN=*
```

Never commit `.env`. The repository ignores it.

### 3. Start the backend

In terminal 1:

```bash
npm run server
```

The API listens on port 3001. Check it at `http://localhost:3001/api/health`.

### 4. Start the frontend

In terminal 2:

```bash
npm run dev -- --host 0.0.0.0
```

Vite proxies `/api/*` requests to the local backend. Leave the Backend API URL field blank in Settings while using this local development setup.

### 5. Test on Android with Capacitor live reload

Keep both servers running, make sure your phone and computer are on the same Wi-Fi network, and use your existing Capacitor live-reload configuration. The phone calls the Vite server, and Vite forwards API requests to the Node backend on your computer.

If Windows Firewall prompts you, allow Node.js on your private network. If the backend cannot be reached, check that port 3001 is available and that both processes are running.

## Production backend deployment

Deploy the `server/` application to a Node.js hosting provider that supports long-running Node processes.

Configure these environment variables in the hosting provider:

- `GEMINI_API_KEY`: your private Gemini API key
- `PORT`: supplied by the hosting provider (the server reads it automatically)
- `CORS_ORIGIN`: optionally a comma-separated list of allowed web origins; Capacitor native clients may require `*` because the app does not use cookie credentials

After deployment:

1. Confirm `https://YOUR_BACKEND_HOST/api/health` returns JSON with `status: "ok"` and `aiConfigured: true`.
2. Open the app's Settings and enter the backend URL, for example `https://YOUR_BACKEND_HOST`.
3. Save settings and test AI chat and the spending audit.

Use HTTPS for a deployed backend. Do not put `GEMINI_API_KEY` in a `VITE_*` variable, frontend source, Capacitor config, or app settings.

## API endpoints

- `GET /api/health`: backend readiness (does not reveal the key)
- `POST /api/ai/chat`: application-aware assistant response with a typed action proposal
- `POST /api/ai/audit`: spending audit report

The assistant receives a bounded snapshot of the app's current profile name, starting balance, fixed obligations, derived budget totals, category allocations and spending, recent daily expenses, investment plans, recent transactions, and the app's calculation rules and supported capabilities. It can answer questions against that context and propose these structured actions:

- `SET_BUDGET`: change a category's allocated budget
- `SHIFT`: move allocated budget between two categories
- `LOG`: add a daily expense
- `SET_FIXED_OBLIGATION` / `SET_STARTING_BALANCE`: update baseline financial values
- `ADD_INVESTMENT`, `UPDATE_INVESTMENT`, `DELETE_INVESTMENT`: manage investment plans
- `DELETE_EXPENSE`: remove a daily expense

Every proposed change is shown in the chat with **Confirm** and **Cancel** controls. The frontend validates the proposal against current app state again before applying it; stale or invalid proposals are cancelled. Transactions are read-only to the assistant. The AI never writes directly to local storage or executes arbitrary code.

The backend validates request sizes, restricts model IDs and category keys, validates structured action payloads against the supplied app snapshot, applies a per-IP rate limit, and keeps the Gemini key in server environment configuration.

## Security notes

- The previous frontend implementation stored the Gemini key in browser local storage and sent it directly to Google. That implementation has been removed; the app also clears the legacy `gemini_api_key` local-storage entry.
- **Revoke and replace any Gemini key that was previously entered into the app.** It may have been exposed on the device or in browser storage.
- The current backend has basic rate limiting but does not yet have user authentication. Before exposing a paid Gemini-backed endpoint to the public internet, add account authentication and per-user quotas. CORS is not authentication.
- Keep the production backend URL on HTTPS and never commit `.env`.

## Available scripts

- `npm run dev`: Vite development server
- `npm run build`: production frontend build
- `npm run preview`: preview the production frontend build
- `npm run server`: Node.js API server
- `npm run server:watch`: restart the API server when backend files change
- `npm run lint`: ESLint
