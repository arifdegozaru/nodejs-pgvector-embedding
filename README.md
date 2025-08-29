# Node.js + PostgreSQL (pgvector) Embedding Store & Retrieval

This project demonstrates how to **store embeddings in PostgreSQL with pgvector** and perform **similarity search + LLM invocation** using LangChain and OpenAI.

---

## 🚀 Installation & Setup

### 1. Install PostgreSQL with pgvector extension
```bash
sudo apt install postgresql-16-pgvector
```

Inside PostgreSQL shell (`psql`):
```sql
CREATE EXTENSION vector;

CREATE TABLE documents (
    id SERIAL PRIMARY KEY,
    content TEXT,
    embedding VECTOR(1536)  -- adjust dimension to match your embedding model (e.g., OpenAI: 1536)
);
```

---

## 📦 Dependencies

Dependencies are defined in `package.json`.

### Key Libraries
- **pg** – PostgreSQL client for Node.js.
- **pgvector** – Enables storing & querying vector embeddings.
- **dotenv** – Loads environment variables from `.env`.
- **ts-node** + **typescript** – Run TypeScript directly.
- **langchain**, **@langchain/core**, **@langchain/community** – Framework for LLMs, embeddings, and vector stores.
- **@langchain/openai** – OpenAI integration (embeddings + chat models).
- **@langchain/textsplitters** – For document chunking before embedding.
- **pdf-parse** – Parse PDF files into text.

### Dev Dependencies
- **@types/node**, **@types/pg**, **@types/pdf-parse** – TypeScript typings.
- **prettier** – Code formatting.

Install all dependencies:
```bash
npm install
```

---

## 📝 Storing Embeddings (`storing.ts`)

The `storing.ts` script:
1. Loads documents (e.g., from a PDF).
2. Splits text into chunks.
3. Generates embeddings using OpenAI.
4. Stores content + embeddings into PostgreSQL with **pgvector**.

Run the script:
```bash
npm run storing
```

This will populate your `documents` table with text and embeddings.

---

## 🔍 Retrieval & LLM Invoke (`retrieving.ts`)

The `retrieving.ts` script:
1. Takes a user query.
2. Embeds the query using OpenAI.
3. Performs **similarity search** against stored embeddings in PostgreSQL.
4. Passes retrieved content into an **LLM chain** for answering.

Run the script:
```bash
npm run retrieving
```

This will perform a semantic search over your vector DB and return an AI-generated response.

---

## ⚙️ Environment Variables

Create a `.env` file with your OpenAI API key and database connection string:

```env
OPENAI_API_KEY=your_openai_api_key
DATABASE_URL=postgresql://username:password@localhost:5432/yourdb
```

---

## 🗂️ Scripts

Defined in `package.json`:

- **`npm run storing`** → Store documents and embeddings.
- **`npm run retrieving`** → Perform similarity search + LLM query.
- **`npm run prettier`** → Format code.

---

## ✅ Example Workflow

1. Add PDF or text documents.
2. Run `npm run storing` to embed & store in DB.
3. Ask a question:
   ```bash
   npm run retrieving
   ```
4. Get an AI-powered answer based on your stored knowledge.
