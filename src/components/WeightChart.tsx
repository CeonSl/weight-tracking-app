import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';

interface WeightEntry {
  id: number;
  weight: number;
  date: string;
  notes?: string;
}

interface WeightChartProps {
  entries: WeightEntry[];
  onDelete: (id: number) => void;
}

export default function WeightChart({ entries, onDelete }: WeightChartProps) {
  const chartData = [...entries]
    .reverse()
    .map(entry => ({
      date: new Date(entry.date).toLocaleDateString('es-ES', {
        month: 'short',
        day: 'numeric'
      }),
      peso: entry.weight,
    }));

  const latestWeight = entries[0]?.weight;
  const oldestWeight = entries[entries.length - 1]?.weight;
  const weightDiff = latestWeight && oldestWeight ? (latestWeight - oldestWeight).toFixed(1) : null;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Progreso de Peso</CardTitle>
          <CardDescription>
            {weightDiff && (
              <span className={parseFloat(weightDiff) < 0 ? 'text-green-600' : 'text-red-600'}>
                {parseFloat(weightDiff) > 0 ? '+' : ''}{weightDiff} kg desde el inicio
              </span>
            )}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {entries.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis domain={['dataMin - 2', 'dataMax + 2']} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="peso"
                  stroke="#2563eb"
                  strokeWidth={2}
                  dot={{ fill: '#2563eb', r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              No hay datos para mostrar. ¡Comienza registrando tu peso!
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Historial</CardTitle>
          <CardDescription>Últimas 30 entradas</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="max-h-[400px] overflow-y-auto pr-2 space-y-2">
            {entries.length > 0 ? (
              entries.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-lg">{entry.weight} kg</span>
                      <span className="text-sm text-muted-foreground">
                        {new Date(entry.date).toLocaleDateString('es-ES', {
                          weekday: 'short',
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          timeZone: 'UTC'
                        })}
                      </span>
                    </div>
                    {entry.notes && (
                      <p className="text-sm text-muted-foreground mt-1">{entry.notes}</p>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onDelete(entry.id)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No hay entradas registradas
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
