// Utilidades para detectar y usar Tauri
import { invoke } from '@tauri-apps/api/core';

export interface WeightEntry {
  id: number;
  weight: number;
  date: string;
  notes?: string;
}

export interface NewWeightEntry {
  weight: number;
  date: string;
  notes?: string;
}

export const isTauri = (): boolean => {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
};

export const weightApi = {
  async getAll(): Promise<WeightEntry[]> {
    console.log('🔍 weightApi.getAll() - isTauri:', isTauri());
    
    if (isTauri()) {
      console.log('📱 Using Tauri command: get_weights');
      try {
        const result = await invoke<WeightEntry[]>('get_weights');
        console.log('✅ Tauri result:', result);
        return result;
      } catch (error) {
        console.error('❌ Tauri error:', error);
        throw error;
      }
    } else {
      console.log('🌐 Using HTTP API: /api/weight');
      const response = await fetch('/api/weight');
      if (!response.ok) throw new Error('Failed to fetch weights');
      return await response.json();
    }
  },

  async create(entry: NewWeightEntry): Promise<WeightEntry> {
    console.log('🔍 weightApi.create() - isTauri:', isTauri(), 'entry:', entry);
    
    if (isTauri()) {
      console.log('📱 Using Tauri command: add_weight');
      try {
        const result = await invoke<WeightEntry>('add_weight', { entry });
        console.log('✅ Tauri result:', result);
        return result;
      } catch (error) {
        console.error('❌ Tauri error:', error);
        throw error;
      }
    } else {
      console.log('🌐 Using HTTP API: POST /api/weight');
      const response = await fetch('/api/weight', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entry),
      });
      if (!response.ok) throw new Error('Failed to create weight entry');
      return await response.json();
    }
  },

  async delete(id: number): Promise<void> {
    console.log('🔍 weightApi.delete() - isTauri:', isTauri(), 'id:', id);
    
    if (isTauri()) {
      console.log('📱 Using Tauri command: delete_weight');
      try {
        await invoke('delete_weight', { id });
        console.log('✅ Deleted successfully');
      } catch (error) {
        console.error('❌ Tauri error:', error);
        throw error;
      }
    } else {
      console.log('🌐 Using HTTP API: DELETE /api/weight');
      const response = await fetch(`/api/weight?id=${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete weight entry');
    }
  },
};
