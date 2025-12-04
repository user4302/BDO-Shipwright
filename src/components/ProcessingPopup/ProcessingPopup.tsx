import React, { useState, useEffect } from 'react';
import './ProcessingPopup.css';

interface ProcessingMaterial {
    name: string;
    quantity: number;
    totalNeeded: number;
    collected?: number;
    processingType: string;
}

interface ProcessingPopupProps {
    isOpen: boolean;
    onClose: () => void;
    itemName: string;
    requiredQuantity: number;
    materials: ProcessingMaterial[];
}

const ProcessingPopup: React.FC<ProcessingPopupProps> = ({
    isOpen,
    onClose,
    itemName,
    requiredQuantity,
    materials: initialMaterials
}) => {
    const [materials, setMaterials] = useState<ProcessingMaterial[]>([]);

    useEffect(() => {
        if (isOpen && initialMaterials && initialMaterials.length > 0) {
            // Load saved progress from localStorage when popup opens
            const savedProgress = localStorage.getItem(`processing_progress_${itemName}`);

            if (savedProgress) {
                try {
                    const parsed = JSON.parse(savedProgress);
                    setMaterials(
                        initialMaterials.map(material => ({
                            ...material,
                            collected: parsed[material.name] || 0
                        }))
                    );
                } catch (e) {
                    console.error('Failed to load processing progress', e);
                    // Fallback to default initialization
                    setMaterials(
                        initialMaterials.map(material => ({
                            ...material,
                            collected: 0
                        }))
                    );
                }
            } else {
                // Initialize with 0 collected if no saved progress
                setMaterials(
                    initialMaterials.map(material => ({
                        ...material,
                        collected: 0
                    }))
                );
            }
        }
    }, [isOpen, itemName, initialMaterials]);

    const updateCollected = (index: number, newValue: number) => {
        setMaterials(prevMaterials => {
            const updated = [...prevMaterials];
            updated[index] = {
                ...updated[index],
                collected: Math.max(0, Math.min(newValue, updated[index].totalNeeded))
            };

            // Save progress to localStorage
            const progress: Record<string, number> = {};
            updated.forEach(material => {
                progress[material.name] = material.collected || 0;
            });
            localStorage.setItem(`processing_progress_${itemName}`, JSON.stringify(progress));

            return updated;
        });
    };

    const handleIncrement = (index: number) => {
        updateCollected(index, (materials[index].collected || 0) + 1);
    };

    const handleDecrement = (index: number) => {
        updateCollected(index, Math.max(0, (materials[index].collected || 0) - 1));
    };

    const handleManualInput = (index: number, value: string) => {
        const numValue = parseInt(value, 10) || 0;
        updateCollected(index, numValue);
    };

    const preventWheel = (e: React.WheelEvent) => {
        (e.target as HTMLInputElement).blur();
    };

    if (!isOpen) return null;

    return (
        <div className="processing-popup-overlay" onClick={onClose}>
            <div className="processing-popup" onClick={e => e.stopPropagation()}>
                <div className="processing-popup-header">
                    <h3>Processing: {itemName} x{requiredQuantity}</h3>
                    <button className="close-btn" onClick={onClose}>&times;</button>
                </div>
                <div className="materials-list">
                    <h4>Required Materials{materials[0]?.processingType ? ` (${materials[0].processingType})` : ''}:</h4>
                    <ul>
                        {materials.map((material, index) => (
                            <li key={index} className="material-item">
                                <div className="material-header">
                                    <span className="material-name">{material.name}</span>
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
                            </li>
                        ))}
                    </ul>
                    <div className="processing-note">
                        <strong>Note:</strong> The quantities shown are the <strong>maximum</strong> materials needed to guarantee completion of the parent requirement.
                        Since processing can yield multiple items per action, you'll likely need fewer materials in practice.
                        The actual amount depends on your processing mastery and luck.
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProcessingPopup;
