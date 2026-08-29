# SynthIQ Agency

**Noisy work in. Clean systems out.**

SynthIQ is a modern, high-performance agency website for AI automation, machine learning systems, and Python debugging.

![SynthIQ Banner](assets/social/og-card.svg)

## Features

- **Blazing Fast**: Built with pure, vanilla HTML, CSS, and JavaScript. No heavy frameworks, no build steps, no `npm install`.
- **Accessible**: Keyboard navigation, screen-reader optimized, and respects `prefers-reduced-motion` for users who prefer static UI.
- **SEO Optimized**: Fully configured with semantic HTML5, Open Graph tags, canonical URLs, and Google Rich Snippet (JSON-LD) structured data.
- **Contact Form**: Integrated with Formspree for immediate, serverless email forwarding.
- **Custom UI Elements**: Beautiful CSS-only hardware-accelerated marquee animations, custom SVGs, and responsive CSS Grid layouts.

## Tech Stack

- **HTML5**: Semantic and accessible markup.
- **CSS3**: Custom properties (variables) for design tokens. No Tailwind or Bootstrap needed.
- **JavaScript (ES6)**: Vanilla JS for form validation and scroll-reveal interactions.
- **SVG**: Inline, accessible vector graphics for zero-latency loading and perfect scaling.

## Running Locally

Because the project is entirely static, you can start a local development server using Python (which comes pre-installed on most machines). 

1. Open your terminal in the project directory.
2. Run the following command:
   ```bash
   python -m http.server 8000
   ```
3. Open `http://localhost:8000` in your browser.

## Deployment

This website is configured to be deployed natively on **Vercel** with zero build configuration required.

1. Upload or push this repository to your GitHub account.
2. Log into [Vercel](https://vercel.com/) and click **Add New Project**.
3. Import your GitHub repository.
4. Leave the Framework Preset as **Other** and Build Command empty.
5. Click **Deploy**.

Your site will be live instantly at `https://synthiq.vercel.app/`.

---

*Designed and engineered for speed, scalability, and absolute minimal technical debt.*
