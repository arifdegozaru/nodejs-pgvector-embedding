import { ChatOpenAI, OpenAIEmbeddings } from '@langchain/openai'
import * as hub from 'langchain/hub'
import { createStuffDocumentsChain } from 'langchain/chains/combine_documents'
import { createRetrievalChain } from 'langchain/chains/retrieval'
import { ChatPromptTemplate } from '@langchain/core/prompts'
import { PGVectorStore } from '@langchain/community/vectorstores/pgvector'

const retrieving = async () => {
  const embeddings = new OpenAIEmbeddings({
    apiKey: process.env.OPENAI_API_KEY,
    model: process.env.OPENAI_EMBEDDING_MODEL,
  })

  const vectorStore = await PGVectorStore.initialize(embeddings, {
    postgresConnectionOptions: {
      host: process.env.PG_HOST,
      port: Number(process.env.PG_PORT),
      user: process.env.PG_USER,
      password: process.env.PG_PASSWORD,
      database: process.env.PG_DATABASE,
    },
    tableName: process.env.PG_TABLE ?? 'documents',
    columns: {
      idColumnName: 'id',
      vectorColumnName: 'embedding',
      contentColumnName: 'content',
    },
  })
  const question = 'list of elicitation method on software requirement?'

  const retriever = vectorStore.asRetriever(10)

  console.log('Retrieving...')
  const result = await retriever.invoke(question)
  result.forEach((item) => {
    console.log(item.pageContent + '\n')
  })

  // Chat completion
  const llm = new ChatOpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    model: process.env.OPENAI_MODEL,
  })

  const prompt = (await hub.pull(
    'langchain-ai/retrieval-qa-chat',
  )) as ChatPromptTemplate
  const combineDocsChain = await createStuffDocumentsChain({
    llm: llm,
    prompt: prompt,
  })

  const retrievalChain = await createRetrievalChain({
    retriever: retriever,
    combineDocsChain: combineDocsChain,
  })

  console.log('Invoking...')
  const response = await retrievalChain.invoke({
    input: question,
  })
  console.log('AI Response: ', response.answer)
}

retrieving().catch((err) => console.error('Error:', err))
