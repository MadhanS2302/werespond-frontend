// src/supabaseClient.js
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ymjdsgnecjwlnqwsyzgq.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InltamRzZ25lY2p3bG5xd3N5emdxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTM1Mzg3MjMsImV4cCI6MjA2OTExNDcyM30.AVR0oQ3RtKtOMJbrh7p0gZGeA8exkb9W4ogVc-xMceY';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
console.log("Supabase client initialized:", supabase);

