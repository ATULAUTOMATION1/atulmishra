# AtulAutomation - AI Marketing Automation Agency Platform

All-in-one AI Automation Marketing Agency Platform for SMBs (restaurants, retail, local services).

## Features

- **CRM** - Contact management, lead tracking, tagging, and customer lifecycle management
- **WhatsApp Automation** - WhatsApp Business API integration with unified inbox
- **Chatbot Builder** - Visual rule-based chatbot flow builder
- **Sentiment Analysis** - Social media brand monitoring and sentiment tracking

## Tech Stack

### Backend
- **Runtime**: Node.js 20+
- **Framework**: NestJS
- **Database**: PostgreSQL 16
- **ORM**: Prisma
- **Auth**: JWT with Passport

### Frontend
- **Framework**: Next.js 14
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI + shadcn/ui
- **State**: Zustand

### Infrastructure
- **Containerization**: Docker Compose
- **Monorepo**: Turborepo

## Project Structure

```
.
├── apps/
│   ├── api/                 # NestJS backend API
│   │   ├── prisma/          # Database schema
│   │   └── src/
│   │       ├── common/      # Shared utilities
│   │       └── modules/     # Feature modules
│   │           ├── auth/
│   │           ├── contacts/
│   │           ├── conversations/
│   │           ├── chatbot/
│   │           ├── whatsapp/
│   │           └── sentiment/
│   └── web/                 # Next.js frontend
│       └── src/
│           ├── app/         # App router pages
│           └── components/  # UI components
├── packages/
│   └── shared/              # Shared types and utilities
└── docker-compose.yml
```

## Getting Started

### Prerequisites

- Node.js 20+
- Docker and Docker Compose
- npm 10+

### Development Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/ATULAUTOMATION1/atulmishra.git
   cd atulmishra
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start database services**
   ```bash
   docker compose up -d postgres redis
   ```

4. **Configure environment variables**
   ```bash
   # Copy example env file
   cp apps/api/.env.example apps/api/.env
   
   # Edit with your values
   nano apps/api/.env
   ```

5. **Run database migrations**
   ```bash
   npm run db:migrate
   ```

6. **Start development servers**
   ```bash
   npm run dev
   ```

   This starts:
   - API: http://localhost:4000
   - Web: http://localhost:3000
   - API Docs: http://localhost:4000/docs

### Environment Variables

#### API (apps/api/.env)

| Variable | Description | Default |
|----------|-------------|---------|
| DATABASE_URL | PostgreSQL connection string | - |
| JWT_SECRET | Secret for JWT signing | - |
| JWT_REFRESH_SECRET | Secret for refresh tokens | - |
| PORT | API server port | 4000 |
| CORS_ORIGIN | Allowed CORS origins | http://localhost:3000 |

#### WhatsApp Integration (optional)

| Variable | Description |
|----------|-------------|
| WHATSAPP_ACCESS_TOKEN | Meta Cloud API access token |
| WHATSAPP_PHONE_NUMBER_ID | WhatsApp phone number ID |
| WHATSAPP_BUSINESS_ID | WhatsApp Business Account ID |
| WHATSAPP_WEBHOOK_VERIFY_TOKEN | Webhook verification token |

## API Documentation

API documentation is available at `/docs` when running the API server.

### Main Endpoints

- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login
- `GET /api/v1/auth/me` - Get current user
- `GET /api/v1/contacts` - List contacts
- `POST /api/v1/contacts` - Create contact
- `GET /api/v1/organizations/current` - Get organization details

## Development

### Available Scripts

```bash
# Start all apps in development mode
npm run dev

# Build all apps
npm run build

# Run linting
npm run lint

# Run tests
npm run test

# Database operations
npm run db:migrate    # Run migrations
npm run db:generate   # Generate Prisma client
```

### Adding a New Module

1. Create module folder in `apps/api/src/modules/`
2. Create service, controller, and module files
3. Add module to `app.module.ts`
4. Update shared types in `packages/shared/`

## Deployment

### Using Docker

```bash
# Build and run all services
docker compose --profile production up -d
```

### Manual Deployment

1. Build the applications:
   ```bash
   npm run build
   ```

2. Deploy API:
   ```bash
   cd apps/api
   npm run start:prod
   ```

3. Deploy Web:
   ```bash
   cd apps/web
   npm run start
   ```

## Roadmap

- [x] Phase 1: Foundation (Auth, Organizations, Base Structure)
- [ ] Phase 2: CRM Core (Contacts, Tags, Activities)
- [ ] Phase 3: WhatsApp Integration (Webhook, Inbox, Messaging)
- [ ] Phase 4: Chatbot Builder (Flow Editor, Execution Engine)
- [ ] Phase 5: Sentiment Analysis (Data Collection, Analysis, Reports)
- [ ] Phase 6: Polish & Launch (Onboarding, Billing, Documentation)

## License

MIT

## Support

For support, contact: support@atulautomation.com
