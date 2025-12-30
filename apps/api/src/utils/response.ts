export const success = (data: unknown) => ({ status: 'success', data });
export const error = (message: string) => ({ status: 'error', message });
