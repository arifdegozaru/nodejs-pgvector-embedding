import fs from 'fs';
import pdf from 'pdf-parse';
import {CharacterTextSplitter} from "@langchain/textsplitters";
import {OpenAIEmbeddings} from "@langchain/openai";
import { Client } from "pg";

const storing = async () => {
    console.log(process.env.OPENAI_API_KEY)

    const pdfPath = "/Users/arif_h667/learning/nodejs-pgvector-embedding/example.pdf"
    const buffer  = fs.readFileSync(pdfPath)
    const docLoader = await pdf(buffer)
    const documents = docLoader.text;
    console.log(documents)

    const splitter = new CharacterTextSplitter({
        chunkSize: 500,
        chunkOverlap: 25,
        separator: "\n",
    })
    const splitDocuments = await splitter.createDocuments([documents]);
    console.log(splitDocuments)

    const embeddings = new OpenAIEmbeddings({
        apiKey: process.env.OPENAI_API_KEY,
        model: process.env.OPENAI_EMBEDDING_MODEL,
    });

    const client = new Client({
        host: process.env.PG_HOST,
        port: Number(process.env.PG_PORT),
        user: process.env.PG_USER,
        password: process.env.PG_PASSWORD,
        database: process.env.PG_DATABASE,
    })
    await client.connect();

    for (const doc of splitDocuments) {
        const [embedding] = await embeddings.embedDocuments([doc.pageContent]);

        await client.query(
            "INSERT INTO documents (content, embedding) VALUES ($1, $2::vector)",
            [doc.pageContent, `[${embedding.join(",")}]`]
        );
    }

    await client.end();
}

storing().catch(err => console.error("Error:", err))