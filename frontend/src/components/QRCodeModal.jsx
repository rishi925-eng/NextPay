import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { X, Download, Copy, Check } from 'lucide-react';
import ModalPortal from './ModalPortal';

const QRCodeModal = ({ user, onClose }) => {
  const [qrUrl, setQrUrl] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (user?.email) {
      const qrData = JSON.stringify({
        email: user.email,
        name: user.name,
        system: 'NextPay'
      });

      QRCode.toDataURL(qrData, { width: 300, margin: 2, color: { dark: '#4F46E5', light: '#FFFFFF' } })
        .then(url => setQrUrl(url))
        .catch(err => console.error(err));
    }
  }, [user]);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(user.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadQR = () => {
    const a = document.createElement('a');
    a.href = qrUrl;
    a.download = `NextPay-QR-${user?.name || 'MyQR'}.png`;
    a.click();
  };

  return (
    <ModalPortal>
      <div className="modal text-center" style={{ padding: '24px', maxWidth: '380px' }} onClick={(e) => e.stopPropagation()}>
        <div className="flex-between items-center pb-16 border-bottom mb-20">
          <h3 className="text-lg font-bold">My NextPay QR Code</h3>
          <button className="btn btn-ghost btn-sm" onClick={onClose}><X size={20} /></button>
        </div>

        <div className="bg-bg-secondary p-16 rounded-xl flex-center mb-16 shadow-inner">
          {qrUrl ? (
            <img src={qrUrl} alt="Payment QR Code" className="w-56 h-56 rounded-lg border shadow-sm" />
          ) : (
            <div className="spinner my-48"></div>
          )}
        </div>

        <div className="font-semibold text-text text-base mb-4">{user?.name}</div>
        <div className="text-sm text-secondary mb-20 font-mono bg-bg-secondary py-4 px-12 rounded inline-block">
          {user?.email}
        </div>

        <p className="text-xs text-tertiary mb-20">
          Scan this QR Code with any NextPay app to send money directly to this wallet.
        </p>

        <div className="flex gap-12">
          <button className="btn btn-secondary flex-1 btn-sm" onClick={handleCopyEmail}>
            {copied ? <Check size={16} className="text-success" /> : <Copy size={16} />}
            <span>{copied ? 'Copied' : 'Copy Email'}</span>
          </button>
          <button className="btn btn-primary flex-1 btn-sm" onClick={handleDownloadQR} disabled={!qrUrl}>
            <Download size={16} />
            <span>Save QR</span>
          </button>
        </div>
      </div>
    </ModalPortal>
  );
};

export default QRCodeModal;
