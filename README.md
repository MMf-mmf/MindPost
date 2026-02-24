# Mind Post 🎙️→🤖→📱

> **Voice-first AI note-taking app** — record your thoughts, get them transcribed automatically, chat with your entire history using RAG, and turn any recording into a polished social media post with one tap.

---

<!-- 
  📸 SCREENSHOTS
  Add screenshots here once available. Recommended tool: https://www.appstore-screenshot.com
  Suggested layout: 5 screenshots side by side showing the core flow.

  Example:
  | Record | Transcription | Chat | Generate Post | Posts List |
  |--------|--------------|------|---------------|------------|
  | ![Record Screen](assets/screenshots/record.png) | ![Transcription](assets/screenshots/transcription.png) | ![Chat](assets/screenshots/chat.png) | ![Generate Post](assets/screenshots/generate-post.png) | ![Posts](assets/screenshots/posts.png) |
-->

---

## 📖 What is Mind Post?

Mind Post removes every barrier between a thought and a published piece of content.

1. **Open the app → Hit record.** No typing, no context switching.
2. **Your recording is uploaded**, transcribed via AI, and stored as vector embeddings.
3. **Chat with all your past recordings** — ask "what ideas did I have last week about X?" and get a grounded answer.
4. **One tap generates a social post** from any recording — short, medium, or long — then publish directly to Twitter/X or save as a draft.

This repository contains the **React Native / Expo mobile frontend**. The Django REST API backend lives in a separate repo *(coming soon — [MMf-mmf](https://github.com/MMf-mmf))*.

---

## ✨ Features

### 🎙️ Voice Recording
- Tap-to-record with a live audio waveform visualiser
- Real-time recording duration timer
- Play back before submitting
- Discard or save with a single tap

### 🤖 Auto Transcription
- Audio is uploaded to the backend and transcribed via AI (Whisper)
- Transcription is displayed immediately on the detail screen
- Inline editing — correct any transcription errors and save

### 💬 RAG-Powered Chat
- Recordings are stored as vector embeddings on the backend
- Ask natural-language questions across your entire recording history
- Answers are grounded in your actual notes — not hallucinated

### 📝 Social Post Generation
- Select **Short** (25–280 chars), **Medium**, or **Long** post length
- AI generates multiple post options to choose from
- Full in-app editor to tweak before publishing
- Attach up to 4 images per post
- **Publish directly to Twitter/X** or **save as draft**

### 📋 Recordings & Posts Management
- Paginated list of all recordings with transcription preview
- Paginated list of all posts with draft/published status badges
- Pull-to-refresh and infinite scroll on both lists

### 🔐 Authentication
- JWT-based auth (access + refresh token flow)
- Automatic token refresh with silent re-authentication
- Secure token storage via `AsyncStorage`

### 🌗 Light & Dark Mode
- Full system-aware light/dark theme via NativeWind
- Consistent Catalyst-inspired UI component system

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                  Mind Post Mobile (this repo)            │
│                React Native + Expo (iOS / Android)       │
│                                                          │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────┐  │
│  │  Record  │  │  Chat    │  │  Posts   │  │Profile │  │
│  │  Screen  │  │  Screen  │  │  Screen  │  │ Screen │  │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────────┘  │
│       │              │              │                     │
│  ┌────▼──────────────▼──────────────▼────────────────┐  │
│  │            Zustand State Stores                    │  │
│  │  auth-store │ brain-dumps-store │ posts-store      │  │
│  └────────────────────────┬───────────────────────────┘  │
│                            │ Axios + JWT interceptors     │
└────────────────────────────┼────────────────────────────-┘
                             │ HTTPS
┌────────────────────────────▼─────────────────────────────┐
│              Django REST API Backend (separate repo)      │
│                                                           │
│  ┌─────────────┐  ┌──────────────┐  ┌─────────────────┐ │
│  │  Whisper    │  │  pgvector    │  │  Twitter/X API  │ │
│  │Transcription│  │  RAG Search  │  │  OAuth + Post   │ │
│  └─────────────┘  └──────────────┘  └─────────────────┘ │
└──────────────────────────────────────────────────────────┘
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Framework | [React Native](https://reactnative.dev) + [Expo](https://expo.dev) SDK 53 |
| Routing | [Expo Router](https://docs.expo.dev/router/introduction/) (file-based) |
| Styling | [NativeWind](https://www.nativewind.dev/) v4 (Tailwind CSS for RN) |
| State | [Zustand](https://zustand-demo.pmnd.rs/) v5 |
| HTTP | [Axios](https://axios-http.com/) with JWT interceptors |
| Audio | `expo-audio` + `expo-av` |
| Images | `expo-image-picker` |
| Auth storage | `@react-native-async-storage/async-storage` |
| Language | TypeScript |
| Build / Deploy | [EAS Build](https://docs.expo.dev/build/introduction/) + EAS Submit |

---

## 📁 Project Structure

```
├── app/                        # Screens & routing (Expo Router)
│   ├── (auth)/                 # Unauthenticated screens
│   │   ├── login.tsx
│   │   └── signup.tsx
│   ├── (tabs)/                 # Main tab navigator
│   │   ├── index.tsx           # Record screen
│   │   ├── recordings.tsx      # All recordings list
│   │   ├── chat.tsx            # RAG chat screen
│   │   ├── posts.tsx           # Posts list
│   │   └── profile.tsx         # Profile & Twitter connection
│   ├── brain-dump/[uuid].tsx   # Recording detail (transcription + generate)
│   └── post/[uuid].tsx         # Post detail & editor
├── components/
│   ├── audio/                  # Waveform, save button
│   ├── auth/                   # AuthProvider (route guard)
│   ├── brain-dumps/            # AudioPlayer, TranscriptionEditor, ChatInterface
│   ├── catalyst/               # Design system components (Button, Input, etc.)
│   ├── posts/                  # CreatePostSheet (modal)
│   └── ui/                     # Icons, AnimatedEllipsis, etc.
├── lib/
│   ├── api/                    # Axios client + typed API functions
│   │   ├── client.ts           # Base client, JWT interceptors
│   │   ├── auth.ts
│   │   ├── brain-dumps.ts
│   │   ├── posts.ts
│   │   └── twitter.ts
│   ├── hooks/                  # useAuth, useRecording
│   └── store/                  # Zustand stores
├── assets/                     # Fonts, icons, splash
├── .env.example                # Environment variable template
├── app.json                    # Expo config
└── eas.json                    # EAS Build/Submit config (fill in your own IDs)
```

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 18+
- [Expo CLI](https://docs.expo.dev/get-started/installation/) — `npm install -g expo-cli`
- iOS Simulator (Xcode) or Android Emulator, or the [Expo Go](https://expo.dev/go) app
- A running instance of the [Mind Post backend](https://github.com/MMf-mmf) *(see backend repo)*

### Installation

```bash
# 1. Clone the repo
git clone https://github.com/MMf-mmf/MindPost.git
cd MindPost

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env
# Edit .env and set EXPO_PUBLIC_API_BASE_URL to your backend URL

# 4. Start the development server
npx expo start
```

Then press `i` for iOS simulator, `a` for Android emulator, or scan the QR code with Expo Go.

### Environment Variables

| Variable | Description |
|---|---|
| `EXPO_PUBLIC_API_BASE_URL` | Base URL of the Mind Post Django backend (no trailing slash) |

---

## 📦 Building for Production (iOS)

```bash
# Install EAS CLI
npm install -g eas-cli

# Log in to your Expo account
eas login

# Fill in your credentials in eas.json (appleId, ascAppId, appleTeamId)

# Build
eas build --platform ios --profile production

# Submit to App Store Connect
eas submit --platform ios --profile production
```

---

## 🔌 API Overview

The app communicates with a Django REST API. Key endpoints:

| Endpoint | Description |
|---|---|
| `POST /api/token/` | Obtain JWT access + refresh tokens |
| `POST /api/token/refresh/` | Refresh access token |
| `GET/POST /api/brain-dumps/` | List / create recordings |
| `GET/PATCH/DELETE /api/brain-dumps/{uuid}/` | Retrieve / update / delete a recording |
| `POST /api/brain-dumps/chat/` | RAG chat against all recordings |
| `GET/POST /api/posts/` | List / create posts |
| `POST /api/posts/generate_from_dumps/` | AI-generate post content from recording(s) |
| `GET /api/twitter-connection/status/` | Check Twitter/X OAuth connection |

Full API documentation is in [`api_docs.md`](./api_docs.md).

---

## 🗺️ Roadmap

- [ ] Android support & Play Store submission
- [ ] Multi-platform social posting (LinkedIn, Threads)
- [ ] Tagging & search across recordings
- [ ] Offline recording with background sync
- [ ] Notification when transcription is ready
- [ ] Widget for instant one-tap recording

---

## 🤝 Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you'd like to change.

---

## 📄 License

[MIT](LICENSE)