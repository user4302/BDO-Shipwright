import type { ProcessingMaterial } from '@/components/organisms/ProcessingModal/ProcessingModal';

/**
 * Tracks the collection progress of a single material in the processing system.
 * This interface is used to monitor how many of a particular material have been
 * collected towards a processing goal.
 */
export interface ProcessingMaterialProgress {
    /** Unique identifier or name of the material */
    name: string;

    /** Current count of how many items have been collected */
    collected: number;
}

/**
 * Central state management for the processing popup/modal.
 * Contains all necessary data to display and manage the processing interface,
 * including material requirements and collection status.
 */
export interface ProcessingData {
    /** Controls the visibility of the processing popup */
    isOpen: boolean;

    /** Display name of the item being processed */
    itemName: string;

    /** Total quantity needed to complete the processing */
    requiredQuantity: number;

    /** 
     * Collection of materials required for processing.
     * @todo Replace 'any[]' with a strongly-typed interface for materials
     */
    materials: any[];

    /** 
     * Reference to the original requirement that triggered this processing.
     * Used to maintain context between different parts of the application.
     */
    requirementItem: string;
}

/**
 * Interface defining the return type of the useProcessingManager hook.
 * Provides methods and state for managing the processing workflow.
 */
export interface UseProcessingManagerReturn {
    /** Current state and data of the processing popup */
    popupData: ProcessingData;

    /** 
     * Opens the processing popup with the specified parameters.
     * @param itemName - Name of the item being processed
     * @param requiredQuantity - Total quantity needed
     * @param materials - List of required materials
     * @param requirementItem - Reference to the original requirement
     */
    openProcessingPopup: (
        itemName: string,
        requiredQuantity: number,
        materials: any[],
        requirementItem: string
    ) => void;

    /** Closes the processing popup and resets the state */
    closeProcessingPopup: () => void;

    /** 
     * Handles saving the progress of material collection.
     * @param itemName - Name of the item being processed
     * @param materials - Updated collection of materials with their progress
     */
    onSaveProcessingProgress: (
        itemName: string,
        materials: ProcessingMaterialProgress[]
    ) => void;

    /** 
     * Retrieves the saved progress for a specific material.
     * @param itemName - Name of the item being processed
     * @param materialName - Name of the material to check
     * @returns The number of items collected for the specified material
     */
    getSavedProgress: (itemName: string, materialName: string) => number;
}

/**
 * Props interface for the ProcessingManager component.
 * Defines the data and callbacks needed to manage the processing UI.
 */
export interface ProcessingManagerProps {
    /** Current state and data of the processing popup */
    popupData: ProcessingData;

    /** Callback triggered when the popup is requested to close */
    onClose: () => void;

    /** 
     * Callback for when processing progress is saved.
     * @param itemName - Name of the item being processed
     * @param materials - Updated collection of materials with their progress
     */
    onSave: (itemName: string, materials: ProcessingMaterialProgress[]) => void;

    /** 
     * Retrieves the saved progress for a specific material.
     * @param itemName - Name of the item being processed
     * @param materialName - Name of the material to check
     * @returns The number of items collected for the specified material
     */
    getSavedProgress: (itemName: string, materialName: string) => number;
}
