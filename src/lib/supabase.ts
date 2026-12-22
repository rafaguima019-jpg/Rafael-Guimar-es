import { createClient } from '@supabase/supabase-js';
// Chave pública (anon): o acesso aos dados é controlado pelas políticas RLS do banco.
export const supabase = createClient(
  'https://igblnokpfqmulmtwnaup.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlnYmxub2twZnFtdWxtdHduYXVwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMwNjQxMjYsImV4cCI6MjA3ODY0MDEyNn0.NENgj3RopC4ztFbdiXAhxPdIOVWtuBLcvVB5xDMf5_0',
);
