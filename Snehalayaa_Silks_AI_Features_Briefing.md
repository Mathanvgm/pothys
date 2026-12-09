## SNEHALAYAA SILKS

## AI Capabilities — Detailed Briefing

## A companion document to the Digital Transformation Proposal, prepared for client discussion

## Prepared by VGM SOFT TECH

Confidential — Prepared exclusively for Snehalayaa Silks


## Purpose of this Document

The Digital Transformation Proposal introduces several AI-powered features as part of the new Snehalayaa Silks platform. This document expands on each AI component in plain, non-technical language — what it does, how it works behind the scenes, what it needs from the business, and the concrete benefit it delivers. It is intended to be used as a working document in the client discussion, so that Snehalayaa Silks' team can ask questions, prioritise features, and understand the effort and data involved before development begins.

Five AI-powered capabilities are covered: the AI Fashion Assistant, the AI Product Recommendation Engine, AI Visual Search, the AI Style Advisor, and the AI-assisted Bridal Journey. AR Virtual Try-On is a related but separate computer-vision/AR capability and is referenced here only where it overlaps with the AI layer.

Each section below includes an illustrative UI concept to make the feature concrete in discussion. These are directional wireframes to align on layout and behaviour — not final visual designs; the actual UI will follow

Snehalayaa Silks' brand guidelines during the UI/UX Design phase.

## 1. AI Fashion Assistant

A conversational, chat-based shopping guide embedded on the website and WhatsApp.

How it works: The assistant is built on a large language model (such as OpenAI's GPT) that has been given context about Snehalayaa Silks' catalogue, pricing, fabric types, and current collections. When a customer types a question — for example, "I need a silk saree for a wedding reception under 15,000 in maroon" — ₹ the assistant interprets the intent, filters the live product catalogue against those constraints, and replies conversationally with matching products, images, and links. It can hold a multi-turn conversation, refining results as the customer adds more detail.

## Key capabilities:

- Understands natural, everyday language rather than rigid filter menus

- Asks clarifying questions (occasion, budget, colour, fabric) when the request is vague

- Surfaces live inventory so recommendations are always purchasable

- Learns from a growing FAQ/knowledge base for care instructions, delivery, and returns

- Can hand off to a human sales associate or WhatsApp when a query needs a personal touch

Client benefit: Reduces the back-and-forth of browsing large catalogues, mimics the experience of an in- store sales associate, and captures purchase intent that a static search bar would miss.

Illustrative UI concept — AI Fashion Assistant chat panel


## 2. AI Product Recommendation Engine

## The quiet engine running in the background of every page — "customers who liked this also liked..."

How it works: This is a machine-learning recommendation model trained on browsing behaviour, purchase history, and product attributes (colour, fabric, weave, occasion, price band). It works in two complementary ways: collaborative filtering, which finds patterns across many customers ("people who bought this bridal saree also bought this blouse"), and content-based filtering, which matches product attributes directly ("same weaving style, similar colour palette"). The model continuously re-trains as new orders and browsing data

accumulate, so recommendations improve over time.

## Key capabilities:

- Homepage and category pages personalised to each visitor's browsing history

- "Complete the look" suggestions — matching blouses, jewellery, footwear

- Cross-sell during checkout (accessories, gift wrapping)

- Cold-start handling for new visitors using trending and festival-relevant items

- Segment-level recommendations for festival and bridal collections

Client benefit: Directly increases average order value and basket size, and helps move relevant inventory without manual merchandising effort.

Illustrative UI concept — "Complete the Look" recommendations on a product page

## 3. AI Visual Search

"Upload a photo, find the saree" — image-based product discovery.

How it works: Visual search uses computer vision to convert an uploaded photograph (a saree seen on social media, worn by a relative, or photographed in a store) into a numerical representation of its visual features — colour palette, pattern, border style, drape. This representation is then compared against the same representation computed for every product in the Snehalayaa catalogue, and the closest visual matches are returned, ranked by similarity.

## Key capabilities:

- Customers upload any saree photo — from Instagram, WhatsApp, or their own camera

- Returns visually similar in-stock products, not just keyword matches

- Works alongside text search and filters for a hybrid discovery experience

- Can be extended to "search by the saree in this outfit photo" for bridal inspiration boards

Client benefit: Captures customers who don't know the right search terms for what they want — a very common scenario in sarees, where patterns and weaves have many regional and local names.


Illustrative UI concept — AI Visual Search results ranked by similarity

## 4. AI Style Advisor

## Personalised styling guidance that goes beyond the product page.

How it works: The Style Advisor layers rule-based styling logic (traditional pairing conventions — which blouse necklines suit which saree drapes, which jewellery styles complement which borders) on top of the same recommendation and language models used elsewhere on the site. The customer provides a starting point — a saree they're considering, an occasion, or a body type/height preference — and the advisor composes a complete look: saree, blouse, jewellery, footwear, and optionally a hairstyle suggestion, with reasoning in plain language.

## Key capabilities:

- Occasion-specific styling (festival, reception, temple, office wear)

- Blouse-and-jewellery pairing suggestions tied to the selected saree

- Footwear and hairstyle guidance for a complete look

- Reasoning shown to the customer ("a boat-neck blouse balances this heavy border") builds trust and reduces returns

premium positioning and reduces the uncertainty that leads to cart abandonment or returns.

## Client benefit: Positions Snehalayaa Silks as a styling authority, not just a retailer — which supports


Illustrative UI concept — AI Style Advisor complete-look breakdown

## 5. AI-Assisted Bridal Journey

## An end-to-end wardrobe planner for the wedding season, not a single-purchase flow.

How it works: The bridal journey combines the recommendation engine, the style advisor, and a rules-driven planning layer. The customer enters wedding date, budget, number of events, and preferred colour theme; the system then maps a shopping plan across the wedding's individual functions (engagement, mehendi, reception, muhurtham, temple wedding, family functions), recommending appropriate sarees and coordinating looks for each occasion within the stated budget, and can send timed reminders as each event

approaches.

## Key capabilities:

- Budget allocation across multiple wedding functions, not just one saree

- Occasion-by-occasion saree and look recommendations

- Timeline-aware reminders as each function date approaches

- Optional coordination for family members' outfits within the same theme

Client benefit: Turns a single high-value bridal enquiry into a multi-order relationship spanning the whole wedding season, and gives the sales team qualified leads with clear budget and timeline data.


Illustrative UI concept — AI-assisted bridal wardrobe planner with timeline and budget tracking

## How These AI Features Work Together

These five capabilities share the same underlying data — the product catalogue, customer behaviour, and order history — so they are best understood as one AI layer with several customer-facing entry points, rather

than five separate systems:

- Visual Search and the Fashion Assistant are entry points for discovery — helping a customer find the right starting product.

- The Recommendation Engine works continuously in the background across every page to surface relevant products.

- The Style Advisor and Bridal Journey build on top of a chosen product to plan a complete look or a complete wardrobe.

- All four feed the same Analytics Dashboard, so the business gets a single view of what customers are asking for, browsing, and buying.

## Underlying AI Technology

The table below maps each feature to the technology it depends on, consistent with the technology stack in

the main proposal.

| AI Feature | Core Technology | What It Needs From the Business |
| --- | --- | --- |
| AI Fashion Assistant | Large language model (OpenAI | Structured, up-to-date product data |
|   | GPT) + product catalogue | (price, fabric, occasion tags) |
|   | integration |   |
| Recommendation Engine | Machine learning (collaborative + | Ongoing browsing and order data to |
|   | content-based filtering) | train and refine the model |
| Visual Search | Computer vision, image | High-quality, consistent product |
|   | recognition | photography for every SKU |
| Style Advisor | LLM + styling rules engine | Styling guidelines/preferences from |
|   |   | Snehalayaa's merchandising team |
| Bridal Journey | Recommendation engine + rules- | Bridal collection tagging by occasion |
|   | based planning logic | (engagement, mehendi, etc.) |

## Data, Privacy & Ongoing Effort — Points to Discuss

These AI features depend on data and ongoing tuning, which is useful to set expectations on before the client signs off:

- Customer photographs uploaded for visual search or try-on should be handled under a clear privacy policy and not retained beyond the session unless the customer opts in.

- Recommendation quality improves over the first 2–3 months as real customer data accumulates — early results will be based on catalogue attributes and industry-standard patterns.

- Product data quality (accurate tags for fabric, occasion, colour, price) directly determines how well the Assistant, Visual Search, and Recommendation Engine perform — this is a joint dependency, not a one- time development task.


- The Style Advisor's pairing logic should be reviewed by Snehalayaa's own merchandising/styling team before launch, so the advice reflects the brand's actual aesthetic.

## Suggested Discussion Points With the Client

- Which of the five AI features should launch in Phase 1 versus a later phase, given the 16-week timeline?

- Who on the Snehalayaa team will own product data quality (tags, photography, attributes) that the AI features depend on?

- What is the current state of product photography — is it AI Visual Search-ready, or does it need a reshoot?

- Are there existing styling guidelines from the merchandising team that can seed the Style Advisor?

- What is the data retention and privacy policy for customer-uploaded photographs (Visual Search, AR Try-On)?

VGM SOFT TECH | AI Capabilities Briefing for Snehalayaa Silks
