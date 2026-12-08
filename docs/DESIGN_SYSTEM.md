# Visual design guide

Derived from six provided CoupleChat reference images. These values are approximate and will need physical-device QA.

## Colors and shape
Primary purple #7C3AED; dark purple #6D28D9; lavender #F3E8FF / #FAF5FF; pale pink #FCE7F3; verified green #16A34A; success surface #DCFCE7; warning red #E11D48; content #111827. Cards with 16–24px corners, pill CTAs, gradient headers, ample spacing and distinct shields/hearts.

## Reusable mobile components
SafeAreaScreen; GradientHeader; BottomNavigation; PrimaryButton; DangerButton; FormField; CircularAvatar; VerifiedBadge; CoupleCard; ProgressStepper; StatusBanner; ConversationRow; InvitationCard; SeparationCard; MenuItem; EmptyState; LoadingState.

## Layout and interaction
Normalize the inconsistent bottom-tabs/top-tabs seen in references. The screenshots are portrait compositions, not accurate screen dimensions. Support small screens, scrolling, keyboard and safe areas. User names, counts, dates and avatars must come from data rather than static screenshots.

## Variant requirements
Verification not-started/in-progress/pending/rejected/approved. Pairing single/invited/active/separation-pending/separated. Chat empty/loading/offline/send-failed. User blocked/reported. Accessible contrast, screen reader semantics, 44pt minimum touch target and dynamic type. Support internationalization/RTL if required.

Avoid unsubstantiated security and fidelity claims in the UI.