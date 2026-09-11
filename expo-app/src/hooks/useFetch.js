import { useState, useEffect, useCallback } from 'react';

/**
 * Hook para chamadas de API reutilizáveis
 * @param {Function} apiFunction - Função da API a chamar
 * @param {Array} dependencies - Dependências para reexecução
 * @param {Boolean} executeOnMount - Se deve executar ao montar
 */
export const useFetch = (apiFunction, dependencies = [], executeOnMount = true) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const execute = useCallback(async (...args) => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiFunction(...args);
      setData(result);
      return result;
    } catch (err) {
      const errorMessage = err.message || 'Erro ao carregar dados';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [apiFunction]);

  useEffect(() => {
    if (executeOnMount) {
      execute();
    }
  }, dependencies);

  const refetch = useCallback(() => {
    return execute();
  }, [execute]);

  return { data, loading, error, refetch, execute };
};
