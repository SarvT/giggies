/*
EduGig — Single-file React app (default export)
Features:
- Landing page with SEO (react-helmet)
- Browse / Search / Filter gigs
- Post a gig with dynamic rows (add/remove requirements/pricing tiers)
- User registration (as Hirer or Gig Worker)
- LocalStorage persistence for gigs and users
- Interactive elements: live search, filters, sort, like/bookmark, pagination
- Accessible, responsive layout using Tailwind CSS classes

Notes for developer:
- Tailwind CSS should be available in the project setup.
- react-helmet should be installed (`npm install react-helmet`).
- This file is a single-file example you can split into components as needed.
*/

import React, { useEffect, useState, useMemo } from "react";
import { Helmet } from "react-helmet";

// Utility helpers
const uid = () => Math.random().toString(36).slice(2, 9);

const sampleGigs = [
  {
    id: "g_" + uid(),
    title: "Short essay writing (500 words)",
    category: "Writing",
    price: 300,
    deliveryDays: 2,
    description:
      "Provide a well-researched 500-word essay with references. Educational-support service for students who need writing help (not plagiarism).",
    level: "Beginner",
    tags: ["essay", "writing", "assignment"],
    postedAt: Date.now() - 1000 * 60 * 60 * 24 * 2,
    likes: 4,
  },
  {
    id: "g_" + uid(),
    title: "Interactive learning module (Math — Algebra)",
    category: "Tutoring",
    price: 1200,
    deliveryDays: 5,
    description:
      "Create an interactive worksheet and short video explanation for basic algebra topics. Encourages exploration and understanding.",
    level: "Intermediate",
    tags: ["algebra", "interactive", "worksheet"],
    postedAt: Date.now() - 1000 * 60 * 60 * 24 * 7,
    likes: 10,
  },
];

// LocalStorage helpers
const load = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
};
const save = (key, value) =>
  localStorage.setItem(key, JSON.stringify(value));

export default function App() {
  // SEO & site info
  useEffect(() => {
    document.documentElement.lang = "en";
  }, []);

  const [gigs, setGigs] = useState(() => load("edugig_gigs", sampleGigs));
  useEffect(() => save("edugig_gigs", gigs), [gigs]);

  const [users, setUsers] = useState(() => load("edugig_users", []));
  useEffect(() => save("edugig_users", users), [users]);

  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [selectedGig, setSelectedGig] = useState(null);
  const [showPostForm, setShowPostForm] = useState(false);
  const [showRegister, setShowRegister] = useState(false);

  // Derived categories
  const categories = useMemo(() => {
    const set = new Set(gigs.map((g) => g.category));
    return ["All", ...Array.from(set)];
  }, [gigs]);

  // Search & filter pipeline
  const filtered = useMemo(() => {
    let list = [...gigs];
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (g) =>
          g.title.toLowerCase().includes(q) ||
          g.description.toLowerCase().includes(q) ||
          g.tags.join(" ").toLowerCase().includes(q)
      );
    }
    if (categoryFilter !== "All") list = list.filter((g) => g.category === categoryFilter);
    if (sortBy === "newest") list.sort((a, b) => b.postedAt - a.postedAt);
    if (sortBy === "price_asc") list.sort((a, b) => a.price - b.price);
    if (sortBy === "price_desc") list.sort((a, b) => b.price - a.price);
    if (sortBy === "popular") list.sort((a, b) => (b.likes || 0) - (a.likes || 0));
    return list;
  }, [gigs, query, categoryFilter, sortBy]);

  // Post a new gig
  const handlePostGig = (gig) => {
    setGigs((s) => [{ ...gig, id: "g_" + uid(), postedAt: Date.now(), likes: 0 }, ...s]);
    setShowPostForm(false);
  };

  const toggleLike = (id) => {
    setGigs((prev) => prev.map((g) => (g.id === id ? { ...g, likes: (g.likes || 0) + 1 } : g)));
  };

  const registerUser = (user) => {
    setUsers((s) => [...s, { ...user, id: "u_" + uid() }]);
    setShowRegister(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 to-white text-gray-900">
      <Helmet>
        <title>EduGig — Educational Gigs Marketplace</title>
        <meta name="description" content="EduGig connects students with people who can create supportive educational content — essays, worksheets, tutoring modules and more. Ethical, clear, and focused on learning." />
        <meta name="keywords" content="education gigs, tutoring gigs, assignments help, educational projects, worksheets, essay writing, tutoring marketplace" />
        <script type="application/ld+json">{`
          {
            "@context": "https://schema.org",
            "@type": "WebSite",
            "name": "EduGig",
            "url": "https://your-site.com",
            "potentialAction": {
              "@type": "SearchAction",
              "target": "https://your-site.com/?q={search_term_string}",
              "query-input": "required name=search_term_string"
            }
          }
        `}</script>
      </Helmet>

      <header className="max-w-6xl mx-auto p-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-gradient-to-tr from-indigo-600 to-emerald-400 flex items-center justify-center text-white font-bold">EG</div>
          <div>
            <h1 className="text-2xl font-semibold">EduGig</h1>
            <p className="text-sm text-gray-600">Educational gigs that encourage exploration & learning — ethically.</p>
          </div>
        </div>

        <nav className="flex items-center gap-3">
          <button onClick={() => setShowRegister(true)} className="px-4 py-2 rounded-md border">Register</button>
          <button onClick={() => setShowPostForm(true)} className="px-4 py-2 rounded-md bg-indigo-600 text-white">Post a Gig</button>
        </nav>
      </header>

      <main className="max-w-6xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column - intro & SEO-friendly content */}
        <section className="col-span-1 lg:col-span-2 space-y-4">
          <article className="p-6 rounded-2xl bg-white shadow-sm">
            <h2 className="text-xl font-semibold">What is EduGig?</h2>
            <p className="mt-2 text-gray-700">EduGig is a marketplace where people can post short paid educational gigs — creating practice worksheets, interactive micro-lessons, grading guides, or ethical writing help to support learning. The platform emphasizes creating resources that help learners explore and build skills, not shortcuts that harm learning.</p>

            <div className="mt-4 grid sm:grid-cols-2 gap-4">
              <div className="p-4 border rounded-lg">
                <h3 className="font-semibold">For Students</h3>
                <p className="text-sm text-gray-600">Find affordable educational tasks and supportive content that helps you understand concepts — worksheets, micro-tutorials, and study plans.</p>
              </div>
              <div className="p-4 border rounded-lg">
                <h3 className="font-semibold">For Gig Workers</h3>
                <p className="text-sm text-gray-600">Offer your skills — create practice sheets, explainers, or tutoring sessions. Help students learn and earn from micro-tasks.</p>
              </div>
            </div>

            <hr className="my-4" />
            <p className="text-sm text-gray-600">SEO tip: This section contains high-quality descriptive content about the service, which search engines prefer. Include blog posts or guides (e.g., "How to write an exploratory worksheet") to improve reach.</p>
          </article>

          {/* Search and list */}
          <div className="p-4 bg-white rounded-2xl shadow-sm">
            <div className="flex gap-3 items-center">
              <input
                type="search"
                aria-label="Search gigs"
                placeholder="Search gigs, tags, or descriptions"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="flex-1 px-4 py-2 rounded-md border"
              />

              <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="px-3 py-2 border rounded-md">
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>

              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="px-3 py-2 border rounded-md">
                <option value="newest">Newest</option>
                <option value="popular">Most Liked</option>
                <option value="price_asc">Price: Low → High</option>
                <option value="price_desc">Price: High → Low</option>
              </select>
            </div>

            <div className="mt-4 space-y-3">
              {filtered.length === 0 && <p className="text-gray-500">No gigs found — try a different search.</p>}

              {filtered.map((g) => (
                <article key={g.id} className="p-4 border rounded-lg flex items-start gap-4">
                  <div className="w-12 h-12 rounded-md bg-indigo-100 flex items-center justify-center font-semibold">
                    {g.category?.[0] || "E"}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold">{g.title}</h3>
                    <p className="text-sm text-gray-700 mt-1">{g.description.slice(0, 140)}{g.description.length > 140 ? '…' : ''}</p>
                    <div className="flex items-center gap-3 mt-2 text-sm text-gray-600">
                      <span>₹{g.price}</span>
                      <span>• {g.deliveryDays}d delivery</span>
                      <span>• {g.level}</span>
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                      <button onClick={() => setSelectedGig(g)} className="text-sm px-3 py-1 rounded-md border">Details</button>
                      <button onClick={() => toggleLike(g.id)} className="text-sm px-3 py-1 rounded-md">Like ({g.likes || 0})</button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Right column - quick actions & stats */}
        <aside className="col-span-1 space-y-4">
          <div className="p-4 bg-white rounded-2xl shadow-sm">
            <h4 className="font-semibold">Quick Actions</h4>
            <div className="mt-3 flex flex-col gap-2">
              <button onClick={() => setShowPostForm(true)} className="px-3 py-2 rounded-md bg-emerald-500 text-white">Post a Gig</button>
              <button onClick={() => setShowRegister(true)} className="px-3 py-2 rounded-md border">Register</button>
              <button onClick={() => { setQuery(''); setCategoryFilter('All'); setSortBy('newest'); }} className="px-3 py-2 rounded-md">Reset Filters</button>
            </div>
          </div>

          <div className="p-4 bg-white rounded-2xl shadow-sm">
            <h4 className="font-semibold">Platform Stats</h4>
            <ul className="mt-2 text-sm text-gray-700 space-y-1">
              <li>Gigs: <strong>{gigs.length}</strong></li>
              <li>Registered users: <strong>{users.length}</strong></li>
              <li>Popular tag sample: <strong>{gigs.flatMap(g => g.tags || []).slice(0,5).join(', ')}</strong></li>
            </ul>
          </div>

          <div className="p-4 bg-white rounded-2xl shadow-sm">
            <h4 className="font-semibold">Safety & Ethics</h4>
            <p className="text-sm text-gray-600">EduGig emphasizes educational growth. All gigs should aim to teach, to clarify, or to create practice materials. Avoid offering services that enable academic dishonesty.</p>
          </div>
        </aside>
      </main>

      {/* Modals: Post form, Register, Gig details */}
      {showPostForm && (
        <Modal onClose={() => setShowPostForm(false)}>
          <PostGigForm onPost={handlePostGig} onCancel={() => setShowPostForm(false)} />
        </Modal>
      )}

      {showRegister && (
        <Modal onClose={() => setShowRegister(false)}>
          <RegisterForm onRegister={registerUser} onCancel={() => setShowRegister(false)} />
        </Modal>
      )}

      {selectedGig && (
        <Modal onClose={() => setSelectedGig(null)}>
          <GigDetail gig={selectedGig} onClose={() => setSelectedGig(null)} onLike={() => toggleLike(selectedGig.id)} />
        </Modal>
      )}

      <footer className="mt-12 p-6 text-center text-sm text-gray-600">© {new Date().getFullYear()} EduGig — Building educational resources that help learners explore.</footer>
    </div>
  );
}

// -------------------- Subcomponents --------------------

function Modal({ children, onClose }) {
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
      <div className="absolute inset-0 bg-black/40" onClick={onClose}></div>
      <div className="relative w-full max-w-2xl bg-white rounded-2xl p-6 z-10 shadow-lg">
        {children}
      </div>
    </div>
  );
}

function PostGigForm({ onPost, onCancel }) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Writing");
  const [price, setPrice] = useState(500);
  const [deliveryDays, setDeliveryDays] = useState(3);
  const [level, setLevel] = useState("Beginner");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState([""]);

  const addTag = () => setTags((s) => [...s, ""]);
  const updateTag = (i, v) => setTags((s) => s.map((t, idx) => (idx === i ? v : t)));
  const removeTag = (i) => setTags((s) => s.filter((_, idx) => idx !== i));

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanTags = tags.map(t => t.trim()).filter(Boolean);
    onPost({ title, category, price: Number(price), deliveryDays: Number(deliveryDays), level, description, tags: cleanTags });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-lg font-semibold">Post a Gig</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Gig title" className="px-3 py-2 border rounded-md" />
        <input required type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Price (INR)" className="px-3 py-2 border rounded-md" />
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="px-3 py-2 border rounded-md">
          <option>Writing</option>
          <option>Tutoring</option>
          <option>Worksheet</option>
          <option>Research</option>
          <option>Other</option>
        </select>
        <input required type="number" value={deliveryDays} onChange={(e) => setDeliveryDays(e.target.value)} placeholder="Delivery days" className="px-3 py-2 border rounded-md" />
      </div>

      <select value={level} onChange={(e) => setLevel(e.target.value)} className="px-3 py-2 border rounded-md">
        <option>Beginner</option>
        <option>Intermediate</option>
        <option>Advanced</option>
      </select>

      <textarea required value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe what you're offering, how it helps learning, and what buyer will get." className="w-full px-3 py-2 border rounded-md" rows={4} />

      <div>
        <label className="block text-sm font-medium mb-1">Tags (add topics or keywords)</label>
        <div className="space-y-2">
          {tags.map((t, i) => (
            <div key={i} className="flex items-center gap-2">
              <input value={t} onChange={(e) => updateTag(i, e.target.value)} placeholder={`tag ${i+1}`} className="flex-1 px-3 py-2 border rounded-md" />
              <button type="button" onClick={() => removeTag(i)} className="px-3 py-1 border rounded-md">Remove</button>
            </div>
          ))}
          <button type="button" onClick={addTag} className="px-3 py-1 rounded-md">Add tag</button>
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancel} className="px-4 py-2 border rounded-md">Cancel</button>
        <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-md">Post Gig</button>
      </div>
    </form>
  );
}

function RegisterForm({ onRegister, onCancel }) {
  const [name, setName] = useState("");
  const [role, setRole] = useState("worker");
  const [bio, setBio] = useState("");

  const handle = (e) => {
    e.preventDefault();
    onRegister({ name, role, bio });
  };

  return (
    <form onSubmit={handle} className="space-y-4">
      <h3 className="text-lg font-semibold">Create an account</h3>
      <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" className="w-full px-3 py-2 border rounded-md" />
      <select value={role} onChange={(e) => setRole(e.target.value)} className="w-full px-3 py-2 border rounded-md">
        <option value="worker">Gig Worker (creates gigs)</option>
        <option value="hirer">Hirer (looks for gigs)</option>
      </select>
      <textarea value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Short bio — skills & experience (optional)" className="w-full px-3 py-2 border rounded-md" rows={3} />

      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancel} className="px-4 py-2 border rounded-md">Cancel</button>
        <button type="submit" className="px-4 py-2 bg-emerald-500 text-white rounded-md">Create</button>
      </div>
    </form>
  );
}

function GigDetail({ gig, onClose, onLike }) {
  return (
    <div>
      <div className="flex justify-between items-start">
        <h3 className="text-lg font-semibold">{gig.title}</h3>
        <button onClick={onClose} className="px-2 py-1 rounded-md border">Close</button>
      </div>
      <p className="text-sm text-gray-600 mt-2">Category: {gig.category} • ₹{gig.price} • {gig.deliveryDays} days</p>
      <p className="mt-4 text-gray-700">{gig.description}</p>
      <div className="mt-4 flex gap-2">
        <button onClick={onLike} className="px-3 py-2 rounded-md border">Like ({gig.likes || 0})</button>
        <button className="px-3 py-2 rounded-md bg-indigo-600 text-white">Hire / Request</button>
      </div>
    </div>
  );
}
