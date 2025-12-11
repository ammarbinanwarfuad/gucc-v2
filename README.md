# GUCC v2 - Green University Computer Club (New Architecture)

A complete rewrite of the GUCC website using Next.js 15, TypeScript, MongoDB, and modern web technologies.

## 🚀 Features

- **Next.js 15** with App Router and TypeScript
- **MongoDB** with Mongoose for data persistence
- **NextAuth** for authentication with role-based access control
- **Admin Panel** with superadmin and dynamic moderators
- **Cloudinary** for image management
- **Dual Blog System** - Custom blog posts + Hashnode integration
- **Tailwind CSS** + Radix UI components
- Public pages matching the original GUCC site design

## 📋 Prerequisites

- Node.js 18+ and npm
- MongoDB Atlas account (or local MongoDB)
- Cloudinary account (for image uploads)

## 🛠️ Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Variables

Create a `.env.local` file in the root directory:

```env
# MongoDB
MONGODB_URI=your_mongodb_connection_string

# NextAuth
NEXTAUTH_SECRET=generate_random_secret_here
NEXTAUTH_URL=http://localhost:3000

# Superadmin (for initial setup)
SUPERADMIN_EMAIL=admin@gucc.edu
SUPERADMIN_PASSWORD=your_secure_password

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Hashnode
HASHNODE_HOST=gucc.hashnode.dev
```

📄 See `env.example.txt` for a template.

### 3. Seed the Database

Populate MongoDB with existing data from JSON files:

```bash
npm run seed
```

Create the superadmin user:

```bash
npm run seed:superadmin
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Access Admin Panel

1. Navigate to [http://localhost:3000/auth/login](http://localhost:3000/auth/login)
2. Login with your superadmin credentials
3. You'll be redirected to [http://localhost:3000/admin](http://localhost:3000/admin)

## 📁 Project Structure

```
gucc-v2/
├── app/                      # Next.js App Router pages
│   ├── admin/               # Admin panel (protected)
│   ├── api/                 # API routes
│   │   └── auth/           # NextAuth configuration
│   ├── auth/               # Login/auth pages
│   ├── blog/               # Blog pages
│   ├── events/             # Events pages
│   ├── contests/           # Contests pages
│   └── ...                 # Other public pages
├── components/              # Reusable React components
├── lib/                     # Utilities and helpers
│   ├── auth/               # Auth helpers (roles, permissions)
│   ├── blog/               # Blog utilities (Hashnode)
│   └── db/                 # Database connection
├── models/                  # Mongoose schemas
│   ├── User.ts
│   ├── BlogPost.ts
│   ├── Event.ts
│   ├── Contest.ts
│   ├── Collaboration.ts
│   └── FormLink.ts
├── scripts/                 # Database seed scripts
├── data/                    # JSON data files (legacy)
└── public/                  # Static assets

```

## 🔐 User Roles

- **Superadmin**: Full access - can manage users, moderators, and all content
- **Moderator**: Can manage content (events, blog, contests, etc.) but cannot manage users

## 📝 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run seed` - Seed database with sample data
- `npm run seed:superadmin` - Create superadmin user

## 🎯 Next Steps

See `Planning.md` for the complete implementation roadmap and current status.

### Immediate TODO:
1. ✅ Database models created
2. ✅ NextAuth configured
3. ✅ Seed scripts ready
4. 🚧 Adapt public pages to use MongoDB
5. 🚧 Build admin CRUD interfaces
6. 🚧 Integrate Cloudinary uploads
7. 🚧 Merge custom + Hashnode blogs

## 📚 Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Database**: MongoDB + Mongoose
- **Auth**: NextAuth.js
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI
- **Media**: Cloudinary
- **Blog**: Hashnode GraphQL API
- **Deployment**: Vercel (recommended)

## 🤝 Contributing

This project follows the Green University Computer Club's development standards. For major changes, please discuss with the team first.

## 📄 License

This project is part of the Green University Computer Club initiative.
