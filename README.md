# 🚀 ModelExplorer AI

**ModelExplorer AI** is a premium, high-performance web application designed for deep evaluation and comparison of state-of-the-art AI models. Built with a focus on visual excellence and deterministic data, it empowers researchers and developers to navigate the rapidly evolving AI landscape.

---

## ✨ Key Features

- 📊 **Model Comparator**: Side-by-side performance analysis using interactive **Recharts** visualizations. Compare benchmarks like MMLU, GSM8K, and HumanEval.
- 🧠 **AI-Powered Insights**: Integrated with **Google Gemini AI** to provide real-time, context-aware analysis of model capabilities.
- 🎓 **Learning Hub**: A dedicated space for mastering AI concepts through interactive flashcards and curated educational content.
- 💎 **Premium Aesthetic**: A glassmorphic, "SignVault"-inspired UI with pure black backgrounds, fluid **Framer Motion** transitions, and GPU-accelerated cursor effects.
- 🔐 **Secure Suite**: Robust authentication and data persistence powered by **Supabase**.
- 📱 **Fully Responsive**: Optimized for every device, from mobile to ultrawide monitors.

---

## 🛠️ Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 18, Vite |
| **Styling** | Tailwind CSS v3, Framer Motion |
| **Backend/DB** | Supabase (PostgreSQL, Auth) |
| **AI Engine** | Google Generative AI (Gemini Flash) |
| **Data Viz** | Recharts |
| **Icons** | Lucide React |

---

## 🚦 Getting Started

### Prerequisites

- Node.js (v18+)
- npm or yarn
- Supabase account and project
- Google AI Studio API Key

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/thekrishmellow/React-Final-term---final-project.git
   cd React-Final-term---final-project
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Environment Setup:**
   Create a `.env` file in the root directory and add your credentials:
   ```env
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   VITE_GEMINI_API_KEY=your_google_gemini_api_key
   ```

4. **Run Development Server:**
   ```bash
   npm run dev
   ```

---

## 📂 Project Structure

```text
src/
├── api/            # Supabase & API configurations
├── components/     # Reusable UI (Atomic Design)
│   ├── common/     # Global components (Navbar, Loader, etc.)
│   ├── details/    # Specific Model Detail blocks
│   └── learning/   # Flashcard & Education components
├── hooks/          # Custom React hooks (useFlashcards, etc.)
├── pages/          # Main route components (Home, Comparator, Learning)
├── utils/          # Helper functions and formatters
└── data/           # Static data and constants
```

---

## 🏛️ Database Seeding

To populate your Supabase instance with initial model data, you can run the provided seeding scripts:

```bash
node seed_model_details.js
node seed_model_benchmarks.js
```

---

## 🎨 Design Philosophy

ModelExplorer AI utilizes a **"Deep Night"** theme characterized by:
- **Pure Black (#000000)** backgrounds for maximum contrast.
- **Warm Beige (#F5F0E8)** primary text for readability.
- **Emerald/Green (#10B981)** accents for success states and primary CTAs.
- **Glassmorphism** for structural panels with 24px-32px blur filters.

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---

Developed with ❤️ as a Final Term Project.
