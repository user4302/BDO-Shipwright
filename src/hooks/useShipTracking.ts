import { useContext, useCallback } from 'react';
import { ShipContext } from '../store/ShipContext';
import { Ship, MaterialRequirement } from '../types/ships';

/**
 * Custom hook for managing ship tracking functionality
 * Provides methods to track and update ship building progress in Black Desert Online
 * @returns {Object} Object containing ships data and tracking methods
 */
export function useShipTracking() {
    // Get the ship context which contains the ships data and update functions
    const context = useContext(ShipContext);

    // Ensure the hook is used within a ShipProvider
    if (!context) {
        throw new Error('useShipTracking must be used within a ShipProvider');
    }

    // Destructure needed values from context
    const { ships, updateShipRequirement: originalUpdateShipRequirement } = context;

    /**
     * Updates the collected quantity of a specific ship requirement
     * @param {number} shipId - The ID of the ship to update
     * @param {string} item - The name of the material to update
     * @param {number} newQuantity - The new collected quantity
     */
    /**
     * Updates the collected quantity of a specific ship requirement
     * @param {number} shipId - The ID of the ship to update
     * @param {string} item - The name of the material to update
     * @param {number} newQuantity - The new collected quantity (will be clamped between 0 and required quantity)
     */
    const updateShipRequirement = useCallback((shipId: number, item: string, newQuantity: number) => {
        const ship = ships.find((s: Ship) => s.id === shipId);
        if (!ship) return;

        const requirement = ship.requirements.find((r: MaterialRequirement) => r.item === item);
        if (!requirement) return;

        // Ensure the collected quantity stays within valid bounds
        const clampedQuantity = Math.max(0, Math.min(requirement.quantity, newQuantity));
        originalUpdateShipRequirement(shipId, item, clampedQuantity);
    }, [ships, originalUpdateShipRequirement]);

    /**
     * Increments the collected quantity of a ship requirement by 1
     * @param {number} shipId - The ID of the ship
     * @param {string} item - The name of the material to increment
     */
    /**
     * Increments the collected quantity of a ship requirement by 1
     * @param {number} shipId - The ID of the ship
     * @param {string} item - The name of the material to increment
     */
    const incrementRequirement = useCallback((shipId: number, item: string) => {
        const ship = ships.find((s: Ship) => s.id === shipId);
        if (!ship) return;

        const requirement = ship.requirements.find((r: MaterialRequirement) => r.item === item);
        if (!requirement) return;

        const currentCollected = requirement.collected || 0;
        updateShipRequirement(shipId, item, currentCollected + 1);
    }, [ships, updateShipRequirement]);

    /**
     * Decrements the collected quantity of a ship requirement by 1
     * Prevents going below 0
     * @param {number} shipId - The ID of the ship
     * @param {string} item - The name of the material to decrement
     */
    /**
     * Decrements the collected quantity of a ship requirement by 1
     * Prevents going below 0
     * @param {number} shipId - The ID of the ship
     * @param {string} item - The name of the material to decrement
     */
    const decrementRequirement = useCallback((shipId: number, item: string) => {
        const ship = ships.find((s: Ship) => s.id === shipId);
        if (!ship) return;

        const requirement = ship.requirements.find((r: MaterialRequirement) => r.item === item);
        if (!requirement) return;

        const currentCollected = requirement.collected || 0;
        if (currentCollected > 0) {
            updateShipRequirement(shipId, item, currentCollected - 1);
        }
    }, [ships, updateShipRequirement]);

    /**
     * Calculates the completion progress of a ship's requirements
     * @param {Ship} ship - The ship object to calculate progress for
     * @returns {Object} Progress information including completion count, total, percentage, and completion status
     */
    const getShipProgress = useCallback((ship: Ship) => {
        const completedCount = ship.requirements.filter((r: MaterialRequirement) => (r.collected || 0) >= r.quantity).length;
        const totalCount = ship.requirements.length;
        return {
            completed: completedCount,
            total: totalCount,
            percentage: totalCount > 0 ? (completedCount / totalCount) * 100 : 0,
            isComplete: completedCount === totalCount
        };
    }, []);

    // Return the ships data and all the tracking methods
    return {
        ships,                      // List of all ships with their requirements
        incrementRequirement,       // Function to increment a requirement's collected count
        decrementRequirement,       // Function to decrement a requirement's collected count
        getShipProgress,            // Function to get progress information for a ship
        updateShipRequirement       // Base function to update any requirement's collected count
    };
}
