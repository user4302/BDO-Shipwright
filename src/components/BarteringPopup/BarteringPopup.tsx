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
                // For quantity 50 items: no 2-item limit, just respect totalNeeded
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
        // For quantity 100 items: no limit, can increment up to totalNeeded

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

    // Calculate bartering progress based on item selection
    // For items with quantity 2: need 2 total for 100 main items (1:50 ratio)
    // For items with quantity 100: each 1 gives 1 main item (1:1 ratio)
    const quantity2Items = materials.filter(m => m.quantity === 2);
    const quantity100Items = materials.filter(m => m.quantity === 100);
    const quantity50Items = materials.filter(m => m.quantity === 50);

    const selectedQuantity2Items = quantity2Items.reduce((sum, m) => sum + (m.collected || 0), 0);
    const selectedQuantity100Items = quantity100Items.reduce((sum, m) => sum + (m.collected || 0), 0);
    const selectedQuantity50Items = quantity50Items.reduce((sum, m) => sum + (m.collected || 0), 0);

    // Calculate synchronized main progress based on actual main items obtained
    const totalMainItemsFrom2Items = selectedQuantity2Items * 50; // 2 items give 50 each
    const totalMainItemsFrom100Items = selectedQuantity100Items * 1; // 100 items give 1 each
    const totalMainItemsFrom50Items = selectedQuantity50Items * 1; // 50 items give 1 each
    const totalMainItems = totalMainItemsFrom2Items + totalMainItemsFrom100Items + totalMainItemsFrom50Items;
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
                    <div className="progress-bar">
                        <div
                            className="progress-fill"
                            style={{
                                width: `${mainProgressPercentage}%`,
                                backgroundColor: mainProgressPercentage === 100 ? '#2ecc71' : '#3498db'
                            }}
                        />
                        <div className="progress-text">
                            {totalMainItems} / {requiredQuantity} ({Math.round(mainProgressPercentage)}%)
                        </div>
                    </div>
                    <h4>Bartering Items Needed:</h4>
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
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default BarteringPopup;
