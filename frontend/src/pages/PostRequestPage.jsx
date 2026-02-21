import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const PostRequestPage = () => {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    description: '',
    skillNeeded: '',
    hours: 1,
    type: 'normal',
    location: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user?.city) {
      setForm((f) => ({ ...f, location: user.city }));
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (user.hoursEarned < form.hours) {
      setError(`You only have ${user.hoursEarned} hours available. You cannot request more than that.`);
      return;
    }

    setLoading(true);
    try {
      await api.post('/requests', form);
      await refreshUser();
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="bg-white rounded-2xl shadow-lg p-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Post a Help Request</h1>
        <p className="text-gray-500 text-sm mb-6">
          Your balance: <span className="text-teal-600 font-bold">{user?.hoursEarned} hours</span>
        </p>

        {error && (
          <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-3 mb-5 border border-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setForm({ ...form, type: 'normal' })}
              className={`flex-1 py-3 rounded-xl font-semibold text-sm border-2 transition-colors ${
                form.type === 'normal'
                  ? 'border-teal-500 bg-teal-50 text-teal-700'
                  : 'border-gray-200 text-gray-500 hover:border-teal-300'
              }`}
            >
              📋 Normal Request
            </button>
            <button
              type="button"
              onClick={() => setForm({ ...form, type: 'sos' })}
              className={`flex-1 py-3 rounded-xl font-semibold text-sm border-2 transition-colors ${
                form.type === 'sos'
                  ? 'border-orange-500 bg-orange-50 text-orange-700'
                  : 'border-gray-200 text-gray-500 hover:border-orange-300'
              }`}
            >
              🚨 SOS / Urgent
            </button>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
              placeholder="e.g. Need help fixing my laptop"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={4}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100 resize-none"
              placeholder="Describe what you need help with in detail..."
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Skill Needed *</label>
              <input
                type="text"
                value={form.skillNeeded}
                onChange={(e) => setForm({ ...form, skillNeeded: e.target.value })}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
                placeholder="e.g. Plumbing, Coding"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Hours Required *{' '}
                <span className="text-teal-500 font-normal">(max: {user?.hoursEarned})</span>
              </label>
              <input
                type="number"
                value={form.hours}
                onChange={(e) => setForm({ ...form, hours: parseInt(e.target.value) || 1 })}
                min={1}
                max={user?.hoursEarned || 1}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Location *</label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
              placeholder="City or neighborhood"
              required
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="flex-1 py-3 rounded-xl font-semibold text-sm border-2 border-gray-200 text-gray-600 hover:border-gray-300 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className={`flex-1 py-3 rounded-xl font-semibold text-sm text-white transition-colors disabled:opacity-50 ${
                form.type === 'sos'
                  ? 'bg-orange-500 hover:bg-orange-600'
                  : 'bg-teal-600 hover:bg-teal-700'
              }`}
            >
              {loading ? 'Posting...' : `Post ${form.type === 'sos' ? 'SOS' : 'Request'}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PostRequestPage;
