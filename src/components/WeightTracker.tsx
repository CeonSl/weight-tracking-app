import { useState, useEffect } from 'react';
import WeightForm from './WeightForm';
import WeightChart from './WeightChart';
import { weightApi, type WeightEntry } from '@/lib/tauri';
import { Toaster, toast } from 'sonner';

export default function WeightTracker() {
  const [entries, setEntries] = useState<WeightEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchEntries = async () => {
    try {
      console.log('🔄 Fetching weight entries...');
      const data = await weightApi.getAll();
      console.log('✅ Fetched entries:', data);
      setEntries(data);
    } catch (error) {
      console.error('❌ Error fetching entries:', error);
      toast.error('Error al cargar datos: ' + (error instanceof Error ? error.message : String(error)));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEntries();
  }, []);

  const handleDelete = async (id: number) => {
    if (!confirm('¿Estás seguro de eliminar esta entrada?')) return;

    try {
      await weightApi.delete(id);
      toast.success('Entrada eliminada correctamente');
      fetchEntries();
    } catch (error) {
      console.error('Error deleting entry:', error);
      toast.error('Error al eliminar: ' + (error instanceof Error ? error.message : String(error)));
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Cargando...</div>
      </div>
    );
  }

  return (
    <>
      <Toaster position="top-center" richColors />
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Seguimiento de Peso</h1>
          <p className="text-muted-foreground">
            Monitorea tu peso diario y visualiza tu progreso
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <WeightForm onSuccess={fetchEntries} />
          </div>
          <div>
            <WeightChart entries={entries} onDelete={handleDelete} />
          </div>
        </div>
      </div>
    </>
  );
}
