import { QRCodeSVG } from 'qrcode.react';

export function ShareView() {
  const url = window.location.href.split('?')[0];

  const handleCopy = async () => {
    await navigator.clipboard.writeText(url);
    alert('Enlace copiado');
  };

  return (
    <div className="container text-center">
      <h2 className="mb-16">Compartir</h2>
      <div className="card">
        <p className="text-sm text-muted mb-16">Enlace publico (solo lectura)</p>
        <div className="qr-container mb-16">
          <QRCodeSVG value={url} size={200} />
        </div>
        <p className="text-sm mb-8" style={{ wordBreak: 'break-all' }}>{url}</p>
        <button className="btn-primary" onClick={handleCopy}>Copiar enlace</button>
      </div>
    </div>
  );
}
