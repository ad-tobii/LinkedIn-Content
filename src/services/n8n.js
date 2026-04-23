import axios from 'axios'

const SCRAPE_WEBHOOK = import.meta.env.VITE_N8N_SCRAPE_WEBHOOK
const UPDATE_WEBHOOK = import.meta.env.VITE_N8N_UPDATE_WEBHOOK
const GENERATE_WEBHOOK = import.meta.env.VITE_N8N_GENERATE_WEBHOOK

export async function triggerScrape({ name, role, industry, linkedinURL, jobID }) {
  await axios.post(SCRAPE_WEBHOOK, { name, role, industry, linkedinURL, jobID })
}

export async function triggerUpdate({ clientID, jobID }) {
  await axios.post(UPDATE_WEBHOOK, { clientID, jobID })
}

export async function triggerGenerate({ clientID, topic, tone, jobID }) {
  await axios.post(GENERATE_WEBHOOK, { clientID, topic, tone, jobID })
}
