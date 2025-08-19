import {ChatOpenAI, OpenAIEmbeddings} from "@langchain/openai";
import { FaissStore } from "@langchain/community/vectorstores/faiss"
import * as hub from "langchain/hub"
import {createStuffDocumentsChain} from "langchain/chains/combine_documents";
import {createRetrievalChain} from "langchain/chains/retrieval";
import {ChatPromptTemplate} from "@langchain/core/prompts";

const retrieving = async () => {
    console.log("Retrieving...");

    const embeddings = new OpenAIEmbeddings({
        apiKey: process.env.OPENAI_API_KEY,
        model: process.env.OPENAI_EMBEDDING_MODEL,
    });

    const loadVectorStore = await FaissStore.load(
        'faiss_index',
        embeddings
    );

    const llm = new ChatOpenAI({
        apiKey: process.env.OPENAI_API_KEY,
        model: process.env.OPENAI_MODEL,
    })

    const prompt = await hub.pull("langchain-ai/retrieval-qa-chat") as ChatPromptTemplate
    const combineDocsChain = await createStuffDocumentsChain({
        llm: llm,
        prompt: prompt
    })

    const retrievalChain = await createRetrievalChain({
        retriever: loadVectorStore.asRetriever(),
        combineDocsChain: combineDocsChain,
    })

    const response = await retrievalChain.invoke({
        input: "what is the phone number?"
    })
    console.log(response.answer)
}

retrieving().catch(err => console.error("Error:", err))
