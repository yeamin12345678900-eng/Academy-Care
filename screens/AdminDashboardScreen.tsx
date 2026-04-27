
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Book, 
  Settings, 
  TrendingUp, 
  CheckCircle2, 
  XCircle, 
  Trash2, 
  Search,
  MoreVertical,
  ArrowLeft,
  Filter,
  Download,
  Plus,
  Edit2
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area
} from 'recharts';
import { useApp } from '../context/AppContext';
import { BookSummary, PaymentRequest } from '../types';

const AdminDashboardScreen: React.FC = () => {
  const navigate = useNavigate();
  const { 
    summaries, 
    allUsers, 
    paymentRequests,
    approveBkashPayment,
    rejectBkashPayment,
    deleteSummary, 
    updateSummary, 
    showToast 
  } = useApp();
  const [activeTab, setActiveTab] = useState<'overview' | 'summaries' | 'users' | 'payments' | 'settings'>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'approved' | 'pending' | 'draft'>('all');
  const [filterPaymentStatus, setFilterPaymentStatus] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');
  const [editingSummary, setEditingSummary] = useState<BookSummary | null>(null);

  // Stats calculation (real data only)
  const totalSummaries = summaries.length;
  const totalReaders = allUsers.length;
  const approvedPayments = paymentRequests.filter(r => r.status === 'approved');
  const revenue = approvedPayments.reduce((acc, r) => acc + (r.totalAmount || 0), 0);
  const pendingPaymentsCount = paymentRequests.filter(r => r.status === 'pending').length;

  // Chart data (Calculated from real data)
  const salesData = [
    { name: 'Current Total', sales: revenue }
  ];

  const userData = [
    { name: 'Total Registered', users: totalReaders }
  ];

  // Form states for editing
  const [editTitle, setEditTitle] = useState('');
  const [editAuthor, setEditAuthor] = useState('');
  const [editPrice, setEditPrice] = useState(0);
  const [editCategory, setEditCategory] = useState('');
  const [editThumbnail, setEditThumbnail] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editPages, setEditPages] = useState(0);
  const [editPreviewPdfUrl, setEditPreviewPdfUrl] = useState('');
  const [editFullPdfUrl, setEditFullPdfUrl] = useState('');
  const [editAudioUrl, setEditAudioUrl] = useState('');
  const [editVideoUrl, setEditVideoUrl] = useState('');
  const [editInfographicUrl, setEditInfographicUrl] = useState('');
  const [editFlashcardsJson, setEditFlashcardsJson] = useState('');
  const [editQuizJson, setEditQuizJson] = useState('');
  const [editImagePagesJson, setEditImagePagesJson] = useState('');
  const [editPreviewImagePagesJson, setEditPreviewImagePagesJson] = useState('');
  const [editChatContext, setEditChatContext] = useState('');

  const handleStartEdit = (summary: BookSummary) => {
    setEditingSummary(summary);
    setEditTitle(summary.title);
    setEditAuthor(summary.author);
    setEditPrice(summary.price);
    setEditCategory(summary.category);
    setEditThumbnail(summary.thumbnail);
    setEditDescription(summary.description);
    setEditPages(summary.pages);
    setEditPreviewPdfUrl(summary.previewPdfUrl || '');
    setEditFullPdfUrl(summary.fullPdfUrl || '');
    setEditAudioUrl(summary.audioUrl || '');
    setEditVideoUrl(summary.videoUrl || '');
    setEditInfographicUrl(summary.infographicUrl || '');
    setEditFlashcardsJson(summary.flashcards ? JSON.stringify(summary.flashcards, null, 2) : '');
    setEditQuizJson(summary.quiz ? JSON.stringify(summary.quiz, null, 2) : '');
    setEditImagePagesJson(summary.imagePages ? JSON.stringify(summary.imagePages, null, 2) : '');
    setEditPreviewImagePagesJson(summary.previewImagePages ? JSON.stringify(summary.previewImagePages, null, 2) : '');
    setEditChatContext(summary.chatContext || '');
  };

  const handleUpdateSummary = () => {
    if (!editingSummary) return;

    let flashcards = undefined;
    try { if (editFlashcardsJson) flashcards = JSON.parse(editFlashcardsJson); } catch (e) { console.error('Flashcards JSON parse error'); }

    let quiz = undefined;
    try { if (editQuizJson) quiz = JSON.parse(editQuizJson); } catch (e) { console.error('Quiz JSON parse error'); }

    let imagePages = undefined;
    try { if (editImagePagesJson) imagePages = JSON.parse(editImagePagesJson); } catch (e) { console.error('ImagePages JSON parse error'); }

    let previewImagePages = undefined;
    try { if (editPreviewImagePagesJson) previewImagePages = JSON.parse(editPreviewImagePagesJson); } catch (e) { console.error('PreviewImagePages JSON parse error'); }

    updateSummary(editingSummary.id, {
      title: editTitle,
      author: editAuthor,
      price: editPrice,
      category: editCategory,
      thumbnail: editThumbnail,
      description: editDescription,
      pages: editPages,
      previewPdfUrl: editPreviewPdfUrl,
      fullPdfUrl: editFullPdfUrl,
      audioUrl: editAudioUrl,
      videoUrl: editVideoUrl,
      infographicUrl: editInfographicUrl,
      flashcards,
      quiz,
      imagePages,
      previewImagePages,
      chatContext: editChatContext,
    });
    setEditingSummary(null);
  };

  const filteredSummaries = summaries.filter(s => {
    const matchesSearch = s.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          s.author.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const stats = [
    { label: 'Platform Revenue', value: `৳${revenue.toLocaleString()}`, icon: TrendingUp, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
    { label: 'Total Readers', value: totalReaders.toLocaleString(), icon: Users, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { label: 'Pending Payments', value: pendingPaymentsCount.toString(), icon: CheckCircle2, color: 'text-orange-500', bg: 'bg-orange-500/10' },
  ];

  const renderOverview = () => (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center bg-primary/10 p-5 rounded-2xl border border-primary/20">
        <div>
          <h3 className="text-lg font-bold text-primary">New Content</h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">Publish professional book summaries to the platform</p>
        </div>
        <button 
          onClick={() => navigate('/upload')}
          className="bg-primary text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-primary/25 hover:bg-primary/90 transition-all"
        >
          <Plus className="w-5 h-5" /> Upload Summary
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className={`${stat.bg} p-3 rounded-xl`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
              <span className="text-xs font-bold text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded-full">+12.5%</span>
            </div>
            <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">{stat.label}</p>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{stat.value}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Revenue Growth</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesData}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '12px', color: '#fff' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Area type="monotone" dataKey="sales" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Recent Activity</h3>
          <div className="space-y-4">
            {[
              { user: 'Admin', action: 'published a new summary', time: '2 mins ago', icon: Book, color: 'text-blue-500' },
              { user: 'Reader', action: 'purchased "Deep Work" summary', time: '15 mins ago', icon: TrendingUp, color: 'text-emerald-500' },
              { user: 'System', action: 'database optimization complete', time: '1 hour ago', icon: CheckCircle2, color: 'text-violet-500' },
              { user: 'Library', action: 'updated 3 summary metadata', time: '3 hours ago', icon: Book, color: 'text-amber-500' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-4 p-3 hover:bg-slate-50 dark:hover:bg-slate-900/50 rounded-xl transition-colors">
                <div className="size-10 rounded-full bg-slate-100 dark:bg-slate-900 flex items-center justify-center">
                  <item.icon className={`w-5 h-5 ${item.color}`} />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    <span className="text-primary">{item.user}</span> {item.action}
                  </p>
                  <p className="text-xs text-slate-500">{item.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderSummaries = () => (
    <div className="space-y-4 animate-fade-in">
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input 
            type="text"
            placeholder="Search summaries or authors..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-100 dark:bg-slate-900 border-none rounded-xl focus:ring-2 focus:ring-primary/50 text-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
          <div className="flex gap-2 w-full md:w-auto">
          {['all', 'pending', 'approved', 'draft'].map((status) => (
            <button 
              key={status}
              onClick={() => setFilterStatus(status as any)}
              className={`flex-1 md:flex-none px-4 py-2 rounded-xl text-sm font-bold transition-all capitalize ${filterStatus === status ? 'bg-primary text-white' : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400'}`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Summary</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
              {filteredSummaries.map((summary) => {
                return (
                  <tr key={summary.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img src={summary.thumbnail} alt="" className="w-10 h-10 rounded-lg object-cover" />
                        <div className="flex flex-col">
                            <span className="font-bold text-slate-900 dark:text-white text-sm truncate max-w-[150px]">{summary.title}</span>
                            <span className="text-xs text-slate-500">{summary.author} • ${summary.price} • {summary.pages} Pages</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => handleStartEdit(summary)}
                          className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Edit2 className="w-5 h-5" />
                        </button>
                        <button 
                          onClick={() => deleteSummary(summary.id)}
                          className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderUsers = () => (
    <div className="space-y-4 animate-fade-in">
      <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 flex justify-between items-center">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">User Management</h3>
        <button className="bg-primary text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2">
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">User</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Role</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Joined</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
              {allUsers.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <img src={user.avatar} alt="" className="size-8 rounded-full object-cover" />
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-900 dark:text-white text-sm">{user.name}</span>
                        <span className="text-xs text-slate-500">{user.email}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-slate-600 dark:text-slate-400 capitalize">{user.role}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-slate-600 dark:text-slate-400">N/A</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${!user.isAnonymous ? 'bg-emerald-500/10 text-emerald-500' : 'bg-slate-500/10 text-slate-500'}`}>
                      {user.isAnonymous ? 'Guest' : 'Verified'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg transition-colors">
                      <MoreVertical className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderPayments = () => (
    <div className="space-y-4 animate-fade-in">
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Payment Requests</h3>
        <div className="flex gap-2">
          {['all', 'pending', 'approved', 'rejected'].map((status) => (
            <button 
              key={status}
              onClick={() => setFilterPaymentStatus(status as any)}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all capitalize ${filterPaymentStatus === status ? 'bg-primary text-white' : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400'}`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">User</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Transaction Info</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Items</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Amount</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
              {paymentRequests
                .filter(r => filterPaymentStatus === 'all' || r.status === filterPaymentStatus)
                .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0))
                .map((request) => (
                <tr key={request.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="font-bold text-slate-900 dark:text-white text-sm">{request.userName}</span>
                      <span className="text-xs text-slate-500">{request.userEmail}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-xs font-black text-primary uppercase">{request.paymentMethod}</span>
                      <span className="text-sm font-bold text-slate-700 dark:text-slate-300">TrxID: {request.transactionId}</span>
                      <span className="text-xs text-slate-500">From: {request.senderNumber}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className="text-sm font-bold text-slate-600 dark:text-slate-400">{request.summaryIds?.length || 0} items</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className="text-sm font-black text-slate-900 dark:text-white">৳{request.totalAmount}</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      request.status === 'approved' ? 'bg-emerald-500/10 text-emerald-500' : 
                      request.status === 'rejected' ? 'bg-rose-500/10 text-rose-500' : 
                      'bg-orange-500/10 text-orange-500'
                    }`}>
                      {request.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {request.status === 'pending' && (
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => approveBkashPayment(request.id)}
                          className="p-2 text-emerald-500 hover:bg-emerald-500/10 rounded-lg transition-colors"
                          title="Approve"
                        >
                          <CheckCircle2 className="w-5 h-5" />
                        </button>
                        <button 
                          onClick={() => rejectBkashPayment(request.id)}
                          className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-lg transition-colors"
                          title="Reject"
                        >
                          <XCircle className="w-5 h-5" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderSettings = () => (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">System Configuration</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl">
            <div>
              <p className="font-bold text-slate-900 dark:text-white">Maintenance Mode</p>
              <p className="text-sm text-slate-500">Disable all public access to the platform</p>
            </div>
            <div className="w-12 h-6 bg-slate-300 dark:bg-slate-700 rounded-full relative cursor-pointer">
              <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-all"></div>
            </div>
          </div>
          <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl">
            <div>
              <p className="font-bold text-slate-900 dark:text-white">New User Registration</p>
              <p className="text-sm text-slate-500">Allow new users to sign up</p>
            </div>
            <div className="w-12 h-6 bg-emerald-500 rounded-full relative cursor-pointer">
              <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full transition-all"></div>
            </div>
          </div>
          <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl">
            <div>
              <p className="font-bold text-slate-900 dark:text-white">Auto-Approve Summaries</p>
              <p className="text-sm text-slate-500">Automatically approve new summary submissions</p>
            </div>
            <div className="w-12 h-6 bg-slate-300 dark:bg-slate-700 rounded-full relative cursor-pointer">
              <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-all"></div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Marketplace Fees</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Platform Commission (%)</label>
            <input type="number" defaultValue="15" className="w-full p-3 bg-slate-100 dark:bg-slate-900 border-none rounded-xl focus:ring-2 focus:ring-primary/50" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Minimum Payout ($)</label>
            <input type="number" defaultValue="25" className="w-full p-3 bg-slate-100 dark:bg-slate-900 border-none rounded-xl focus:ring-2 focus:ring-primary/50" />
          </div>
        </div>
        <button className="mt-6 w-full bg-primary text-white font-bold py-3 rounded-xl shadow-lg shadow-primary/25">
          Save Configuration
        </button>
      </div>
    </div>
  );

  const renderEditModal = () => {
    if (!editingSummary) return null;

    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setEditingSummary(null)}></div>
        <div className="relative w-full max-w-4xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-slide-up">
          <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
            <div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Edit Summary</h3>
              <p className="text-xs text-slate-500">Updating: {editingSummary.id}</p>
            </div>
            <button onClick={() => setEditingSummary(null)} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-full transition-colors">
              <XCircle className="w-6 h-6 text-slate-500" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Summary Title</label>
                  <input 
                    type="text" 
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full p-4 bg-slate-100 dark:bg-slate-800 border-none rounded-2xl focus:ring-2 focus:ring-primary/50 text-slate-900 dark:text-white"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Author Name</label>
                  <input 
                    type="text" 
                    value={editAuthor}
                    onChange={(e) => setEditAuthor(e.target.value)}
                    className="w-full p-4 bg-slate-100 dark:bg-slate-800 border-none rounded-2xl focus:ring-2 focus:ring-primary/50 text-slate-900 dark:text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Price (৳)</label>
                    <input 
                      type="number" 
                      value={editPrice}
                      onChange={(e) => setEditPrice(Number(e.target.value))}
                      className="w-full p-4 bg-slate-100 dark:bg-slate-800 border-none rounded-2xl focus:ring-2 focus:ring-primary/50 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Pages Coverage</label>
                    <input 
                      type="number" 
                      value={editPages}
                      onChange={(e) => setEditPages(Number(e.target.value))}
                      className="w-full p-4 bg-slate-100 dark:bg-slate-800 border-none rounded-2xl focus:ring-2 focus:ring-primary/50 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Category / Class</label>
                  <select 
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                    className="w-full p-4 bg-slate-100 dark:bg-slate-800 border-none rounded-2xl focus:ring-2 focus:ring-primary/50 text-slate-900 dark:text-white"
                  >
                    <option value="Class 8">Class 8</option>
                    <option value="Class 9">Class 9</option>
                    <option value="Class 10">Class 10</option>
                    <option value="Class 11">Class 11</option>
                    <option value="Class 12">Class 12</option>
                    <option value="Admission">Admission</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Thumbnail URL</label>
                  <input 
                    type="text" 
                    value={editThumbnail}
                    onChange={(e) => setEditThumbnail(e.target.value)}
                    className="w-full p-4 bg-slate-100 dark:bg-slate-800 border-none rounded-2xl focus:ring-2 focus:ring-primary/50 text-slate-900 dark:text-white"
                  />
                  {editThumbnail && (
                    <img src={editThumbnail} alt="Preview" className="w-32 h-32 rounded-xl object-cover mt-2 border-2 border-slate-200 dark:border-slate-700" />
                  )}
                </div>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Summary Description</label>
                  <textarea 
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    className="w-full p-4 bg-slate-100 dark:bg-slate-800 border-none rounded-2xl focus:ring-2 focus:ring-primary/50 text-slate-900 dark:text-white h-32 resize-none"
                    placeholder="Short description for the catalog..."
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Free Preview PDF URL</label>
                    <span className="text-[10px] bg-primary/10 text-primary px-2 py-1 rounded-full font-bold">Publicly Visible</span>
                  </div>
                  <input 
                    type="text" 
                    value={editPreviewPdfUrl}
                    onChange={(e) => setEditPreviewPdfUrl(e.target.value)}
                    className="w-full p-4 bg-slate-100 dark:bg-slate-800 border-none rounded-2xl focus:ring-2 focus:ring-primary/50 text-slate-900 dark:text-white"
                    placeholder="https://example.com/preview.pdf"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Full Summary PDF URL (Protected)</label>
                    <span className="text-[10px] bg-emerald-500/10 text-emerald-500 px-2 py-1 rounded-full font-bold">Purchasers Only</span>
                  </div>
                  <input 
                    type="text" 
                    value={editFullPdfUrl}
                    onChange={(e) => setEditFullPdfUrl(e.target.value)}
                    className="w-full p-4 bg-slate-100 dark:bg-slate-800 border-none rounded-2xl focus:ring-2 focus:ring-primary/50 text-slate-900 dark:text-white"
                    placeholder="https://example.com/full.pdf"
                  />
                </div>

                <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                  <h4 className="text-sm font-black uppercase tracking-widest text-slate-400 mb-4">Advanced Studio Assets</h4>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <p className="text-[10px] font-bold text-slate-500 uppercase">Audio URL</p>
                        <input type="text" value={editAudioUrl} onChange={(e) => setEditAudioUrl(e.target.value)} className="w-full p-3 bg-slate-100 dark:bg-slate-800 border-none rounded-xl text-xs" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-[10px] font-bold text-slate-500 uppercase">Video URL</p>
                        <input type="text" value={editVideoUrl} onChange={(e) => setEditVideoUrl(e.target.value)} className="w-full p-3 bg-slate-100 dark:bg-slate-800 border-none rounded-xl text-xs" />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-bold text-slate-500 uppercase">Infographic URL</p>
                      <input type="text" value={editInfographicUrl} onChange={(e) => setEditInfographicUrl(e.target.value)} className="w-full p-3 bg-slate-100 dark:bg-slate-800 border-none rounded-xl text-xs" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-bold text-slate-500 uppercase">Flashcards (JSON)</p>
                      <textarea value={editFlashcardsJson} onChange={(e) => setEditFlashcardsJson(e.target.value)} className="w-full p-3 bg-slate-100 dark:bg-slate-800 border-none rounded-xl text-[10px] font-mono h-20" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-bold text-slate-500 uppercase">Quiz (JSON)</p>
                      <textarea value={editQuizJson} onChange={(e) => setEditQuizJson(e.target.value)} className="w-full p-3 bg-slate-100 dark:bg-slate-800 border-none rounded-xl text-[10px] font-mono h-20" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-bold text-slate-500 uppercase">Image Pages (Canva Shortcut URLs JSON)</p>
                      <textarea value={editImagePagesJson} onChange={(e) => setEditImagePagesJson(e.target.value)} className="w-full p-3 bg-slate-100 dark:bg-slate-800 border-none rounded-xl text-[10px] font-mono h-24" placeholder='["url1", "url2", ...]' />
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-bold text-slate-500 uppercase">Demo Preview Pages (Images JSON)</p>
                      <textarea value={editPreviewImagePagesJson} onChange={(e) => setEditPreviewImagePagesJson(e.target.value)} className="w-full p-3 bg-slate-100 dark:bg-slate-800 border-none rounded-xl text-[10px] font-mono h-24" placeholder='["preview_url1", "preview_url2", ...]' />
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-bold text-slate-500 uppercase">AI Chat Context</p>
                      <textarea value={editChatContext} onChange={(e) => setEditChatContext(e.target.value)} className="w-full p-3 bg-slate-100 dark:bg-slate-800 border-none rounded-xl text-xs h-24" placeholder="Background knowledge for AI chat..." />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex gap-4">
            <button 
              onClick={() => setEditingSummary(null)}
              className="flex-1 py-4 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-2xl font-bold hover:bg-slate-300 dark:hover:bg-slate-700 transition-all"
            >
              Cancel
            </button>
            <button 
              onClick={handleUpdateSummary}
              className="flex-[2] py-4 bg-primary text-white rounded-2xl font-bold shadow-lg shadow-primary/25 hover:bg-primary/90 transition-all flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-5 h-5" /> Save Changes
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-display">
      {/* Sidebar Navigation (Desktop) / Top Nav (Mobile) */}
      <div className="flex flex-col lg:flex-row min-h-screen">
        <aside className="w-full lg:w-64 bg-white dark:bg-slate-900 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 p-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 mb-8 px-2">
            <div className="bg-primary p-2 rounded-xl">
              <LayoutDashboard className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">Admin Panel</h1>
          </div>

          <nav className="flex lg:flex-col gap-1 overflow-x-auto no-scrollbar pb-2 lg:pb-0">
            <button 
              onClick={() => setActiveTab('overview')}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${activeTab === 'overview' ? 'bg-primary/10 text-primary' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
            >
              <LayoutDashboard className="w-5 h-5" />
              Overview
            </button>
            <button 
              onClick={() => setActiveTab('summaries')}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${activeTab === 'summaries' ? 'bg-primary/10 text-primary' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
            >
              <Book className="w-5 h-5" />
              Summaries
            </button>
            <button 
              onClick={() => setActiveTab('users')}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${activeTab === 'users' ? 'bg-primary/10 text-primary' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
            >
              <Users className="w-5 h-5" />
              Users
            </button>
            <button 
              onClick={() => setActiveTab('payments')}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${activeTab === 'payments' ? 'bg-primary/10 text-primary' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
            >
              <CheckCircle2 className="w-5 h-5" />
              Payments
            </button>
            <button 
              onClick={() => setActiveTab('settings')}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${activeTab === 'settings' ? 'bg-primary/10 text-primary' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
            >
              <Settings className="w-5 h-5" />
              Settings
            </button>
          </nav>

          <div className="hidden lg:block mt-auto pt-8">
            <button 
              onClick={() => navigate('/home')}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 w-full transition-all"
            >
              <ArrowLeft className="w-5 h-5" />
              Back to App
            </button>
          </div>
        </aside>

        <main className="flex-1 p-4 lg:p-8 overflow-y-auto">
          <header className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white capitalize">{activeTab}</h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm">Manage your Academy Care ecosystem</p>
            </div>
            <div className="flex items-center gap-4">
              <button 
                onClick={() => navigate('/upload')}
                className="hidden md:flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-xl text-sm font-bold shadow-lg shadow-primary/20"
              >
                <Plus className="w-4 h-4" /> Upload
              </button>
              <button className="lg:hidden p-2 text-slate-500" onClick={() => navigate('/home')}>
                <ArrowLeft className="w-6 h-6" />
              </button>
              <div className="hidden md:flex items-center gap-3 bg-white dark:bg-slate-800 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700">
                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-xs">AD</div>
                <span className="text-sm font-bold text-slate-900 dark:text-white">Admin User</span>
              </div>
            </div>
          </header>

          {activeTab === 'overview' && renderOverview()}
          {activeTab === 'summaries' && renderSummaries()}
          {activeTab === 'users' && renderUsers()}
          {activeTab === 'payments' && renderPayments()}
          {activeTab === 'settings' && renderSettings()}
        </main>
      </div>
      {renderEditModal()}
    </div>
  );
};

export default AdminDashboardScreen;
