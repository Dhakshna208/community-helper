import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const medals = ['🥇', '🥈', '🥉'];

const LeaderboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/leaderboard')
      .then((res) => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-80 text-teal-600">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-teal-600 mr-3" />
        Loading leaderboard...
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">🏆 Weekly Leaderboard</h1>
        <p className="text-gray-500 mt-1 text-sm">Top helpers ranked by hours given & chain size. Resets every Monday.</p>
      </div>

      {data?.currentUserRank && !data.leaderboard.find((u) => u._id === user?._id) && (
        <div className="bg-teal-50 border border-teal-200 rounded-2xl p-4 mb-6 flex items-center gap-4">
          <div className="text-2xl font-bold text-teal-700">#{data.currentUserRank}</div>
          <div>
            <p className="font-semibold text-teal-700">Your current rank</p>
            <p className="text-teal-600 text-sm">Keep helping to climb the board!</p>
          </div>
        </div>
      )}

      {data?.leaderboard?.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <div className="text-6xl mb-4">🌱</div>
          <p className="text-lg font-semibold text-gray-500">No helpers yet this week</p>
          <p className="text-sm mt-1">Be the first to make a ripple!</p>
          <button
            onClick={() => navigate('/')}
            className="mt-5 bg-teal-600 text-white font-semibold px-6 py-2.5 rounded-xl text-sm hover:bg-teal-700 transition-colors"
          >
            Start Helping
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {data?.leaderboard?.map((entry, i) => {
            const isCurrentUser = entry._id === user?._id;
            return (
              <div
                key={entry._id}
                onClick={() => navigate(`/user/${entry._id}`)}
                className={`bg-white rounded-2xl shadow-md p-5 flex items-center gap-4 cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg ${
                  isCurrentUser ? 'ring-2 ring-teal-500 ring-offset-1' : ''
                } ${i === 0 ? 'border-l-4 border-yellow-400' : i === 1 ? 'border-l-4 border-gray-400' : i === 2 ? 'border-l-4 border-orange-400' : 'border-l-4 border-gray-100'}`}
              >
                <div className="text-2xl w-10 text-center">
                  {i < 3 ? medals[i] : <span className="text-gray-500 font-bold">#{entry.rank}</span>}
                </div>

                <div className="w-12 h-12 rounded-full bg-teal-600 flex items-center justify-center text-white font-bold text-lg overflow-hidden shrink-0 shadow">
                  {entry.photoURL ? (
                    <img src={entry.photoURL} alt={entry.name} className="w-full h-full object-cover" />
                  ) : (
                    entry.name?.[0]?.toUpperCase()
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-gray-800 text-lg">{entry.name}</span>
                    {isCurrentUser && (
                      <span className="bg-teal-100 text-teal-700 text-xs font-bold px-2 py-0.5 rounded-full">You</span>
                    )}
                  </div>
                  <div className="text-gray-500 text-sm">📍 {entry.city}</div>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-teal-700 font-bold text-xl">{entry.hoursGiven}h</div>
                  <div className="text-gray-400 text-xs">{entry.chainSize} in chain</div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default LeaderboardPage;
