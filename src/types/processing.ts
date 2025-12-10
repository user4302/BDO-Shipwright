import type { ProcessingMaterial } from '@/components/organisms/ProcessingModal/ProcessingModal';

/**
 * Represents the progress of a single processing material
 */
export interface ProcessingMaterialProgress {
    /** Name of the material */
    name: string;
    /** Number of items collected */
    collected: number;
}

/**
 * Data structure for the processing popup state
 */
export interface ProcessingData {
    /** Whether the popup is currently open */
    isOpen: boolean;
    /** Name of the item being processed */
    itemName: string;
    /** Total quantity required */
    requiredQuantity: number;
    /** List of materials needed for processing */
    materials: any[]; // TODO: Replace 'any' with a more specific type
    /** The original requirement item this processing is for */
    requirementItem: string;
}

/**
 * Return type for the useProcessingManager hook
 */
export interface UseProcessingManagerReturn {
    /** Current popup state and data */
    popupData: ProcessingData;
    /** Function to open the processing popup */
    openProcessingPopup: (itemName: string, requiredQuantity: number, materials: any[], requirementItem: string) => void;
    /** Function to close the processing popup */
    closeProcessingPopup: () => void;
    /** Callback when processing progress is saved */
    onSaveProcessingProgress: (itemName: string, materials: ProcessingMaterialProgress[]) => void;
    /** Function to get saved progress for a material */
    getSavedProgress: (itemName: string, materialName: string) => number;
}

/**
 * Props for the ProcessingManager component
 */
export interface ProcessingManagerProps {
    /** Current popup state and data */
    popupData: ProcessingData;
    /** Callback when the popup is closed */
    onClose: () => void;
    /** Callback when processing progress is saved */
    onSave: (itemName: string, materials: ProcessingMaterialProgress[]) => void;
    /** Function to get saved progress for a material */
    getSavedProgress: (itemName: string, materialName: string) => number;
}
