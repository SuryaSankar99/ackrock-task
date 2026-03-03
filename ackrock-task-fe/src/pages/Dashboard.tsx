import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { Plus, Pencil, Trash2, BookOpen, Send, X } from "lucide-react";

interface Article {
  id: string;
  title: string;
  content: string;
}

export default function Articles() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const permissions = user.permissions || {};

  const [articles, setArticles] = useState<Article[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchArticles = async () => {
    try {
      const res = await api.get("/api/articals");
      setArticles(res.data);
    } catch (err) {
      console.error("Failed to fetch", err);
    }
  };

  useEffect(() => {
    fetchArticles();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setLoading(true);
    try {
      if (editingId) {
        await api.put(`/api/articals/${editingId}`, { title, content });
        setEditingId(null);
      } else {
        await api.post("/api/articals", { title, content });
      }
      setTitle("");
      setContent("");
      fetchArticles();
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (article: Article) => {
    setTitle(article.title);
    setContent(article.content);
    setEditingId(article.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this article?")) return;
    await api.delete(`/api/articals/${id}`);
    fetchArticles();
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-12">
      <div className="max-w-5xl mx-auto space-y-10">
        
        <header className="flex items-center justify-between">
          <div>
            <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight">Articles</h2>
            <p className="text-slate-500 mt-1">Manage and publish your latest content.</p>
          </div>
          <div className="bg-white p-2 rounded-full shadow-sm border border-slate-200">
             <BookOpen className="text-blue-600" size={24} />
          </div>
        </header>

        {permissions.can_create && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="border-b border-slate-100 bg-slate-50/50 px-6 py-4">
              <h3 className="font-semibold text-slate-700 flex items-center gap-2">
                {editingId ? <Pencil size={18} /> : <Plus size={18} />}
                {editingId ? "Edit Article" : "Create New Article"}
              </h3>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <input
                type="text"
                placeholder="Article Title"
                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all font-medium"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <textarea
                placeholder="Write your content here..."
                rows={4}
                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                value={content}
                onChange={(e) => setContent(e.target.value)}
              />
              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-semibold transition-all disabled:opacity-50"
                >
                  <Send size={18} />
                  {editingId ? "Update Post" : "Publish Article"}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={() => { setEditingId(null); setTitle(""); setContent(""); }}
                    className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-600 px-6 py-2.5 rounded-xl font-semibold transition-all"
                  >
                    <X size={18} /> Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4">
          {articles.length > 0 ? (
            articles.map((article) => (
              <div
                key={article.id}
                className="group bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all flex justify-between items-start"
              >
                <div className="space-y-2">
                  <h3 className="text-xl font-bold text-slate-800 group-hover:text-blue-600 transition-colors">
                    {article.title}
                  </h3>
                  <p className="text-slate-600 leading-relaxed line-clamp-2">
                    {article.content}
                  </p>
                </div>

                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  {permissions.can_update && (
                    <button
                      onClick={() => handleEdit(article)}
                      className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                      title="Edit"
                    >
                      <Pencil size={20} />
                    </button>
                  )}
                  {permissions.can_delete && (
                    <button
                      onClick={() => handleDelete(article.id)}
                      className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                      title="Delete"
                    >
                      <Trash2 size={20} />
                    </button>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-20 bg-white rounded-2xl border-2 border-dashed border-slate-200">
              <p className="text-slate-400">No articles found. Start by creating one above.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}