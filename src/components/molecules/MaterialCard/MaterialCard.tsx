import React from 'react';
import './MaterialCard.css';
import QuantityButton from '@/components/atoms/QuantityButton';

/**
 * Props for the MaterialCard component
 * @property {string} name - The name of the material
 * @property {number} quantity - Current quantity of the material (unused in the component)
 * @property {number} totalNeeded - Total quantity needed to complete the requirement
 * @property {number} collected - Number of items already collected
 * @property {string} [processingType] - Optional processing type (e.g., 'Heating', 'Chopping')
 * @property {string} [notes] - Optional additional notes about the material
 * @property {() => void} onIncrement - Callback when increment button is clicked
 * @property {() => void} onDecrement - Callback when decrement button is clicked
 */
export interface MaterialCardProps {
    name: string;
    quantity: number;
    totalNeeded: number;
    collected: number;
    processingType?: string;
    notes?: string;
    onIncrement: () => void;
    onDecrement: () => void;
}

/**
 * A card component that displays material information with quantity controls
 * 
 * @component
 * @example
 * ```tsx
 * <MaterialCard
 *   name="Pine Sap"
 *   quantity={5}
 *   totalNeeded={20}
 *   collected={8}
 *   processingType="Heating"
 *   notes="Obtained from chopping trees"
 *   onIncrement={() => handleIncrement(materialId)}
 *   onDecrement={() => handleDecrement(materialId)}
 * />
 * ```
 * 
 * @param {MaterialCardProps} props - The component props
 * @returns {React.ReactElement} A card displaying material information and controls
 */
export const MaterialCard: React.FC<MaterialCardProps> = ({
    name,
    totalNeeded,
    collected,
    processingType,
    notes,
    onIncrement,
    onDecrement,
}) => {
    // Calculate progress percentage, capped at 100%
    const progress = Math.min(100, (collected / totalNeeded) * 100);

    return (
        <div className="material-card" role="listitem" aria-label={`Material: ${name}`}>
            {/* Header section with material name and optional processing type */}
            <div className="material-header">
                <h4 className="material-name">{name}</h4>
                {processingType && (
                    <span className="processing-type" aria-label={`Processing: ${processingType}`}>
                        {processingType}
                    </span>
                )}
            </div>

            {/* Quantity controls section */}
            <div className="material-quantity">
                <QuantityButton
                    type="decrement"
                    onClick={onDecrement}
                    aria-label={`Decrease ${name} count`}
                />
                <span className="quantity-display" aria-live="polite">
                    {collected} / {totalNeeded}
                </span>
                <QuantityButton
                    type="increment"
                    onClick={onIncrement}
                    aria-label={`Increase ${name} count`}
                />
            </div>

            {/* Progress bar showing collection progress */}
            <div className="progress-container" role="progressbar"
                aria-valuenow={Math.round(progress)}
                aria-valuemin={0}
                aria-valuemax={100}
            >
                <div
                    className="progress-bar"
                    style={{ width: `${progress}%` }}
                    aria-hidden="true"
                />
            </div>

            {/* Optional notes section */}
            {notes && (
                <p className="material-notes" aria-label="Additional notes">
                    {notes}
                </p>
            )}
        </div>
    );
};

export default MaterialCard;
