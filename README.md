<p align="center">
  <img src="src/assets/images/welcome.png" width="200" alt="Skittle" />
</p>

<h1 align="center">Skittle</h1>

<p align="center">Where every thought finds a home and every image tells a story.</p>

<p align="center">
  <img src="https://img.shields.io/badge/React%20Native-0.88-61DAFB?logo=react&logoColor=white" alt="React Native 0.88" />
  <img src="https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/platform-iOS-lightgrey" alt="iOS" />
</p>

## What’s in the app

- **Welcome**: animated launch, floating illustration, Getting Started and Login.
- **Accounts**: sign up and log in, with checks on every field. You stay signed in between launches.
- **Feed**: people’s avatars along the top, “For you” and “Following” tabs, shimmering placeholders while it loads, pull to refresh and more posts as you scroll.
- **Posts**: like with a tap or double-tap the photo for a heart burst, comment, share, and edit or delete your own posts.
- **Create post**: write up to 500 characters and add a photo from your library or camera.
- **Comments**: a full thread under each post. Add your own and delete them.
- **Profiles**: posts, followers and likes, bio and contact details. Follow other people; edit your own name, photo, phone, address and bio.
- **Notifications**: people like, comment on and follow you a few seconds after you post or join, with a badge on the heart icon.

> **Demo data.** The original Supabase backend no longer exists, so the app runs on sample
> people and posts saved on the phone (`src/data/seed.ts`, `src/store/useStore.ts`).
> Accounts are stored on the device only. Sample photos are from Unsplash, free to use
> under the [Unsplash License](https://unsplash.com/license); their IDs are listed in
> `src/utils/media.ts`.

## Run it

Requirements: Node 22+, Xcode, CocoaPods (via Bundler) and an iPhone with Developer Mode on.

```sh
npm install
bundle install
npm run pods
npm run ios        # builds and installs on the connected iPhone
```

In development, shake the phone and choose **Reset Skittle (demo data)** to start over.

## Project layout

```
src/
  App.tsx              app root: saved-data loading, launch animation, navigation
  navigation/          screens shown when signed in / signed out
  screens/             Welcome, Login/Sign up, Home, Post details, New post,
                       Profile, Edit profile, Notifications
  components/          post card, post photo, avatar, header, empty states
  components/ui/       buttons, inputs, pressable scale, motion helpers
  store/useStore.ts    accounts, posts, likes, comments, follows, notifications
  data/                types and sample data
  theme/               colours (green #00C26F on white), spacing, type
```

## Checks

```sh
npm run lint
npx tsc --noEmit
npm test
```
