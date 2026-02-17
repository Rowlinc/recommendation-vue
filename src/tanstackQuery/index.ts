import { QueryClient } from '@tanstack/vue-query'

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            suspense: true,
            throwOnError: (error) => {
                console.log(error)
                // Return true to throw error, false otherwise
                return true
            },
            // staleTime: Infinity,
            staleTime: 5 * 60 * 1000,
            retry: 2
        },
        mutations: {
            throwOnError: (error) => {
                console.log(error)
                return true
            }
        }
    }
})

export default queryClient
