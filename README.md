# Ganga Acharya — Personal Portfolio

Welcome to the source code for my personal portfolio website. This is a place where I showcase my skills, projects, and share a little more about myself. Built with React and Tailwind CSS, the site is fully responsive and optimized for performance.

## 🌐 Live Site

You can view the live site here: [https://www.gangaacharya.com](https://www.gangaacharya.com)

## 🛠️ Technologies Used

- React, built with Vite
- Tailwind CSS
- React Icons
- Web3Forms (for contact form)

## 📁 How It's Organized

The project is organized in a way that keeps things tidy and easy to manage:

- **assets/** – for images, PDFs, and other files
- **components/** – where all the sections of the website live (like Navbar, About, Projects, etc.)
- **hooks/** – for small pieces of logic that are reused
- **App.jsx** – the main layout of the site
- **index.jsx** – the first file the browser looks at to start the app

## ✨ Features

- Dynamic dark/light/system theme switcher
- Smooth animations and transitions
- Accessible, responsive layout
- Modular and reusable components
- Resume download/view and contact form with email support

## 🔒 Family Planner

`/family` is a password-protected planner (guests, items, vendors, budget, to-dos, ceremony steps) that the whole family shares. It is not linked from the site. The page is in `src/family/` and its API is in `functions/api/family/`, which Cloudflare Pages deploys together with the site. The password and the lists live in Cloudflare, never in this public repository.

One-time setup in the Cloudflare dashboard:

1. Under **Storage & databases**, create a D1 database, for example `family-planner`. Tables are created automatically.
2. In the Pages project, open **Settings > Bindings** and add a D1 database binding named `DB` that points to it.
3. In **Settings > Variables and Secrets**, add a secret named `FAMILY_PASSWORD` with at least 10 characters. A phrase of several words is best.
4. Redeploy so the settings take effect.

Changing `FAMILY_PASSWORD` and redeploying signs everyone out.

To run it locally, put `FAMILY_PASSWORD=...` in a `.dev.vars` file, then:

```bash
npm run build && npx wrangler pages dev build --d1 DB
```

## 🚧 What's Next

This portfolio is always a work in progress. I'm planning to:

- Add a blog section
- Keep updating the "What I've Built" section as I work on more projects
- Refine animations and improve overall performance

## 🤝 Contributing

While this is a personal project, I’m open to feedback. Feel free to open issues or suggestions if you spot anything.

## 📬 Contact

Reach me at: [ach.ganga@outlook.com](mailto:ach.ganga@outlook.com)

---

Thanks for stopping by!
