import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

async function startSite() {
  const cfg = window.LM_CMS_CONFIG || {};
  window.LM.pages = Array.isArray(window.LM.pages) ? window.LM.pages : [];
  if (cfg.url && cfg.anonKey) {
    try {
      const client = createClient(cfg.url, cfg.anonKey);
      const [{ data: enabled, error: collectionError }, { data, error }] = await Promise.all([
        client.from('cms_collections').select('collection').eq('enabled', true),
        client.from('cms_records').select('collection,record,position').eq('published', true).order('position', { ascending: true })
      ]);
      if (collectionError) throw collectionError;
      if (error) throw error;
      const grouped = {};
      for (const row of data || []) (grouped[row.collection] ||= []).push(row.record);
      for (const row of enabled || []) {
        if (Array.isArray(window.LM[row.collection])) window.LM[row.collection] = grouped[row.collection] || [];
      }
    } catch (error) {
      console.warn('LegoMind CMS could not be reached; showing built-in content.', error);
    }
  }
  await import('./app.js');
}
startSite();
