# Time Keeper - AI-Powered Timezone Converter

Time Keeper is a modern, responsive React application designed to simplify timezone conversions and scheduling across global teams. Unlike traditional converters, Time Keeper leverages **Google Gemini** to provide intelligent insights and natural language processing capabilities.

## 🧠 AI Integration

The application utilizes the **Google Gemini API** (`@google/genai`) to enhance user experience in three key areas. All AI logic is centralized in `services/geminiService.ts`.

### 1. Smart Timezone Search
Users don't need to know specific IANA timezone codes (e.g., "America/New_York"). They can type cities, countries, or colloquialisms.
- **Model:** `gemini-3-flash-preview`
- **Functionality:** Converts natural language queries (e.g., "Silicon Valley", "Paris", "IST") into precise IANA timezone identifiers.
- **Prompt Strategy:** The system uses a specific prompt to interpret user intent and return *only* the IANA string, ensuring the app can programmatically select the correct zone in the UI.

### 2. Contextual Scheduling Insights
When checking a time, the app provides a "sanity check" via the "Analyze Time Slot" button to ensure appropriate scheduling.
- **Model:** `gemini-3-flash-preview`
- **Functionality:** Analyzes the source and target times to generate a one-sentence insight regarding social appropriateness.
- **Examples:**
  - "It's 3 AM in Tokyo, they are likely asleep."
  - "Perfect time, it's mid-afternoon for them."
  - "This overlaps with standard lunch hours."

### 3. Coordinate-Based Lookup
- **Functionality:** Determines the precise timezone from raw Latitude/Longitude coordinates obtained via the browser's Geolocation API. This acts as a fallback or intelligent interpreter for location data.

## 🛠 Tech Stack

- **Frontend:** React 18, TypeScript, Vite
- **Styling:** Tailwind CSS
- **Icons:** Lucide React
- **AI:** Google GenAI SDK (`@google/genai`)
- **PWA:** Service Worker for offline functionality (Basic time conversion works offline; AI features gracefully degrade).

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- A Google Cloud Project with the Gemini API enabled.
- An API Key.

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd time-keeper
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment**
   The application requires the API Key to be available in the process environment.
   ```bash
   export API_KEY="your_gemini_api_key_here"
   ```

4. **Run Development Server**
   ```bash
   npm run dev
   ```

## 📂 Project Structure

- **`services/geminiService.ts`**: Centralized logic for all AI interactions.
- **`services/timeService.ts`**: Logic for timezone calculation, offset handling, and date manipulation using `Intl` APIs.
- **`components/`**: Reusable UI components (TimeCard, ZoneSelector, etc.).
- **`sw.js`**: Service Worker definition for offline capabilities.

## 🔮 Future Roadmap

- **Multi-turn Chat:** Add a chatbot to negotiate meeting times based on multiple participants.
- **Calendar Integration:** Deep integration with Google Calendar API to check real availability.
- **Voice Commands:** Use the Multimodal Live API to set times via voice.
