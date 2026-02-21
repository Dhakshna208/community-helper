import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

const RequestCard = ({ request, onUpdate }) => {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const isSOS = request.type === 'sos';
  const isOwner = user?._id === request.postedBy?._id;
  const isHelper = user?._id === request.acceptedBy?._id;
  const canAccept = request.status === 'open' && !isOwner && user;

  const canComplete =
    request.status === 'accepted' &&
    ((isOwner && !request.completedByPoster) || (isHelper && !request.completedByHelper));

  const handleAccept = async () => {
    if (!user) return navigate('/login');
    try {
      setLoading(true);
      await api.put(`/requests/${request._id}/accept`);
      await refreshUser();
      onUpdate?.();
    } catch (err) {
      alert(err.response?.data?.message || 'Error accepting request');
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async () => {
    try {
      setLoading(true);
      await api.put(`/requests/${request._id}/complete`);
      await refreshUser();
      onUpdate?.();
    } catch (err) {
      alert(err.response?.data?.message || 'Error completing request');
    } finally {
      setLoading(false);
    }
  };

  const timeAgo = (date) => {
    const diff = Math.floor((Date.now() - new Date(date)) / 1000);
    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  return (
    <div
      className={`bg-white rounded-2xl shadow-md p-5 border-l-4 transition-transform hover:-translate-y-0.5 ${
        isSOS ? 'border-orange-500' : 'border-teal-500'
      }`}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            {isSOS && (
              <span className="bg-orange-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                🚨 SOS
              </span>
            )}
            <h3 className="font-bold text-gray-800 text-lg">{request.title}</h3>
          </div>
          <p className="text-gray-500 text-sm line-clamp-2">{request.description}</p>
        </div>
        <div className="text-right shrink-0">
          <div className="text-teal-700 font-bold text-lg">{request.hours}h</div>
          <div className="text-gray-400 text-xs">{timeAgo(request.createdAt)}</div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-3">
        <span className="bg-teal-50 text-teal-700 text-xs font-medium px-2.5 py-1 rounded-full">
          🔧 {request.skillNeeded}
        </span>
        <span className="bg-gray-100 text-gray-600 text-xs font-medium px-2.5 py-1 rounded-full">
          📍 {request.location}
        </span>
        <span
          className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
            request.status === 'open'
              ? 'bg-green-100 text-green-700'
              : request.status === 'accepted'
              ? 'bg-yellow-100 text-yellow-700'
              : 'bg-gray-100 text-gray-500'
          }`}
        >
          {request.status.toUpperCase()}
        </span>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center font-bold text-sm">
            {request.postedBy?.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <span
              className="text-sm font-medium text-gray-700 cursor-pointer hover:text-teal-600"
              onClick={() => navigate(`/user/${request.postedBy?._id}`)}
            >
              {request.postedBy?.name}
            </span>
            <div className="text-xs text-gray-400">{request.postedBy?.city}</div>
          </div>
        </div>

        <div className="flex gap-2">
          {canAccept && (
            <button
              onClick={handleAccept}
              disabled={loading}
              className="bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold px-4 py-1.5 rounded-lg transition-colors disabled:opacity-50"
            >
              {loading ? '...' : 'Help Out'}
            </button>
          )}
          {canComplete && (
            <button
              onClick={handleComplete}
              disabled={loading}
              className="bg-green-600 hover:bg-green-700 text-white text-sm font-semibold px-4 py-1.5 rounded-lg transition-colors disabled:opacity-50"
            >
              {loading ? '...' : 'Mark Done ✓'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default RequestCard;
