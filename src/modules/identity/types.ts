export type SystemRole =
  | 'admin'
  | 'trainer'
  | 'nutritionist'
  | 'client'
  | 'guest_instructor'
  | 'dj_producer'
  | 'vendor'
  | 'gym_admin';

export type ActiveContext = 'trainer' | 'nutritionist' | 'client';

export interface Profile {
  id: string;
  full_name: string;
  alias?: string | null;
  avatar_r2_key: string | null;
  preferred_locale: string;
  country_code: string;
  preferred_currency: string;
  timezone: string;
  onboarding_completed: boolean;
}

export interface UserRoleRecord {
  id: string;
  user_id: string;
  role: SystemRole;
  verification_status: 'unverified' | 'pending' | 'verified' | 'rejected';
}

export interface ProfessionalProfile {
  id: string;
  user_id: string;
  discipline: 'trainer' | 'nutritionist';
  license_number: string | null;
  headline: string | null;
  bio: string | null;
  accepting_clients: boolean;
}

export interface IdentitySnapshot {
  userId: string;
  email: string | null;
  profile: Profile | null;
  roles: SystemRole[];
  availableContexts: ActiveContext[];
  professionalProfiles: ProfessionalProfile[];
}

export type Discipline = 'training' | 'nutrition';
export type LinkStatus = 'pending' | 'active' | 'paused' | 'ended';
export type ConsentScope =
  | 'anthropometry'
  | 'workouts'
  | 'nutrition_plans'
  | 'clinical_notes';

export interface PortfolioLinkItem {
  id: string;
  clientId: string;
  clientName: string;
  discipline: Discipline;
  status: LinkStatus;
  invitedBy: string | null;
  startedAt: string | null;
  createdAt: string;
  grantedScopes: ConsentScope[];
}

export interface PendingEmailInvitation {
  id: string;
  inviteeEmail: string;
  discipline: Discipline;
  status: 'pending' | 'accepted' | 'expired' | 'cancelled';
  expiresAt: string;
  createdAt: string;
}

export interface ClientLinkItem {
  id: string;
  professionalId: string;
  professionalName: string;
  professionalHeadline: string | null;
  discipline: Discipline;
  status: LinkStatus;
  invitedBy: string | null;
  startedAt: string | null;
  createdAt: string;
}

export interface ConsentRecord {
  id: string;
  clientId: string;
  granteeProfessionalId: string;
  scope: ConsentScope;
  isGranted: boolean;
  grantedAt: string | null;
  revokedAt: string | null;
  updatedAt: string;
}
