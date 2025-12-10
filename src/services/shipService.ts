import { Ship } from '../types/ships';

const BDOCODEX_URL_PREFIX = "https://bdocodex.com/us/item/";

export class ShipService {
    static async loadShips(): Promise<Ship[]> {
        try {
            const response = await fetch('/data/ships.json');
            if (!response.ok) {
                throw new Error(`Failed to load ships: ${response.statusText}`);
            }
            const ships = await response.json();
            return ships;
        } catch (error) {
            console.error('Error loading ships:', error);
            throw error;
        }
    }

    static getItemUrl(itemId: number): string {
        return `${BDOCODEX_URL_PREFIX}${itemId}`;
    }

    static calculateProgress(ship: Ship): {
        completed: number;
        total: number;
        percentage: number;
        isComplete: boolean;
    } {
        const completed = ship.requirements.filter(req => (req.collected || 0) >= req.quantity).length;
        const total = ship.requirements.length;
        const percentage = total > 0 ? (completed / total) * 100 : 0;

        return {
            completed,
            total,
            percentage,
            isComplete: completed === total
        };
    }

    static sortShips(ships: Ship[], sortBy: 'name' | 'progress' | 'type' = 'name'): Ship[] {
        return [...ships].sort((a, b) => {
            switch (sortBy) {
                case 'name':
                    return a.ship_name.localeCompare(b.ship_name);
                case 'type':
                    return b.ship_name.localeCompare(a.ship_name);
                case 'progress':
                    const aProgress = this.calculateProgress(a).percentage;
                    const bProgress = this.calculateProgress(b).percentage;
                    return aProgress - bProgress;
                default:
                    return 0;
            }
        });
    }

    static filterShips(ships: Ship[], filter: {
        type?: string;
        completed?: boolean;
        searchTerm?: string;
    }): Ship[] {
        return ships.filter(ship => {
            if (filter.type && ship.ship_name !== filter.type) return false;
            if (filter.completed !== undefined) {
                const isComplete = this.calculateProgress(ship).isComplete;
                if (filter.completed !== isComplete) return false;
            }
            if (filter.searchTerm) {
                const searchLower = filter.searchTerm.toLowerCase();
                if (!ship.ship_name.toLowerCase().includes(searchLower) &&
                    !ship.ship_name.toLowerCase().includes(searchLower)) {
                    return false;
                }
            }
            return true;
        });
    }
}
