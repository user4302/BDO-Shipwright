import React, { useState, useCallback, useEffect } from 'react';
import Modal from '../../atoms/Modal/Modal';
import Button from '../../atoms/Button';
import './ProcessingModal.css';

/**
 * Represents the progress of a processing material
 * @property {string} name - The name of the material
 * @property {number} collected - The number of items collected for this material
 */
type ProcessingMaterialProgress = {
    name: string;
    collected: number;
};

/**
 * Represents a material required for processing
 * @property {string} name - The name of the material
 * @property {number} quantity - Quantity needed per item
 * @property {number} totalNeeded - Total quantity needed (quantity × required items)
 * @property {number} [collected=0] - Number of items already collected (optional)
 * @property {string} [processingType] - Type of processing required (e.g., 'Heating', 'Chopping') (optional)
 * @property {string} [notes] - Additional notes about the material (optional)
 */
export interface ProcessingMaterial {
    name: string;
    quantity: number;
    totalNeeded: number;
    collected?: number;
    processingType?: string;
    notes?: string;
}

/**
 * Props for the ProcessingModal component
 * @property {boolean} isOpen - Controls the visibility of the modal
 * @property {() => void} onClose - Callback when the modal is closed
 * @property {string} itemName - Name of the item being processed
 * @property {number} requiredQuantity - Number of items required
 * @property {ProcessingMaterial[]} materials - List of materials needed for processing
 * @property {(itemName: string, materials: ProcessingMaterialProgress[]) => void} onSaveProgress - Callback to save progress
 * @property {(itemName: string, materialName: string) => number} getSavedProgress - Function to retrieve saved progress
 */
interface ProcessingModalProps {
    isOpen: boolean;
    onClose: () => void;
    itemName: string;
    requiredQuantity: number;
    materials: ProcessingMaterial[];
    onSaveProgress: (itemName: string, materials: ProcessingMaterialProgress[]) => void;
    getSavedProgress: (itemName: string, materialName: string) => number;
}

/**
 * A modal component for tracking and managing processing materials for ship building
 * 
 * @component
 * @example
 * ```tsx
 * <ProcessingModal
 *   isOpen={isProcessingModalOpen}
 *   onClose={() => setProcessingModalOpen(false)}
 *   itemName="Epheria Sailboat"
 *   requiredQuantity={1}
 *   materials={[
 *     { name: "Pine Plywood", quantity: 5, totalNeeded: 5 },
 *     { name: "Standardized Timber Square", quantity: 3, totalNeeded: 3 }
 *   ]}
 *   onSaveProgress={handleSaveProgress}
 *   getSavedProgress={getSavedProgress}
 * />
 * ```
 * 
 * @param {ProcessingModalProps} props - The component props
 * @returns {React.ReactElement | null} The modal component or null if not open
 */
export const ProcessingModal: React.FC<ProcessingModalProps> = ({
    isOpen,
    onClose,
    itemName,
    requiredQuantity,
    materials: initialMaterials,
    onSaveProgress,
    getSavedProgress
}) => {
    // State to track the current materials and their collected status
    const [materials, setMaterials] = useState<ProcessingMaterial[]>([]);

    /**
     * Initialize materials with saved progress when the modal opens
     * or when dependencies change
     */
    useEffect(() => {
        if (isOpen && initialMaterials?.length > 0) {
            setMaterials(
                initialMaterials.map(material => ({
                    ...material,
                    // Initialize with saved progress or default to 0
                    collected: getSavedProgress(itemName, material.name) || 0
                }))
            );
        }
    }, [isOpen, itemName, initialMaterials, getSavedProgress]);

    /**
     * Updates the collected quantity for a material and saves progress
     * @param {number} index - Index of the material to update
     * @param {number} newValue - New collected quantity value
     */
    const updateCollected = useCallback((index: number, newValue: number) => {
        setMaterials(prevMaterials => {
            const updated = [...prevMaterials];
            // Ensure value is within bounds [0, totalNeeded]
            const collected = Math.max(0, Math.min(newValue, updated[index].totalNeeded));

            updated[index] = {
                ...updated[index],
                collected
            };

            // Persist the updated progress
            onSaveProgress(itemName, updated.map(m => ({
                name: m.name,
                collected: m.collected || 0
            })));

            return updated;
        });
    }, [itemName, onSaveProgress]);

    /**
     * Handles incrementing the collected quantity for a material
     * @param {number} index - Index of the material to update
     */
    const handleIncrement = useCallback((index: number) => {
        updateCollected(index, (materials[index]?.collected || 0) + 1);
    }, [materials, updateCollected]);

    /**
     * Handles decrementing the collected quantity for a material
     * @param {number} index - Index of the material to update
     */
    const handleDecrement = useCallback((index: number) => {
        // Fix: Using materials[0] was incorrect, should use materials[index]
        updateCollected(index, Math.max(0, (materials[index]?.collected || 0) - 1));
    }, [materials, updateCollected]);

    /**
     * Handles manual input of collected quantity
     * @param {number} index - Index of the material to update
     * @param {string} value - The new value as a string (from input)
     */
    const handleManualInput = useCallback((index: number, value: string) => {
        const numValue = parseInt(value, 10) || 0;
        updateCollected(index, numValue);
    }, [updateCollected]);

    // Calculate overall progress as the average of individual material completion percentages
    const progressPercentage = materials.length > 0
        ? materials.reduce((sum, mat) => {
            const matPercent = Math.min(100, ((mat.collected || 0) / mat.totalNeeded) * 100);
            return sum + matPercent;
        }, 0) / materials.length
        : 0;

    // Calculate total collected and needed materials for the header display
    const totalCollected = materials.reduce((sum, mat) => sum + (mat.collected || 0), 0);
    const totalNeeded = materials.reduce((sum, mat) => sum + mat.totalNeeded, 0);

    if (!isOpen) return null;

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={`Processing: ${itemName} (x${requiredQuantity})`}
            size="lg"
        >
            <div className="processing-modal">
                <div className="materials-list">
                    <div className="popup-header">
                        <h3>{itemName}</h3>
                        <p>x{requiredQuantity}</p>
                    </div>
                    <div className="progress-bar">
                        <div
                            className="progress-fill"
                            style={{
                                width: `${progressPercentage}%`,
                                backgroundColor: progressPercentage === 100 ? '#2ecc71' : '#3498db'
                            }}
                        />
                        <div className="progress-text">
                            {totalCollected} / {totalNeeded} ({Math.round(progressPercentage)}%)
                        </div>
                    </div>
                    <h4>Materials Needed{materials[0]?.processingType ? ` (${materials[0].processingType})` : ''}:</h4>

                    {materials.map((material, index) => (
                        <div key={index} className="material-item">
                            <div className="material-header">
                                <div className="material-info">
                                    <span className="material-name">{material.name}</span>
                                    {material.notes && <div className="material-notes">{material.notes}</div>}
                                </div>
                                <div className="quantity-controls">
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleDecrement(index)}
                                        aria-label="Decrease quantity"
                                    >
                                        -
                                    </Button>
                                    <input
                                        type="number"
                                        min="0"
                                        max={material.totalNeeded}
                                        value={material.collected || 0}
                                        onChange={(e) => {
                                            e.stopPropagation();
                                            handleManualInput(index, e.target.value);
                                        }}
                                        onWheel={(e) => (e.target as HTMLInputElement).blur()}
                                        className="quantity-input"
                                        aria-label={`${material.name} quantity`}
                                    />
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleIncrement(index)}
                                        aria-label="Increase quantity"
                                    >
                                        +
                                    </Button>
                                    <span className="required-quantity">/ {material.totalNeeded}</span>
                                </div>
                            </div>
                            <div className="progress-bar">
                                <div
                                    className="progress-fill"
                                    style={{
                                        width: `${(Math.min(100, ((material.collected || 0) / material.totalNeeded) * 100)).toFixed(3)}%`,
                                        backgroundColor: (material.collected || 0) >= material.totalNeeded ? '#2ecc71' : '#3498db'
                                    }}
                                />
                                <div className="progress-text">
                                    {material.collected || 0} / {material.totalNeeded}
                                </div>
                            </div>
                            <div className="material-details">
                                <span className="material-recipe">
                                    {material.quantity} × {requiredQuantity} = {material.totalNeeded}
                                </span>
                            </div>
                        </div>
                    ))}

                    {materials[0]?.processingType && (
                        <div className="processing-note">
                            <strong>Note:</strong> The quantities shown are the <strong>maximum</strong> materials needed to guarantee completion of the parent requirement.
                            Since processing can yield multiple items per action, you'll likely need fewer materials in practice.
                            The actual amount depends on your processing mastery and luck.
                        </div>
                    )}
                </div>
            </div>
        </Modal>
    );
};

export default ProcessingModal;
