import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { Recycle, Leaf, Trophy, Users } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function LandingPage() {
  const navigate = useNavigate();
  const [showAuth, setShowAuth] = useState(false);
  const [loading, setLoading] = useState(false);

  const [loginData, setLoginData] = useState({ username: '', password: '' });
  const [registerData, setRegisterData] = useState({
    username: '',
    password: '',
    name: '',
    email: '',
    phone: '',
    address: ''
  });

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post(`${API}/auth/login`, loginData);
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      toast.success('Login berhasil!');
      
      if (response.data.user.role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/user/dashboard');
      }
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Login gagal');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post(`${API}/auth/register`, registerData);
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      toast.success('Registrasi berhasil!');
      navigate('/user/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Registrasi gagal');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50">
      {/* Hero Section */}
      {!showAuth && (
        <div className="relative overflow-hidden">
          {/* Navigation */}
          <nav className="absolute top-0 left-0 right-0 z-10 px-6 py-6">
            <div className="max-w-7xl mx-auto flex justify-between items-center">
              <div className="flex items-center space-x-2">
                <Recycle className="w-8 h-8 text-emerald-600" />
                <span className="text-2xl font-bold text-emerald-800">Bank Sampah</span>
              </div>
              <Button
                data-testid="login-btn"
                onClick={() => setShowAuth(true)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-6"
              >
                Masuk / Daftar
              </Button>
            </div>
          </nav>

          {/* Hero Content */}
          <div className="max-w-7xl mx-auto px-6 pt-32 pb-24">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div className="space-y-6">
                <h1 className="text-5xl lg:text-6xl font-bold text-emerald-900 leading-tight">
                  Ubah Sampah Jadi <span className="text-emerald-600">Poin Berharga</span>
                </h1>
                <p className="text-lg text-gray-700 leading-relaxed">
                  Bergabunglah dengan Bank Sampah dan dapatkan poin untuk setiap sampah yang Anda setorkan.
                  Tukar poin dengan hadiah menarik sambil menjaga kelestarian lingkungan.
                </p>
                <Button
                  data-testid="get-started-btn"
                  onClick={() => setShowAuth(true)}
                  size="lg"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-8 py-6 text-lg rounded-full shadow-lg"
                >
                  Mulai Sekarang
                </Button>
              </div>

              <div className="relative">
                <div className="w-full h-96 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-3xl shadow-2xl flex items-center justify-center">
                  <Recycle className="w-48 h-48 text-white opacity-80" strokeWidth={1.5} />
                </div>
              </div>
            </div>
          </div>

          {/* Features */}
          <div className="max-w-7xl mx-auto px-6 pb-24">
            <div className="grid md:grid-cols-3 gap-8">
              <Card className="glass border-none shadow-lg card-hover">
                <CardHeader>
                  <Leaf className="w-12 h-12 text-emerald-600 mb-2" />
                  <CardTitle className="text-emerald-900">Ramah Lingkungan</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">Bantu mengurangi sampah dan jaga kelestarian bumi untuk generasi mendatang.</p>
                </CardContent>
              </Card>

              <Card className="glass border-none shadow-lg card-hover">
                <CardHeader>
                  <Trophy className="w-12 h-12 text-amber-500 mb-2" />
                  <CardTitle className="text-emerald-900">Dapatkan Hadiah</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">Tukarkan poin Anda dengan berbagai hadiah menarik dan voucher belanja.</p>
                </CardContent>
              </Card>

              <Card className="glass border-none shadow-lg card-hover">
                <CardHeader>
                  <Users className="w-12 h-12 text-blue-500 mb-2" />
                  <CardTitle className="text-emerald-900">Komunitas Peduli</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">Bergabung dengan ribuan orang yang peduli lingkungan dan masa depan.</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      )}

      {/* Auth Section */}
      {showAuth && (
        <div className="min-h-screen flex items-center justify-center px-6 py-12">
          <Card className="w-full max-w-md glass border-none shadow-2xl">
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                <Recycle className="w-12 h-12 text-emerald-600" />
              </div>
              <CardTitle className="text-3xl text-emerald-900">Bank Sampah</CardTitle>
              <CardDescription>Masuk atau daftar untuk melanjutkan</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="login" className="w-full">
                <TabsList className="grid w-full grid-cols-2 mb-6">
                  <TabsTrigger value="login" data-testid="login-tab">Masuk</TabsTrigger>
                  <TabsTrigger value="register" data-testid="register-tab">Daftar</TabsTrigger>
                </TabsList>

                <TabsContent value="login">
                  <form onSubmit={handleLogin} className="space-y-4" data-testid="login-form">
                    <div className="space-y-2">
                      <Label htmlFor="login-username">Username</Label>
                      <Input
                        id="login-username"
                        data-testid="login-username"
                        value={loginData.username}
                        onChange={(e) => setLoginData({ ...loginData, username: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="login-password">Password</Label>
                      <Input
                        id="login-password"
                        data-testid="login-password"
                        type="password"
                        value={loginData.password}
                        onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                        required
                      />
                    </div>
                    <Button
                      data-testid="login-submit-btn"
                      type="submit"
                      className="w-full bg-emerald-600 hover:bg-emerald-700"
                      disabled={loading}
                    >
                      {loading ? 'Memproses...' : 'Masuk'}
                    </Button>
                  </form>
                </TabsContent>

                <TabsContent value="register">
                  <form onSubmit={handleRegister} className="space-y-4" data-testid="register-form">
                    <div className="space-y-2">
                      <Label htmlFor="reg-username">Username</Label>
                      <Input
                        id="reg-username"
                        data-testid="register-username"
                        value={registerData.username}
                        onChange={(e) => setRegisterData({ ...registerData, username: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="reg-password">Password</Label>
                      <Input
                        id="reg-password"
                        data-testid="register-password"
                        type="password"
                        value={registerData.password}
                        onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="reg-name">Nama Lengkap</Label>
                      <Input
                        id="reg-name"
                        data-testid="register-name"
                        value={registerData.name}
                        onChange={(e) => setRegisterData({ ...registerData, name: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="reg-email">Email</Label>
                      <Input
                        id="reg-email"
                        data-testid="register-email"
                        type="email"
                        value={registerData.email}
                        onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="reg-phone">Nomor Telepon</Label>
                      <Input
                        id="reg-phone"
                        data-testid="register-phone"
                        value={registerData.phone}
                        onChange={(e) => setRegisterData({ ...registerData, phone: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="reg-address">Alamat</Label>
                      <Input
                        id="reg-address"
                        data-testid="register-address"
                        value={registerData.address}
                        onChange={(e) => setRegisterData({ ...registerData, address: e.target.value })}
                        required
                      />
                    </div>
                    <Button
                      data-testid="register-submit-btn"
                      type="submit"
                      className="w-full bg-emerald-600 hover:bg-emerald-700"
                      disabled={loading}
                    >
                      {loading ? 'Memproses...' : 'Daftar'}
                    </Button>
                  </form>
                </TabsContent>
              </Tabs>

              <div className="mt-6 text-center">
                <Button
                  variant="ghost"
                  onClick={() => setShowAuth(false)}
                  data-testid="back-btn"
                >
                  Kembali ke Beranda
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
