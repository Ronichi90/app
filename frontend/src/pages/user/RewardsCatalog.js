import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Recycle, Trophy } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function RewardsCatalog() {
  const navigate = useNavigate();
  const [rewards, setRewards] = useState([]);
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || '{}'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRewards();
    fetchUser();
  }, []);

  const fetchRewards = async () => {
    try {
      const response = await axios.get(`${API}/rewards`);
      setRewards(response.data);
    } catch (error) {
      toast.error('Gagal memuat katalog hadiah');
    } finally {
      setLoading(false);
    }
  };

  const fetchUser = async () => {
    try {
      const response = await axios.get(`${API}/auth/me`);
      setUser(response.data);
      localStorage.setItem('user', JSON.stringify(response.data));
    } catch (error) {
      console.error('Failed to fetch user');
    }
  };

  const handleRedeem = async (reward) => {
    if (user.points < reward.points_required) {
      toast.error('Poin Anda tidak cukup!');
      return;
    }

    if (reward.stock <= 0) {
      toast.error('Stok hadiah habis!');
      return;
    }

    try {
      await axios.post(`${API}/redemptions`, { reward_id: reward.id });
      toast.success(`Berhasil menukar ${reward.name}!`);
      fetchRewards();
      fetchUser();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Gagal menukar hadiah');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50">
        <div className="text-center">
          <Recycle className="w-16 h-16 text-emerald-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Memuat...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50">
      {/* Header */}
      <header className="glass border-b border-white/30 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate('/user/dashboard')}
                data-testid="back-btn"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <Trophy className="w-8 h-8 text-amber-500" />
              <span className="text-xl sm:text-2xl font-bold text-emerald-800">Katalog Hadiah</span>
            </div>
            <div className="flex items-center space-x-2 bg-white/80 px-4 py-2 rounded-full shadow">
              <Trophy className="w-5 h-5 text-amber-500" />
              <span className="font-semibold text-emerald-900" data-testid="user-points">{user.points} Poin</span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {rewards.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="rewards-list">
            {rewards.map((reward) => (
              <Card key={reward.id} className="glass border-none shadow-lg card-hover">
                <CardHeader>
                  <div className="flex items-center justify-center h-32 bg-gradient-to-br from-amber-100 to-yellow-100 rounded-lg mb-4">
                    <span className="text-6xl">{reward.image_url}</span>
                  </div>
                  <CardTitle className="text-xl text-emerald-900">{reward.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 text-sm mb-4">{reward.description}</p>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-2">
                      <Trophy className="w-5 h-5 text-amber-500" />
                      <span className="font-semibold text-emerald-900">{reward.points_required} poin</span>
                    </div>
                    <span className="text-sm text-gray-600">Stok: {reward.stock}</span>
                  </div>
                  <Button
                    onClick={() => handleRedeem(reward)}
                    disabled={user.points < reward.points_required || reward.stock <= 0}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                    data-testid={`redeem-btn-${reward.id}`}
                  >
                    {reward.stock <= 0
                      ? 'Stok Habis'
                      : user.points < reward.points_required
                      ? 'Poin Tidak Cukup'
                      : 'Tukar Sekarang'
                    }
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="glass border-none shadow-lg">
            <CardContent className="py-16 text-center">
              <Trophy className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">Belum ada hadiah tersedia</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
