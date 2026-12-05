import { useChampionship } from '../context/ChampionshipContext';
import { importChampionship, resetChampionship } from '../lib/firebase';
import { Championship } from '../types';

export function BackupView() {
  const { data } = useChampionship();

  const handleExport = () => {
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `campeonato40_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      try {
        const text = await file.text();
        const parsed = JSON.parse(text) as Championship;

        if (!parsed.config || !parsed.pairs || !parsed.matches) {
          alert('Archivo invalido: faltan campos requeridos');
          return;
        }
        if (!Array.isArray(parsed.pairs) || !Array.isArray(parsed.matches)) {
          alert('Archivo invalido: formato incorrecto');
          return;
        }

        if (!confirm('Importar este archivo? Se sobrescribira el campeonato actual.')) return;

        await importChampionship(parsed);
        alert('Importacion exitosa');
      } catch {
        alert('Error al leer el archivo. Verifica que sea un JSON valido.');
      }
    };
    input.click();
  };

  const handleReset = async () => {
    if (!confirm('Reiniciar completamente el campeonato? Se perdera todo.')) return;
    if (!confirm('Esta seguro? Esta accion NO se puede deshacer.')) return;
    await resetChampionship();
  };

  return (
    <div className="container">
      <h2 className="mb-16">Respaldo</h2>

      <div className="card">
        <h3 className="text-sm font-bold mb-8">Exportar</h3>
        <p className="text-sm text-muted mb-8">Descarga el campeonato actual como archivo JSON</p>
        <button className="btn-primary w-full" onClick={handleExport}>Exportar JSON</button>
      </div>

      <div className="card">
        <h3 className="text-sm font-bold mb-8">Importar</h3>
        <p className="text-sm text-muted mb-8">Restaura un campeonato desde un archivo JSON</p>
        <button className="btn-warning w-full" onClick={handleImport}>Importar JSON</button>
      </div>

      <div className="card">
        <h3 className="text-sm font-bold mb-8">Reiniciar</h3>
        <p className="text-sm text-muted mb-8">Borra todo y empieza de cero</p>
        <button className="btn-danger w-full" onClick={handleReset}>Reiniciar Campeonato</button>
      </div>
    </div>
  );
}
