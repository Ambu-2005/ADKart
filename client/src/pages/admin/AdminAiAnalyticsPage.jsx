import { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Bot,
  MessageSquare,
  RefreshCw,
  ThumbsDown,
  ThumbsUp
} from 'lucide-react';
import { adminApi } from '../../api/services.js';
import { AdminLayout } from '../../components/admin/AdminLayout.jsx';
import { Loader } from '../../components/common/Loader.jsx';
import { formatINR } from '../../utils/formatters.js';

export function AdminAiAnalyticsPage() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAnalytics = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.aiAnalytics();
      setAnalytics(res.analytics);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load AI analytics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  if (loading) {
    return (
      <AdminLayout title="AI Shopping Analytics" subtitle="Gemini assistant usage & insights">
        <Loader label="Loading AI analytics..." />
      </AdminLayout>
    );
  }

  const usage = analytics?.apiUsage || {};
  const feedback = analytics?.feedback || {};

  const cards = [
    {
      label: 'Total Conversations',
      value: analytics?.totalConversations ?? 0,
      sub: `${analytics?.dailyConversations?.length || 0} active day(s) in last 7d`,
      icon: MessageSquare,
      color: 'bg-blue-50 text-blue-600'
    },
    {
      label: 'Total AI Requests',
      value: usage.totalRequests ?? 0,
      sub: `Avg latency: ${usage.avgLatencyMs ?? 0} ms`,
      icon: Activity,
      color: 'bg-orange-50 text-adkart-orange'
    },
    {
      label: 'Customer Feedback',
      value: `${feedback.thumbsUp ?? 0} 👍 / ${feedback.thumbsDown ?? 0} 👎`,
      sub: 'Live shopper ratings',
      icon: ThumbsUp,
      color: 'bg-emerald-50 text-emerald-600'
    },
    {
      label: 'AI Failures / Fallback',
      value: `${usage.failureCount ?? 0} / ${usage.fallbackCount ?? 0}`,
      sub: `Model: ${usage.model || 'gemini-3.8-flash'} (${usage.geminiConfigured ? 'API Ready' : 'DB Fallback'})`,
      icon: AlertTriangle,
      color: 'bg-amber-50 text-amber-600'
    }
  ];

  return (
    <AdminLayout
      title="AI Shopping Analytics"
      subtitle="Live metrics across ADKart Gemini assistant conversations, searches, and customer feedback"
      actions={
        <button
          type="button"
          onClick={loadAnalytics}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-adkart-navy hover:bg-adkart-navy-light text-white text-xs font-semibold"
        >
          <RefreshCw size={14} />
          Refresh
        </button>
      }
    >
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map(({ label, value, sub, icon: Icon, color }) => (
          <div
            key={label}
            className="bg-white rounded-2xl border border-slate-200 p-5 flex items-start justify-between gap-2"
          >
            <div>
              <p className="text-xs font-semibold text-adkart-muted uppercase">{label}</p>
              <p className="text-xl font-extrabold text-adkart-navy mt-1">{value}</p>
              <p className="text-xs text-adkart-muted mt-1">{sub}</p>
            </div>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
              <Icon size={20} />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Daily Conversations & Top Categories */}
        <section className="xl:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div>
            <h2 className="text-base font-extrabold text-adkart-navy">Daily Conversations (7 Days)</h2>
            {!analytics?.dailyConversations?.length ? (
              <p className="text-xs text-adkart-muted mt-2">No saved conversations in the last 7 days.</p>
            ) : (
              <div className="mt-3 space-y-2">
                {analytics.dailyConversations.map((day) => (
                  <div key={day.date} className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-adkart-ink">{day.date}</span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 font-bold text-adkart-navy">
                      {day.count} chat(s)
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-100">
            <h2 className="text-base font-extrabold text-adkart-navy">Most Searched Categories</h2>
            {!analytics?.mostSearchedCategories?.length ? (
              <p className="text-xs text-adkart-muted mt-2">No category matches logged yet.</p>
            ) : (
              <div className="mt-2.5 flex flex-wrap gap-2">
                {analytics.mostSearchedCategories.map((cat) => (
                  <span
                    key={cat.categorySlug}
                    className="px-2.5 py-1 rounded-full bg-orange-50 text-adkart-orange text-xs font-semibold border border-orange-200"
                  >
                    {cat.categorySlug} ({cat.count})
                  </span>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Popular Customer Questions */}
        <section className="xl:col-span-7 bg-white rounded-2xl border border-slate-200 p-5">
          <h2 className="text-base font-extrabold text-adkart-navy">Popular Customer Questions</h2>
          {!analytics?.popularQuestions?.length ? (
            <p className="text-xs text-adkart-muted mt-2">No questions logged yet.</p>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="border-b border-slate-200 text-adkart-muted uppercase">
                  <tr>
                    <th className="py-2 pr-3">Query</th>
                    <th className="py-2 pr-3">Language</th>
                    <th className="py-2 text-right">Count</th>
                  </tr>
                </thead>
                <tbody>
                  {analytics.popularQuestions.map((q, idx) => (
                    <tr key={`${q.question}-${idx}`} className="border-b border-slate-100 last:border-b-0">
                      <td className="py-2 pr-3 font-medium text-adkart-ink">{q.question}</td>
                      <td className="py-2 pr-3 text-adkart-muted">{q.language}</td>
                      <td className="py-2 text-right font-bold text-adkart-navy">{q.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Most Requested Products */}
        <section className="xl:col-span-6 bg-white rounded-2xl border border-slate-200 p-5">
          <h2 className="text-base font-extrabold text-adkart-navy">Most Requested Products</h2>
          {!analytics?.mostRequestedProducts?.length ? (
            <p className="text-xs text-adkart-muted mt-2">No AI product requests recorded yet.</p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {analytics.mostRequestedProducts.map((prod) => (
                <div
                  key={prod.productId}
                  className="flex items-center justify-between gap-2 text-xs border-b border-slate-100 pb-2 last:border-b-0"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-adkart-navy truncate">{prod.title}</p>
                    <p className="text-adkart-muted">
                      {prod.brand} • {formatINR(prod.sellingPrice)}
                    </p>
                  </div>
                  <span className="shrink-0 px-2 py-0.5 rounded-full bg-slate-100 font-bold text-adkart-navy">
                    {prod.requests} hit(s)
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Unanswered Questions & Recent Feedback */}
        <section className="xl:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div>
            <h2 className="text-base font-extrabold text-adkart-navy">Unanswered Questions</h2>
            {!analytics?.unansweredQuestions?.length ? (
              <p className="text-xs text-adkart-muted mt-2">Zero unanswered questions logged.</p>
            ) : (
              <ul className="mt-2 space-y-1.5 text-xs">
                {analytics.unansweredQuestions.map((item, idx) => (
                  <li key={`${item._id || idx}`} className="flex items-center justify-between gap-2 text-adkart-ink">
                    <span className="truncate">{item.queryText}</span>
                    <span className="text-[11px] text-adkart-muted shrink-0">{item.language}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="pt-4 border-t border-slate-100">
            <h2 className="text-base font-extrabold text-adkart-navy flex items-center gap-1.5">
              <Bot size={16} className="text-adkart-orange" />
              Recent Customer Feedback
            </h2>
            {!feedback.recent?.length ? (
              <p className="text-xs text-adkart-muted mt-2">No feedback submitted yet.</p>
            ) : (
              <div className="mt-2 space-y-2 text-xs">
                {feedback.recent.map((fb, idx) => (
                  <div key={`${fb._id || idx}`} className="flex items-center justify-between gap-2">
                    <span className="truncate text-adkart-ink">
                      {fb.queryText || fb.feedback?.comment || 'Assistant response'}
                    </span>
                    <span className="inline-flex items-center gap-1 shrink-0 font-bold">
                      {fb.feedback?.rating === 'up' ? (
                        <ThumbsUp size={13} className="text-emerald-600" />
                      ) : (
                        <ThumbsDown size={13} className="text-red-600" />
                      )}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}
