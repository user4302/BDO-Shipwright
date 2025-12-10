import React, { useState, useCallback, useEffect } from 'react';
import Modal from '../../atoms/Modal/Modal';
import Button from '../../atoms/Button';
// Define the progress type locally since it's not exported from ships
type ProcessingMaterialProgress = {
    name: string;
    collected: number;
};
import './ProcessingModal.css';

export interface ProcessingMaterial {
    name: string;
    quantity: number;
    totalNeeded: number;
    collected?: number;
    processingType?: string;
    notes?: string;
}

interface ProcessingModalProps {
    isOpen: boolean;
    onClose: () => void;
    itemName: string;
    requiredQuantity: number;
    materials: ProcessingMaterial[];
    onSaveProgress: (itemName: string, materials: ProcessingMaterialProgress[]) => void;
    getSavedProgress: (itemName: string, materialName: string) => number;
}

export const ProcessingModal: React.FC<ProcessingModalProps> = ({
    isOpen,
    onClose,
    itemName,
    requiredQuantity,
    materials: initialMaterials,
    onSaveProgress,
    getSavedProgress
}) => {
    const [materials, setMaterials] = useState<ProcessingMaterial[]>([]);

    // Initialize materials with saved progress when the popup opens
    useEffect(() => {
        if (isOpen && initialMaterials && initialMaterials.length > 0) {
            setMaterials(
                initialMaterials.map(material => ({
                    ...material,
                    collected: getSavedProgress(itemName, material.name) || 0
                }))
            );
        }
    }, [isOpen, itemName, initialMaterials, getSavedProgress]);

    const updateCollected = useCallback((index: number, newValue: number) => {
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
    }, [itemName, onSaveProgress]);

    const handleIncrement = useCallback((index: number) => {
        updateCollected(index, (materials[index]?.collected || 0) + 1);
    }, [materials, updateCollected]);

    const handleDecrement = useCallback((index: number) => {
        updateCollected(index, Math.max(0, (materials[0]?.collected || 0) - 1));
    }, [materials, updateCollected]);

    const handleManualInput = useCallback((index: number, value: string) => {
        const numValue = parseInt(value, 10) || 0;
        updateCollected(index, numValue);
    }, [updateCollected]);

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
