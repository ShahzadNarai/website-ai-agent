# Project Context: Dexter AI Website Builder

## Overview
This is a Next.js application that implements "Dexter AI", an AI-powered website builder. Users can create complete websites through a conversational interface without coding.

## Architecture
- **Framework**: Next.js with TypeScript
- **AI Integration**: Uses Groq AI for generating website content and feature suggestions
- **State Management**: React state with localStorage persistence for previews
- **API Routes**: Two main endpoints:
  - `/api/builder-agent`: Handles chat interactions and page suggestions
  - `/api/builder-preview`: Generates HTML pages based on user specifications

## Key Features
1. **Conversational Builder**: Chat-based interface for website specification
2. **Website Types**: Supports ecommerce, booking, portfolio, blog, business, SaaS, education, and custom sites
3. **Themes & Styles**: Multiple theme options (dark, light, minimal) and style variants
4. **Page Generation**: AI-generated HTML pages with customization questions
5. **Live Preview**: Real-time preview of generated pages
6. **History Tracking**: Maintains user choices and allows editing

## Main Components
- **Builder Page** (`/builder`): Main interface with three panels
  - Agent Chat: Conversational AI assistant
  - History Panel: Tracks user choices
  - Live Preview: Shows generated pages
- **Preview Page** (`/preview`): Full-site navigation preview

## Data Flow
1. User selects website type, niche, style, theme
2. AI suggests appropriate pages based on type
3. For each page, AI generates feature questions for customization
4. Pages are generated as HTML with embedded CSS
5. Preview updates in real-time
6. Final site can be navigated like a real website

## Technical Implementation
- **Prompts**: Extensive prompt engineering for different website types and features
- **Adaptive Questions**: Dynamic questioning based on website type and user choices
- **Image Assets**: Planned integration with approved image assets
- **Responsive Design**: All generated pages are mobile-responsive
- **Semantic HTML**: Clean, accessible markup

## Development Notes
- Uses modern CSS with Flexbox/Grid layouts
- Maintains consistent color schemes per theme
- Follows design system guidelines for each style variant
- No external dependencies for core generation logic
- Focus on production-ready, complete page layouts