import { useState } from 'react';
import type { ProcessingData, UseProcessingManagerReturn } from '@/types/processing';

/**
 * Custom hook to manage the processing popup state and logic
 * @returns {UseProcessingManagerReturn} Object containing popup state and handler functions
 */
const useProcessingManager = (): UseProcessingManagerReturn => {
    const [popupData, setPopupData] = useState<ProcessingData>({
        isOpen: false,
        itemName: '',
        requiredQuantity: 0,
        materials: [],
        requirementItem: ''
    });

    const openProcessingPopup = (itemName: string, requiredQuantity: number, materials: any[], requirementItem: string) => {
        setPopupData({
            isOpen: true,
            itemName,
            requiredQuantity,
            materials,
            requirementItem
        });
    };

    const closeProcessingPopup = () => {
        setPopupData(prev => ({ ...prev, isOpen: false }));
    };

    const onSaveProcessingProgress = (itemName: string, materials: any[]) => {
        // This function will be implemented in the context
        console.log('Saving processing progress:', { itemName, materials });
    };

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
