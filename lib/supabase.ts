import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type JobSeekerSubmission = {
  id?: string;
  created_at?: string;
  linkedin_url: string;
  desired_role: string;
  location: string;
  work_type: "remote" | "hybrid" | "onsite";
  salary_min: number | null;
  salary_max: number | null;
  currency: string;
  cv_file_path: string | null;
  email: string;
  status?: string;
};
