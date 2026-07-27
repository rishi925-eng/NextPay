import { useEffect } from 'react';
import { createPortal } from 'react-dom';

/**
 * ModalPortal — renders children into document.body via a portal.
 * This prevents click events from the triggering element bubbling
 * into the modal overlay and instantly closing it.
 * 
 * Usage:
 *   <ModalPortal onClose={handleClose}>
 *     <div className="modal ...">...</div>
 *   </ModalPortal>
 */
const ModalPortal = ({ children, onClose }) => {
  // Lock body scroll while modal is open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  return createPortal(
    <div
      className="modal-overlay"
      style={{ zIndex: 1050 }}
      onClick={(e) => e.stopPropagation()}
    >
      {children}
    </div>,
    document.body
  );
};

export default ModalPortal;
