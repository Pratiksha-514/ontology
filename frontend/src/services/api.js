import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || (import.meta.env.PROD ? '/api' : 'http://localhost:8000/api');

const client = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

const LOCAL_USERS_KEY = 'contextai_registered_users';

function getLocalUsers() {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_USERS_KEY) || '[]');
  } catch {
    return [];
  }
}

export const api = {
  // Authentication (stored locally in browser localStorage)
  login: async ({ username, password }) => {
    const identifier = username.trim().toLowerCase();
    const users = getLocalUsers();
    const user = users.find(
      (u) => u.username.toLowerCase() === identifier || u.email.toLowerCase() === identifier
    );
    if (!user || user.password !== password) {
      const err = new Error('Invalid username/email or password.');
      err.response = { data: { detail: 'Invalid username/email or password.' } };
      throw err;
    }
    return {
      id: user.id,
      username: user.username,
      full_name: user.full_name,
      email: user.email,
      token: 'local-' + Date.now(),
    };
  },

  register: async ({ username, full_name, email, password }) => {
    const cleanUsername = username.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanFullName = full_name.trim();
    const users = getLocalUsers();

    if (
      users.some(
        (u) => u.username.toLowerCase() === cleanUsername.toLowerCase() || u.email.toLowerCase() === cleanEmail
      )
    ) {
      const err = new Error('A user with that username or email already exists.');
      err.response = { data: { detail: 'A user with that username or email already exists.' } };
      throw err;
    }

    const newUser = {
      id: Date.now(),
      username: cleanUsername,
      full_name: cleanFullName,
      email: cleanEmail,
      password,
    };
    users.push(newUser);
    localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));

    return {
      id: newUser.id,
      username: newUser.username,
      full_name: newUser.full_name,
      email: newUser.email,
      token: 'local-' + Date.now(),
    };
  },

  // Chat & Pipeline
  sendChatMessage: async ({ message, conversation_id, user_id, override_context }) => {
    const res = await client.post('/chat', {
      message,
      conversation_id,
      user_id,
      override_context,
    });
    return res.data;
  },

  // Knowledge Graph & Ontology Visualization
  getKnowledgeGraph: async () => {
    const res = await client.get('/ontology/graph');
    return res.data;
  },

  getTriples: async (search = '', limit = 100, offset = 0) => {
    const res = await client.get('/ontology/triples', {
      params: { search, limit, offset },
    });
    return res.data;
  },

  getFacilities: async () => {
    const res = await client.get('/ontology/facilities');
    return res.data;
  },

  getOntologyClasses: async () => {
    const res = await client.get('/ontology/classes');
    return res.data;
  },

  getOntologyProperties: async () => {
    const res = await client.get('/ontology/properties');
    return res.data;
  },

  // Dynamic SPARQL & Reasoning
  executeSparql: async (query) => {
    const res = await client.post('/ontology/sparql', { query });
    return res.data;
  },

  runReasoningClosure: async () => {
    const res = await client.post('/ontology/reason');
    return res.data;
  },

  createTriple: async ({ subject, predicate, object, is_literal = false, datatype = null }) => {
    const res = await client.post('/ontology/triples', {
      subject,
      predicate,
      object,
      is_literal,
      datatype,
    });
    return res.data;
  },

  deleteTriple: async ({ subject, predicate, object }) => {
    const res = await client.delete('/ontology/triples', {
      data: { subject, predicate, object },
    });
    return res.data;
  },

  // User Profile and Dynamic Context
  getUserProfile: async () => {
    const res = await client.get('/user/profile');
    return res.data;
  },

  updateUserProfile: async (profileData) => {
    const res = await client.put('/user/profile', profileData);
    return res.data;
  },

  // Conversation & History Management
  getConversations: async () => {
    const res = await client.get('/user/conversations');
    return res.data;
  },

  createConversation: async (title = 'New Context Session') => {
    const res = await client.post('/user/conversations', { title });
    return res.data;
  },

  getConversationDetails: async (id) => {
    const res = await client.get(`/user/conversations/${id}`);
    return res.data;
  },

  deleteConversation: async (id) => {
    const res = await client.delete(`/user/conversations/${id}`);
    return res.data;
  },

  // System Health
  getHealth: async () => {
    const res = await client.get('/health');
    return res.data;
  },
};
