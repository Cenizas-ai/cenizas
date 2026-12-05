import { createContext, useContext, useMemo } from 'react';
import { useFetch } from '../hooks/useFetch';

const SiteContext = createContext({ settings: null, company: null, loading: true });

// Approved defaults so the shell renders before /api/site responds (and if the API is unreachable).
const FALLBACK_SETTINGS = {
  siteName: 'CENIZAS',
  legalName: 'CENIZAS AI Technology Pvt. Ltd.',
  contact: { phone: '9363918158', generalEmail: 'hello@cenizas.com', contactEmail: 'contactus@cenizas.in', supportEmail: 'support@gmail.com' },
  social: {},
  zen: { enabled: true },
  booking: { enabled: true },
};

export function SiteProvider({ children }) {
  const site = useFetch('/site');
  const company = useFetch('/company');
  const value = useMemo(() => ({
    settings: site.data || FALLBACK_SETTINGS,
    company: company.data || null,
    loading: site.loading || company.loading,
    error: site.error || company.error,
  }), [site.data, company.data, site.loading, company.loading, site.error, company.error]);
  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export const useSite = () => useContext(SiteContext);
