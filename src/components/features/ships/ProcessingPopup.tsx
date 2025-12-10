import React from 'react';
import { Modal } from '@/components/ui/Modal/Modal';
import { ProcessingContent } from './ProcessingContent';
import type { ProcessingMaterial } from '@/components/features/ships/types';

interface ProcessingPopupProps {
    isOpen: boolean;
    onClose: () => void;
    itemName: string;
    requiredQuantity: number;
    materials: ProcessingMaterial[];
    onIncrement: (materialId: string) => void;
    onDecrement: (materialId: string) => void;
    onSave: () => void;
}

export const ProcessingPopup: React.FC<ProcessingPopupProps> = ({
    isOpen,
    onClose,
    itemName,
    requiredQuantity,
    materials,
    onIncrement,
    onDecrement,
    onSave,
}) => {
    const handleSave = () => {
        onSave();
        onClose();
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={`Processing: ${itemName} (x${requiredQuantity})`}
            size="lg"
        >
            <ProcessingContent
                materials={materials}
                onIncrement={onIncrement}
                onDecrement={onDecrement}
                onSave={handleSave}
            />
        </Modal>
    );
};

export default ProcessingPopup;
