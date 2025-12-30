'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api-client';

export interface Template {
  id: string;
  name: string;
  description: string;
  type: string;
  thumbnailUrl?: string;
  isPremium: boolean;
  features: string[];
  price?: number;
  currency?: string;
  metadata: Record<string, any>;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export function useTemplates(type?: string) {
  const [allTemplates, setAllTemplates] = useState<Template[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await api.templates.getAll();

        if (response.data.status === 'success') {
          const rawTemplates = response.data.data;
          setAllTemplates(rawTemplates);

          let filteredTemplates = rawTemplates;
          if (type) {
            filteredTemplates = rawTemplates.filter(
              (template: Template) => template.type === type
            );
          }

          setTemplates(filteredTemplates);
        } else {
          setError('Şablonlar yüklenemedi');
        }
      } catch (err) {
        setError('Şablonlar yüklenirken bir hata oluştu');
        console.error('Error fetching templates:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchTemplates();
  }, [type]);

  return { allTemplates, templates, loading, error, refetch: () => window.location.reload() };
}

export function useTemplate(id: string) {
  const [template, setTemplate] = useState<Template | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTemplate = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await api.templates.getById(id);

        if (response.data.status === 'success') {
          setTemplate(response.data.data);
        } else {
          setError('Şablon bulunamadı');
        }
      } catch (err) {
        setError('Şablon yüklenirken bir hata oluştu');
        console.error('Error fetching template:', err);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchTemplate();
    }
  }, [id]);

  return { template, loading, error };
}