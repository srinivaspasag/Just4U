// Products screen - re-exports from the main Products file
// The original monolith has been partially decomposed:
// - constants.ts: Size helpers, screen dimensions, route types
// - ComingSoonScreen.tsx: Standalone "coming soon" component
// - hooks/useProducts.ts: Data fetching hook (future extraction)
//
// The remaining components (TinderCard, ProductCardSwipe, CustomSwipeView, Products)
// are deeply coupled with shared refs, callbacks, and animated state. Full decomposition
// will happen during Phase 4 UI redesign when these are rebuilt with the design system.

export { default } from '../ProductsScreen';
export { cardHeight } from './constants';
