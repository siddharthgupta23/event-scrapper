## Assignment 2 – Event Recommendation Assistant (LLM MVP) – Brief Report

### Objective
Design an MVP where an **open‑source LLM** helps users:
- Discover events in **Sydney** that match their preferences.
- Get **notified** when new or updated events match their profile.
- Leverage the **existing scraped events database** from Assignment 1.

The interaction channel is text chat (e.g. WhatsApp or Telegram), and the system must use open‑source LLMs plus simple vector search for preference matching and memory.

### Proposed Architecture

- **Frontend / Chat Interface**
  - Primary user interaction via:
    - WhatsApp (through a provider like Twilio) or
    - Telegram Bot API.
  - The chat channel forwards incoming messages to a backend webhook.

- **Backend Orchestrator (Node / Python)**
  - Exposes a webhook for chat messages.
  - Manages user sessions and preference state.
  - Orchestrates LLM calls and vector search using **LangChain** (or equivalent).

- **Datastores**
  - **Events DB** (reuses Assignment 1 MongoDB):
    - Source of truth for all events (fields like `title`, `dateTime`, `city`, `tags`, `status`, etc.).
  - **Vector Store** (e.g. Chroma / Pinecone / Qdrant / pgvector):
    - Stores dense embeddings of:
      - Event descriptions (for semantic similarity search).
      - User preference summaries.
  - **User Profile Store**:
    - For each user (phone/Telegram ID):
      - Raw preferences (genre, budget, date/time, location, crowd type, etc.).
      - LLM‑generated structured profile (e.g. JSON).
      - Notification preferences (frequency, quiet hours).

- **LLM Layer (Open‑Source)**
  - Model families:
    - **Llama‑family** (e.g. Llama 3.x 8B/13B).
    - **Mistral‑family** (e.g. Mistral 7B / Mixtral).
  - Served via:
    - Local inference (GPU/CPU) or
    - A hosted open‑source API (e.g. together.ai, Groq, etc. – using open models).
  - LangChain used for:
    - Prompt orchestration.
    - Tool calling / retrieval chain (vector search over events).
    - Memory management (storing summarized preferences).

### Preference Collection Flow

1. **Greeting & Setup**
   - User starts chat (“Hi, help me find events in Sydney”).
   - Assistant explains what it does and asks permission to store preferences.

2. **Guided Questions**
   - Collects key preferences in a short conversation:
     - **Music / genre** (e.g. rock, EDM, jazz, theatre, tech meetups).
     - **Budget** (free, <$50, <$100, etc.).
     - **Date/time preference** (specific date, weekends, evenings).
     - **Location radius** (e.g. “within 5km of CBD” or named suburbs).
     - **Crowd type / vibe** (family‑friendly, networking, party, chill).
   - LLM prompts:
     - Natural language questions.
     - Gentle validation and clarification (“Do you mean weekly or weekday evenings?”).

3. **Preference Structuring & Storage**
   - LLM converts the chat into a structured profile object, for example:
     - `{ genres: ["rock", "indie"], budget: "under_50", time_window: "weekend_evenings", location: "near sydney cbd", vibe: "small venues" }`.
   - System stores:
     - Raw messages.
     - LLM‑generated summary.
     - Embedding of the summary in the vector store (for semantic matching).

### Event Recommendation Logic

1. **Retrieval from DB**
   - Backend queries events DB:
     - `city = "Sydney"`, `status in ["new", "updated", "imported"]`, future `dateTime`.

2. **Vector Search**
   - Build embeddings for event descriptions + tags (batch job / on scrape).
   - For a given user:
     - Use the **user preference embedding** as query.
     - Perform K‑NN search over event vectors to get top‑N semantically similar events.

3. **Filtering & Ranking**
   - Post‑filter vector results using structured constraints:
     - Date/time window.
     - Budget (if events have price bands).
     - Distance from preferred location (if coordinates are available).
   - LLM can do a light re‑ranking or explanation:
     - “This event is a match because it’s indie rock and under \$50.”

4. **Response Generation**
   - Assistant sends back a concise, chat‑friendly list:
     - 3–5 recommended events with:
       - Name, date/time, venue/location, rough price band, and a short reason.
     - Quick reply options:
       - “Show more like #1”
       - “Only free events”
       - “Save this event”

### Notification Flow

1. **Event Ingestion Integration**
   - When Assignment 1 scraper finishes a run and updates DB:
     - Any new or updated **Sydney** events trigger a background check.

2. **Matching Against User Profiles**
   - For each user:
     - Use the user’s preference embedding to query only the **new/updated** events in the vector store.
     - Apply filters (city = Sydney, upcoming only, within budget/location window).
   - If similarity score and filters pass threshold:
     - Add to a “notification candidates” list.

3. **Notification Scheduling**
   - A simple scheduler (e.g. cron job every 15–30 minutes) batches notifications:
     - Respects user‑defined quiet hours.
     - Avoids spamming (e.g. max X notifications/day).

4. **Delivery**
   - Via WhatsApp/Telegram:
     - “New event that matches your preferences: …”
     - Include a short explanation and a link to the public event page / original URL.
   - Log all notifications for audit and future tuning.

### LangChain Orchestration

- **Chains / Tools**
  - **PreferenceCollectorChain**:
    - Handles Q&A to gather and refine preferences, then writes a structured profile.
  - **EventRetrievalChain**:
    - Combines vector search + Mongo filters, returns candidate events.
  - **ExplainRecommendationsChain**:
    - Takes raw event data and user profile, generates natural‑language explanations.
  - **NotificationChain**:
    - Formats short updates for push notifications.

- **Memory**
  - Conversation memory per user (short‑term) for the current session.
  - Long‑term memory stored as:
    - Structured profile (JSON in DB).
    - Preference embeddings in vector store.

### Open‑Source LLM Options

Examples of suitable models:
- **Llama‑family**
  - Meta Llama 3.x 8B/13B Instruct – good for chat and instructions.
- **Mistral‑family**
  - Mistral 7B Instruct or Mixtral 8x7B – strong general‑purpose chat models.

The chosen model should:
- Support instruction‑following well.
- Handle short, transactional chat interactions efficiently.
- Be hosted where latency is acceptable for real‑time chat (local GPU or low‑latency API).

### Future Enhancements

- Support **multi‑city** recommendations using the same pipeline.
- Add richer **feedback loops** (thumbs up/down events to refine preferences).
- Use **RAG with docs** (e.g. FAQs, venue rules) to answer broader questions about events.
- Include **multi‑modal** capabilities later (poster images, maps).

