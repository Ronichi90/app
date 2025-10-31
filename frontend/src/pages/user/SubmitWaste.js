import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, Recycle } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function SubmitWaste() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({
    category_id: '',
    weight_kg: '',
    notes: ''
  });
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await axios.get(`${API}/categories`);
      setCategories(response.data);
    } catch (error) {
      toast.error('Gagal memuat kategori sampah');
    }
  };

  const handleCategoryChange = (categoryId) => {
    const category = categories.find(c => c.id === categoryId);
    setSelectedCategory(category);
    setFormData({ ...formData, category_id: categoryId });
  };

  const calculatePoints = () => {
    if (selectedCategory && formData.weight_kg) {
      return Math.floor(parseFloat(formData.weight_kg) * selectedCategory.point_per_kg);
    }
    return 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(`${API}/submissions`, {
        ...formData,
        weight_kg: parseFloat(formData.weight_kg)
      });
      toast.success('Sampah berhasil dikirim! Menunggu persetujuan admin.');
      navigate('/user/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Gagal mengirim sampah');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50">
      {/* Header */}
      <header className="glass border-b border-white/30 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center space-x-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate('/user/dashboard')}
              data-testid="back-btn"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <Recycle className="w-8 h-8 text-emerald-600" />
            <span className="text-xl sm:text-2xl font-bold text-emerald-800">Setor Sampah</span>
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card className="glass border-none shadow-xl">
          <CardHeader>
            <CardTitle className="text-2xl text-emerald-900">Form Penyetoran Sampah</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6" data-testid="submit-waste-form">
              <div className="space-y-2">
                <Label htmlFor="category">Kategori Sampah *</Label>
                <Select onValueChange={handleCategoryChange} required>
                  <SelectTrigger data-testid="category-select">
                    <SelectValue placeholder="Pilih kategori sampah" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.icon} {category.name} ({category.point_per_kg} poin/kg)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {selectedCategory && (
                  <p className="text-sm text-gray-600">
                    {selectedCategory.description}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="weight">Berat (kg) *</Label>
                <Input
                  id="weight"
                  data-testid="weight-input"
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={formData.weight_kg}
                  onChange={(e) => setFormData({ ...formData, weight_kg: e.target.value })}
                  placeholder="Masukkan berat dalam kg"
                  required
                />
              </div>

              {selectedCategory && formData.weight_kg && (
                <div className="p-4 bg-emerald-100 rounded-lg border border-emerald-200">
                  <p className="text-sm text-emerald-800 font-medium">
                    Estimasi Poin: <span className="text-2xl font-bold">{calculatePoints()}</span> poin
                  </p>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="notes">Catatan (Opsional)</Label>
                <Textarea
                  id="notes"
                  data-testid="notes-input"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Tambahkan catatan jika diperlukan"
                  rows={4}
                />
              </div>

              <div className="flex space-x-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/user/dashboard')}
                  className="flex-1"
                  data-testid="cancel-btn"
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                  disabled={loading}
                  data-testid="submit-btn"
                >
                  {loading ? 'Mengirim...' : 'Kirim'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Category Info */}
        <div className="mt-8">
          <h3 className="text-xl font-semibold text-emerald-900 mb-4">Kategori Sampah</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {categories.map((category) => (
              <Card key={category.id} className="glass border-none shadow-md card-hover">
                <CardContent className="pt-6">
                  <div className="flex items-start space-x-3">
                    <div className="text-3xl">{category.icon}</div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-emerald-900">{category.name}</h4>
                      <p className="text-sm text-gray-600 mt-1">{category.description}</p>
                      <p className="text-sm font-medium text-emerald-600 mt-2">
                        {category.point_per_kg} poin/kg
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
