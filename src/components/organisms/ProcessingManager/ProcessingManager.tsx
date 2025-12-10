import React, { useCallback } from 'react';
import ProcessingModal, { ProcessingMaterial } from '../ProcessingModal/ProcessingModal';
import type { ProcessingManagerProps, ProcessingMaterialProgress } from '@/types/processing';
import './ProcessingManager.css';



/**
 * ProcessingManager component that renders and manages the processing modal
 * 
 * @component
 * @param {ProcessingManagerProps} props - Component props
 * @returns {JSX.Element | null} The rendered component or null if not open
 */
const ProcessingManager: React.FC<ProcessingManagerProps> = ({
    popupData,
    onClose,
    onSave,
    getSavedProgress
}) => {
    const handleSaveProgress = useCallback((itemName: string, materials: any[]) => {
        onSave(itemName, materials);
    }, [onSave]);

    if (!popupData.isOpen) return null;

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
