import React, { useEffect, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { X, Camera } from 'lucide-react';
import ModalPortal from './ModalPortal';

const QRScannerModal = ({ onClose, onScan }) => {
  const [error, setError] = useState('');
  
  useEffect(() => {
    let html5QrCode = null;
    
    // Give a short delay to ensure the #reader element is in the DOM.
    const timer = setTimeout(() => {
      html5QrCode = new Html5Qrcode("reader");
      
      html5QrCode.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 }
        },
        (decodedText) => {
          try {
            // NextPay QR codes encode a JSON string with an email property.
            const data = JSON.parse(decodedText);
            if (data && data.email) {
              html5QrCode.stop().then(() => {
                onScan(data.email);
              });
            } else {
              setError('Invalid NextPay QR code.');
            }
          } catch (e) {
            setError('Invalid QR code format. Please scan a NextPay QR.');
          }
        },
        () => {
          // ignore scan errors that happen continuously
        }
      ).catch((err) => {
        console.error(err);
        setError('Could not access camera. Please check your browser permissions.');
      });
    }, 100);

    return () => {
      clearTimeout(timer);
      if (html5QrCode && html5QrCode.isScanning) {
        html5QrCode.stop().catch(() => {});
      }
    };
  }, [onScan]);

  return (
    <ModalPortal>
      <div className="modal" style={{ maxWidth: '400px', padding: '24px' }} onClick={(e) => e.stopPropagation()}>
        <div className="flex-between items-center pb-16 border-bottom mb-20">
          <h3 className="text-lg font-bold flex items-center gap-8">
            <Camera size={20} className="text-primary" />
            Scan QR Code
          </h3>
          <button className="btn btn-ghost btn-sm" onClick={onClose}><X size={20} /></button>
        </div>
        
        {error && (
          <div className="mb-16 p-12 bg-red-50 text-red-600 rounded-lg text-sm font-medium border border-red-200">
            {error}
          </div>
        )}
        
        <div id="reader" style={{ width: '100%', borderRadius: '12px', overflow: 'hidden', minHeight: '300px', backgroundColor: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {!error && <div className="spinner"></div>}
        </div>
        
        <p className="text-sm text-tertiary mt-16 text-center">
          Point your camera at a NextPay QR code to automatically fill the recipient's details.
        </p>
      </div>
    </ModalPortal>
  );
};

export default QRScannerModal;
