import { useMutation, UseMutationResult } from '@tanstack/react-query';

function useMutationHook(fnCallback: any, fn?: any): UseMutationResult<any, Error, any> {
    const mutation = useMutation({
        mutationFn: fnCallback,
        ...fn,
    });
    return mutation;
}

export default useMutationHook;
