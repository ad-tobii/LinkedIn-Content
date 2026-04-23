import axios from 'axios'

const BASE_ID = import.meta.env.VITE_AIRTABLE_BASE_ID
const API_KEY = import.meta.env.VITE_AIRTABLE_API_KEY

const TABLES = {
  CLIENTS: 'tbltx6pPB5e0O0Joz',
  POSTS: 'tblybxpff51u68ldn',
  ENGAGERS: 'tblUy6cUfE1feFOtt',
  JOBS: 'tblFn9cng32ekqUOK',
  GENERATED_POSTS: 'tblEA6lpHZjhPV9Tg',
}

const api = axios.create({
  baseURL: `https://api.airtable.com/v0/${BASE_ID}`,
  headers: {
    Authorization: `Bearer ${API_KEY}`,
    'Content-Type': 'application/json',
  },
})

async function fetchAll(tableId, params = {}) {
  let records = []
  let offset
  do {
    const { data } = await api.get(`/${tableId}`, {
      params: { ...params, ...(offset ? { offset } : {}) },
    })
    records = [...records, ...data.records]
    offset = data.offset
  } while (offset)
  return records
}

export async function getClients() {
  return fetchAll(TABLES.CLIENTS)
}

export async function getClientById(id) {
  const { data } = await api.get(`/${TABLES.CLIENTS}/${id}`)
  return data
}

export async function getPosts(clientId) {
  const formula = `FIND("${clientId}",ARRAYJOIN({Client Rec (from Client)}))`
  return fetchAll(TABLES.POSTS, { filterByFormula: formula })
}

export async function getEngagers(clientId) {
  const formula = `FIND("${clientId}",ARRAYJOIN({Client Rec (from Client)}))`
  return fetchAll(TABLES.ENGAGERS, { filterByFormula: formula })
}

export async function getGeneratedPosts(clientId) {
  const formula = `FIND("${clientId}",ARRAYJOIN({Client Rec (from Client)}))`
  return fetchAll(TABLES.GENERATED_POSTS, { filterByFormula: formula })
}

export async function getJob(jobId) {
  const formula = `{Job ID}="${jobId}"`
  const { data } = await api.get(`/${TABLES.JOBS}`, {
    params: { filterByFormula: formula },
  })
  return data.records[0] || null
}

export async function createGeneratedPost({ clientId, topic, tone, post }) {
  const { data } = await api.post(`/${TABLES.GENERATED_POSTS}`, {
    fields: {
      Client: [clientId],
      Topic: topic,
      Tone: tone,
      Post: post,
      Status: 'Draft',
      'Created At': new Date().toISOString(),
    },
  })
  return data
}

export async function updateGeneratedPostStatus(recordId, status) {
  const { data } = await api.patch(`/${TABLES.GENERATED_POSTS}/${recordId}`, {
    fields: { Status: status },
  })
  return data
}

export async function updateGeneratedPostContent(recordId, postText) {
  const { data } = await api.patch(`/${TABLES.GENERATED_POSTS}/${recordId}`, {
    fields: { Post: postText },
  })
  return data
}
