import fs from 'fs';
import pdf from 'pdf-parse';
import {CharacterTextSplitter} from "@langchain/textsplitters";
import {OpenAIEmbeddings} from "@langchain/openai";
import { FaissStore } from "@langchain/community/vectorstores/faiss"


const storing = async () => {
    console.log(process.env.OPENAI_API_KEY)

    const pdfPath = "/Users/arif_h667/Learning/Udemy/ai-nodejs-opeanai-chatgpt-langchain-typescript/basic/example.pdf"
    const buffer  = fs.readFileSync(pdfPath)
    const docLoader = await pdf(buffer)
    const documents = docLoader.text;
    console.log(documents)

    const splitter = new CharacterTextSplitter({
        chunkSize: 1000,
        chunkOverlap: 25,
        separator: "\n",
    })
    const splitDocuments = await splitter.createDocuments([documents]);
    console.log(splitDocuments)

    const embeddings = new OpenAIEmbeddings({
        apiKey: process.env.OPENAI_API_KEY,
        model: process.env.OPENAI_EMBEDDING_MODEL,
    });

    const vectorStore = new FaissStore(embeddings, {});
    await vectorStore.addDocuments(splitDocuments);
    vectorStore.save("faiss_index")

}

storing().catch(err => console.error("Error:", err))