import { Ship } from '../types/ships';

/**
 * Base URL for BDO Codex item lookups
 */
const BDOCODEX_URL_PREFIX = "https://bdocodex.com/us/item/";

/**
 * Service class for managing ship-related operations including loading, filtering, and calculating progress
 */
export class ShipService {
    /**
     * Loads ship data from the local JSON file
     * @returns {Promise<Ship[]>} A promise that resolves to an array of Ship objects
     * @throws {Error} If there's an error loading or parsing the ship data
     */
    static async loadShips(): Promise<Ship[]> {
        try {
            // Fetch ship data from the local JSON file
            const response = await fetch('/data/ships.json');
            if (!response.ok) {
                throw new Error(`Failed to load ships: ${response.statusText}`);
            }
            // Parse and return the JSON response
            const ships = await response.json();
            return ships;
        } catch (error) {
            console.error('Error loading ships:', error);
            throw error; // Re-throw to allow error handling by the caller
        }
    }

    /**
     * Generates a BDO Codex URL for a given item ID
     * @param {number} itemId - The ID of the item to look up
     * @returns {string} The complete URL to the item's BDO Codex page
     */
    static getItemUrl(itemId: number): string {
        return `${BDOCODEX_URL_PREFIX}${itemId}`;
    }

    /**
     * Calculates the completion progress of a ship's requirements
     * @param {Ship} ship - The ship object containing requirements
     * @returns {Object} An object containing progress information
     * @property {number} completed - Number of completed requirements
     * @property {number} total - Total number of requirements
     * @property {number} percentage - Completion percentage (0-100)
     * @property {boolean} isComplete - Whether all requirements are met
     */
    static calculateProgress(ship: Ship): {
        completed: number;
        total: number;
        percentage: number;
        isComplete: boolean;
    } {
        // Count requirements where collected quantity meets or exceeds required quantity
        const completed = ship.requirements.filter(req => (req.collected || 0) >= req.quantity).length;
        const total = ship.requirements.length;

        // Calculate percentage complete, avoiding division by zero
        const percentage = total > 0 ? (completed / total) * 100 : 0;

        return {
            completed,
            total,
            percentage,
            isComplete: completed === total // True if all requirements are met
        };
    }

    /**
     * Sorts an array of ships based on the specified criteria
     * @param {Ship[]} ships - Array of ships to sort
     * @param {'name' | 'progress' | 'type'} [sortBy='name'] - The sort criteria
     * @returns {Ship[]} A new sorted array of ships (original array is not modified)
     */
    static sortShips(ships: Ship[], sortBy: 'name' | 'progress' | 'type' = 'name'): Ship[] {
        // Create a copy of the array to avoid mutating the original
        return [...ships].sort((a, b) => {
            switch (sortBy) {
                case 'name':
                    // Sort alphabetically by ship name
                    return a.ship_name.localeCompare(b.ship_name);
                case 'type':
                    // Sort by type (using ship_name as type in this case)
                    return b.ship_name.localeCompare(a.ship_name);
                case 'progress':
                    // Sort by completion percentage (ascending)
                    const aProgress = this.calculateProgress(a).percentage;
                    const bProgress = this.calculateProgress(b).percentage;
                    return aProgress - bProgress;
                default:
                    return 0; // No sorting
            }
        });
    }

    /**
     * Filters an array of ships based on the specified criteria
     * @param {Ship[]} ships - Array of ships to filter
     * @param {Object} filter - Filter criteria
     * @param {string} [filter.type] - Filter by ship type (exact match)
     * @param {boolean} [filter.completed] - Filter by completion status
     * @param {string} [filter.searchTerm] - Filter by search term (case-insensitive partial match)
     * @returns {Ship[]} A new array containing only the ships that match all filter criteria
     */
    static filterShips(ships: Ship[], filter: {
        type?: string;
        completed?: boolean;
        searchTerm?: string;
    }): Ship[] {
        return ships.filter(ship => {
            // Filter by ship type if specified
            if (filter.type && ship.ship_name !== filter.type) return false;

            // Filter by completion status if specified
            if (filter.completed !== undefined) {
                const isComplete = this.calculateProgress(ship).isComplete;
                if (filter.completed !== isComplete) return false;
            }

            // Filter by search term if specified
            if (filter.searchTerm) {
                const searchLower = filter.searchTerm.toLowerCase();
                const shipNameLower = ship.ship_name.toLowerCase();
                // Check if search term exists in ship name
                if (!shipNameLower.includes(searchLower)) {
                    return false;
                }
            }

            // Include ship if it passes all filters
            return true;
        });
    }
}
