import { useEffect, useState } from 'react';

interface EventoInstalar extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function useInstalar() {
  const [evento, setEvento] = useState<EventoInstalar | null>(null);
  const [instalando, setInstalando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const guardar = (e: Event) => {
      e.preventDefault();
      setEvento(e as EventoInstalar);
      setError(null);
    };
    const instalada = () => setEvento(null);
    window.addEventListener('beforeinstallprompt', guardar);
    window.addEventListener('appinstalled', instalada);
    return () => {
      window.removeEventListener('beforeinstallprompt', guardar);
      window.removeEventListener('appinstalled', instalada);
    };
  }, []);

  async function instalar() {
    if (!evento || instalando) return;
    setInstalando(true);
    try {
      await evento.prompt();
      await evento.userChoice;
    } catch {
      setError('No se pudo abrir la instalación. Inténtalo desde el menú del navegador.');
    } finally {
      setEvento(null); // El evento se consume una sola vez, incluso si se cancela.
      setInstalando(false);
    }
  }

  return { puedeInstalar: evento !== null, instalando, instalar, error };
}
