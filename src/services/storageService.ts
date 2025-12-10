import { Ship } from '../types/ships';

const STORAGE_KEY = 'bdo_ship_tracker_data';
const DATA_SCHEMA_VERSION = '1.0';

export interface StorageData {
    version: string;
    ships: Ship[];
    lastUpdated: string;
}

export class StorageService {
    static saveData(ships: Ship[]): void {
        try {
            const data: StorageData = {
                version: DATA_SCHEMA_VERSION,
                ships,
                lastUpdated: new Date().toISOString(),
            };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        } catch (error) {
            console.error('Error saving to localStorage:', error);
            throw new Error('Failed to save data to local storage');
        }
    }

    static loadData(): Ship[] | null {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (!stored) return null;

            const data: StorageData = JSON.parse(stored);

            // Check version compatibility
            if (data.version !== DATA_SCHEMA_VERSION) {
                console.warn(`Data version mismatch. Expected ${DATA_SCHEMA_VERSION}, got ${data.version}`);
                // Could implement migration logic here
            }

            return data.ships;
        } catch (error) {
            console.error('Error loading from localStorage:', error);
            return null;
        }
    }

    static clearData(): void {
        try {
            localStorage.removeItem(STORAGE_KEY);
        } catch (error) {
            console.error('Error clearing localStorage:', error);
        }
    }

    static exportData(): string {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (!stored) {
                throw new Error('No data to export');
            }
            return stored;
        } catch (error) {
            console.error('Error exporting data:', error);
            throw error;
        }
    }

    static importData(jsonData: string): void {
        try {
            const data: StorageData = JSON.parse(jsonData);

            // Validate data structure
            if (!data.ships || !Array.isArray(data.ships)) {
                throw new Error('Invalid data format');
            }

            // Update version and timestamp
            const updatedData: StorageData = {
                ...data,
                version: DATA_SCHEMA_VERSION,
                lastUpdated: new Date().toISOString(),
            };

            localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedData));
        } catch (error) {
            console.error('Error importing data:', error);
            throw new Error('Failed to import data');
        }
    }

    static hasData(): boolean {
        return localStorage.getItem(STORAGE_KEY) !== null;
    }
}
