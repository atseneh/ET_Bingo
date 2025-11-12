// hooks/useSession.ts
import { useSessionContext } from '@/context/SessionContext';

// Re-export the session context hook for backward compatibility
export const useSession = useSessionContext;

// Export the session context for components that need direct access
export { useSessionContext } from '@/context/SessionContext';
