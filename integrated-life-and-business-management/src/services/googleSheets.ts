// Google Sheets Service - Connects to Google Apps Script Web App
import type { Task, Transaction, BusinessProject, Goal, Note, Habit, Event, SheetName } from '../types';

class GoogleSheetsService {
  private scriptUrl: string = '';

  setScriptUrl(url: string) {
    this.scriptUrl = url;
    localStorage.setItem('mlm_google_script_url', url);
  }

  getScriptUrl(): string {
    if (!this.scriptUrl) {
      this.scriptUrl = localStorage.getItem('mlm_google_script_url') || '';
    }
    return this.scriptUrl;
  }

  isConfigured(): boolean {
    return !!this.getScriptUrl();
  }

  private async request(action: string, data?: any): Promise<any> {
    const url = this.getScriptUrl();
    if (!url) throw new Error('Google Script URL not configured');

    try {
      await fetch(url, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, ...data }),
      });
      
      // Since no-cors doesn't return readable response, we use GET for reads
      return { success: true };
    } catch (error) {
      console.error('Google Sheets request failed:', error);
      throw error;
    }
  }

  // Use GET for reading data (returns JSON)
  private async get(action: string, params?: Record<string, string>): Promise<any> {
    const url = new URL(this.getScriptUrl());
    url.searchParams.set('action', action);
    if (params) {
      Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
    }

    const response = await fetch(url.toString());
    return response.json();
  }

  // CRUD Operations for each sheet
  async getData(sheet: SheetName): Promise<any[]> {
    if (!this.isConfigured()) return [];
    try {
      const result = await this.get('getData', { sheet });
      return result.data || [];
    } catch (error) {
      console.error(`Failed to get ${sheet}:`, error);
      return [];
    }
  }

  async addRow(sheet: SheetName, data: any): Promise<boolean> {
    if (!this.isConfigured()) return false;
    try {
      await this.request('addRow', { sheet, data });
      return true;
    } catch {
      return false;
    }
  }

  async updateRow(sheet: SheetName, id: string, data: any): Promise<boolean> {
    if (!this.isConfigured()) return false;
    try {
      await this.request('updateRow', { sheet, id, data });
      return true;
    } catch {
      return false;
    }
  }

  async deleteRow(sheet: SheetName, id: string): Promise<boolean> {
    if (!this.isConfigured()) return false;
    try {
      await this.request('deleteRow', { sheet, id });
      return true;
    } catch {
      return false;
    }
  }

  // Sync all data to sheets
  async syncAllData(data: {
    tasks: Task[];
    transactions: Transaction[];
    projects: BusinessProject[];
    goals: Goal[];
    notes: Note[];
    habits: Habit[];
    events: Event[];
  }): Promise<boolean> {
    if (!this.isConfigured()) return false;
    try {
      await this.request('syncAll', { data });
      return true;
    } catch {
      return false;
    }
  }
}

export const googleSheets = new GoogleSheetsService();
