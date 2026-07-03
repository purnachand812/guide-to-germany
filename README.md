# 🇩🇪 Ankommen - AI-Powered German Life Admin Co-Pilot

A comprehensive React prototype designed to guide newcomers (students, workers, visitors) through German administrative processes with a realistic, polished interface.

## Features

✨ **Persona-Based Journeys** - Tailored step sequences for students, workers, and tourists
📋 **Interactive Checklists** - Track your progress through each administrative task
🗣️ **German Vocabulary Cards** - Learn essential bureaucratic terminology with pronunciation
🎭 **Office Roleplay Simulations** - Practice real conversation scenarios before visiting offices
🤖 **AI Assistant Chat** - Get personalized advice powered by Claude
🌍 **Multi-Language Support** - English, Arabic, Turkish, Hindi, Ukrainian, Spanish
📱 **Mobile-First Design** - Optimized for phone-sized screens (430px max-width)

## Getting Started

### Prerequisites
- Node.js 16+ and npm installed

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

The app will open at `http://localhost:3000`

### Building for Production

```bash
npm run build
npm run preview
```

## Using the AI Assistant

To use the AI chatbot feature:

1. Navigate to any step and click the "🤖 AI Assistant" tab
2. Click "Enter your API key"
3. Get a free Anthropic API key at https://console.anthropic.com
4. Enter your key (it's saved locally in your browser)
5. Start asking questions!

## Project Structure

```
src/
├── App.jsx                 # Main app component with state management
├── components/
│   ├── PersonaSelection.jsx   # Initial persona choice screen
│   ├── JourneyMap.jsx         # Vertical stepper with all steps
│   ├── StepDetail.jsx         # Step view with tab navigation
│   └── tabs/
│       ├── ChecklistTab.jsx   # Checklist with progress tracking
│       ├── VocabularyTab.jsx  # German vocabulary cards
│       ├── RoleplayTab.jsx    # Office simulation scenarios
│       └── ChatbotTab.jsx     # AI-powered chat interface
├── data/
│   └── stepsData.js        # All step content (checklists, vocab, scripts)
├── index.css               # Tailwind imports
└── main.jsx               # React entry point

public/
└── index.html             # HTML template

tailwind.config.js         # Tailwind configuration
vite.config.js            # Vite configuration
package.json              # Dependencies and scripts
```

## Features in Detail

### 1. Persona Selection
Users choose from three personas:
- **Student Visa** - 6 steps optimized for university students
- **Work Visa** - 6 steps optimized for employees
- **Visitor** - 3 steps for tourists and short-term visitors

### 2. Journey Map
Interactive vertical stepper showing:
- Current, locked, and completed steps
- Step descriptions
- Quick-start buttons
- Progress tracking at the top

### 3. Step Details with 4 Tabs

#### Checklist Tab
- Interactive checkbox list of required documents
- Real-time progress bar
- Completion celebration message
- Items persist during your session

#### Vocabulary Tab
- German words with phonetic pronunciation
- English translations
- Real-world example sentences
- Speaker icon for audio cues (simulated)

#### Office Roleplay Tab
- Realistic conversation scenarios
- German-English side-by-side
- 8+ exchanges per scenario
- "Practice live with AI" button for interactive practice

#### AI Assistant Tab
- Full chat interface powered by Claude Sonnet
- Secure API key storage (browser local storage)
- Pre-filled suggestion chips for common questions
- Context-aware responses based on current step
- Support for multiple languages

## Styling & Design

- **Framework**: Tailwind CSS
- **Colors**: Warm blue primary (#2563eb), soft green for completed steps
- **Typography**: System fonts for clarity
- **Icons**: Emoji for accessibility and universal recognition
- **Responsive**: 430px max-width container for phone-like experience
- **Animations**: Smooth fade-in and slide-in transitions

## Content Highlights

### Anmeldung (City Registration)
- 7 checklist items covering all necessary documents
- 8 German vocabulary terms with phonetic guides
- 15+ realistic office exchanges covering common scenarios
- Includes handling of missing documentation

### Other Steps
Each step includes:
- **Steuer-ID**: Tax identification process
- **Krankenversicherung**: Health insurance enrollment
- **Schufa-Auskunft**: Credit score/information
- **Bankkonto**: Bank account opening
- **Job/Uni**: Employment or university enrollment
- **Visitor steps**: SIM card, travel insurance, emergency info

## Browser Compatibility

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Mobile)

## API Integration

The app integrates with:
- **Anthropic API** (Claude Sonnet 4) for AI chat
- No backend required - API calls made directly from frontend
- API key stored securely in browser localStorage

## Future Enhancements

- Audio pronunciation playback integration
- Live video call with AI assistant
- PDF document generators
- Integration with official German administration portals
- Offline mode with cached content
- More language support
- Accessibility improvements (WCAG 2.1 AA)

## License

MIT

## Support

For questions or feedback, please open an issue or contact the development team.

---

Built with ❤️ for newcomers in Germany
