import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService } from '@/services/apiService';
import { ApiError } from '@/services/api';
import { Button } from '@/components/ui/Button';
import type { ApiResponse, DeleteLastMatchResponse } from '@/types/api';

interface DeleteLastMatchControlProps {
  /** Id of the match shown to the user; the server refuses deletion if the last added match differs. */
  matchId: string;
  onDeleted?: () => void;
}

/**
 * Admin control for deleting the most recently added match, reverting its ELO,
 * win/loss/tie counters, trends and missed-game punishments.
 */
export function DeleteLastMatchControl({ matchId, onDeleted }: DeleteLastMatchControlProps) {
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const close = () => {
    setIsOpen(false);
    setPassword('');
    setError('');
  };

  const deleteMutation = useMutation({
    mutationFn: () => adminService.deleteLastMatch({ username: 'admin', password }, matchId),
    onSuccess: (response) => {
      const data = (response as unknown as Partial<ApiResponse<DeleteLastMatchResponse>>).data ?? response;
      // ELO, leaderboard, player stats and the match list all change.
      queryClient.invalidateQueries();
      close();
      alert(`Zápas smazán! Skóre: ${data.deletedMatchScore}`);
      onDeleted?.();
    },
    onError: (err: Error) => {
      const apiError = err instanceof ApiError ? err : undefined;
      if (apiError?.status === 401) {
        setError('Neplatné heslo');
      } else {
        const serverMessage = (apiError?.data as { error?: string } | null | undefined)?.error;
        setError(serverMessage || err.message || 'Nepodařilo se smazat zápas');
      }
    },
  });

  if (!isOpen) {
    return (
      <Button
        type="button"
        size="sm"
        onClick={() => setIsOpen(true)}
        className="bg-red-600 hover:bg-red-700 text-white"
      >
        Smazat zápas
      </Button>
    );
  }

  return (
    <form
      className="space-y-3"
      onSubmit={e => {
        e.preventDefault();
        if (!password) {
          setError('Zadejte admin heslo');
          return;
        }
        setError('');
        deleteMutation.mutate();
      }}
    >
      <p className="text-sm font-medium text-red-700">
        Opravdu smazat? Vrátí se všechny změny ELO, výher/proher a trendů hráčů.
      </p>
      <input
        type="password"
        value={password}
        onChange={e => setPassword(e.target.value)}
        placeholder="Admin heslo"
        autoFocus
        className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 text-sm"
      />
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-3 py-2 rounded-lg text-sm">
          {error}
        </div>
      )}
      <div className="flex gap-2">
        <Button
          type="submit"
          size="sm"
          disabled={deleteMutation.isPending}
          className="bg-red-600 hover:bg-red-700 text-white"
        >
          {deleteMutation.isPending ? 'Mažu...' : 'Ano, smazat'}
        </Button>
        <Button
          type="button"
          size="sm"
          onClick={close}
          disabled={deleteMutation.isPending}
          className="bg-gray-500 hover:bg-gray-600 text-white"
        >
          Zrušit
        </Button>
      </div>
    </form>
  );
}
