import React, { useState, useEffect } from 'react';
import './BarteringPopup.css';

export interface BarteringMaterial {
    name: string;
    quantity: number;
    totalNeeded: number;
    collected?: number;
}

interface BarteringPopupProps {
    isOpen: boolean;
    onClose: () => void;
    itemName: string;
    requiredQuantity: number;
    materials: BarteringMaterial[];
    onSaveProgress: (itemName: string, materials: BarteringMaterial[]) => void;
    getSavedProgress: (itemName: string, materialName: string) => number;
    bartersNeeded?: number;
}

const BarteringPopup: React.FC<BarteringPopupProps> = ({
    isOpen,
    onClose,
    itemName,
    requiredQuantity,
    materials: initialMaterials,
    onSaveProgress,
    getSavedProgress,
}) => {
    const [materials, setMaterials] = useState<BarteringMaterial[]>([]);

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

    const updateCollected = (index: number, newValue: number) => {
        setMaterials(prevMaterials => {
            const updated = [...prevMaterials];
            const material = updated[index];

            let collected;

            if (material.quantity === 2) {
                // For quantity 2 items: enforce 2-item total limit
                const currentQuantity2Total = prevMaterials
                    .filter(m => m.quantity === 2)
                    .reduce((sum, m) => sum + (m.collected || 0), 0);
                const maxAllowed = 2;

                // Calculate how much more we can add
                const remainingCapacity = maxAllowed - currentQuantity2Total;
                const maxNewValue = (material.collected || 0) + remainingCapacity;
                collected = Math.max(0, Math.min(newValue, maxNewValue, material.totalNeeded));
            } else {
                // For other quantities: no special limits, just respect totalNeeded
                collected = Math.max(0, Math.min(newValue, material.totalNeeded));
            }

            updated[index] = {
                ...updated[index],
                collected
            };

            // Save progress using the callback
            onSaveProgress(itemName, updated.map(m => ({
                name: m.name,
                quantity: m.quantity,
                totalNeeded: m.totalNeeded,
                collected: m.collected || 0
            })));

            return updated;
        });
    };

    const handleIncrement = (index: number) => {
        const material = materials[index];

        // Disable all increments if main progress is 100% or higher
        if (mainProgressPercentage >= 100) {
            return;
        }

        if (material.quantity === 2) {
            // For quantity 2 items: enforce 2-item total limit
            const currentQuantity2Total = materials
                .filter(m => m.quantity === 2)
                .reduce((sum, m) => sum + (m.collected || 0), 0);
            if (currentQuantity2Total >= 2) {
                return; // Don't increment if already at limit
            }
        }
        // For other quantities: no special limits, can increment up to totalNeeded

        updateCollected(index, (materials[index].collected || 0) + 1);
    };

    const handleDecrement = (index: number) => {
        updateCollected(index, (materials[index].collected || 0) - 1);
    };

    // Calculate if increment buttons should be disabled
    const handleManualInput = (index: number, value: string) => {
        const numValue = parseInt(value, 10) || 0;
        updateCollected(index, numValue);
    };

    const preventWheel = (e: React.WheelEvent) => {
        (e.target as HTMLInputElement).blur();
    };

    if (!isOpen) return null;

    // Dynamically derive unique quantity types from materials
    const uniqueQuantities = [...new Set(materials.map(m => m.quantity))];

    // Group materials by quantity type
    const materialsByQuantity = uniqueQuantities.reduce((acc, quantity) => {
        acc[quantity] = materials.filter(m => m.quantity === quantity);
        return acc;
    }, {} as Record<number, typeof materials>);

    // Calculate progress for each quantity type
    const progressByQuantity = Object.entries(materialsByQuantity).reduce((acc, [quantityStr, items]) => {
        const quantity = parseInt(quantityStr);
        const collected = items.reduce((sum, m) => sum + (m.collected || 0), 0);

        // Calculate total needed and conversion ratio for this quantity type
        let totalNeeded: number;
        let conversionRatio: number;

        if (quantity === 2) {
            // For quantity 2 items: need 2 total for completion
            totalNeeded = 2;
            conversionRatio = 50; // 2 items give 50 main items each
        } else if (quantity === 100) {
            // For quantity 100 items: sum of all individual requirements
            totalNeeded = items.reduce((sum, m) => sum + m.totalNeeded, 0);
            conversionRatio = 1; // 100 items give 1 main item each
        } else {
            // For other quantities: sum of all individual requirements
            totalNeeded = items.reduce((sum, m) => sum + m.totalNeeded, 0);
            conversionRatio = 1; // Default 1:1 ratio
        }

        acc[quantity] = {
            collected,
            totalNeeded,
            conversionRatio,
            percentage: Math.min(100, (collected / totalNeeded) * 100),
            mainItemsContributed: collected * conversionRatio
        };

        return acc;
    }, {} as Record<number, { collected: number; totalNeeded: number; conversionRatio: number; percentage: number; mainItemsContributed: number }>);

    // Calculate gradual progress toward next complete set
    const quantity2Progress = progressByQuantity[2];
    const quantity100Progress = progressByQuantity[100];

    // Calculate complete sets and partial progress for each path
    const completeSetsFromQuantity2 = quantity2Progress ? Math.floor(quantity2Progress.collected / 2) : 0;
    const partialProgressQuantity2 = quantity2Progress ? (quantity2Progress.collected % 2) / 2 : 0; // 0 to 1

    const completeSetsFromQuantity100 = quantity100Progress ? Math.floor(quantity100Progress.collected / 100) : 0;
    const partialProgressQuantity100 = quantity100Progress ? (quantity100Progress.collected % 100) / 100 : 0; // 0 to 1

    // Choose the best path (most complete sets + best partial progress)
    const path1Total = completeSetsFromQuantity2 + partialProgressQuantity2;
    const path2Total = completeSetsFromQuantity100 + partialProgressQuantity100;

    const bestPath = path1Total >= path2Total ? 'quantity2' : 'quantity100';
    const bestCompleteSets = bestPath === 'quantity2' ? completeSetsFromQuantity2 : completeSetsFromQuantity100;
    const bestPartialProgress = bestPath === 'quantity2' ? partialProgressQuantity2 : partialProgressQuantity100;

    // Calculate main items from complete sets + partial progress
    const mainItemsFromCompleteSets = bestCompleteSets * 100;
    const mainItemsFromPartial = Math.floor(bestPartialProgress * 100);
    const totalMainItems = mainItemsFromCompleteSets + mainItemsFromPartial;

    // Calculate progress percentage
    const mainProgressPercentage = Math.min(100, (totalMainItems / requiredQuantity) * 100);

    // Keep total needed for display
    return (
        <div className="bartering-popup-overlay" onClick={onClose}>
            <div className="bartering-popup" onClick={e => e.stopPropagation()}>
                <div className="bartering-popup-header">
                    <h3>Bartering Requirements</h3>
                    <button className="close-btn" onClick={onClose}>&times;</button>
                </div>
                <div className="materials-list">
                    <div className="popup-header">
                        <h3>{itemName}</h3>
                        <p>x{requiredQuantity}</p>
                    </div>
                    <div className="progress-bars-container">
                        <div className="overall-progress">
                            <h4>Overall Progress</h4>
                            <div className="progress-bar">
                                <div
                                    className="progress-fill"
                                    style={{
                                        width: `${mainProgressPercentage}%`,
                                        backgroundColor: mainProgressPercentage === 100 ? '#2ecc71' : '#3498db'
                                    }}
                                />
                                <div className="progress-text">
                                    {Math.round(mainProgressPercentage)}%
                                </div>
                            </div>
                        </div>

                        <div className="quantity-progress-section">
                            <h4>Progress by Type</h4>
                            <div className="quantity-progress-bars">
                                {Object.entries(progressByQuantity).map(([quantityStr, progress]) => {
                                    const quantity = parseInt(quantityStr);
                                    return (
                                        <div key={quantity} className="quantity-progress-item">
                                            <div className="quantity-progress-header">
                                                <span className="quantity-label">Quantity: {quantity}</span>
                                                <span className="quantity-progress-text">
                                                    {progress.collected} / {progress.totalNeeded} ({Math.round(progress.percentage)}%)
                                                </span>
                                            </div>
                                            <div className="progress-bar quantity-progress-bar">
                                                <div
                                                    className="progress-fill"
                                                    style={{
                                                        width: `${progress.percentage}%`,
                                                        backgroundColor: progress.percentage === 100 ? '#2ecc71' : '#e74c3c'
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                    <h4>Bartering Items Needed:</h4>
                    <div className="materials-grid">
                        {materials.map((material, index) => (
                            <div key={index} className="material-item">
                                <div className="material-header">
                                    <div className="material-info">
                                        <span className="material-name">{material.name}</span>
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
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BarteringPopup;
