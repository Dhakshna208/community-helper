import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import RequestCard from '../components/RequestCard';
import api from '../utils/api';

const HomePage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const fetchRequests = useCallback(async () => {
    try {
      const res = await api.get('/requests');
      setRequests(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const filtered = requests.filter((r) => {
    const matchesFilter = filter === 'all' || r.type === filter;
    const matchesSearch =
      !search ||
      r.title.toLowerCase().includes(search.toLowerCase()) ||
      r.skillNeeded.toLowerCase().includes(search.toLowerCase()) ||
      r.location.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const sosRequests = filtered.filter((r) => r.type === 'sos');
  const normalRequests = filtered.filter((r) => r.type === 'normal');

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      {user?.payItForwardPending && (
        <div className="bg-orange-50 border border-orange-200 rounded-2xl p-5 mb-6 flex items-start gap-4">
          <span className="text-3xl">⚡</span>
          <div>
            <h3 className="font-bold text-orange-700 text-lg">Pay It Forward!</h3>
            <p className="text-orange-600 text-sm mt-1">
              You received help! Now it's your turn to help someone else and keep the chain alive.
              Browse the requests below and click "Help Out" to pay it forward.
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by skill, title, city..."
          className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100 bg-white"
        />
        <div className="flex gap-2">
          {['all', 'normal', 'sos'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                filter === f
                  ? 'bg-teal-600 text-white'
                  : 'bg-white text-gray-600 border border-gray-200 hover:border-teal-400'
              }`}
            >
              {f === 'all' ? '🌊 All' : f === 'sos' ? '🚨 SOS' : '📋 Normal'}
            </button>
          ))}
        </div>
        <button
          onClick={() => navigate('/post-request')}
          className="bg-teal-600 hover:bg-teal-700 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-colors"
        >
          + Post Request
        </button>
      </div>

      {loading ? (
        <div className="text-center py-20 text-teal-600">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-teal-600 mx-auto mb-4" />
          <p>Loading requests...</p>
        </div>
      ) : (
        <>
          {sosRequests.length > 0 && (
            <div className="mb-6">
              <h2 className="text-lg font-bold text-orange-600 mb-3 flex items-center gap-2">
                🚨 SOS — Urgent Help Needed
              </h2>
              <div className="space-y-3">
                {sosRequests.map((r) => (
                  <RequestCard key={r._id} request={r} onUpdate={fetchRequests} />
                ))}
              </div>
            </div>
          )}

          {normalRequests.length > 0 && (
            <div>
              <h2 className="text-lg font-bold text-gray-700 mb-3 flex items-center gap-2">
                📋 Open Requests
                <span className="text-sm font-normal text-gray-400">({normalRequests.length})</span>
              </h2>
              <div className="space-y-3">
                {normalRequests.map((r) => (
                  <RequestCard key={r._id} request={r} onUpdate={fetchRequests} />
                ))}
              </div>
            </div>
          )}

          {filtered.length === 0 && (
            <div className="text-center py-20 text-gray-400">
              <div className="text-6xl mb-4">🌊</div>
              <h3 className="text-xl font-semibold text-gray-500 mb-2">No requests found</h3>
              <p className="text-sm">
                {search ? 'Try a different search' : 'Be the first to post a help request!'}
              </p>
              <button
                onClick={() => navigate('/post-request')}
                className="mt-5 bg-teal-600 hover:bg-teal-700 text-white font-semibold px-6 py-2.5 rounded-xl text-sm transition-colors"
              >
                Post a Request
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default HomePage;
