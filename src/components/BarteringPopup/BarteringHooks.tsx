import { useCallback } from 'react';
import { Ship } from '@/types/ships';

export const useBarteringLogic = (ships: Ship[], onShipsUpdate: (updatedShips: Ship[]) => void) => {
    // Function to check if bartering is required for an item
    const hasBarteringMethod = useCallback((item: any): boolean => {
        return item.bartering?.required === true;
    }, []);

    const handleBarteringClick = useCallback((itemName: string, item: any, requiredQuantity: number, requirementItem: string) => {
        const barteringData = item.bartering;
        if (!barteringData?.methods?.length) return;

        // Get the first method (we'll handle multiple methods later if needed)
        const method = barteringData.methods[0];

        // Calculate bartering requirements
        // Each barter yields 100 main items
        // Need 2 items total for one barter (any combination)
        const bartersNeeded = Math.ceil(requiredQuantity / 100);

        const materials = method.items.map((material: { name: string; quantity: number }) => {
            // Don't multiply - each item can contribute up to its quantity
            // But we only need 2 total items per barter
            return {
                name: material.name,
                quantity: material.quantity,
                totalNeeded: material.quantity // No multiplication
            };
        });

        return {
            itemName,
            requiredQuantity,
            materials,
            requirementItem,
            bartersNeeded
        };
    }, []);

    const onSaveBarteringProgress = useCallback((itemName: string, materials: any) => {
        const updatedShips = ships.map(ship => {
            if (ship.requirements.some((req: any) => req.item === itemName)) {
                return {
                    ...ship,
                    requirements: ship.requirements.map((req: any) => {
                        if (req.item === itemName) {
                            const existingProgress = req.barteringProgress || [];
                            const progressIndex = existingProgress.findIndex((p: any) => p.itemName === itemName);

                            const newProgress = [...existingProgress];
                            if (progressIndex !== -1) {
                                newProgress[progressIndex] = { itemName, materials };
                            } else {
                                newProgress.push({ itemName, materials });
                            }

                            return {
                                ...req,
                                barteringProgress: newProgress
                            };
                        }
                        return req;
                    })
                };
            }
            return ship;
        });
        onShipsUpdate(updatedShips);
    }, [ships, onShipsUpdate]);

    const getSavedBarteringProgress = useCallback((itemName: string, materialName: string, requirementItem: string): number => {
        const ship = ships.find(ship =>
            ship.requirements.some((req: any) => req.item === requirementItem)
        );

        if (ship) {
            const requirement = ship.requirements.find((req: any) => req.item === requirementItem);
            if (requirement?.barteringProgress) {
                const progress = requirement.barteringProgress.find((p: any) => p.itemName === itemName);
                if (progress) {
                    const material = progress.materials.find((m: any) => m.name === materialName);
                    return material?.collected || 0;
                }
            }
        }
        return 0;
    }, [ships]);

    return {
        hasBarteringMethod,
        handleBarteringClick,
        onSaveBarteringProgress,
        getSavedBarteringProgress
    };
};
