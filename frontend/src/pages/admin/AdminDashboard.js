import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Recycle, Users, FileText, Gift, LogOut, Clock } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || '{}'));
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await axios.get(`${API}/dashboard/admin`);
      setStats(response.data);
    } catch (error) {
      toast.error('Gagal memuat data dashboard');
    } finally {
      setLoading(false);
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
              <span className="text-xl sm:text-2xl font-bold text-emerald-800">Admin Dashboard</span>
            </div>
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
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-emerald-900 mb-2" data-testid="welcome-text">
            Selamat Datang, Admin!
          </h1>
          <p className="text-gray-600">Kelola sistem Bank Sampah dengan mudah</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
          <Card className="glass border-none shadow-lg card-hover">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total User</CardTitle>
              <Users className="w-5 h-5 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-emerald-900" data-testid="total-users">
                {stats?.total_users || 0}
              </div>
              <p className="text-xs text-gray-500 mt-1">Pengguna terdaftar</p>
            </CardContent>
          </Card>

          <Card className="glass border-none shadow-lg card-hover">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Pending</CardTitle>
              <Clock className="w-5 h-5 text-amber-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-emerald-900" data-testid="pending-submissions">
                {stats?.pending_submissions || 0}
              </div>
              <p className="text-xs text-gray-500 mt-1">Menunggu persetujuan</p>
            </CardContent>
          </Card>

          <Card className="glass border-none shadow-lg card-hover">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Submission</CardTitle>
              <FileText className="w-5 h-5 text-emerald-500" />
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
              <CardTitle className="text-sm font-medium text-gray-600">Penukaran</CardTitle>
              <Gift className="w-5 h-5 text-purple-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-emerald-900">
                {stats?.total_redemptions || 0}
              </div>
              <p className="text-xs text-gray-500 mt-1">Total penukaran</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="glass border-none shadow-lg card-hover cursor-pointer" onClick={() => navigate('/admin/submissions')}>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center space-y-4">
                <div className="bg-emerald-100 rounded-full p-6">
                  <FileText className="w-12 h-12 text-emerald-600" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-emerald-900 mb-2">Kelola Submission</h3>
                  <p className="text-sm text-gray-600">Setujui atau tolak pengiriman sampah</p>
                </div>
                <Button
                  data-testid="manage-submissions-btn"
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  Kelola Sekarang
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="glass border-none shadow-lg card-hover cursor-pointer" onClick={() => navigate('/admin/rewards')}>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center space-y-4">
                <div className="bg-amber-100 rounded-full p-6">
                  <Gift className="w-12 h-12 text-amber-600" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-emerald-900 mb-2">Kelola Hadiah</h3>
                  <p className="text-sm text-gray-600">Tambah atau edit katalog hadiah</p>
                </div>
                <Button
                  data-testid="manage-rewards-btn"
                  className="w-full bg-amber-500 hover:bg-amber-600 text-white"
                >
                  Kelola Sekarang
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="glass border-none shadow-lg card-hover cursor-pointer" onClick={() => navigate('/admin/redemptions')}>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center space-y-4">
                <div className="bg-purple-100 rounded-full p-6">
                  <Recycle className="w-12 h-12 text-purple-600" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-emerald-900 mb-2">Kelola Penukaran</h3>
                  <p className="text-sm text-gray-600">Lihat dan kelola penukaran hadiah</p>
                </div>
                <Button
                  data-testid="manage-redemptions-btn"
                  className="w-full bg-purple-500 hover:bg-purple-600 text-white"
                >
                  Kelola Sekarang
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
