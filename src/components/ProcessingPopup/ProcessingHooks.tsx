import { useCallback } from 'react';
import { Ship } from '@/types/ships';

export const useProcessingLogic = (ships: Ship[], onShipsUpdate: (updatedShips: Ship[]) => void) => {
    // Function to check if processing/crafting is required for an item
    const hasProcessingMethod = useCallback((item: any): boolean => {
        return item.processing?.required === true || item.crafting?.required === true;
    }, []);

    const handleProcessingClick = useCallback((itemName: string, item: any, requiredQuantity: number, requirementItem: string) => {
        const processingData = item.processing || item.crafting;
        if (!processingData?.methods?.length) return;

        // Get the first method (we'll handle multiple methods later if needed)
        const method = processingData.methods[0];
        const isCrafting = !!item.crafting;

        // Map the items to the expected format
        const materials = method.items.map((material: { name: string; quantity: number; notes?: string }) => ({
            name: material.name,
            quantity: material.quantity,
            totalNeeded: material.quantity * requiredQuantity,
            processingType: isCrafting ? undefined : method.type,
            notes: material.notes
        }));

        return {
            itemName,
            requiredQuantity,
            materials,
            requirementItem
        };
    }, []);

    const onSaveProcessingProgress = useCallback((itemName: string, materials: any) => {
        const updatedShips = ships.map(ship => {
            if (ship.requirements.some((req: any) => req.item === itemName)) {
                return {
                    ...ship,
                    requirements: ship.requirements.map((req: any) => {
                        if (req.item === itemName) {
                            const existingProgress = req.processingProgress || [];
                            const progressIndex = existingProgress.findIndex((p: any) => p.itemName === itemName);

                            const newProgress = [...existingProgress];
                            if (progressIndex !== -1) {
                                newProgress[progressIndex] = { itemName, materials };
                            } else {
                                newProgress.push({ itemName, materials });
                            }

                            return {
                                ...req,
                                processingProgress: newProgress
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

    const getSavedProgress = useCallback((itemName: string, materialName: string, requirementItem: string): number => {
        const ship = ships.find(ship =>
            ship.requirements.some((req: any) => req.item === requirementItem)
        );

        if (ship) {
            const requirement = ship.requirements.find((req: any) => req.item === requirementItem);
            if (requirement?.processingProgress) {
                const progress = requirement.processingProgress.find((p: any) => p.itemName === itemName);
                if (progress) {
                    const material = progress.materials.find((m: any) => m.name === materialName);
                    return material?.collected || 0;
                }
            }
        }
        return 0;
    }, [ships]);

    return {
        hasProcessingMethod,
        handleProcessingClick,
        onSaveProcessingProgress,
        getSavedProgress
    };
};
