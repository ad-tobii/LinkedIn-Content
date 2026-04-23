import { create } from 'zustand'
import {
  getClients,
  getClientById,
  getPosts,
  getEngagers,
  getGeneratedPosts,
  updateGeneratedPostStatus,
  updateGeneratedPostContent,
} from '../../services/airtable'

export const useClientStore = create((set) => ({
  clients: [],
  selectedClient: null,
  posts: [],
  engagers: [],
  generatedPosts: [],
  loading: {
    clients: false,
    client: false,
    posts: false,
    engagers: false,
    generated: false,
    updating: false,
  },
  error: null,

  fetchClients: async () => {
    set((s) => ({ loading: { ...s.loading, clients: true }, error: null }))
    try {
      const records = await getClients()
      set((s) => ({ clients: records, loading: { ...s.loading, clients: false } }))
    } catch (err) {
      set((s) => ({ error: err.message, loading: { ...s.loading, clients: false } }))
    }
  },

  fetchClientData: async (id) => {
    set((s) => ({
      loading: { ...s.loading, client: true, posts: true, engagers: true, generated: true },
      error: null,
      selectedClient: null,
      posts: [],
      engagers: [],
      generatedPosts: [],
    }))
    try {
      const [client, posts, engagers, generated] = await Promise.all([
        getClientById(id),
        getPosts(id),
        getEngagers(id),
        getGeneratedPosts(id),
      ])
      set({
        selectedClient: client,
        posts,
        engagers,
        generatedPosts: generated,
        loading: {
          clients: false,
          client: false,
          posts: false,
          engagers: false,
          generated: false,
          updating: false,
        },
      })
    } catch (err) {
      set((s) => ({
        error: err.message,
        loading: { ...s.loading, client: false, posts: false, engagers: false, generated: false },
      }))
    }
  },

  setUpdating: (val) => set((s) => ({ loading: { ...s.loading, updating: val } })),

  approvePost: async (recordId) => {
    await updateGeneratedPostStatus(recordId, 'Approved')
    set((s) => ({
      generatedPosts: s.generatedPosts.map((p) =>
        p.id === recordId ? { ...p, fields: { ...p.fields, Status: 'Approved' } } : p
      ),
    }))
  },

  rejectPost: async (recordId) => {
    await updateGeneratedPostStatus(recordId, 'Rejected')
    set((s) => ({
      generatedPosts: s.generatedPosts.filter((p) => p.id !== recordId),
    }))
  },

  markPosted: async (recordId) => {
    await updateGeneratedPostStatus(recordId, 'Posted')
    set((s) => ({
      generatedPosts: s.generatedPosts.map((p) =>
        p.id === recordId ? { ...p, fields: { ...p.fields, Status: 'Posted' } } : p
      ),
    }))
  },

  fetchGeneratedPosts: async (clientId) => {
    set((s) => ({ loading: { ...s.loading, generated: true } }))
    try {
      const generated = await getGeneratedPosts(clientId)
      set((s) => ({ generatedPosts: generated, loading: { ...s.loading, generated: false } }))
    } catch {
      set((s) => ({ loading: { ...s.loading, generated: false } }))
    }
  },

  addGeneratedPost: (post) =>
    set((s) => ({ generatedPosts: [post, ...s.generatedPosts] })),

  updateGeneratedPostText: async (recordId, text) => {
    await updateGeneratedPostContent(recordId, text)
    set((s) => ({
      generatedPosts: s.generatedPosts.map((p) =>
        p.id === recordId ? { ...p, fields: { ...p.fields, Post: text } } : p
      ),
    }))
  },
}))
