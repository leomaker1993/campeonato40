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
        <img
          src={import.meta.env.BASE_URL + 'logo-vieja-guardia.jpg'}
          alt="Amigos de la Vieja Guardia - Comité del Pueblo"
          className="share-logo"
        />
        <p className="text-sm text-muted mb-8">Fiestas de Quito 2026</p>
        <p className="text-sm text-muted mb-16">Escanea el QR para seguir el campeonato en vivo</p>
        <div className="qr-container mb-16">
          <QRCodeSVG value={url} size={200} />
        </div>
        <p className="text-sm mb-8" style={{ wordBreak: 'break-all' }}>{url}</p>
        <button className="btn-primary" onClick={handleCopy}>Copiar enlace</button>
      </div>
    </div>
  );
}
