import { createContext, useContext } from 'react';
import {
  DEFAULT_ARTICLES,
  DEFAULT_EQUIPMENT,
  DEFAULT_PORTFOLIO,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_TESTIMONIALS,
  DEFAULT_VIRTUAL_TOURS,
} from '../data/seedData';
import type {
  ArticleItem,
  EquipmentItem,
  PortfolioItem,
  ServiceItem,
  SiteSettings,
  TestimonialItem,
  VirtualTourItem,
} from '../types/studio';

export interface StudioContextValue {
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

export const StudioContext = createContext<StudioContextValue>({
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

export function useStudio() {
  return useContext(StudioContext);
}
