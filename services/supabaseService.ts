
import { createClient } from '@supabase/supabase-js';
import { BailiffProfile, HistoryItem } from '../types';

// Identifiants mis à jour selon la demande utilisateur
const supabaseUrl = 'https://iqrhruobjnhhefxtwihg.supabase.co';
const supabaseKey = 'sb_publishable_t8WCgB2JihxqB9yeaAxbeQ_orPkSg3p';

export const supabase = createClient(supabaseUrl, supabaseKey);

/**
 * Formate une erreur pour l'affichage ou les logs
 */
const formatError = (err: any): string => {
  if (err instanceof TypeError && err.message === 'Failed to fetch') {
    return "Erreur réseau (Failed to fetch) : Vérifiez l'URL Supabase, vos clés API ou votre connexion internet. Le domaine est peut-être bloqué.";
  }
  if (typeof err === 'object' && err !== null) {
    // Si c'est une erreur PostgrestError de Supabase
    if (err.message && err.code) {
      return `[${err.code}] ${err.message}${err.details ? ' - ' + err.details : ''}`;
    }
    try {
      return JSON.stringify(err, null, 2);
    } catch {
      return String(err);
    }
  }
  return String(err);
};

export const checkDatabaseConnection = async (): Promise<{ status: 'online' | 'error' | 'table_missing', message: string }> => {
  try {
    const { error } = await supabase
      .from('backups')
      .select('id')
      .limit(1);

    if (error) {
      const formatted = formatError(error);
      console.error('Supabase connection check failed:', formatted);
      
      if (error.code === 'PGRST116') return { status: 'online', message: 'Connecté (Base vide)' };
      
      // Cas de la table manquante
      if (error.message?.includes('relation "backups" does not exist') || error.code === '42P01') {
        return { status: 'table_missing', message: 'Table "backups" manquante' };
      }
      
      return { status: 'error', message: formatted };
    }
    return { status: 'online', message: 'Base opérationnelle' };
  } catch (error: any) {
    const formatted = formatError(error);
    console.error('Check Connection Exception:', formatted);
    return { status: 'error', message: formatted };
  }
};

export const saveToCloud = async (profile: BailiffProfile, history: HistoryItem[]) => {
  try {
    const { error } = await supabase
      .from('backups')
      .upsert({ 
        id: 'etude_default', 
        profile: profile,
        history: history,
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'id'
      });

    if (error) {
      const detail = formatError(error);
      console.error('Supabase Upsert Error Details:', detail);
      throw new Error(detail);
    }
    return { success: true };
  } catch (error: any) {
    const errorMessage = formatError(error);
    console.error('Supabase Save Logic Error:', errorMessage);
    throw new Error(errorMessage);
  }
};

export const restoreFromCloud = async () => {
  try {
    const { data, error } = await supabase
      .from('backups')
      .select('*')
      .eq('id', 'etude_default')
      .single();

    if (error && error.code !== 'PGRST116') {
      const detail = formatError(error);
      console.error('Supabase Restore Error Details:', detail);
      throw new Error(detail);
    }
    return data;
  } catch (error: any) {
    const errorMessage = formatError(error);
    console.error('Supabase Restore Logic Error:', errorMessage);
    throw new Error(errorMessage);
  }
};
