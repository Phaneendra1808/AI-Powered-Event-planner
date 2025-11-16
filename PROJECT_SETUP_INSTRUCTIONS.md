# AI Event Planner - Complete Setup & Run Instructions

## 📋 Project Analysis Summary

This is an **AI-Personalized Event Planner** application built with:
- **Frontend**: React 19 + Vite
- **UI Framework**: Material-UI (MUI)
- **Backend**: Supabase (PostgreSQL + Auth + Realtime)
- **AI Features**: OpenAI API integration
- **Routing**: React Router v6
- **Forms**: React Hook Form

### Key Features:
- Multi-role authentication (User, Vendor, Admin)
- Event creation and management
- Vendor marketplace
- AI-powered event suggestions and chatbot
- Budget planning and tracking
- Guest management
- Payment processing integration
- Real-time notifications

## 🚨 Current Issues & Required Modifications

### 1. Missing Environment Variables
**Issue**: No `.env` file exists in the project.
**Solution**: Create a `.env` file in the root directory with the following content:

```env
# Supabase Configuration
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# OpenAI Configuration (Optional - for AI features)
VITE_OPENAI_API_KEY=your_openai_api_key_here
```

### 2. Application Running in Demo Mode
**Status**: The app currently runs in "demo mode" with mock data, allowing basic UI exploration without database setup.
**Note**: Full functionality requires Supabase database configuration.

## 📦 Prerequisites

1. **Node.js**: Version 18.x or higher
2. **npm**: Version 9.x or higher (comes with Node.js)
3. **Supabase Account**: Free tier is sufficient (https://supabase.com)
4. **OpenAI API Key** (Optional): For AI features (https://platform.openai.com)

## 🚀 Step-by-Step Setup Instructions

### Step 1: Install Dependencies

Open PowerShell in the project directory and run:

```powershell
npm install
```

This will install all required packages listed in `package.json`.

### Step 2: Create Environment Configuration

1. Create a new file named `.env` in the root directory
2. Add the configuration shown above
3. Keep this file for now with placeholder values

### Step 3: Set Up Supabase (For Full Functionality)

#### 3.1 Create Supabase Project
1. Go to https://supabase.com and sign up/login
2. Click "New Project"
3. Fill in:
   - Project name: "ai-event-planner"
   - Database password: (save this securely)
   - Region: Choose closest to you
4. Wait for project to be created (2-3 minutes)

#### 3.2 Get Your Credentials
1. Go to Project Settings > API
2. Copy:
   - Project URL → paste in `.env` as `VITE_SUPABASE_URL`
   - Anon/Public key → paste in `.env` as `VITE_SUPABASE_ANON_KEY`

#### 3.3 Set Up Database Tables
1. In Supabase Dashboard, go to SQL Editor
2. Run the following SQL files in order:
   
   **First - Essential Tables:**
   - Copy contents from `src/lib/supabase-essential-schema.sql`
   - Paste in SQL Editor and run

   **Second - Main Schema:**
   - Copy contents from `src/lib/supabase-schema.sql`
   - Paste in SQL Editor and run

   **Third - Additional Features:**
   - Copy contents from `src/lib/supabase-schema-additions.sql`
   - Paste in SQL Editor and run

#### 3.4 Create Admin User (Optional)
If you want admin access:
1. Run the SQL from `create_admin_user.sql`
2. Default admin credentials will be:
   - Email: admin@ai.com
   - Password: (set in the SQL file)

### Step 4: Set Up OpenAI (Optional - For AI Features)

1. Go to https://platform.openai.com/api-keys
2. Create an API key
3. Add to `.env` file as `VITE_OPENAI_API_KEY`

## 🏃 Running the Application

### Development Mode

In PowerShell, from the project root directory:

```powershell
npm run dev
```

The application will start on http://localhost:5173

### Production Build

To create an optimized production build:

```powershell
npm run build
```

To preview the production build locally:

```powershell
npm run preview
```

## 🧪 Testing the Application

### Without Database (Demo Mode)
1. Start the app with `npm run dev`
2. Navigate to http://localhost:5173
3. You can explore the UI but features will be limited
4. Authentication will work with mock data

### With Database (Full Mode)
1. Ensure Supabase is configured
2. Start the app with `npm run dev`
3. Test user registration:
   - Go to /register
   - Create accounts with different roles (user, vendor)
4. Test login functionality
5. Test features:
   - Create events
   - Search vendors
   - Use AI suggestions (if OpenAI is configured)

## 📱 Application Structure

### User Roles & Dashboards

1. **Regular User** (`/user/dashboard`)
   - Create and manage events
   - Search and book vendors
   - Manage budget and guests
   - Access AI event assistant

2. **Vendor** (`/vendor/dashboard`)
   - Manage services and pricing
   - View bookings
   - Access AI-suggested leads
   - Manage reviews

3. **Admin** (`/admin/dashboard`)
   - Manage all users and vendors
   - System settings
   - Database setup tools
   - AI optimization dashboard

## 🔧 Common Issues & Solutions

### Issue 1: "relation 'public.profiles' does not exist"
**Solution**: Run the SQL files in Supabase as described in Step 3.3

### Issue 2: "Supabase credentials are missing"
**Solution**: Ensure `.env` file exists with correct credentials

### Issue 3: "429 Too Many Requests" during signup
**Solution**: Wait a few seconds between signup attempts

### Issue 4: Email confirmation not working
**Solution**: 
1. Check spam folder
2. In Supabase Dashboard > Authentication > Settings
3. Ensure email confirmations are enabled

### Issue 5: AI features not working
**Solution**: Ensure OpenAI API key is valid and has credits

## 🌐 Deployment Options

### Vercel
```bash
npm run build
vercel deploy
```

### Netlify
```bash
npm run build
netlify deploy --dir=dist
```

### Traditional Hosting
1. Run `npm run build`
2. Upload contents of `dist` folder to your web server
3. Configure server to serve index.html for all routes

## 📊 Database Schema Overview

- **profiles**: User profiles linked to auth
- **vendors**: Vendor business information
- **events**: User-created events
- **vendor_services**: Services offered by vendors
- **bookings**: Event-vendor bookings
- **guests**: Event guest lists
- **budgets**: Event budget tracking
- **notifications**: Real-time notifications
- **ai_recommendations**: AI-generated suggestions

## 🔒 Security Notes

1. Never commit `.env` file to version control
2. Use Row Level Security (RLS) in Supabase
3. Validate all user inputs
4. Keep API keys secure
5. Regular security audits recommended

## 📞 Support & Resources

- **Supabase Docs**: https://supabase.com/docs
- **React Docs**: https://react.dev
- **Material-UI Docs**: https://mui.com
- **Vite Docs**: https://vitejs.dev

## ✅ Quick Checklist

- [ ] Node.js installed
- [ ] Dependencies installed (`npm install`)
- [ ] `.env` file created
- [ ] Supabase project created
- [ ] Database tables configured
- [ ] Application running (`npm run dev`)
- [ ] Test user created
- [ ] Basic functionality verified

---

**Note**: This application is currently configured to work in a hybrid mode - it can run without the database for UI exploration, but requires Supabase setup for full functionality.
