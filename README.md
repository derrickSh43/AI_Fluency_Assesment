# AI Fluency Assessment

A simple professional web app for assessing AI fluency across multiple scoring lanes instead of reducing someone to one generic "AI user" score.

The assessment covers 15 areas, including fundamentals, execution, validation, governance, security, context management, workflow integration, operations, AI product/platform building, ML/model training, and vendor ecosystem fluency.

Important distinctions:

- ML/model training is only one lane, not the full definition of AI fluency.
- Vendor-specific tool fluency is separate from general AI fluency.
- Results show lane-specific strengths and gaps, not just one label.

## Features

- 15 AI fluency scoring areas.
- Each area is scored from 1 to 5.
- Each area includes sample questions.
- Each sample question has its own bounded answer field.
- Manual scoring works without any AI model.
- Optional AI score suggestions using an OpenAI-compatible API or local model endpoint.
- Role profiles with weighting:
  - Business User
  - Engineer
  - AI Platform / Infrastructure
  - ML Engineer
  - Custom
- Weighted and unweighted scores.
- Category-level score charts.
- Strongest and weakest areas.
- Final assessment summary.
- Export results as JSON or Markdown.
- Local JSON storage for model config and saved progress.

## Tech Stack

- Frontend: React + TypeScript
- Styling: Tailwind CSS
- Backend: Express / Node.js
- Storage: local JSON files
- LLM support: OpenAI-compatible `/chat/completions` endpoints

## Download

You can get the app in either of these ways.

Option 1: Download ZIP

1. Open the GitHub repository page.
2. Click **Code**.
3. Click **Download ZIP**.
4. Unzip the folder.
5. Open a terminal in the unzipped project folder.

Option 2: Use Git

```bash
git clone https://github.com/derrickSh43/AI_Fluency_Assesment.git
cd AI_Fluency_Assesment
```

## Install

Install the app dependencies:

```bash
npm install
```

On Windows, if `npm` has issues in PowerShell or Git Bash, use:

```bash
npm.cmd install
```

## Run Locally

From the project folder, run:

```bash
npm run dev
```

Or on Windows if needed:

```bash
npm.cmd run dev
```

Then open:

```text
http://localhost:5173
```

The frontend runs on port `5173`.

The backend API runs on port `8787`.

## Build

```bash
npm run build
```

## Using Manual Mode

Manual mode requires no API key or model server.

1. Open the app.
2. Go to **Configure Model**.
3. Select **Manual mode**.
4. Save configuration.
5. Go to **Assessment**.
6. Answer questions and manually select scores from 1 to 5.
7. View results and export JSON or Markdown.

## Using a Local Model

The backend expects an OpenAI-compatible chat completions endpoint.

For Ollama, start a model such as:

```bash
ollama pull llama3.1
ollama serve
```

In the app:

1. Go to **Configure Model**.
2. Select **Local model endpoint**.
3. Use this base URL:

```text
http://localhost:11434/v1
```

4. Use your model name, for example:

```text
llama3.1
```

5. Leave API key blank unless your local endpoint requires one.
6. Click **Test connection**.
7. Click **Save configuration**.

After that, the **Suggest Score** button on each assessment card can call the local model.

## Using an OpenAI-Compatible API

1. Go to **Configure Model**.
2. Select **OpenAI-compatible API**.
3. Enter the base URL, model name, and API key.
4. Click **Test connection**.
5. Click **Save configuration**.

The app stores the key locally but does not expose it back into the UI after saving.

## Input Limits

The app limits answer size to keep model calls practical and reduce cost.

- Each question answer: 1,000 characters
- Model name: 120 characters
- Base URL: 180 characters
- API key: 240 characters

The backend also rejects oversized assessment summary payloads.

## Local Files

Saved progress and model configuration are stored locally in:

```text
storage/
```

This folder is ignored by Git because it may contain local configuration or secrets.

## GitHub Notes

Before pushing to GitHub, do not commit:

- `node_modules/`
- `dist/`
- `storage/`
- `.env` files
- API keys or local secrets

These are already covered by `.gitignore`.
