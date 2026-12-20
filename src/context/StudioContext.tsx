import React, { useCallback, useEffect, useState } from 'react';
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
import { StudioContext } from './studioContextDef';

export function StudioProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>(DEFAULT_PORTFOLIO);
  const [virtualTours, setVirtualTours] = useState<VirtualTourItem[]>(DEFAULT_VIRTUAL_TOURS);
  const [equipment, setEquipment] = useState<EquipmentItem[]>(DEFAULT_EQUIPMENT);
  const [articles, setArticles] = useState<ArticleItem[]>(DEFAULT_ARTICLES);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(DEFAULT_TESTIMONIALS);
  const [loading, setLoading] = useState(true);

  const loadSnapshot = useCallback(async () => {
    const [s, srv, pf, vt, eq, art, tm] = await Promise.all([
      fetchSiteSettings(),
      fetchServices(),
      fetchPortfolio(),
      fetchVirtualTours(),
      fetchEquipment(),
      fetchArticles(),
      fetchTestimonials(),
    ]);
    return { s, srv, pf, vt, eq, art, tm };
  }, []);

  const refreshAll = useCallback(async () => {
    setLoading(true);
    try {
      const snap = await loadSnapshot();
      setSettings(snap.s);
      setServices(snap.srv);
      setPortfolio(snap.pf);
      setVirtualTours(snap.vt);
      setEquipment(snap.eq);
      setArticles(snap.art);
      setTestimonials(snap.tm);
    } finally {
      setLoading(false);
    }
  }, [loadSnapshot]);

  useEffect(() => {
    let active = true;
    loadSnapshot()
      .then((snap) => {
        if (!active) return;
        setSettings(snap.s);
        setServices(snap.srv);
        setPortfolio(snap.pf);
        setVirtualTours(snap.vt);
        setEquipment(snap.eq);
        setArticles(snap.art);
        setTestimonials(snap.tm);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [loadSnapshot]);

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
