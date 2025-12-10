import React from 'react';
import { Modal } from '@/components/ui/Modal/Modal';
import { QuickViewContent } from './QuickViewContent';
import type { ShipRequirement } from '@/components/features/ships/types';

interface QuickViewPopupProps {
    isOpen: boolean;
    onClose: () => void;
    requirements: ShipRequirement[];
    title?: string;
}

export const QuickViewPopup: React.FC<QuickViewPopupProps> = ({
    isOpen,
    onClose,
    requirements,
    title = 'Quick View',
}) => {
    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={title}
            size="md"
        >
            <QuickViewContent requirements={requirements} />
        </Modal>
    );
};

export default QuickViewPopup;
