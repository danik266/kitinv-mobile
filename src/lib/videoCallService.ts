import { API_BASE_URL, WS_BASE_URL } from './api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface VideoCallSession {
  id: string;
  status: 'waiting' | 'active' | 'ended';
  volunteer_id?: string;
  user_id?: string;
}

async function getRequesterConditions() {
  const saved = await AsyncStorage.getItem('@samga_user_profile');
  if (!saved) return 'Не указано';

  try {
    const profile = JSON.parse(saved) as Record<string, string[]>;
    const disability = profile.disability_type?.join(', ') || 'Не указано';
    const needs = profile.interface_need?.join(', ') || 'Не указано';
    return `Категория: ${disability}. Адаптация: ${needs}`;
  } catch {
    return 'Не указано';
  }
}

export const VideoCallService = {
  async registerAnonymousUser() {
    const res = await fetch(`${API_BASE_URL}/api/disability-users/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ device_id: 'mobile-' + Math.random().toString(36).substr(2, 9) })
    });
    return res.json();
  },

  async createRandomVideoCall() {
    const conditions = await getRequesterConditions();
    const res = await fetch(`${API_BASE_URL}/api/video-calls/random`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        requester_name: 'Пользователь мобильного приложения',
        requester_conditions: conditions,
      }),
    });
    if (!res.ok) throw new Error('Failed to create video call');
    return res.json();
  },

  async createRandomChat(message: string) {
    const conditions = await getRequesterConditions();
    const res = await fetch(`${API_BASE_URL}/api/help-requests/random`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        requester_name: 'Пользователь мобильного приложения',
        requester_conditions: conditions,
        message,
      }),
    });
    if (!res.ok) throw new Error('Failed to create random chat');
    return res.json();
  },

  async setVolunteerOnline(online: boolean) {
    const token = await AsyncStorage.getItem('@samga_auth_token');
    const method = online ? 'POST' : 'DELETE';
    const res = await fetch(`${API_BASE_URL}/api/volunteer/online`, {
      method,
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    return res.ok;
  },

  async getAssignedVideoCalls() {
    const token = await AsyncStorage.getItem('@samga_auth_token');
    const res = await fetch(`${API_BASE_URL}/api/volunteer/video-calls`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return res.json();
  }
};
