import { useCallback } from 'react';
import { Ship, TrackedData, SavedData } from '@/types/ships';
import shipsData from '../data/ships.json';

const STORAGE_KEY = 'bdo_ship_tracker_data';
const DATA_SCHEMA_VERSION = '1.0';

/**
 * Hook for managing data persistence to localStorage
 * @returns Object containing persistence functions
 */
export const useDataPersistence = () => {
    /**
     * Save ships data to localStorage
     * @param shipsData - Array of ships to save
     * @param goalShipId - Optional goal ship ID to save
     */
    const saveToLocalStorage = useCallback((shipsData: Ship[], goalShipId?: number | null) => {
        try {
            const trackedData: TrackedData = {
                version: DATA_SCHEMA_VERSION,
                lastUpdated: new Date().toISOString(),
                ships: shipsData.map(ship => ({
                    id: ship.id,
                    isCompleted: ship.isCompleted || false,
                    requirements: ship.requirements.map(req => ({
                        item: req.item,
                        collected: req.collected || 0,
                        processingProgress: req.processingProgress,
                        barteringProgress: req.barteringProgress
                    }))
                })),
                goalShipId: goalShipId || undefined
            };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(trackedData));
        } catch (error) {
            console.error('Error saving to local storage:', error);
        }
    }, []);

    /**
     * Load ships data from localStorage
     * @returns Array of ships or null if no data found
     */
    const loadFromLocalStorage = useCallback((): Ship[] | null => {
        try {
            const data = localStorage.getItem(STORAGE_KEY);
            if (!data) return null;

            const parsed = JSON.parse(data);

            if (parsed.version === DATA_SCHEMA_VERSION && parsed.ships) {
                const trackedData = parsed as TrackedData;
                return (shipsData as Ship[]).map(ship => {
                    const trackedShip = trackedData.ships.find(s => s.id === ship.id);
                    if (!trackedShip) return ship;

                    return {
                        ...ship,
                        isCompleted: trackedShip.isCompleted || false,
                        requirements: ship.requirements.map(req => {
                            const trackedReq = trackedShip.requirements.find(r => r.item === req.item);
                            return {
                                ...req,
                                collected: trackedReq?.collected || 0,
                                processingProgress: trackedReq?.processingProgress,
                                barteringProgress: trackedReq?.barteringProgress
                            };
                        })
                    };
                });
            } else if (validateShipData(parsed)) {
                return parsed.ships;
            }

            console.warn('Invalid data format in local storage');
            return null;
        } catch (error) {
            console.error('Error loading from local storage:', error);
            return null;
        }
    }, []);

    /**
     * Validate if data matches the expected ship data schema
     * @param data - Data to validate
     * @returns True if data is valid SavedData
     */
    const validateShipData = (data: any): data is SavedData => {
        return (
            data &&
            data.version === DATA_SCHEMA_VERSION &&
            Array.isArray(data.ships) &&
            data.ships.every((ship: any) =>
                typeof ship === 'object' &&
                'id' in ship &&
                'ship_name' in ship &&
                Array.isArray(ship.requirements)
            )
        );
    };

    /**
     * Initialize ships with default values
     * @returns Array of initialized ships
     */
    const initializeShips = useCallback((): Ship[] => {
        return (shipsData as Ship[]).map(ship => ({
            ...ship,
            isCompleted: false,
            requirements: ship.requirements.map(req => ({
                ...req,
                collected: 0
            }))
        }));
    }, []);

    return {
        saveToLocalStorage,
        loadFromLocalStorage,
        validateShipData,
        initializeShips
    };
};
