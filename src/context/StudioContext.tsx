import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  DEFAULT_ARTICLES,
  DEFAULT_EQUIPMENT,
  DEFAULT_PORTFOLIO,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_TESTIMONIALS,
  DEFAULT_VIRTUAL_TOURS,
} from '../data/seedData';
import {
  fetchArticles,
  fetchEquipment,
  fetchPortfolio,
  fetchServices,
  fetchSiteSettings,
  fetchTestimonials,
  fetchVirtualTours,
} from '../services/studioApi';
import type {
  ArticleItem,
  EquipmentItem,
  PortfolioItem,
  ServiceItem,
  SiteSettings,
  TestimonialItem,
  VirtualTourItem,
} from '../types/studio';

interface StudioContextValue {
  settings: SiteSettings;
  services: ServiceItem[];
  portfolio: PortfolioItem[];
  virtualTours: VirtualTourItem[];
  equipment: EquipmentItem[];
  articles: ArticleItem[];
  testimonials: TestimonialItem[];
  loading: boolean;
  refreshAll: () => Promise<void>;
}

const StudioContext = createContext<StudioContextValue>({
  settings: DEFAULT_SITE_SETTINGS,
  services: DEFAULT_SERVICES,
  portfolio: DEFAULT_PORTFOLIO,
  virtualTours: DEFAULT_VIRTUAL_TOURS,
  equipment: DEFAULT_EQUIPMENT,
  articles: DEFAULT_ARTICLES,
  testimonials: DEFAULT_TESTIMONIALS,
  loading: false,
  refreshAll: async () => {},
});

export function StudioProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>(DEFAULT_PORTFOLIO);
  const [virtualTours, setVirtualTours] = useState<VirtualTourItem[]>(DEFAULT_VIRTUAL_TOURS);
  const [equipment, setEquipment] = useState<EquipmentItem[]>(DEFAULT_EQUIPMENT);
  const [articles, setArticles] = useState<ArticleItem[]>(DEFAULT_ARTICLES);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(DEFAULT_TESTIMONIALS);
  const [loading, setLoading] = useState(true);

  const refreshAll = useCallback(async () => {
    setLoading(true);
    try {
      const [s, srv, pf, vt, eq, art, tm] = await Promise.all([
        fetchSiteSettings(),
        fetchServices(),
        fetchPortfolio(),
        fetchVirtualTours(),
        fetchEquipment(),
        fetchArticles(),
        fetchTestimonials(),
      ]);
      setSettings(s);
      setServices(srv);
      setPortfolio(pf);
      setVirtualTours(vt);
      setEquipment(eq);
      setArticles(art);
      setTestimonials(tm);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshAll();
  }, [refreshAll]);

  return (
    <StudioContext.Provider
      value={{
        settings,
        services,
        portfolio,
        virtualTours,
        equipment,
        articles,
        testimonials,
        loading,
        refreshAll,
      }}
    >
      {children}
    </StudioContext.Provider>
  );
}

export function useStudio() {
  return useContext(StudioContext);
}
