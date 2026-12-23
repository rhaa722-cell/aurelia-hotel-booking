# Aurelia Hotel - Booking Web App

A frontend for a hotel booking platform. Guests search and book rooms, receptionists manage check-ins, and admins see analytics. The backend is simulated in the browser with MSW (Mock Service Worker), so the deployed site needs no server.

**Live demo:** _add your Vercel link here_

## Tech stack
React (Vite), Tailwind CSS, React Router, Zustand, TanStack Query, React Hook Form + Zod, MSW

## Demo accounts
| Role | Email | Password |
|------|-------|----------|
| Guest | guest@demo.com | guest123 |
| Receptionist | reception@demo.com | reception123 |
| Admin | admin@demo.com | admin123 |

## Setup
1. `npm install`
2. `npx msw init public/ --save` (creates the mock service worker file)
3. `npm run dev`
4. Build: `npm run build`

## Progress
- [x] Stage 1: project setup, mock API, login/signup, roles, protected routes, room list
- [ ] Stage 2: search and filters, room details gallery, booking and live price
- [ ] Stage 3: My Bookings, receptionist panel, admin charts
- [ ] Stage 4: dark mode polish, PDF invoice, accessibility, bonus features
- [ ] Stage 5: tests, deployment, Lighthouse, case study

## Folder structure
```
src/
  api/         fetch wrapper
  components/  reusable UI (Navbar, RoomCard, ProtectedRoute, ...)
  hooks/       data fetching hooks
  mocks/       MSW handlers and mock data
  pages/       one file per page
  store/       Zustand stores (auth, theme, toasts)
```
