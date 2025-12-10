/**
 * ProcessingPopup Component
 * 
 * A modal component that displays processing/crafting requirements for ship materials.
 * Allows users to track their progress in collecting/processing materials.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {boolean} props.isOpen - Whether the popup is open
 * @param {() => void} props.onClose - Callback to close the popup
 * @param {string} props.itemName - Name of the item being processed
 * @param {number} props.requiredQuantity - Total quantity needed of the item
 * @param {ProcessingMaterial[]} props.materials - Array of materials needed
 * @param {(itemName: string, materials: ProcessingMaterialProgress[]) => void} props.onSaveProgress - Callback when progress is saved
 * @param {(itemName: string, materialName: string) => number} props.getSavedProgress - Function to get saved progress
 * @returns {JSX.Element} The rendered processing popup
 */

import React, { useState, useEffect } from 'react';
import './ProcessingPopup.css';
import { ProcessingMaterialProgress } from '@/types/ships';

/**
 * Represents a material needed for processing/crafting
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
 * Props for the ProcessingPopup component
 */
interface ProcessingPopupProps {
    /** Whether the popup is currently open */
    isOpen: boolean;
    /** Callback to close the popup */
    onClose: () => void;
    /** Name of the item being processed */
    itemName: string;
    /** Total quantity of the item needed */
    requiredQuantity: number;
    /** Array of materials required for processing */
    materials: ProcessingMaterial[];
    /** Callback when progress is saved */
    onSaveProgress: (itemName: string, materials: ProcessingMaterialProgress[]) => void;
    /** Function to retrieve saved progress */
    getSavedProgress: (itemName: string, materialName: string) => number;
}

const ProcessingPopup: React.FC<ProcessingPopupProps> = ({
    isOpen,
    onClose,
    itemName,
    requiredQuantity,
    materials: initialMaterials,
    onSaveProgress,
    getSavedProgress
}) => {
    // Local state for tracking material quantities
    const [materials, setMaterials] = useState<ProcessingMaterial[]>([]);

    /**
     * Initialize materials with saved progress when the popup opens
     */
    useEffect(() => {
        if (isOpen && initialMaterials && initialMaterials.length > 0) {
            // Initialize materials with saved progress or 0
            setMaterials(
                initialMaterials.map(material => ({
                    ...material,
                    collected: getSavedProgress(itemName, material.name)
                }))
            );
        }
    }, [isOpen, itemName, initialMaterials, getSavedProgress]);

    /**
     * Updates the collected quantity for a material and saves progress
     * @param {number} index - Index of the material in the materials array
     * @param {number} newValue - New collected quantity
     */
    const updateCollected = (index: number, newValue: number) => {
        setMaterials(prevMaterials => {
            const updated = [...prevMaterials];
            const collected = Math.max(0, Math.min(newValue, updated[index].totalNeeded));

            updated[index] = {
                ...updated[index],
                collected
            };

            // Save progress using the callback
            onSaveProgress(itemName, updated.map(m => ({
                name: m.name,
                collected: m.collected || 0
            })));

            return updated;
        });
    };

    /**
     * Handles incrementing the collected quantity of a material
     * @param {number} index - Index of the material to update
     */
    const handleIncrement = (index: number) => {
        updateCollected(index, (materials[index].collected || 0) + 1);
    };

    /**
     * Handles decrementing the collected quantity of a material
     * @param {number} index - Index of the material to update
     */
    const handleDecrement = (index: number) => {
        updateCollected(index, Math.max(0, (materials[index].collected || 0) - 1));
    };

    /**
     * Handles manual input of collected quantity
     * @param {number} index - Index of the material to update
     * @param {string} value - New value as string (will be parsed to number)
     */
    const handleManualInput = (index: number, value: string) => {
        const numValue = parseInt(value, 10) || 0;
        updateCollected(index, numValue);
    };

    /**
     * Prevents the mouse wheel from changing input values
     * @param {React.WheelEvent} e - The wheel event
     */
    const preventWheel = (e: React.WheelEvent) => {
        (e.target as HTMLInputElement).blur();
    };

    if (!isOpen) return null;

    // Calculate total progress as average of individual completion percentages
    const progressPercentage = materials.length > 0
        ? materials.reduce((sum, mat) => {
            const matPercent = Math.min(100, ((mat.collected || 0) / mat.totalNeeded) * 100);
            return sum + matPercent;
        }, 0) / materials.length
        : 0;

    // Keep total collected for display
    const totalCollected = materials.reduce((sum, mat) => sum + (mat.collected || 0), 0);
    const totalNeeded = materials.reduce((sum, mat) => sum + mat.totalNeeded, 0);

    return (
        <div className="processing-popup-overlay" onClick={onClose}>
            <div className="processing-popup" onClick={e => e.stopPropagation()}>
                <div className="processing-popup-header">
                    <h3>Processing Requirements</h3>
                    <button className="close-btn" onClick={onClose}>&times;</button>
                </div>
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
                                    <button
                                        className="quantity-btn"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleDecrement(index);
                                        }}
                                        aria-label="Decrease quantity"
                                    >
                                        -
                                    </button>
                                    <input
                                        type="number"
                                        min="0"
                                        max={material.totalNeeded}
                                        value={material.collected || 0}
                                        onChange={(e) => {
                                            e.stopPropagation();
                                            handleManualInput(index, e.target.value);
                                        }}
                                        onWheel={preventWheel}
                                        className="quantity-input"
                                        aria-label={`${material.name} quantity`}
                                    />
                                    <button
                                        className="quantity-btn"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleIncrement(index);
                                        }}
                                        aria-label="Increase quantity"
                                    >
                                        +
                                    </button>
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
        </div>
    );
};

export default ProcessingPopup;
