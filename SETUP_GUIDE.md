# Ripple - Community Help Exchange Setup Guide

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn

## Installation

1. Install dependencies for both backend and frontend:

```bash
npm run install:all
```

Or install separately:

```bash
cd backend && npm install
cd ../frontend && npm install
```

## Running the Application

### Option 1: Run both servers concurrently (Recommended for development)

```bash
# In the root directory
npm run dev:backend  # Terminal 1 - Runs backend on port 5000
npm run dev:frontend # Terminal 2 - Runs frontend on port 3000
```

### Option 2: Run individually

**Backend:**
```bash
cd backend
npm run dev
```

**Frontend:**
```bash
cd frontend
npm run dev
```

## Environment Variables

### Backend (.env)

A `.env` file should exist in the `backend/` directory with the following:

```env
PORT=5000
JWT_SECRET=ripple-secret-key-change-in-production
NODE_ENV=development
```

⚠️ **Important**: The `.env` file is gitignored and must be created manually if missing.

## Application Features

### 1. User Authentication
- Registration with name, email, password, and city
- Login with email and password
- JWT-based authentication
- Persistent sessions via localStorage

### 2. Help Requests
- Create help requests with title, description, skill needed, hours, and location
- Choose between Normal Request and SOS/Urgent
- Browse all open requests
- Filter by type (All, Normal, SOS)
- Search by skill, title, or location

### 3. Request Lifecycle
- **Open**: Request is visible to all users
- **Accepted**: A helper has accepted the request
- **Completed**: Both parties have confirmed completion

### 4. Accepting Requests
- Click "Help Out" on any open request (not your own)
- Request status changes to "Accepted"
- Both parties must click "Mark Done ✓" to complete

### 5. Pay It Forward System
- New users start with 5 free hours
- When you receive help and complete the request, you get a "Pay It Forward" badge
- You must help someone else before posting another request
- This creates a chain of helping

### 6. Leaderboard
- Weekly leaderboard of top helpers
- Ranked by hours given and chain size
- Resets every Monday
- Shows your current rank if not in top 10

### 7. Profile
- Edit your name, city, photo URL
- Add skills you offer and need
- View your hours earned and spent
- See your help chain visualization
- Track how many people you've helped

### 8. Help Chain Visualizer
- Interactive D3.js visualization of your help chain
- Shows how your help has rippled through the community
- Drag nodes to rearrange the visualization
- Hover over nodes for details

## Troubleshooting

### Backend won't start

**Issue:** `Error: JWT_SECRET is not defined`

**Solution:** Create a `.env` file in the `backend/` directory with the JWT_SECRET variable.

**Issue:** `MongoDB connection error`

**Solution:** The application uses mongodb-memory-server which creates an in-memory database. Make sure all dependencies are installed:
```bash
cd backend && npm install
```

### Frontend shows "Network Error" or API calls fail

**Issue:** API calls returning network errors

**Solution:** Make sure both servers are running:
- Backend should be running on http://localhost:5000
- Frontend should be running on http://localhost:3000

**Issue:** CORS errors

**Solution:** Check the backend CORS configuration in `backend/server.js`. It should allow requests from `http://localhost:3000`.

### Login/Registration not working

**Issue:** "Not authorized, no token provided" error

**Solution:** Check browser console for API errors. Make sure the backend is running and responding correctly.

**Issue:** Token not being saved

**Solution:** Check browser localStorage for `ripple_token`. If not present, check the API response in the network tab.

### Can't create requests

**Issue:** "Insufficient hours balance" error

**Solution:** New users start with 5 hours. If you've used them all, you need to help others to earn more hours.

**Issue:** Request form not submitting

**Solution:** Make sure all required fields are filled (title, description, skill needed, hours, location).

### Chain Visualizer not showing

**Issue:** Chain visualization not loading

**Solution:** Check browser console for errors. This requires d3 to be installed:
```bash
cd frontend && npm install d3
```

**Issue:** No data in chain visualization

**Solution:** The chain visualizer only shows data after you've completed help requests. Start by helping someone!

### Leaderboard not loading

**Issue:** Leaderboard showing "Loading..." forever

**Solution:** Check the backend console for errors. The leaderboard route requires authentication.

## Development Tips

1. **Backend logs**: Check the terminal running the backend for error messages
2. **Frontend logs**: Open browser DevTools (F12) and check the Console tab
3. **Network tab**: Use the Network tab in DevTools to see API requests and responses
4. **Clear localStorage**: If you encounter persistent issues, clear localStorage:
   ```javascript
   localStorage.clear()
   ```

## Production Deployment

When deploying to production:

1. **Change JWT_SECRET**: Use a strong, randomly generated secret
2. **Use real MongoDB**: Replace mongodb-memory-server with a real MongoDB instance
3. **Set NODE_ENV=production**: Enable production optimizations
4. **Build frontend**: Run `npm run build:frontend` to create optimized production build
5. **Configure CORS**: Update CORS origin to your production domain
6. **Set secure cookies**: If using cookie-based auth, set secure and httpOnly flags

## Common Issues and Solutions

### Issue: "Cannot read property of undefined"
**Cause**: Component trying to access data before it's loaded
**Solution**: Add loading states or conditional rendering

### Issue: "Too many re-renders"
**Cause**: State update in useEffect without proper dependencies
**Solution**: Check useEffect dependency arrays and ensure state updates are not triggering infinite loops

### Issue: Data not updating after actions
**Cause**: State not being refreshed after API calls
**Solution**: Use the `refreshUser()` function from AuthContext after actions that modify user data

### Issue: Chain visualizer not working
**Cause**: d3.js not properly imported or container not ready
**Solution**: Ensure d3 is installed and the component is mounted before accessing the SVG ref

## Support

For issues or questions:
1. Check the browser console for error messages
2. Check the backend terminal for error messages
3. Verify all environment variables are set correctly
4. Ensure both servers are running
5. Clear browser cache and localStorage

## License

ISC
