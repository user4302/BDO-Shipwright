import { useState } from 'react';
import type { ProcessingData, UseProcessingManagerReturn } from '@/types/processing';

/**
 * Custom hook to manage the processing popup state and logic for tracking material processing progress.
 * This hook handles the state management for the processing popup, including opening/closing the popup,
 * saving progress, and retrieving saved progress for materials.
 * 
 * @returns {UseProcessingManagerReturn} Object containing:
 *   - popupData: Current state of the processing popup
 *   - openProcessingPopup: Function to open the popup with specific item data
 *   - closeProcessingPopup: Function to close the popup
 *   - onSaveProcessingProgress: Function to save processing progress
 *   - getSavedProgress: Function to retrieve saved progress for a material
 */
const useProcessingManager = (): UseProcessingManagerReturn => {
    // State to manage the processing popup data and visibility
    const [popupData, setPopupData] = useState<ProcessingData>({
        isOpen: false,          // Controls popup visibility
        itemName: '',           // Name of the item being processed
        requiredQuantity: 0,    // Total quantity needed for the item
        materials: [],          // Array of materials required for processing
        requirementItem: ''     // The item that requires these processed materials
    });

    /**
     * Opens the processing popup with the specified item data
     * @param {string} itemName - Name of the item being processed
     * @param {number} requiredQuantity - Total quantity of the item needed
     * @param {Array} materials - List of materials required for processing
     * @param {string} requirementItem - The item that requires these processed materials
     */
    const openProcessingPopup = (itemName: string, requiredQuantity: number, materials: any[], requirementItem: string) => {
        setPopupData({
            isOpen: true,
            itemName,
            requiredQuantity,
            materials,
            requirementItem
        });
    };

    /**
     * Closes the processing popup by updating the isOpen state to false
     */
    const closeProcessingPopup = () => {
        setPopupData(prev => ({ ...prev, isOpen: false }));
    };

    /**
     * Saves the processing progress for a specific item and its materials
     * @param {string} itemName - Name of the item being processed
     * @param {Array} materials - Array of material objects with their current progress
     * @todo Implement actual saving logic in the context
     */
    const onSaveProcessingProgress = (itemName: string, materials: any[]) => {
        // This function will be implemented in the context
        console.log('Saving processing progress:', { itemName, materials });
    };

    /**
     * Retrieves the saved progress for a specific material of an item
     * @param {string} itemName - Name of the item
     * @param {string} materialName - Name of the material to get progress for
     * @returns {number} The saved progress value (0 if not found)
     * @todo Implement actual progress retrieval logic in the context
     */
    const getSavedProgress = (itemName: string, materialName: string): number => {
        // This function will be implemented in the context
        console.log('Getting saved progress for:', { itemName, materialName });
        return 0;
    };

    return {
        popupData,
        openProcessingPopup,
        closeProcessingPopup,
        onSaveProcessingProgress,
        getSavedProgress
    };
};

export default useProcessingManager;
