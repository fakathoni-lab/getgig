

# Plan: Restructure Database Schema for Giggo

## Context

The current database has 6 tables (profiles, user_roles, campaigns, campaign_applications, creators, payments) with minimal fields. The request is to replace these with a more comprehensive schema including new tables (brand_profiles, creator_profiles, deliverables) and significantly expanded columns on all tables.

**Current state**: Only 1 profile row exists, 0 rows in all other tables. This makes a destructive migration safe.

## Strategy

Since the tables are essentially empty, we will **drop all existing tables** and recreate them from scratch with the new schema. This avoids complex ALTER TABLE chains and ensures clean foreign key relationships.

**Important note on `user_role` in profiles**: The user's request includes storing `user_role` directly on profiles. While this diverges from the current `user_roles` table approach, the user explicitly requested it. We will keep the `user_roles` table as well (it's used by `has_role()` function and RLS policies), but add the field to profiles for convenience. The `handle_new_user` trigger will be updated to match the new profiles schema.

## Migration Plan

### Phase 1: New Enums

Create new enum types needed:
- `campaign_type_enum`: ugc, review, unboxing, tutorial, awareness
- `deliverable_status`: pending, submitted, approved, revision_requested, rejected
- `escrow_status_enum`: pending, funded, held, released, refunded, disputed
- `trust_tier`: bronze, silver, gold, diamond

Existing enums to keep: `app_role`, `application_status`, `campaign_status` (add `open` and `in_progress` values).

### Phase 2: Drop Existing Tables (in FK-safe order)

Drop: payments → campaign_applications → campaigns → creators → profiles → user_roles

### Phase 3: Recreate Tables

**1. profiles**
- `id` uuid PK (default gen_random_uuid)
- `user_id` uuid NOT NULL (references auth.users, unique)
- `full_name` text
- `avatar_url` text
- `bio` text
- `phone` text
- `user_role` app_role (nullable, set after role selection)
- `is_verified` boolean default false
- `onboarding_completed` boolean default false
- `created_at`, `updated_at` timestamps

**2. user_roles** (keep for RLS functions)
- Same as current schema

**3. brand_profiles**
- `id` uuid PK
- `user_id` uuid FK → profiles(id) ON DELETE CASCADE, UNIQUE
- `company_name` text
- `industry` text
- `website` text
- `logo_url` text
- `monthly_budget_range` text
- `created_at`, `updated_at`

**4. creator_profiles**
- `id` uuid PK
- `user_id` uuid FK → profiles(id) ON DELETE CASCADE, UNIQUE
- `niche` text[] (array)
- `follower_count_ig` integer default 0
- `follower_count_tiktok` integer default 0
- `engagement_rate` numeric default 0
- `base_rate_per_post` numeric default 0
- `trust_score` numeric default 0 (0-100)
- `trust_tier` trust_tier default 'bronze'
- `portfolio_urls` jsonb default '[]'
- `is_available` boolean default true
- `created_at`, `updated_at`

**5. campaigns**
- `id` uuid PK
- `brand_id` uuid FK → brand_profiles(id)
- `title`, `description`, `brief` text
- `campaign_type` campaign_type_enum
- `budget_total`, `budget_per_creator` numeric
- `required_deliverables` jsonb
- `deadline` timestamptz
- `status` campaign_status (with new values)
- `required_niche` text[]
- `min_followers` integer
- `min_trust_tier` trust_tier
- `max_creators` integer
- `currency` text default 'IDR'
- `is_public` boolean default false
- `created_at`, `updated_at`

**6. campaign_applications**
- `id` uuid PK
- `campaign_id` FK → campaigns(id)
- `creator_id` FK → creator_profiles(id)
- `status` application_status
- `proposed_rate` numeric
- `cover_note` text
- `brand_notes` text
- `created_at`, `updated_at`

**7. deliverables** (new)
- `id` uuid PK
- `application_id` FK → campaign_applications(id)
- `title` text
- `file_url` text
- `submission_notes` text
- `status` deliverable_status default 'pending'
- `brand_feedback` text
- `submitted_at`, `approved_at` timestamptz
- `created_at`, `updated_at`

**8. payments**
- `id` uuid PK
- `campaign_id` FK → campaigns(id)
- `creator_id` FK → creator_profiles(id)
- `brand_id` FK → brand_profiles(id)
- `amount` numeric default 0
- `platform_fee` numeric default 0
- `creator_payout` numeric default 0
- `escrow_status` escrow_status_enum default 'pending'
- `payment_method` text
- `xendit_invoice_id` text
- `funded_at`, `released_at` timestamptz
- `currency` text default 'IDR'
- `created_at`, `updated_at`

### Phase 4: RLS Policies

All tables get RLS enabled. Key policies:

- **profiles**: Anyone can SELECT (public marketplace). Users can UPDATE own profile.
- **brand_profiles**: Brands can INSERT/UPDATE/SELECT own. Public SELECT for discovery.
- **creator_profiles**: Creators can INSERT/UPDATE own. Public SELECT (marketplace).
- **campaigns**: Brands CRUD own campaigns. Public SELECT for `is_public = true` or own.
- **campaign_applications**: Creators can INSERT/SELECT own. Brands can SELECT/UPDATE applications to their campaigns.
- **deliverables**: Creators can INSERT/UPDATE on own applications. Brands can SELECT/UPDATE on their campaign deliverables.
- **payments**: Brands can INSERT/UPDATE own campaign payments. Creators can SELECT own payments.

### Phase 5: Realtime

Enable realtime on `campaigns`, `deliverables`, and `payments`.

### Phase 6: Update Trigger & Functions

- Update `handle_new_user()` to match new profiles columns (`full_name` instead of `display_name`).
- Update `get_profile_id()` if needed.

### Phase 7: Code Updates

Files that need updating to match new schema:

1. **`src/contexts/AuthContext.tsx`** — Update profile fetching (field names changed: `display_name` → `full_name`, add `user_role`). Potentially read role from profiles instead of user_roles table.

2. **`src/pages/BrandDashboard.tsx`** — `brand_id` now references `brand_profiles.id` instead of `profiles.id`. Need to fetch brand_profile first.

3. **`src/pages/CreateCampaign.tsx`** — `brand_id` references brand_profiles. Add new fields (campaign_type, brief, budget_per_creator, required_deliverables, required_niche, min_followers, min_trust_tier, max_creators).

4. **`src/pages/CreatorDashboard.tsx`** — Query `creator_profiles` instead of `creators`. Field names changed.

5. **`src/pages/CreatorDiscovery.tsx`** — Query `creator_profiles` with join to `profiles`. Field names changed (niche is now array, separate follower counts).

6. **`src/pages/PublicCreators.tsx`** — Same changes as CreatorDiscovery.

7. **`src/pages/SelectRole.tsx`** — After role selection, also update `profiles.user_role`.

8. **`src/components/dashboard/DashboardLayout.tsx`** — `display_name` → `full_name`.

9. **`src/pages/Dashboard.tsx`** — May need updates depending on routing logic.

## Technical Details

### Migration SQL Summary

One migration will:
1. Create 4 new enums + alter `campaign_status` to add 'open' and 'in_progress'
2. Drop all 6 existing tables (CASCADE)
3. Recreate 8 tables with proper FKs, constraints, defaults
4. Add `updated_at` triggers on all tables
5. Enable RLS + create policies on all tables
6. Update `handle_new_user()` trigger function
7. Enable Realtime on campaigns, deliverables, payments

### Estimated Scope

- 1 large SQL migration
- ~8 frontend files updated
- AuthContext restructured to handle new profile shape

