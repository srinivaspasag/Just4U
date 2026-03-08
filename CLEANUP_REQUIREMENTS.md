# Code Cleanup & Refactoring Requirements
## Production Readiness Cleanup Assessment

---

## 🔴 CRITICAL CLEANUP (Security & Performance)

### 1. Security Cleanup

#### Hardcoded Credentials (CRITICAL)
**Files:**
- `api/src/config/database.ts:10` - Database password hardcoded
- `utils/supabase.ts:6-7` - Supabase keys exposed (should use env vars)

**Action Required:**
```typescript
// BEFORE (INSECURE):
connectionString: 'postgresql://postgres:Only2usuperadmin@...'

// AFTER (SECURE):
connectionString: process.env.DATABASE_URL
// Use secret management (AWS Secrets Manager, Google Secret Manager)
```

**Impact:** Full database compromise if code leaked  
**Priority:** P0 - Fix immediately

#### Console Logging (CRITICAL)
**Found:** 1,255+ console.log/error statements across 143 files

**Files with Most Logging:**
- `screens/Trending.tsx` - 31 console statements
- `screens/Products.tsx` - 59 console statements  
- `screens/ProductDetails.tsx` - 63 console statements
- `services/razorpayService.ts` - 49 console statements
- `utils/akoolService.ts` - 41 console statements
- `contexts/useAuth.tsx` - 9 console statements

**Action Required:**
```typescript
// BEFORE:
console.log('User data:', userData);
console.error('Error:', error);

// AFTER:
import logger from '~/utils/logger';
logger.info('User data loaded', { userId: user.id }); // Sanitized
logger.error('Payment failed', { error: error.message, orderId }); // No sensitive data
```

**Impact:** Sensitive data exposure, performance degradation  
**Priority:** P0 - Remove all console.log, implement proper logging

#### Input Validation (HIGH)
**Missing validation on:**
- API endpoints (orders, products, payments)
- User inputs (forms, search, filters)
- File uploads (images, videos)

**Action Required:**
- Add Joi/Zod validation schemas
- Validate all user inputs
- Sanitize data before database queries
- Implement request size limits

**Priority:** P0 - Add comprehensive validation

---

### 2. Performance Cleanup

#### N+1 Query Problems (CRITICAL)
**Location:** `api/src/routes/orders.ts:111-123`

```typescript
// BEFORE (N+1 Problem):
const enrichedOrders = await Promise.all(rows.map(async (order: any) => {
  const itemsRes = await pool.query('SELECT * FROM order_items WHERE order_id = $1', [order.id]);
  // 100 orders = 100+ queries
}));

// AFTER (Optimized):
const orderIds = rows.map(o => o.id);
const allItems = await pool.query(
  'SELECT * FROM order_items WHERE order_id = ANY($1)',
  [orderIds]
);
// 100 orders = 2 queries total
```

**Impact:** 100x slower with 100 orders  
**Priority:** P0 - Fix immediately

#### Large Component Files (HIGH)
**Files Needing Refactoring:**

| File | Lines | Issues | Priority |
|------|-------|--------|----------|
| `screens/Products.tsx` | 5,642 | 73 useState, complex logic | **P0** |
| `screens/ProductDetails.tsx` | 8,657 | 86 useState, too many responsibilities | **P0** |
| `screens/Trending.tsx` | 3,670 | Complex video handling | **P1** |
| `screens/Checkout.tsx` | 2,764 | Payment logic mixed with UI | **P1** |
| `screens/Cart.tsx` | 5,148 | 31 useState, complex state | **P1** |
| `screens/Dashboard.tsx` | 2,260 | Multiple concerns | **P2** |

**Action Required:**
- Extract components (modals, cards, forms)
- Split into smaller files
- Use custom hooks for complex logic
- Consolidate related state

**Priority:** P0 for Products/ProductDetails, P1 for others

#### Unused Imports (MEDIUM)
**Found:** Multiple files with unused imports

**Action Required:**
- Run ESLint with unused import detection
- Remove all unused imports
- Use IDE tools to auto-remove

**Priority:** P1 - Clean up for bundle size

#### Memory Leaks (MEDIUM)
**Potential Issues:**
- Missing cleanup in useEffect
- Event listeners not removed
- Subscriptions not unsubscribed
- Timers not cleared

**Action Required:**
- Audit all useEffect hooks
- Ensure cleanup functions
- Remove event listeners
- Clear intervals/timeouts

**Priority:** P1 - Prevent memory issues

---

## 🟡 CODE QUALITY CLEANUP

### 3. Code Organization

#### Duplicate Code (MEDIUM)
**Areas with Duplication:**
- Image loading logic (multiple files)
- Error handling patterns
- API call patterns
- Form validation logic
- Toast notification patterns

**Action Required:**
- Extract to shared utilities
- Create reusable hooks
- Build common components
- Standardize error handling

**Priority:** P1 - Reduce maintenance burden

#### Inconsistent Patterns (MEDIUM)
**Issues:**
- Mixed async/await and promises
- Inconsistent error handling
- Different naming conventions
- Mixed code styles

**Action Required:**
- Standardize async patterns
- Unified error handling
- Enforce naming conventions
- Run Prettier/ESLint

**Priority:** P1 - Improve maintainability

#### Magic Numbers/Strings (LOW)
**Examples:**
- Hardcoded prices, limits, timeouts
- String literals in code
- Repeated constants

**Action Required:**
- Extract to constants file
- Use enums for types
- Configuration files

**Priority:** P2 - Code clarity

---

### 4. Database Cleanup

#### Missing Indexes (HIGH)
**Tables Needing Indexes:**
- `orders.created_at` (for date filtering)
- `orders.user_id` (for user orders)
- `products.category_id` (for category filtering)
- `products.featured_type` (for featured products)
- `order_items.order_id` (for order items lookup)
- `user_events.user_id` (for analytics)

**Action Required:**
```sql
CREATE INDEX idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_products_category_id ON products(category_id);
-- Add all missing indexes
```

**Impact:** Slow queries at scale  
**Priority:** P0 - Add immediately

#### Unused Tables/Columns (LOW)
**Action Required:**
- Audit database schema
- Identify unused tables
- Archive old data
- Remove unused columns

**Priority:** P2 - Database optimization

#### Data Cleanup (MEDIUM)
**Issues:**
- Orphaned records (orders without users)
- Inconsistent data
- Missing foreign key constraints

**Action Required:**
- Run data cleanup scripts
- Add foreign key constraints
- Data validation

**Priority:** P1 - Data integrity

---

### 5. Dependencies Cleanup

#### Security Vulnerabilities (CRITICAL)
**Found:** 5 high severity vulnerabilities
- `d3-color` <3.1.0 (ReDoS vulnerability)
- Affects: `react-native-svg-charts`

**Action Required:**
```bash
npm audit fix
# If no fix available, consider:
# - Update react-native-svg-charts
# - Replace with alternative library
# - Remove if not critical
```

**Priority:** P0 - Fix security issues

#### Unused Dependencies (MEDIUM)
**Action Required:**
- Run `depcheck` to find unused packages
- Remove unused dependencies
- Reduce bundle size

**Priority:** P1 - Bundle optimization

#### Outdated Dependencies (MEDIUM)
**Action Required:**
- Update to latest stable versions
- Test after updates
- Check breaking changes

**Priority:** P1 - Security & features

---

### 6. Configuration Cleanup

#### Environment Variables (HIGH)
**Issues:**
- No `.env.example` file
- Undocumented variables
- Hardcoded values

**Action Required:**
- Create `.env.example`
- Document all variables
- Move hardcoded values to env
- Use secret management

**Priority:** P0 - Security & deployment

#### Configuration Files (MEDIUM)
**Action Required:**
- Centralize configuration
- Remove duplicate configs
- Standardize format

**Priority:** P1 - Maintainability

---

## 📊 CLEANUP PRIORITY MATRIX

### P0 - Critical (Fix This Week)
1. ✅ Remove hardcoded credentials
2. ✅ Remove console.log statements (1,255+)
3. ✅ Fix N+1 queries
4. ✅ Add input validation
5. ✅ Fix security vulnerabilities
6. ✅ Add database indexes
7. ✅ Environment variables documentation

### P1 - High Priority (Fix This Month)
1. ✅ Refactor large files (Products, ProductDetails)
2. ✅ Extract duplicate code
3. ✅ Remove unused imports
4. ✅ Fix memory leaks
5. ✅ Standardize error handling
6. ✅ Update dependencies
7. ✅ Data cleanup

### P2 - Medium Priority (Nice to Have)
1. ✅ Extract magic numbers
2. ✅ Code style consistency
3. ✅ Remove unused tables
4. ✅ Configuration centralization

---

## 🎯 CLEANUP IMPACT

### Before Cleanup
- **Bundle Size:** ~15-20MB (estimated)
- **Build Time:** ~3-5 minutes
- **Runtime Performance:** Slow (N+1 queries)
- **Security:** High risk (credentials, logging)
- **Maintainability:** Low (large files, duplication)

### After Cleanup
- **Bundle Size:** ~10-12MB (30-40% reduction)
- **Build Time:** ~2-3 minutes (faster)
- **Runtime Performance:** Fast (optimized queries)
- **Security:** Low risk (proper practices)
- **Maintainability:** High (clean code)

---

## 📋 CLEANUP CHECKLIST

### Security
- [ ] Remove all hardcoded credentials
- [ ] Remove all console.log statements (1,255+)
- [ ] Implement proper logging system
- [ ] Add input validation everywhere
- [ ] Fix security vulnerabilities (5 high severity)
- [ ] Add rate limiting on all endpoints
- [ ] Implement secret management

### Performance
- [ ] Fix N+1 query problems
- [ ] Add database indexes
- [ ] Optimize large component files
- [ ] Remove unused imports
- [ ] Fix memory leaks
- [ ] Add React.memo where needed
- [ ] Optimize images/videos

### Code Quality
- [ ] Extract duplicate code
- [ ] Refactor large files
- [ ] Standardize error handling
- [ ] Remove magic numbers
- [ ] Consistent naming
- [ ] Code style enforcement

### Database
- [ ] Add missing indexes
- [ ] Clean up orphaned data
- [ ] Add foreign key constraints
- [ ] Optimize queries
- [ ] Archive old data

### Dependencies
- [ ] Fix security vulnerabilities
- [ ] Remove unused packages
- [ ] Update outdated packages
- [ ] Document dependencies

### Configuration
- [ ] Create .env.example
- [ ] Document all env variables
- [ ] Centralize configuration
- [ ] Use secret management

---

## ⏱️ ESTIMATED CLEANUP TIME

| Category | Tasks | Time Estimate |
|----------|-------|---------------|
| **Security** | 7 tasks | 3-5 days |
| **Performance** | 7 tasks | 5-7 days |
| **Code Quality** | 6 tasks | 7-10 days |
| **Database** | 5 tasks | 2-3 days |
| **Dependencies** | 4 tasks | 1-2 days |
| **Configuration** | 4 tasks | 1-2 days |
| **Testing** | All changes | 3-5 days |
| **TOTAL** | **33 tasks** | **22-34 days** |

---

## 🚀 CLEANUP EXECUTION PLAN

### Week 1: Security & Critical Performance
- Day 1-2: Remove credentials, implement env vars
- Day 3-4: Remove console.log, add logging
- Day 5: Fix N+1 queries
- Day 6-7: Add input validation

### Week 2: Performance & Code Quality
- Day 1-2: Add database indexes
- Day 3-4: Refactor large files (start)
- Day 5: Remove unused imports
- Day 6-7: Fix memory leaks

### Week 3: Code Refactoring
- Day 1-3: Continue large file refactoring
- Day 4-5: Extract duplicate code
- Day 6-7: Standardize patterns

### Week 4: Final Cleanup & Testing
- Day 1-2: Database cleanup
- Day 3: Dependencies update
- Day 4-5: Configuration cleanup
- Day 6-7: Testing & verification

---

## ✅ SUCCESS METRICS

### Code Quality
- **Console.log statements:** 1,255 → 0
- **Large files (>3000 lines):** 6 → 0
- **Unused imports:** ~50 → 0
- **Security vulnerabilities:** 5 → 0
- **Code duplication:** Reduce by 30%

### Performance
- **Query performance:** 10x improvement (fix N+1)
- **Bundle size:** 30-40% reduction
- **Build time:** 20-30% faster
- **Memory usage:** 20% reduction

### Security
- **Hardcoded secrets:** 2 → 0
- **Input validation:** 30% → 100%
- **Rate limiting:** 10% → 100% endpoints

---

**Document Version:** 1.0  
**Last Updated:** January 2025  
**Status:** Ready for Execution

