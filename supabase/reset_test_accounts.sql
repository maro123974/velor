-- VELOR: Permanently wipe all existing test accounts
-- Run this in your Supabase Dashboard -> SQL Editor.

delete from public.profiles;
delete from auth.users;

-- Optional: uncomment the line below if you also want to clear all test orders
-- delete from public.orders;
