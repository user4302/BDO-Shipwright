import { useState, useCallback } from 'react';
import ProcessingModal, { ProcessingMaterial } from '../organisms/ProcessingModal/ProcessingModal';

type ProcessingMaterialProgress = {
    name: string;
    collected: number;
};

type ProcessingData = {
    isOpen: boolean;
    itemName: string;
    requiredQuantity: number;
    materials: any[];
    requirementItem: string;
};

type UseProcessingManagerReturn = {
    popupData: ProcessingData;
    openProcessingPopup: (itemName: string, requiredQuantity: number, materials: any[], requirementItem: string) => void;
    closeProcessingPopup: () => void;
    onSaveProcessingProgress: (itemName: string, materials: any[]) => void;
    getSavedProgress: (itemName: string, materialName: string) => number;
};

export const useProcessingManager = (): UseProcessingManagerReturn => {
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

    const onSaveProcessingProgress = useCallback((itemName: string, materials: ProcessingMaterialProgress[]) => {
        // This function will be implemented in the context
        console.log('Saving processing progress:', { itemName, materials });
    }, []);

    const getSavedProgress = useCallback((itemName: string, materialName: string): number => {
        // This function will be implemented in the context
        console.log('Getting saved progress for:', { itemName, materialName });
        return 0;
    }, []);

    return {
        popupData,
        openProcessingPopup,
        closeProcessingPopup,
        onSaveProcessingProgress,
        getSavedProgress
    };
};

interface ProcessingManagerProps {
    popupData: ProcessingData;
    onClose: () => void;
    onSave: (itemName: string, materials: ProcessingMaterialProgress[]) => void;
    getSavedProgress: (itemName: string, materialName: string) => number;
}

export const ProcessingManager: React.FC<ProcessingManagerProps> = ({
    popupData,
    onClose,
    onSave,
    getSavedProgress
}) => {
    if (!popupData.isOpen) return null;

    const handleSaveProgress = useCallback((itemName: string, materials: ProcessingMaterialProgress[]) => {
        onSave(itemName, materials);
    }, [onSave]);

    return (
        <ProcessingModal
            isOpen={popupData.isOpen}
            onClose={onClose}
            itemName={popupData.itemName}
            requiredQuantity={popupData.requiredQuantity}
            materials={popupData.materials as ProcessingMaterial[]}
            onSaveProgress={handleSaveProgress}
            getSavedProgress={getSavedProgress}
        />
    );
};

export default ProcessingManager;
