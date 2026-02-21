import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import ChainVisualizer from '../components/ChainVisualizer';
import api from '../utils/api';

const SkillTag = ({ label, color = 'teal', onRemove }) => (
  <span
    className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${
      color === 'teal' ? 'bg-teal-100 text-teal-700' : 'bg-orange-100 text-orange-700'
    }`}
  >
    {label}
    {onRemove && (
      <button onClick={onRemove} className="ml-1 hover:opacity-70">
        ×
      </button>
    )}
  </span>
);

const ProfilePage = () => {
  const { user, setUser, refreshUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: '',
    city: '',
    photoURL: '',
    skillsOffered: [],
    skillsNeeded: [],
  });
  const [newSkillOffered, setNewSkillOffered] = useState('');
  const [newSkillNeeded, setNewSkillNeeded] = useState('');
  const [saving, setSaving] = useState(false);
  const [myRequests, setMyRequests] = useState([]);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        city: user.city || '',
        photoURL: user.photoURL || '',
        skillsOffered: [...(user.skillsOffered || [])],
        skillsNeeded: [...(user.skillsNeeded || [])],
      });
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      api.get('/requests/mine')
        .then((res) => setMyRequests(res.data))
        .catch(() => {});
    }
  }, [user]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await api.put('/auth/profile', form);
      setUser(res.data);
      setEditing(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const addSkill = (type) => {
    if (type === 'offered' && newSkillOffered.trim()) {
      setForm((f) => ({ ...f, skillsOffered: [...f.skillsOffered, newSkillOffered.trim()] }));
      setNewSkillOffered('');
    }
    if (type === 'needed' && newSkillNeeded.trim()) {
      setForm((f) => ({ ...f, skillsNeeded: [...f.skillsNeeded, newSkillNeeded.trim()] }));
      setNewSkillNeeded('');
    }
  };

  const removeSkill = (type, index) => {
    if (type === 'offered') {
      setForm((f) => ({ ...f, skillsOffered: f.skillsOffered.filter((_, i) => i !== index) }));
    } else {
      setForm((f) => ({ ...f, skillsNeeded: f.skillsNeeded.filter((_, i) => i !== index) }));
    }
  };

  if (!user) return null;

  const totalHelped = myRequests.filter(
    (r) => r.status === 'completed' && r.acceptedBy?._id === user._id
  ).length;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      {user.payItForwardPending && (
        <div className="bg-orange-50 border-2 border-orange-300 rounded-2xl p-5 flex items-start gap-4">
          <span className="text-3xl">⚡</span>
          <div>
            <h3 className="font-bold text-orange-700 text-lg">Pay It Forward Pending!</h3>
            <p className="text-orange-600 text-sm mt-1">
              Someone helped you! Go to the home page, accept a request from another user, and complete it to clear your debt and keep the chain alive.
            </p>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-lg p-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-full bg-teal-600 flex items-center justify-center text-3xl font-bold text-white shadow-md overflow-hidden">
              {user.photoURL ? (
                <img src={user.photoURL} alt={user.name} className="w-full h-full object-cover" />
              ) : (
                user.name?.[0]?.toUpperCase()
              )}
            </div>
            <div>
              {editing ? (
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="text-2xl font-bold border-b-2 border-teal-400 focus:outline-none bg-transparent"
                />
              ) : (
                <h1 className="text-2xl font-bold text-gray-800">{user.name}</h1>
              )}
              <p className="text-gray-500 text-sm mt-0.5">
                {editing ? (
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="border-b border-gray-300 focus:outline-none text-sm bg-transparent"
                    placeholder="City"
                  />
                ) : (
                  <>📍 {user.city}</>
                )}
              </p>
              <p className="text-gray-400 text-sm">{user.email}</p>
            </div>
          </div>

          <div className="flex gap-2">
            {editing ? (
              <>
                <button
                  onClick={() => setEditing(false)}
                  className="px-4 py-2 rounded-xl border border-gray-200 text-gray-600 text-sm font-medium hover:border-gray-300"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="px-4 py-2 rounded-xl bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700 disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </>
            ) : (
              <button
                onClick={() => setEditing(true)}
                className="px-4 py-2 rounded-xl border border-teal-500 text-teal-600 text-sm font-semibold hover:bg-teal-50"
              >
                ✏️ Edit Profile
              </button>
            )}
          </div>
        </div>

        {editing && (
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Photo URL</label>
            <input
              type="url"
              value={form.photoURL}
              onChange={(e) => setForm({ ...form, photoURL: e.target.value })}
              className="w-full border border-gray-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
              placeholder="https://example.com/photo.jpg"
            />
          </div>
        )}

        <div className="grid grid-cols-3 gap-4 mt-6 pt-5 border-t border-gray-100">
          <div className="text-center">
            <div className="text-3xl font-bold text-teal-700">{user.hoursEarned}</div>
            <div className="text-xs text-gray-500 mt-0.5">Hours Earned</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-gray-600">{user.hoursSpent}</div>
            <div className="text-xs text-gray-500 mt-0.5">Hours Spent</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-orange-500">{totalHelped}</div>
            <div className="text-xs text-gray-500 mt-0.5">People Helped</div>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <span
            className={`px-3 py-1 rounded-full text-xs font-bold ${
              user.payItForwardPending
                ? 'bg-orange-100 text-orange-700 border border-orange-300'
                : 'bg-green-100 text-green-700 border border-green-300'
            }`}
          >
            {user.payItForwardPending ? '⚡ Pay It Forward Pending' : '✅ Pay It Forward Clear'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl shadow-md p-5">
          <h3 className="font-bold text-gray-700 mb-3 flex items-center gap-2">
            <span className="text-teal-600">✨</span> Skills I Offer
          </h3>
          <div className="flex flex-wrap gap-2">
            {(editing ? form.skillsOffered : user.skillsOffered || []).map((s, i) => (
              <SkillTag
                key={i}
                label={s}
                color="teal"
                onRemove={editing ? () => removeSkill('offered', i) : undefined}
              />
            ))}
            {!editing && !user.skillsOffered?.length && (
              <span className="text-gray-400 text-sm">No skills added yet</span>
            )}
          </div>
          {editing && (
            <div className="flex gap-2 mt-3">
              <input
                type="text"
                value={newSkillOffered}
                onChange={(e) => setNewSkillOffered(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addSkill('offered')}
                className="flex-1 border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-teal-500"
                placeholder="Add a skill (press Enter)"
              />
              <button
                onClick={() => addSkill('offered')}
                className="bg-teal-600 text-white px-3 py-1.5 rounded-lg text-sm font-semibold hover:bg-teal-700"
              >
                Add
              </button>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow-md p-5">
          <h3 className="font-bold text-gray-700 mb-3 flex items-center gap-2">
            <span className="text-orange-500">🔍</span> Skills I Need
          </h3>
          <div className="flex flex-wrap gap-2">
            {(editing ? form.skillsNeeded : user.skillsNeeded || []).map((s, i) => (
              <SkillTag
                key={i}
                label={s}
                color="orange"
                onRemove={editing ? () => removeSkill('needed', i) : undefined}
              />
            ))}
            {!editing && !user.skillsNeeded?.length && (
              <span className="text-gray-400 text-sm">No skills listed yet</span>
            )}
          </div>
          {editing && (
            <div className="flex gap-2 mt-3">
              <input
                type="text"
                value={newSkillNeeded}
                onChange={(e) => setNewSkillNeeded(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addSkill('needed')}
                className="flex-1 border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-teal-500"
                placeholder="Add a needed skill (press Enter)"
              />
              <button
                onClick={() => addSkill('needed')}
                className="bg-orange-500 text-white px-3 py-1.5 rounded-lg text-sm font-semibold hover:bg-orange-600"
              >
                Add
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-5 flex items-center gap-2">
          🌊 Help Chain Visualizer
        </h2>
        <ChainVisualizer userId={user._id} />
      </div>
    </div>
  );
};

export default ProfilePage;
