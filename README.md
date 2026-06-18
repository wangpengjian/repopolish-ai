# RepoPolish AI

> AI-powered GitHub portfolio and README curator built with React, Node.js, GitHub API, and optional OpenAI generation.

RepoPolish AI turns a GitHub profile or repository into portfolio-ready project copy, README improvement advice, and recruiter-style engineering feedback.

## Why This Project

Developers often have useful GitHub projects, but the profile does not always tell a clear story for recruiters or interviewers. RepoPolish AI analyzes repository metadata, README content, language usage, and presentation gaps, then turns that raw signal into a more polished portfolio narrative.

## Features

- Analyze a GitHub username or repository URL
- Summarize project strengths and technical stack
- Generate README improvement suggestions
- Produce portfolio cards for a developer showcase page
- Use OpenAI when `OPENAI_API_KEY` is available, with a deterministic local fallback for demos
- Provide a built-in `demo/repopolish` target so the app works without external credentials

## Screenshots

Add screenshots after deployment:

- Landing and input state
- Generated analysis dashboard
- Profile README output

## Tech Stack

- Frontend: React, Vite, CSS
- Backend: Node.js, Express
- APIs: GitHub REST API, optional OpenAI Responses API

## Architecture

```text
React client
  -> Vite dev proxy / deployed API route
  -> Express API
  -> GitHub REST API
  -> Analysis engine
       -> OpenAI generation when OPENAI_API_KEY exists
       -> Local deterministic fallback otherwise
```

The fallback path is intentional: the project can be reviewed, tested, and demonstrated even when a reviewer does not have an OpenAI key or has hit GitHub unauthenticated rate limits.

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

## Interview Highlights

- Full-stack product flow with React client, Express API, and GitHub data integration
- Practical AI integration with graceful fallback behavior
- API error handling for invalid targets, not-found repositories, and GitHub rate limits
- Portfolio-focused UX that converts technical repository data into recruiter-friendly copy
- Monorepo structure with separate frontend and backend scripts
- Production build and lint checks included

## Future Improvements

- GitHub OAuth login for private repository analysis
- Export generated reports as Markdown or PDF
- Save historical analyses in PostgreSQL
- Add screenshot upload and portfolio page generation
- Deploy frontend and backend with environment-aware API URLs

## Project Structure

```text
client/   React app
server/   Express API and analysis engine
```
