// supabase.js
// Supabase Configuration and Initialization

const _supabaseUrl = 'https://vjhnpawzofqyltwsijrr.supabase.co';
const _supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZqaG5wYXd6b2ZxeWx0d3NpanJyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU3MzUzMDEsImV4cCI6MjA5MTMxMTMwMX0.sCmOkA8adsW-TRlFAfI6VW2RAMW3PGxsRH7kCCQcqg0';

// This assigns the instance to a globally accessible window variable
if(window.supabase && typeof window.supabase.createClient === 'function') {
  window.supabaseClient = window.supabase.createClient(_supabaseUrl, _supabaseAnonKey);
} else {
  console.error("Supabase CDN not loaded.");
}
