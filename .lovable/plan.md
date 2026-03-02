

## Landing Page Redesign — HourlyUGC-Inspired Clone for Giggo

### Reference Analysis
The uploaded image shows HourlyUGC's landing page with:
- **Light background** with green accent color and circular decorative elements
- Hero with bold typography + phone mockup images
- Stats bubbles (2,000+ brands, consistent work, $25-35+/hour, inclusive)
- "How it works?" step-by-step flow with numbered steps
- "Creator Perks" section with benefits grid
- Testimonials carousel
- Mobile app CTA section
- Full footer with links

### Plan

**1. Update Theme & CSS (`src/index.css`)**
- Add a `.light` / default light mode color scheme: white background, dark text, green (`hsl(152, 69%, 40%)`) as primary
- Add glassmorphism utilities: `.glass-card` with white/80 bg, blur, soft border
- Add decorative circle utility classes for the floating green circles seen in the reference
- Keep dark mode variables under `.dark` class

**2. Redesign Components (all in `src/components/`):**

| Component | Changes |
|---|---|
| `GiggoNavbar` | Light navbar with links: Home, About Us, How It Works, Are You A Brand?, Login, Sign Up (green pill). Add theme toggle + language switcher back. |
| `GiggoHero` | Bold headline: "No Followers? No Problem!" equivalent in Giggo context → "Zero Followers? **No Problem.**" with subtitle about earning by creating content. Green CTA button. Grid of creator photos below. Floating phone mockup. |
| `GiggoStats` | Replace grid with floating bubble/pill stats: "2,000+ Brands", "Consistent Work", "$25-35+/hour" equivalent (Rp-based), "Inclusive — 0 Experience Required". Circular green decorative elements. |
| `GiggoFeatures` | "Earning has never been easier" section with 4 feature cards in a 2x2 layout with icons and glassmorphism cards |
| `GiggoHowItWorks` | "How it works?" — numbered steps (Browse jobs → Check messages → Film → Get paid) with a phone mockup on the right side |
| `GiggoMobile` (rename to `GiggoCreatorPerks`) | "Creator Perks?" section — benefits like Free Products, Extra Earnings, For Both Experienced and Inexperienced |
| `GiggoMediaKit` (rename to `GiggoTestimonials`) | "Hear from Our Creators" — testimonial cards with photos |
| `GiggoCTA` | Mobile app download CTA with phone mockup, green gradient background |
| `GiggoFooter` | Full footer with column links (Company, Socials), app store badges, copyright |

**3. Create new translation files (`src/i18n/locales/id/landing.json` + `en/landing.json`)**
- All new copy in both languages
- Re-integrate `useTranslation` in every component

**4. Recreate missing components:**
- `src/components/LanguageSwitcher.tsx` — ID/EN pill toggle
- `src/components/ThemeToggle.tsx` — Sun/Moon icon toggle
- `src/i18n/index.ts` — i18next initialization

**5. Styling approach:**
- Primary: emerald/green (`#10B981` range)
- Background: clean white with soft gray sections
- Glassmorphism cards: `bg-white/70 backdrop-blur-xl border border-white/20 shadow-xl`
- Decorative floating green circles with opacity behind sections
- Rounded, premium feel with generous spacing

**6. Files to create/modify:**
- **Create:** `src/i18n/index.ts`, `src/i18n/locales/id/landing.json`, `src/i18n/locales/en/landing.json`, `src/components/LanguageSwitcher.tsx`, `src/components/ThemeToggle.tsx`, `src/components/GiggoCreatorPerks.tsx`, `src/components/GiggoTestimonials.tsx`
- **Rewrite:** `GiggoNavbar`, `GiggoHero`, `GiggoStats`, `GiggoFeatures`, `GiggoHowItWorks`, `GiggoCTA`, `GiggoFooter`, `src/index.css`, `src/pages/Index.tsx`
- **Remove:** `GiggoMobile.tsx`, `GiggoMediaKit.tsx` (replaced by new components)

