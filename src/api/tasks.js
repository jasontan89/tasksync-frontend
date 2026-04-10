/**
 * api/tasks.js
 * Axios-based API client for the TaskSync backend.
 * Automatically injects telegram_user_id into every request.
 */

import axios from 'axios';

const BASE = import.meta.env.VITE_API_BASE_URL || '';

const api = axios.create({
  baseURL: BASE,
  timeout: 10000,
});

// ─────────────────────────────────────────────────────────
// Inject telegram_user_id as a request header
// ─────────────────────────────────────────────────────────
api.interceptors.request.use((config) => {
  const userId = localStorage.getItem('tasksync_tg_user_id');
  if (userId) {
    config.headers['x-telegram-user-id'] = userId;
  }
  return config;
});

// ─────────────────────────────────────────────────────────
// Task API
// ─────────────────────────────────────────────────────────

/** Fetch all tasks. Optional status filter: 'open' | 'done' */
export async function fetchTasks(status = '') {
  const params = status ? { status } : {};
  const { data } = await api.get('/api/tasks', { params });
  return data;
}

/** Create a new task */
export async function createTask({ title, description, due_date }) {
  const { data } = await api.post('/api/tasks', { title, description, due_date });
  return data;
}

/** Update task fields (title, description, due_date) */
export async function updateTask(id, fields) {
  const { data } = await api.patch(`/api/tasks/${id}`, fields);
  return data;
}

/** Mark task as done */
export async function markDone(id) {
  const { data } = await api.post(`/api/tasks/${id}/done`);
  return data;
}

/** Reopen a task */
export async function reopenTask(id) {
  const { data } = await api.post(`/api/tasks/${id}/reopen`);
  return data;
}

/** Delete a task */
export async function deleteTask(id) {
  const { data } = await api.delete(`/api/tasks/${id}`);
  return data;
}

// ─────────────────────────────────────────────────────────
// Auth API
// ─────────────────────────────────────────────────────────

/**
 * Verify Telegram Mini App initData with the backend.
 * Returns the authenticated user object.
 */
export async function verifyTelegramInitData(initData) {
  const { data } = await api.post('/auth/telegram/verify', { initData });
  return data;
}

export default api;
