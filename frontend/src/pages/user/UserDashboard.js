import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Recycle, Trophy, FileText, Bell, LogOut, User, Gift, Upload } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function UserDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || '{}'));
  const [stats, setStats] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
    fetchNotifications();
  }, []);

  const fetchDashboard = async () => {
    try {
      const [dashboardRes, meRes] = await Promise.all([
        axios.get(`${API}/dashboard/user`),
        axios.get(`${API}/auth/me`)
      ]);
      setStats(dashboardRes.data);
      setUser(meRes.data);
      localStorage.setItem('user', JSON.stringify(meRes.data));
    } catch (error) {
      toast.error('Gagal memuat data dashboard');
    } finally {
      setLoading(false);
    }
  };

  const fetchNotifications = async () => {
    try {
      const response = await axios.get(`${API}/notifications/user`);
      setNotifications(response.data.slice(0, 5));
    } catch (error) {
      console.error('Failed to fetch notifications');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    toast.success('Berhasil logout');
    navigate('/');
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
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <Recycle className="w-8 h-8 text-emerald-600" />
              <span className="text-xl sm:text-2xl font-bold text-emerald-800">Bank Sampah</span>
            </div>
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate('/user/profile')}
                data-testid="profile-btn"
              >
                <User className="w-5 h-5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleLogout}
                data-testid="logout-btn"
              >
                <LogOut className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-emerald-900 mb-2" data-testid="welcome-text">
            Selamat Datang, {user.name}!
          </h1>
          <p className="text-gray-600">Kelola sampah Anda dan dapatkan poin berharga</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
          <Card className="glass border-none shadow-lg card-hover">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Poin</CardTitle>
              <Trophy className="w-5 h-5 text-amber-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-emerald-900" data-testid="user-points">
                {stats?.points || 0}
              </div>
              <p className="text-xs text-gray-500 mt-1">Poin tersedia</p>
            </CardContent>
          </Card>

          <Card className="glass border-none shadow-lg card-hover">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Submission</CardTitle>
              <FileText className="w-5 h-5 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-emerald-900">
                {stats?.total_submissions || 0}
              </div>
              <p className="text-xs text-gray-500 mt-1">Total pengiriman</p>
            </CardContent>
          </Card>

          <Card className="glass border-none shadow-lg card-hover">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Disetujui</CardTitle>
              <Recycle className="w-5 h-5 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-emerald-900">
                {stats?.approved_submissions || 0}
              </div>
              <p className="text-xs text-gray-500 mt-1">Sampah disetujui</p>
            </CardContent>
          </Card>

          <Card className="glass border-none shadow-lg card-hover">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Penukaran</CardTitle>
              <Gift className="w-5 h-5 text-purple-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-emerald-900">
                {stats?.total_redemptions || 0}
              </div>
              <p className="text-xs text-gray-500 mt-1">Hadiah ditukar</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card className="glass border-none shadow-lg">
            <CardHeader>
              <CardTitle className="text-emerald-900 flex items-center">
                <Upload className="w-5 h-5 mr-2" />
                Aksi Cepat
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
              <Button
                data-testid="submit-waste-btn"
                onClick={() => navigate('/user/submit')}
                className="bg-emerald-600 hover:bg-emerald-700 text-white h-auto py-6 flex flex-col items-center justify-center"
              >
                <Recycle className="w-8 h-8 mb-2" />
                <span>Setor Sampah</span>
              </Button>
              <Button
                data-testid="rewards-btn"
                onClick={() => navigate('/user/rewards')}
                className="bg-amber-500 hover:bg-amber-600 text-white h-auto py-6 flex flex-col items-center justify-center"
              >
                <Trophy className="w-8 h-8 mb-2" />
                <span>Katalog Hadiah</span>
              </Button>
              <Button
                data-testid="submissions-btn"
                onClick={() => navigate('/user/submissions')}
                variant="outline"
                className="border-emerald-600 text-emerald-600 hover:bg-emerald-50 h-auto py-6 flex flex-col items-center justify-center"
              >
                <FileText className="w-8 h-8 mb-2" />
                <span>Riwayat</span>
              </Button>
              <Button
                data-testid="redemptions-btn"
                onClick={() => navigate('/user/redemptions')}
                variant="outline"
                className="border-purple-600 text-purple-600 hover:bg-purple-50 h-auto py-6 flex flex-col items-center justify-center"
              >
                <Gift className="w-8 h-8 mb-2" />
                <span>Penukaran</span>
              </Button>
            </CardContent>
          </Card>

          {/* Notifications */}
          <Card className="glass border-none shadow-lg">
            <CardHeader>
              <CardTitle className="text-emerald-900 flex items-center justify-between">
                <span className="flex items-center">
                  <Bell className="w-5 h-5 mr-2" />
                  Notifikasi
                </span>
                {stats?.unread_notifications > 0 && (
                  <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                    {stats.unread_notifications}
                  </span>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {notifications.length > 0 ? (
                  notifications.map((notif) => (
                    <div
                      key={notif.id}
                      className={`p-3 rounded-lg border ${
                        notif.is_read ? 'bg-white/50' : 'bg-emerald-50 border-emerald-200'
                      }`}
                    >
                      <p className="font-medium text-sm text-emerald-900">{notif.title}</p>
                      <p className="text-xs text-gray-600 mt-1">{notif.message}</p>
                      <p className="text-xs text-gray-400 mt-1">
                        {new Date(notif.created_at).toLocaleDateString('id-ID')}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-center py-4">Tidak ada notifikasi</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
