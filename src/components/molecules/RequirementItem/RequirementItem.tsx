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

import React, { useState, useCallback } from 'react';
import { MaterialRequirement } from '../../../types/ships';
import { ProcessingModal } from '../../organisms/ProcessingModal/ProcessingModal';
import ProgressBar from '../../atoms/ProgressBar/ProgressBar';
import QuantityButton from '../../atoms/QuantityButton/QuantityButton';
import './RequirementItem.css';
import { APP_CONFIG } from '../../../lib/constants';
import Button from '../../atoms/Button/Button';
import Icon from '../../atoms/Icon/Icon';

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
    /** Handler for processing the material */
    onProcess?: (item: string) => void;
    /** Handler for opening the processing modal */
    onOpenProcessingModal?: (requirement: MaterialRequirement) => void;
    /** Whether to show increment/decrement buttons */
    showActions?: boolean;
    /** Additional CSS class names */
    className?: string;
}

const RequirementItem: React.FC<RequirementItemProps> = ({
    requirement,
    onIncrement,
    onDecrement,
    onProcess,
    onOpenProcessingModal,
    showActions = true,
    className = '',
}) => {
    const isComplete = (requirement.collected || 0) >= requirement.quantity;
    const hasProcessing = requirement?.processing?.required;

    const handleProcessClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (hasProcessing && onOpenProcessingModal) {
            onOpenProcessingModal(requirement);
        } else if (onProcess) {
            onProcess(requirement.item);
        }
    };

    return (
        <div className={`requirement-item ${isComplete ? 'completed' : ''} ${className}`}>
            <div className="requirement-header">
                <div className="item-name-container">
                    <a
                        href={`${APP_CONFIG.BDOCODEX_URL_PREFIX}${requirement.bdo_item_id}/`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="item-name"
                        title="View on BDO Codex"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {requirement.item}
                    </a>
                    {isComplete && <span className="completion-badge">✓</span>}
                </div>
                <div className="requirement-actions">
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
                    {hasProcessing && (
                        <Button
                            variant="secondary"
                            size="sm"
                            className="process-button"
                            onClick={handleProcessClick}
                        >
                            <Icon name="settings" /> Process
                        </Button>
                    )}
                </div>
            </div>
            <ProgressBar
                value={requirement.collected || 0}
                max={requirement.quantity}
                showPercentage={true}
                showText={true}
            />
            {requirement.methods}



        </div>
    );
};

export default RequirementItem;
