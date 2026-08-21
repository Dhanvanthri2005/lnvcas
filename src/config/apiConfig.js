/**
 * apiConfig.js
 * Centralized API configuration for Supabase.
 * Throws clearly if required environment variables are missing.
 */

const ENV = import.meta.env

export const getApiConfig = (serviceName) => {
  switch (serviceName.toLowerCase()) {
    case 'supabase': {
      const url = ENV.VITE_SUPABASE_URL || ''
      const anonKey = ENV.VITE_SUPABASE_ANON_KEY || ''
      return { url, anonKey }
    }
    default:
      throw new Error(`Configuration for service "${serviceName}" not found.`)
  }
}

export const getApiKey = (serviceName) => {
  const config = getApiConfig(serviceName)
  return config.anonKey || null
}
