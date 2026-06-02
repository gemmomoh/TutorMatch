# Project Structure

## `src/`
| File/Folder | Purpose |
|-------------|---------|
| `main.tsx` | App entry point, mounts React |
| `App.tsx` | Root component, router setup |
| `App.css` / `index.css` | Global styles |
| `lib/firebase.ts` | Firebase client init (auth, Firestore, storage) |
| `lib/api.ts` | All HTTP calls to the backend server |
| `lib/utils.ts` | Shared helper functions |
| `contexts/AuthContext.tsx` | Auth state provider (current user, login/logout) |
| `layouts/Layout.tsx` | Shared page wrapper (Nav, Footer) |
| `types/index.ts` | Shared TypeScript types |
| `data/` | Static/mock data: categories, mock lessons, mock tutor data |
| `assets/` | Images and SVGs |
| `components/` | Reusable UI pieces (Nav, Footer, cards, modals, carousels) |
| `pages/` | One file per route — see below |

### `src/pages/`
| File | Route purpose |
|------|--------------|
| `HomePage.tsx` | Landing page |
| `AuthPage.tsx` | Login / sign-up |
| `DashboardPage.tsx` | Student dashboard |
| `TutorDashboardPage.tsx` | Tutor dashboard |
| `ProfilePage.tsx` | Student profile settings |
| `TutorProfilePage.tsx` | Tutor profile settings |
| `TutorPublicProfilePage.tsx` | Public-facing tutor profile |
| `BecomeTutorPage.tsx` | Tutor onboarding / application |
| `CategoryPage.tsx` | Browse lessons by category |
| `LessonPage.tsx` | Single lesson detail |
| `BookingsPage.tsx` | Student bookings list |
| `MessagesPage.tsx` | Chat / messaging |
| `WalletPage.tsx` | Wallet balance & actions |
| `FundWalletPage.tsx` | Add funds flow |
| `PayPage.tsx` | Checkout / payment |
| `TransactionHistoryPage.tsx` | Past transactions |
| `AdminPage.tsx` | Admin panel (tutor verification queue) |

## `server/src/`
| File/Folder | Purpose |
|-------------|---------|
| `index.ts` | Express app entry point |
| `config/db.ts` | MongoDB connection |
| `config/firebaseAdmin.ts` | Firebase Admin SDK init (server-side auth verification) |
| `middleware/errorHandler.ts` | Global error handler |
| `models/` | Mongoose schemas: `User`, `TutorProfile`, `Lesson`, `Booking`, `Review`, `Transaction`, `Message` |
| `routes/` | Route definitions — each file maps to a feature (`auth`, `lessons`, `bookings`, `wallet`, `messages`, `reviews`, `tutor`, `upload`, `stats`) |
| `controllers/` | Route handler logic (kept separate from route definitions) |
