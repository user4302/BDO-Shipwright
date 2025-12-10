/**
 * @fileoverview Individual requirement display component
 * @component RequirementItem
 * @description Displays a single material requirement with progress bar,
 * quantity controls, and completion status. Shows collected vs required amounts.
 * @example
 * <RequirementItem
 *   requirement={requirement}
 *   onIncrement={increment}
 *   onDecrement={decrement}
 *   showActions={true}
 * />
 */

import React from 'react';
import { MaterialRequirement } from '../../../types/ships';
import ProgressBar from '../../atoms/ProgressBar/ProgressBar';
import QuantityButton from '../../atoms/QuantityButton/QuantityButton';
import './RequirementItem.css';

/**
 * Props for the RequirementItem component
 * @interface RequirementItemProps
 */
interface RequirementItemProps {
    /** The requirement data to display */
    requirement: MaterialRequirement;
    /** Handler for incrementing the collected amount */
    onIncrement?: (item: string) => void;
    /** Handler for decrementing the collected amount */
    onDecrement?: (item: string) => void;
    /** Whether to show increment/decrement buttons */
    showActions?: boolean;
    /** Additional CSS class names */
    className?: string;
}

const RequirementItem: React.FC<RequirementItemProps> = ({
    requirement,
    onIncrement,
    onDecrement,
    showActions = true,
    className = '',
}) => {
    const isComplete = (requirement.collected || 0) >= requirement.quantity;

    return (
        <div className={`requirement-item ${isComplete ? 'completed' : ''} ${className}`}>
            <div className="requirement-header">
                <div className="item-name-container">
                    <span className="item-name">{requirement.item}</span>
                    {isComplete && <span className="completion-badge">✓</span>}
                </div>
                {showActions && (
                    <div className="quantity-controls">
                        <QuantityButton
                            type="decrement"
                            onClick={() => onDecrement?.(requirement.item)}
                            disabled={(requirement.collected || 0) <= 0}
                        />
                        <span className="quantity-display">{requirement.collected || 0}</span>
                        <QuantityButton
                            type="increment"
                            onClick={() => onIncrement?.(requirement.item)}
                        />
                    </div>
                )}
            </div>
            <ProgressBar
                value={requirement.collected || 0}
                max={requirement.quantity}
                showPercentage={true}
                showText={true}
            />
        </div>
    );
};

export default RequirementItem;
