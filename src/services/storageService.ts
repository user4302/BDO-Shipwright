/**
 * @file Storage service for BDO Ship Building Tracker
 * @description Handles all data persistence using the browser's localStorage API
 * @module services/storageService
 */

import { Ship } from '../types/ships';

/**
 * The key used to store data in localStorage
 * @constant {string}
 */
const STORAGE_KEY = 'bdo_ship_tracker_data';

/**
 * Current version of the data schema
 * @constant {string}
 * @description Increment this when making breaking changes to the data structure
 */
const DATA_SCHEMA_VERSION = '1.0';

/**
 * Interface representing the structure of stored data
 * @interface StorageData
 * @property {string} version - The schema version of the stored data
 * @property {Ship[]} ships - Array of ship data
 * @property {string} lastUpdated - ISO timestamp of when the data was last updated
 */
export interface StorageData {
    version: string;
    ships: Ship[];
    lastUpdated: string;
}

/**
 * Service class for handling data persistence using localStorage
 * @class StorageService
 * @static
 */
export class StorageService {
    /**
     * Saves ship data to localStorage
     * @param {Ship[]} ships - Array of ship objects to save
     * @throws {Error} If saving to localStorage fails
     * @returns {void}
     * @example
     * StorageService.saveData(ships);
     */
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

    /**
     * Loads ship data from localStorage
     * @returns {Ship[] | null} Array of ship objects if data exists, null otherwise
     * @throws {Error} If there's an error parsing the stored data
     * @example
     * const ships = StorageService.loadData();
     * if (ships) {
     *     // Process loaded ships
     * }
     */
    static loadData(): Ship[] | null {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (!stored) return null;

            const data: StorageData = JSON.parse(stored);

            // Check version compatibility
            if (data.version !== DATA_SCHEMA_VERSION) {
                console.warn(`Data version mismatch. Expected ${DATA_SCHEMA_VERSION}, got ${data.version}`);
                // TODO: Implement migration logic here when schema version changes
            }

            return data.ships;
        } catch (error) {
            console.error('Error loading from localStorage:', error);
            return null;
        }
    }

    /**
     * Clears all stored ship data from localStorage
     * @returns {void}
     * @example
     * StorageService.clearData();
     */
    static clearData(): void {
        try {
            localStorage.removeItem(STORAGE_KEY);
        } catch (error) {
            console.error('Error clearing localStorage:', error);
        }
    }

    /**
     * Exports the current ship data as a JSON file download
     * @returns {void}
     * @throws {Error} If there's no data to export or download fails
     * @example
     * try {
     *     StorageService.exportData();
     * } catch (error) {
     *     console.error('Export failed:', error.message);
     * }
     */
    static exportData(): void {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (!stored) {
                throw new Error('No data to export');
            }

            // Parse the stored data to add metadata
            const data = JSON.parse(stored);
            const dataToExport = {
                ...data,
                version: '1.0', // Using a fixed version since we're not using environment variables
                exportedAt: new Date().toISOString()
            };

            const dataStr = JSON.stringify(dataToExport, null, 2);
            const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
            const exportFileDefaultName = `bdo-ship-tracker-${new Date().toISOString().split('T')[0]}.json`;

            const linkElement = document.createElement('a');
            linkElement.setAttribute('href', dataUri);
            linkElement.setAttribute('download', exportFileDefaultName);
            linkElement.click();
        } catch (error) {
            console.error('Error exporting data:', error);
            throw error;
        }
    }

    /**
     * Imports ship data from a JSON string
     * @param {string} jsonData - JSON string containing ship data to import
     * @throws {Error} If the data format is invalid or import fails
     * @returns {void}
     * @example
     * try {
     *     StorageService.importData(jsonString);
     *     console.log('Data imported successfully');
     * } catch (error) {
     *     console.error('Import failed:', error.message);
     * }
     */
    static importData(jsonData: string): void {
        try {
            const data: StorageData = JSON.parse(jsonData);

            // Validate data structure
            if (!data.ships || !Array.isArray(data.ships)) {
                throw new Error('Invalid data format: Expected an array of ships');
            }

            // Update version and timestamp to current values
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

    /**
     * Checks if there is any stored ship data
     * @returns {boolean} True if data exists, false otherwise
     * @example
     * if (StorageService.hasData()) {
     *     // Data exists, can load it
     * } else {
     *     // No data available
     * }
     */
    static hasData(): boolean {
        return localStorage.getItem(STORAGE_KEY) !== null;
    }

    /**
     * Handles the file import process from an input change event
     * @param {React.ChangeEvent<HTMLInputElement>} event - The file input change event
     * @returns {Promise<Ship[] | null>} The imported ships data or null if import fails
     * @example
     * // In a React component:
     * <input
     *     type="file"
     *     accept=".json"
     *     onChange={async (e) => {
     *         const importedShips = await StorageService.handleFileImport(e);
     *         if (importedShips) {
     *             // Handle successful import
     *         }
     *     }}
     * />
     */
    static async handleFileImport(event: React.ChangeEvent<HTMLInputElement>): Promise<Ship[] | null> {
        const file = event.target.files?.[0];
        if (!file) return null;

        return new Promise((resolve) => {
            const fileReader = new FileReader();

            fileReader.onload = (e) => {
                try {
                    const content = e.target?.result as string;
                    if (!content) {
                        throw new Error('No content in file');
                    }

                    // Import the data
                    StorageService.importData(content);

                    // Load and return the imported data
                    const importedShips = StorageService.loadData();
                    resolve(importedShips);
                } catch (error) {
                    console.error('Error importing file:', error);
                    alert('Error importing data. Please check the file and try again.');
                    resolve(null);
                }
            };

            fileReader.onerror = () => {
                console.error('Error reading file');
                alert('Error reading file. Please try again.');
                resolve(null);
            };

            fileReader.readAsText(file, 'UTF-8');
        });
    }
}
