# RepoPolish AI

RepoPolish AI turns a GitHub profile or repository into portfolio-ready project copy, README improvement advice, and recruiter-style engineering feedback.

## Features

- Analyze a GitHub username or repository URL
- Summarize project strengths and technical stack
- Generate README improvement suggestions
- Produce portfolio cards for a developer showcase page
- Use OpenAI when `OPENAI_API_KEY` is available, with a deterministic local fallback for demos

## Tech Stack

- Frontend: React, Vite, CSS
- Backend: Node.js, Express
- APIs: GitHub REST API, optional OpenAI Responses API

## Getting Started

```bash
npm install
cp server/.env.example server/.env
npm run dev
```

Open the client at `http://localhost:5173`.

The default `demo/repopolish` target uses built-in sample data, so the app works even when GitHub rate limits unauthenticated requests.

## Environment

Create `server/.env`:

```bash
PORT=4000
OPENAI_API_KEY=
GITHUB_TOKEN=
```

`GITHUB_TOKEN` is optional, but recommended to increase GitHub API rate limits.

## API

```http
POST /api/analyze
Content-Type: application/json

{
  "target": "https://github.com/openai/openai-node"
}
```

The `target` can be a GitHub username, `owner/repo`, or full GitHub repository URL.

## Project Structure

```text
client/   React app
server/   Express API and analysis engine
```
