import { ProcessingData } from '@/types/processing';

/**
 * Prepares processing data for the processing modal
 * @param itemName - Name of the item being processed
 * @param item - The item data containing processing/crafting information
 * @param requiredQuantity - Total quantity needed
 * @param requirementItem - The original requirement item name
 * @returns Processed data for the processing modal or null if no valid processing data
 */
export const prepareProcessingData = (
    itemName: string,
    item: any,
    requiredQuantity: number,
    requirementItem: string
): Omit<ProcessingData, 'isOpen'> | null => {
    const processingData = item.processing || item.crafting;
    if (!processingData?.methods?.length) return null;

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
};

/**
 * Checks if an item has processing or crafting requirements
 * @param item - The item to check
 * @returns True if the item has processing or crafting requirements
 */
export const hasProcessingMethod = (item: any): boolean => {
    return item.processing?.required === true || item.crafting?.required === true;
};
