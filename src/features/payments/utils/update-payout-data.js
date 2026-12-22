/**
 * Pone en pantalla los datos para cobrar que devolvió el backend al guardar. Corta la consulta en curso, que podría
 * traer los de antes, y no los deja en la caché si la persona ya salió (FR-025).
 * @param {import('@tanstack/react-query').QueryClient} queryClient
 * @param {number} affiliateId
 * @param {import('@/utils/payout-data.schema').PayoutDataResponse} data
 */
export async function updatePayoutData(queryClient, affiliateId, data) {
  const queryKey = ['payout-data', affiliateId]
  await queryClient.cancelQueries({ queryKey })
  queryClient.setQueryData(queryKey, (current) => current && data)
}
