import { useContext, useCallback } from 'react';
import { ShipContext } from '../store/ShipContext';
import { Ship, MaterialRequirement } from '../types/ships';

export function useShipTracking() {
    const context = useContext(ShipContext);

    if (!context) {
        throw new Error('useShipTracking must be used within a ShipProvider');
    }

    const { ships, updateShipRequirement: originalUpdateShipRequirement } = context;

    const updateShipRequirement = useCallback((shipId: number, item: string, newQuantity: number) => {
        const ship = ships.find((s: Ship) => s.id === shipId);
        if (ship) {
            const requirement = ship.requirements.find((r: MaterialRequirement) => r.item === item);
            if (requirement && (requirement.collected || 0) < requirement.quantity) {
                originalUpdateShipRequirement(shipId, item, (requirement.collected || 0) + 1);
            }
        }
    }, [ships, originalUpdateShipRequirement]);

    const incrementRequirement = useCallback((shipId: number, item: string) => {
        updateShipRequirement(shipId, item, (ships.find((s: Ship) => s.id === shipId)?.requirements.find((r: MaterialRequirement) => r.item === item)?.collected || 0) + 1);
    }, [ships, updateShipRequirement]);

    const decrementRequirement = useCallback((shipId: number, item: string) => {
        const ship = ships.find((s: Ship) => s.id === shipId);
        if (ship) {
            const requirement = ship.requirements.find((r: MaterialRequirement) => r.item === item);
            if (requirement && (requirement.collected || 0) > 0) {
                originalUpdateShipRequirement(shipId, item, (requirement.collected || 0) - 1);
            }
        }
    }, [ships, originalUpdateShipRequirement]);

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

    return {
        ships,
        incrementRequirement,
        decrementRequirement,
        getShipProgress,
        updateShipRequirement
    };
}
