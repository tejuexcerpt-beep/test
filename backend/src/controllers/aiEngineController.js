const { Lead, Ticket, Enrollment, Payment, Notification } = require('../models');
const User = require('../models/User');
const Course = require('../models/Course');

// ─── Scoring helpers ──────────────────────────────────────────────────────────

/**
 * Compute a 0–100 score for a lead using rule-based signals from real data.
 * No external ML — pure heuristics on the lead document.
 */
function computeScore(lead) {
  let score = 0;
  const reasons = [];

  // Temperature (max 30 pts)
  if (lead.temperature === 'hot')  { score += 30; reasons.push('Hot temperature'); }
  else if (lead.temperature === 'warm') { score += 15; reasons.push('Warm temperature'); }
  else { reasons.push('Cold temperature'); }

  // Status (max 25 pts)
  const statusScore = {
    interested: 25, follow_up: 18, contacted: 12,
    callback: 10, new: 8, not_interested: 0, lost: 0, converted: 25,
  };
  score += statusScore[lead.status] ?? 8;
  if (['interested', 'follow_up'].includes(lead.status)) reasons.push(`Status: ${lead.status}`);

  // Activity count (max 15 pts)
  const actCount = lead.activities?.length ?? 0;
  if (actCount >= 5)      { score += 15; reasons.push(`${actCount} interactions`); }
  else if (actCount >= 2) { score += 8;  reasons.push(`${actCount} interactions`); }
  else if (actCount === 1){ score += 3; }

  // Notes/engagement (max 10 pts)
  const noteCount = lead.notes?.length ?? 0;
  if (noteCount >= 3) { score += 10; reasons.push('Multiple notes'); }
  else if (noteCount >= 1) { score += 5; }

  // Source quality (max 10 pts)
  const sourceBonus = { referral: 10, webinar: 8, website: 6, social_media: 5, ad: 4, manual: 3, whatsapp: 5, api: 4 };
  score += sourceBonus[lead.source] ?? 3;
  if (lead.source === 'referral') reasons.push('Referral source');

  // Recency — penalise leads not touched in >7 days (−10)
  const lastActivity = lead.activities?.slice(-1)[0]?.createdAt ?? lead.updatedAt ?? lead.createdAt;
  const daysSinceActivity = (Date.now() - new Date(lastActivity)) / 86400000;
  if (daysSinceActivity > 14)     { score -= 15; reasons.push('Inactive 14+ days'); }
  else if (daysSinceActivity > 7) { score -= 10; reasons.push('Inactive 7+ days'); }
  else if (daysSinceActivity <= 1){ score += 10; reasons.push('Active today'); }

  // Has interested courses (+5)
  if (lead.interestedCourses?.length > 0) { score += 5; reasons.push('Has course interest'); }

  // Clamp 0–100
  score = Math.max(0, Math.min(100, score));

  // Trend: compare to existing score field (last saved score)
  const prevScore = lead.score ?? 0;
  const trend = score > prevScore + 5 ? 'up' : score < prevScore - 5 ? 'down' : 'flat';

  return {
    id: lead._id.toString(),
    name: lead.name,
    company: lead.occupation || lead.qualification || lead.source || '—',
    score,
    trend,
    reason: reasons.slice(0, 3).join(' · ') || 'New lead',
    status: lead.status,
    temperature: lead.temperature,
    phone: lead.phone,
    email: lead.email,
    followUpDate: lead.followUpDate,
  };
}

/**
 * Derive sentiment from ticket notes + call outcomes + activity descriptions.
 * Pure keyword heuristic — no external NLP needed.
 */
function deriveSentiment(text = '') {
  const t = text.toLowerCase();
  const positiveWords = ['interested', 'great', 'yes', 'forward', 'proceed', 'excited', 'ready', 'confirm', 'agree', 'good', 'love', 'want', 'enroll', 'join', 'start'];
  const negativeWords = ['no', 'not interested', 'expensive', 'busy', 'later', 'never', 'reject', 'cancel', 'stop', 'too much', 'cant', "can't", 'wrong', 'bad', 'awful'];
  const pos = positiveWords.filter(w => t.includes(w)).length;
  const neg = negativeWords.filter(w => t.includes(w)).length;
  if (pos > neg) return 'positive';
  if (neg > pos) return 'negative';
  return 'neutral';
}

// ═════════════════════════════════════════════════════════════════════════════
// GET /api/ai-engine/data  — scoring + insights + sentiment + summary
// ═════════════════════════════════════════════════════════════════════════════
exports.getAIData = async (req, res) => {
  try {
    const now = new Date();
    const threeDaysAgo  = new Date(now - 3  * 86400000);
    const sevenDaysAgo  = new Date(now - 7  * 86400000);
    const thirtyDaysAgo = new Date(now - 30 * 86400000);

    // ── Fetch all leads (limit 200 for performance) ───────────────────────────
    const leads = await Lead.find({})
      .populate('interestedCourses', 'title')
      .populate('notes.createdBy', 'firstName lastName')
      .populate('activities.createdBy', 'firstName lastName')
      .sort('-updatedAt')
      .limit(200)
      .lean();

    // ── Scoring ───────────────────────────────────────────────────────────────
    const scoredLeads = leads.map(computeScore).sort((a, b) => b.score - a.score);

    const avgScore = scoredLeads.length > 0
      ? Math.round(scoredLeads.reduce((s, l) => s + l.score, 0) / scoredLeads.length)
      : 0;

    // ── Sentiment from lead activities + ticket call history ──────────────────
    const sentimentRows = [];

    // From lead activities
    for (const lead of leads.slice(0, 50)) {
      for (const act of (lead.activities ?? []).slice(-2)) {
        if (!act.description && !act.outcome) continue;
        const text = `${act.description ?? ''} ${act.outcome ?? ''}`.trim();
        if (!text) continue;
        const channel = act.type === 'call' ? 'Call'
          : act.type === 'email' ? 'Email'
          : act.type === 'whatsapp' ? 'WhatsApp'
          : act.type === 'sms' ? 'SMS' : 'Note';
        sentimentRows.push({
          contact: lead.name,
          channel,
          sentiment: deriveSentiment(text),
          snippet: text.length > 80 ? text.slice(0, 80) + '…' : text,
          time: act.createdAt ? new Date(act.createdAt).toLocaleDateString() : '—',
          leadId: lead._id.toString(),
        });
      }
    }

    // From ticket call histories
    const tickets = await Ticket.find({ 'crm.callHistory.0': { $exists: true } })
      .populate('userId', 'firstName lastName')
      .select('userId crm.callHistory crm.notes')
      .limit(50)
      .lean();

    for (const ticket of tickets) {
      for (const call of (ticket.crm?.callHistory ?? []).slice(-2)) {
        if (!call.notes) continue;
        const contact = ticket.userId
          ? `${ticket.userId.firstName} ${ticket.userId.lastName}`
          : 'Unknown';
        sentimentRows.push({
          contact,
          channel: 'Call',
          sentiment: deriveSentiment(call.notes),
          snippet: call.notes.length > 80 ? call.notes.slice(0, 80) + '…' : call.notes,
          time: call.calledAt ? new Date(call.calledAt).toLocaleDateString() : '—',
          ticketId: ticket._id?.toString(),
        });
      }
    }

    // Sentiment summary
    const posSentiment = sentimentRows.filter(s => s.sentiment === 'positive').length;
    const posRate = sentimentRows.length > 0
      ? Math.round((posSentiment / sentimentRows.length) * 100)
      : 0;

    // ── AI Insights (rule-based, computed from real data) ─────────────────────
    const insights = [];
    let insightId = 1;

    // 1. Hot leads not contacted in 3+ days
    const hotStaleLeads = leads.filter(l => {
      if (l.temperature !== 'hot') return false;
      const last = l.activities?.slice(-1)[0]?.createdAt ?? l.updatedAt;
      return (Date.now() - new Date(last)) / 86400000 > 3;
    });
    if (hotStaleLeads.length > 0) {
      insights.push({
        id: String(insightId++),
        title: `Follow up with ${hotStaleLeads.length} hot lead${hotStaleLeads.length > 1 ? 's' : ''} today`,
        description: `${hotStaleLeads.length} hot lead${hotStaleLeads.length > 1 ? 's have' : ' has'} not been contacted in 3+ days despite high engagement potential.`,
        impact: 'high',
        type: 'action',
        leads: hotStaleLeads.slice(0, 5).map(l => ({ id: l._id, name: l.name })),
      });
    }

    // 2. Best performing source
    const sourceGroups = {};
    leads.forEach(l => {
      if (!sourceGroups[l.source]) sourceGroups[l.source] = { total: 0, converted: 0 };
      sourceGroups[l.source].total++;
      if (l.status === 'converted') sourceGroups[l.source].converted++;
    });
    let bestSource = null, bestRate = 0;
    Object.entries(sourceGroups).forEach(([src, data]) => {
      const rate = data.total > 1 ? data.converted / data.total : 0;
      if (rate > bestRate) { bestRate = rate; bestSource = src; }
    });
    if (bestSource && bestRate > 0) {
      insights.push({
        id: String(insightId++),
        title: `${bestSource.replace('_', ' ')} leads convert best (${Math.round(bestRate * 100)}%)`,
        description: `Leads from ${bestSource.replace('_', ' ')} are converting at ${Math.round(bestRate * 100)}% this period — prioritise this channel.`,
        impact: 'medium',
        type: 'pattern',
      });
    }

    // 3. Leads at risk of going cold
    const atRiskLeads = leads.filter(l => {
      if (['converted', 'lost', 'not_interested'].includes(l.status)) return false;
      const last = l.activities?.slice(-1)[0]?.createdAt ?? l.updatedAt;
      const days = (Date.now() - new Date(last)) / 86400000;
      return days > 7 && l.temperature !== 'cold';
    });
    if (atRiskLeads.length > 0) {
      insights.push({
        id: String(insightId++),
        title: `${atRiskLeads.length} lead${atRiskLeads.length > 1 ? 's' : ''} at risk of going cold`,
        description: `These leads haven't been engaged in 7+ days and may lose interest. Consider a re-engagement campaign.`,
        impact: 'high',
        type: 'risk',
        leads: atRiskLeads.slice(0, 5).map(l => ({ id: l._id, name: l.name })),
      });
    }

    // 4. Follow-up leads due today
    const dueFollowUps = leads.filter(l => {
      if (!l.followUpDate) return false;
      const due = new Date(l.followUpDate);
      return due <= now && due >= sevenDaysAgo;
    });
    if (dueFollowUps.length > 0) {
      insights.push({
        id: String(insightId++),
        title: `${dueFollowUps.length} follow-up${dueFollowUps.length > 1 ? 's' : ''} due`,
        description: `${dueFollowUps.length} lead${dueFollowUps.length > 1 ? 's have' : ' has'} a follow-up date that is due. Action them now.`,
        impact: 'high',
        type: 'action',
        leads: dueFollowUps.slice(0, 5).map(l => ({ id: l._id, name: l.name })),
      });
    }

    // 5. Conversion rate trend
    const totalLeads = leads.length;
    const convertedLeads = leads.filter(l => l.status === 'converted').length;
    const convRate = totalLeads > 0 ? Math.round((convertedLeads / totalLeads) * 100) : 0;
    if (totalLeads >= 5) {
      insights.push({
        id: String(insightId++),
        title: `Overall conversion rate: ${convRate}%`,
        description: `${convertedLeads} of ${totalLeads} leads have been converted. ${convRate < 20 ? 'This is below the industry average of 20–30%. Focus on hot leads.' : 'Good conversion rate. Keep up the follow-up cadence.'}`,
        impact: convRate < 20 ? 'medium' : 'low',
        type: 'pattern',
      });
    }

    // ── Summary stats ─────────────────────────────────────────────────────────
    const summary = {
      leadsScored: scoredLeads.length,
      avgScore,
      activeInsights: insights.length,
      positiveSentimentRate: `${posRate}%`,
    };

    res.json({
      success: true,
      data: {
        summary,
        scoredLeads,
        insights,
        sentimentRows: sentimentRows.slice(0, 30),
      },
    });
  } catch (err) {
    console.error('AI Engine error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// ═════════════════════════════════════════════════════════════════════════════
// POST /api/ai-engine/search  — universal CRM search across all collections
// ═════════════════════════════════════════════════════════════════════════════
exports.search = async (req, res) => {
  try {
    const { query } = req.body;
    if (!query || query.trim().length < 2) {
      return res.status(400).json({ success: false, message: 'Query must be at least 2 characters.' });
    }
    const q = query.trim();
    const rx = { $regex: q, $options: 'i' };
    const limit = 8;

    const [leads, students, courses, tickets, payments] = await Promise.all([
      // Leads
      Lead.find({ $or: [{ name: rx }, { email: rx }, { phone: rx }, { city: rx }, { occupation: rx }] })
        .select('name email phone status temperature source')
        .limit(limit).lean(),

      // Students
      User.find({ role: 'student', $or: [{ firstName: rx }, { lastName: rx }, { email: rx }, { phone: rx }] })
        .select('firstName lastName email phone status hasPurchasedCourse')
        .limit(limit).lean(),

      // Courses
      Course.find({ $or: [{ title: rx }, { description: rx }, { tags: rx }] })
        .select('title status pricingType price enrollmentCount')
        .limit(limit).lean(),

      // Tickets
      Ticket.find({ $or: [{ subject: rx }, { description: rx }, { ticketNumber: rx }] })
        .populate('userId', 'firstName lastName')
        .select('ticketNumber subject status priority')
        .limit(limit).lean(),

      // Payments
      Payment.find({ $or: [{ invoiceNumber: rx }] })
        .populate('userId', 'firstName lastName email')
        .select('invoiceNumber amount status paidAt')
        .limit(5).lean(),
    ]);

    // Build structured results
    const results = [];

    leads.forEach(l => results.push({
      type: 'lead', id: l._id, title: l.name,
      subtitle: `${l.status} · ${l.temperature} · ${l.source}`,
      meta: l.phone || l.email || '',
      link: '/crm/pipeline',
    }));

    students.forEach(s => results.push({
      type: 'student', id: s._id,
      title: `${s.firstName} ${s.lastName}`,
      subtitle: `Student · ${s.status}${s.hasPurchasedCourse ? ' · Purchased' : ''}`,
      meta: s.email || s.phone || '',
      link: '/crm/students',
    }));

    courses.forEach(c => results.push({
      type: 'course', id: c._id, title: c.title,
      subtitle: `${c.status} · ${c.pricingType}`,
      meta: `${c.enrollmentCount ?? 0} enrolled`,
      link: '/crm/pipeline',
    }));

    tickets.forEach(t => results.push({
      type: 'ticket', id: t._id,
      title: t.subject,
      subtitle: `${t.ticketNumber} · ${t.status} · ${t.priority}`,
      meta: t.userId ? `${t.userId.firstName} ${t.userId.lastName}` : '',
      link: '/crm/support',
    }));

    payments.forEach(p => results.push({
      type: 'payment', id: p._id,
      title: `Invoice ${p.invoiceNumber}`,
      subtitle: `₹${p.amount} · ${p.status}`,
      meta: p.userId ? `${p.userId.firstName} ${p.userId.lastName}` : '',
      link: '/crm/billing',
    }));

    // AI-generated answer from results
    let answer = '';
    if (results.length === 0) {
      answer = `No results found for "${q}". Try searching by name, email, phone, or invoice number.`;
    } else {
      const byType = {};
      results.forEach(r => { byType[r.type] = (byType[r.type] || 0) + 1; });
      const summary = Object.entries(byType)
        .map(([t, c]) => `${c} ${t}${c > 1 ? 's' : ''}`)
        .join(', ');
      answer = `Found ${results.length} result${results.length > 1 ? 's' : ''} for "${q}": ${summary}.`;
    }

    res.json({ success: true, data: { answer, results, total: results.length } });
  } catch (err) {
    console.error('AI Search error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// ═════════════════════════════════════════════════════════════════════════════
// POST /api/ai-engine/chat  — CRM-aware AI chatbot powered by Groq
// ═════════════════════════════════════════════════════════════════════════════
const Groq = require('groq-sdk');

const groqClient = new Groq({ apiKey: process.env.GROQ_API_KEY });

// System prompt: gives the model full CRM context so answers are relevant
const CRM_SYSTEM_PROMPT = `You are an intelligent CRM assistant for SMaRT Simulator, an online education platform.
You help CRM agents, sub-admins, and super-admins with:
- Lead management: creating, updating, converting leads to students
- Pipeline analysis: hot/warm/cold leads, conversion rates, follow-ups
- Marketing: campaigns, segments, email templates
- Productivity: tasks, activities, notes, follow-ups, visits, route plans
- Mobile CRM: device management, push notifications
- AI insights: lead scoring, sentiment analysis, risk detection

Keep answers concise, practical, and actionable.
When asked about data, remind the user to check the live dashboard for real-time figures.
Always respond in the same language the user writes in.`;

exports.chat = async (req, res) => {
  try {
    const { messages, context } = req.body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ success: false, message: 'messages array is required.' });
    }

    // Validate each message has role + content
    for (const m of messages) {
      if (!m.role || !m.content) {
        return res.status(400).json({ success: false, message: 'Each message must have role and content.' });
      }
      if (!['user', 'assistant', 'system'].includes(m.role)) {
        return res.status(400).json({ success: false, message: `Invalid role: ${m.role}` });
      }
    }

    // Build the conversation — system prompt first, then history
    const conversation = [
      { role: 'system', content: CRM_SYSTEM_PROMPT },
      ...messages.slice(-20), // keep last 20 turns to stay within context limits
    ];

    // Optional: inject live CRM context snippet if caller passes it
    if (context && typeof context === 'string' && context.trim().length > 0) {
      conversation.splice(1, 0, {
        role: 'system',
        content: `Current CRM context:\n${context.trim()}`,
      });
    }

    const completion = await groqClient.chat.completions.create({
      model: 'llama-3.3-70b-versatile',  // fast, free-tier friendly
      messages: conversation,
      max_tokens: 1024,
      temperature: 0.7,
    });

    const reply = completion.choices[0]?.message?.content ?? '';

    res.json({
      success: true,
      data: {
        reply,
        model: completion.model,
        usage: completion.usage,
      },
    });
  } catch (err) {
    console.error('Groq chat error:', err?.message || err);

    // Surface Groq API errors clearly
    if (err?.status) {
      return res.status(err.status).json({
        success: false,
        message: err.message || 'Groq API error',
        code: err.status,
      });
    }

    res.status(500).json({ success: false, message: err.message || 'Chat failed.' });
  }
};
