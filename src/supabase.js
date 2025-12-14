import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://uhryuhoptnhqwgsptwmp.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVocnl1aG9wdG5ocXdnc3B0d21wIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU2NzA4OTcsImV4cCI6MjA4MTI0Njg5N30.TVjxRA5tPhW5rk9akdofa5lFaFzG87LIpY0zseY74vY'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
