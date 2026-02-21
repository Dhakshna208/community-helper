import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ChainVisualizer from '../components/ChainVisualizer';
import api from '../utils/api';

const UserProfilePage = () => {
  const { id } = useParams();
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (currentUser && id === currentUser._id) {
      navigate('/profile', { replace: true });
      return;
    }
    if (!currentUser) {
      navigate('/login', { replace: true });
      return;
    }
    api.get(`/auth/user/${id}`)
      .then((res) => setProfile(res.data))
      .catch(() => navigate('/'))
      .finally(() => setLoading(false));
  }, [id, currentUser, navigate]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen text-teal-600">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-teal-600" />
      </div>
    );
  }

  if (!profile) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-full bg-teal-600 flex items-center justify-center text-3xl font-bold text-white shadow-md overflow-hidden">
            {profile.photoURL ? (
              <img src={profile.photoURL} alt={profile.name} className="w-full h-full object-cover" />
            ) : (
              profile.name?.[0]?.toUpperCase()
            )}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">{profile.name}</h1>
            <p className="text-gray-500 text-sm mt-0.5">📍 {profile.city}</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 mt-6 pt-5 border-t border-gray-100">
          <div className="text-center">
            <div className="text-3xl font-bold text-teal-700">{profile.hoursEarned}</div>
            <div className="text-xs text-gray-500 mt-0.5">Hours Earned</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-gray-600">{profile.hoursSpent}</div>
            <div className="text-xs text-gray-500 mt-0.5">Hours Spent</div>
          </div>
          <div className="text-center">
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold ${
                profile.payItForwardPending
                  ? 'bg-orange-100 text-orange-700'
                  : 'bg-green-100 text-green-700'
              }`}
            >
              {profile.payItForwardPending ? '⚡ PITF Pending' : '✅ Clear'}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl shadow-md p-5">
          <h3 className="font-bold text-gray-700 mb-3">✨ Skills Offered</h3>
          <div className="flex flex-wrap gap-2">
            {profile.skillsOffered?.length > 0 ? (
              profile.skillsOffered.map((s, i) => (
                <span key={i} className="bg-teal-100 text-teal-700 px-3 py-1 rounded-full text-sm font-medium">
                  {s}
                </span>
              ))
            ) : (
              <span className="text-gray-400 text-sm">No skills listed</span>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-md p-5">
          <h3 className="font-bold text-gray-700 mb-3">🔍 Skills Needed</h3>
          <div className="flex flex-wrap gap-2">
            {profile.skillsNeeded?.length > 0 ? (
              profile.skillsNeeded.map((s, i) => (
                <span key={i} className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-sm font-medium">
                  {s}
                </span>
              ))
            ) : (
              <span className="text-gray-400 text-sm">No skills listed</span>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-5 flex items-center gap-2">
          🌊 Help Chain Visualizer
        </h2>
        <ChainVisualizer userId={profile._id} />
      </div>
    </div>
  );
};

export default UserProfilePage;
