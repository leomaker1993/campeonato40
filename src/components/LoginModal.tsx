import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

interface Props {
  onClose: () => void;
}

export function LoginModal({ onClose }: Props) {
  const { login } = useAuth();
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (login(password)) {
      onClose();
    } else {
      setError(true);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h2>Acceso</h2>
        <p className="text-sm text-muted mb-8">Ingresa tu clave de administrador o juez</p>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Clave</label>
            <input
              type="password"
              value={password}
              onChange={e => { setPassword(e.target.value); setError(false); }}
              autoFocus
              placeholder="Ingresa la clave"
            />
            {error && <p className="text-danger text-sm mt-8">Clave incorrecta</p>}
          </div>
          <div className="flex-row gap-8 mt-12">
            <button type="submit" className="btn-primary w-full">Entrar</button>
            <button type="button" className="btn-secondary w-full" onClick={onClose}>Cancelar</button>
          </div>
        </form>
      </div>
    </div>
  );
}
