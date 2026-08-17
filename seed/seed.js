/**
 * RadarAI database seeder.
 *
 * Creates a demo user and ~24 realistic AI tools across 8 categories,
 * with staggered creation dates and varied upvote counts so that the
 * Recent, Popular and Related endpoints all return meaningful results.
 *
 * Run with: npm run seed
 */
require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('../src/config/db');
const User = require('../src/models/User');
const Tool = require('../src/models/Tool');
const Upvote = require('../src/models/Upvote');

const DEMO_USER = {
  name: 'Demo User',
  email: 'demo@radarai.com',
  password: 'password123',
};

/**
 * 24 tools across 8 categories (3 per category).
 * `daysAgo` controls createdAt (so Recent sorting looks natural).
 * `upvoteCount` represents aggregated historical community votes.
 */
const TOOLS = [
  // --- Writing ---
  { name: 'Jasper', description: 'AI copywriter that generates marketing copy, blog posts and ads in your brand voice.', category: 'Writing', link: 'https://www.jasper.ai', daysAgo: 21, upvoteCount: 142 },
  { name: 'Copy.ai', description: 'Generates sales copy, product descriptions and email campaigns from short prompts.', category: 'Writing', link: 'https://www.copy.ai', daysAgo: 18, upvoteCount: 97 },
  { name: 'Rytr', description: 'Lightweight AI writing assistant for blogs, emails and social captions.', category: 'Writing', link: 'https://rytr.me', daysAgo: 11, upvoteCount: 54 },

  // --- Image Generation ---
  { name: 'Midjourney', description: 'Industry-leading text-to-image model famous for cinematic, artistic imagery.', category: 'Image Generation', link: 'https://www.midjourney.com', daysAgo: 20, upvoteCount: 210 },
  { name: 'Leonardo AI', description: 'Game-asset focused image generator with fine control over styles and consistency.', category: 'Image Generation', link: 'https://leonardo.ai', daysAgo: 14, upvoteCount: 88 },
  { name: 'Playground AI', description: 'Browser-based image generation and editing with a generous free tier.', category: 'Image Generation', link: 'https://playground.com', daysAgo: 6, upvoteCount: 41 },

  // --- Video ---
  { name: 'Runway', description: 'AI video generation and editing suite powering modern film and ad workflows.', category: 'Video', link: 'https://runwayml.com', daysAgo: 19, upvoteCount: 175 },
  { name: 'Synthesia', description: 'Turns scripts into studio-quality videos with AI avatars and voiceover.', category: 'Video', link: 'https://www.synthesia.io', daysAgo: 13, upvoteCount: 76 },
  { name: 'Pika', description: 'Text and image to video generation for short-form creative clips.', category: 'Video', link: 'https://pika.art', daysAgo: 4, upvoteCount: 63 },

  // --- Audio & Music ---
  { name: 'ElevenLabs', description: 'Hyper-realistic AI voice cloning and text-to-speech in dozens of languages.', category: 'Audio & Music', link: 'https://elevenlabs.io', daysAgo: 17, upvoteCount: 158 },
  { name: 'Suno', description: 'Generates full songs with vocals and instrumentation from a text prompt.', category: 'Audio & Music', link: 'https://suno.com', daysAgo: 9, upvoteCount: 112 },
  { name: 'Murf AI', description: 'Studio for AI voiceovers for presentations, ads and e-learning.', category: 'Audio & Music', link: 'https://murf.ai', daysAgo: 3, upvoteCount: 35 },

  // --- Coding ---
  { name: 'GitHub Copilot', description: 'AI pair programmer that autocompletes code and whole functions in your editor.', category: 'Coding', link: 'https://github.com/features/copilot', daysAgo: 22, upvoteCount: 189 },
  { name: 'Cursor', description: 'AI-first code editor built around chatting with and editing your entire codebase.', category: 'Coding', link: 'https://cursor.com', daysAgo: 10, upvoteCount: 165 },
  { name: 'Codeium', description: 'Free AI autocomplete and chat for over 70 programming languages.', category: 'Coding', link: 'https://codeium.com', daysAgo: 5, upvoteCount: 72 },

  // --- Chatbots ---
  { name: 'ChatGPT', description: 'The conversational AI assistant from OpenAI for questions, writing and analysis.', category: 'Chatbots', link: 'https://chat.openai.com', daysAgo: 23, upvoteCount: 230 },
  { name: 'Claude', description: 'Anthropic conversational assistant known for long documents and careful reasoning.', category: 'Chatbots', link: 'https://claude.ai', daysAgo: 15, upvoteCount: 148 },
  { name: 'Perplexity', description: 'AI search engine that answers questions with cited, up-to-date sources.', category: 'Chatbots', link: 'https://www.perplexity.ai', daysAgo: 2, upvoteCount: 95 },

  // --- Productivity ---
  { name: 'Notion AI', description: 'Writing, summarising and Q&A built directly into your Notion workspace.', category: 'Productivity', link: 'https://www.notion.so/product/ai', daysAgo: 16, upvoteCount: 121 },
  { name: 'Otter.ai', description: 'AI meeting assistant that records, transcribes and summarises conversations.', category: 'Productivity', link: 'https://otter.ai', daysAgo: 12, upvoteCount: 67 },
  { name: 'Motion', description: 'AI calendar and task manager that automatically plans your day.', category: 'Productivity', link: 'https://www.usemotion.com', daysAgo: 7, upvoteCount: 48 },

  // --- Marketing ---
  { name: 'AdCreative.ai', description: 'Generates conversion-focused ad creatives and social banners at scale.', category: 'Marketing', link: 'https://www.adcreative.ai', daysAgo: 13, upvoteCount: 84 },
  { name: 'Semrush AI Toolkit', description: 'AI-driven keyword research, content audits and competitor insights.', category: 'Marketing', link: 'https://www.semrush.com', daysAgo: 8, upvoteCount: 59 },
  { name: 'Writesonic', description: 'SEO-first article writer that drafts ranking-ready long-form content.', category: 'Marketing', link: 'https://writesonic.com', daysAgo: 1, upvoteCount: 33 },
];

const seed = async () => {
  await connectDB();

  console.log('🌱 Seeding database...');

  // Start fresh
  await Promise.all([
    Tool.deleteMany({}),
    Upvote.deleteMany({}),
    User.deleteMany({ email: DEMO_USER.email }),
  ]);

  // Create (or reuse) the demo user who "submitted" all seeded tools
  let demoUser = await User.findOne({ email: DEMO_USER.email });
  if (!demoUser) {
    demoUser = await User.create(DEMO_USER);
  }

  // Insert tools with staggered createdAt values
  const now = Date.now();
  for (const t of TOOLS) {
    await Tool.create({
      name: t.name,
      description: t.description,
      category: t.category,
      link: t.link,
      submittedBy: demoUser._id,
      upvoteCount: t.upvoteCount,
      createdAt: new Date(now - t.daysAgo * 24 * 60 * 60 * 1000),
    });
  }

  console.log(`✅ Seeded ${TOOLS.length} tools across 8 categories`);
  console.log(`👤 Demo login -> email: ${DEMO_USER.email} | password: ${DEMO_USER.password}`);

  // Print a couple of tool IDs useful for the demo video
  const sample = await Tool.find().limit(3);
  console.log('\n📋 Sample tool IDs (for Postman / demo video):');
  sample.forEach((tool) => {
    console.log(`   ${tool.name} (${tool.category}) -> ${tool._id}`);
  });

  await mongoose.connection.close();
  console.log('\n🎉 Done. Database seeded.');
  process.exit(0);
};

seed().catch(async (error) => {
  console.error('❌ Seeding failed:', error);
  await mongoose.connection.close();
  process.exit(1);
});